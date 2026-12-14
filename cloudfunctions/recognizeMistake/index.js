const cloud = require('wx-server-sdk')
const https = require('https')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
  timeout: 60000
})

/**
 * 拍照自动识别错题云函数，使用腾讯大模型视觉能力（TokenHub）。
 *
 * 环境变量：
 *   HUNYUAN_API_KEY  - 腾讯云 TokenHub API Key（必填，兼容原有 AI_API_KEY）
 *   HUNYUAN_BASE_URL - 可选，默认 TokenHub OpenAI 兼容接口
 *   HUNYUAN_MODEL    - 可选，默认 hy4-flash（支持视觉理解）
 */
const API_KEY = (process.env.HUNYUAN_API_KEY || process.env.AI_API_KEY || '')
  .trim()
  .replace(/^["']|["']$/g, '')
const BASE_URL = process.env.HUNYUAN_BASE_URL || 'https://tokenhub.tencentmaas.com/v1'
const MODEL = process.env.HUNYUAN_MODEL || 'hy4-flash'

const PROMPT = [
  '你是一名小学一年级的作业辅导老师。请识别图片中的错题，提取信息并返回严格的 JSON（不要使用 markdown 代码块，不要额外解释）。',
  'JSON 字段如下：',
  '{"subject":"语文|数学|英语|其他","questionType":"选择题|填空题|计算题|应用题|看图写话|其他","knowledgePoint":"用一个短语概括知识点","content":"题目原文，尽量完整保留","answer":"正确答案","wrongAnswer":"孩子在图中写错的答案；若图中看不出来则填空字符串"}',
  '只返回这一个 JSON 对象。'
].join('\n')

// 从模型返回的文本里抠出 JSON（兼容 ```json 包裹 / 前后多余解释）
function extractJSON(text) {
  if (!text) return null
  const cleaned = String(text).replace(/```json/gi, '').replace(/```/g, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) return null
  try {
    return JSON.parse(cleaned.slice(start, end + 1))
  } catch (e) {
    return null
  }
}

// 规范化字段，避免把模型编出来的非法枚举写进数据库
function normalize(parsed) {
  const validSubjects = ['语文', '数学', '英语', '其他']
  const validTypes = ['选择题', '填空题', '计算题', '应用题', '看图写话', '其他']
  return {
    subject: validSubjects.includes(parsed.subject) ? parsed.subject : '其他',
    questionType: validTypes.includes(parsed.questionType) ? parsed.questionType : '其他',
    knowledgePoint: parsed.knowledgePoint || '',
    content: parsed.content || '',
    answer: parsed.answer || '',
    wrongAnswer: parsed.wrongAnswer || ''
  }
}

function postJSON(url, payload, apiKey) {
  return new Promise((resolve, reject) => {
    const target = new URL(url)
    const body = JSON.stringify(payload)
    const req = https.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || 443,
        path: `${target.pathname}${target.search}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'Content-Length': Buffer.byteLength(body)
        }
      },
      (res) => {
        let raw = ''
        res.on('data', (chunk) => {
          raw += chunk
        })
        res.on('end', () => {
          let result
          try {
            result = JSON.parse(raw)
          } catch (e) {
            reject(new Error(`视觉模型返回了无效响应（HTTP ${res.statusCode}）`))
            return
          }
          if (res.statusCode < 200 || res.statusCode >= 300) {
            const apiError = result.error || {}
            const detail = apiError.message || apiError.code || result.message
            reject(new Error(`视觉模型请求失败（HTTP ${res.statusCode}）${detail ? `：${detail}` : ''}`))
            return
          }
          resolve(result)
        })
      }
    )
    req.on('error', reject)
    req.setTimeout(60000, () => req.destroy(new Error('视觉模型请求超时')))
    req.write(body)
    req.end()
  })
}

exports.main = async (event) => {
  try {
    const fileID = event && event.fileID
    if (!fileID) {
      return { code: -1, message: '缺少图片 fileID', data: null }
    }

    if (!API_KEY) {
      return {
        code: -1,
        message: '云函数未配置 HUNYUAN_API_KEY，请在云函数环境变量中配置后重试。',
        data: null
      }
    }

    // 1. 下载云存储中的图片，转成 data URL 传给视觉模型
    const dl = await cloud.downloadFile({ fileID })
    const buffer = dl.fileContent
    if (!buffer || buffer.length === 0) {
      return { code: -1, message: '图片下载失败', data: null }
    }
    const dataUrl = `data:image/jpeg;base64,${buffer.toString('base64')}`

    // 2. 调用腾讯大模型视觉能力（OpenAI 兼容接口）
    const callModel = async (prompt) => {
      const res = await postJSON(
        `${BASE_URL.replace(/\/+$/, '')}/chat/completions`,
        {
          model: MODEL,
          temperature: 0.2,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: dataUrl } }
              ]
            }
          ]
        },
        API_KEY
      )
      const message = res && res.choices && res.choices[0] && res.choices[0].message
      return (message && message.content) || ''
    }

    const text = await callModel(PROMPT)
    const parsed = extractJSON(text)
    if (!parsed) {
      return {
        code: -1,
        message: `模型未返回可解析的结果。模型原文：${String(text).slice(0, 100) || '(空)'}`,
        data: null
      }
    }

    return { code: 0, message: 'ok', data: normalize(parsed) }
  } catch (e) {
    console.error('[recognizeMistake] error:', e)
    const raw = (e && (e.message || e.errMsg)) || '识别失败'
    const hint = /HTTP 401|Incorrect API key/i.test(raw)
      ? '；请确认 HUNYUAN_API_KEY 是 tokenhub 控制台（console.cloud.tencent.com/tokenhub/apikey）里有效且未禁用的 Key'
      : ''
    return {
      code: -1,
      message: `${raw}（腾讯混元视觉模型 ${MODEL}）${hint}`,
      data: null
    }
  }
}
