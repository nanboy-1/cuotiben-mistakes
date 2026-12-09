const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const https = require('https')
const http = require('http')
const { URL } = require('url')

/**
 * 拍照自动识别错题云函数
 * 调用视觉大模型（默认通义千问 qwen-vl-plus，OpenAI 兼容接口），
 * 从图片中提取：学科 / 题型 / 知识点 / 题目 / 正确答案 / 孩子写错的答案。
 *
 * 环境变量配置（在云函数控制台或 MCP 设置）：
 *   AI_API_KEY  - 必须，模型服务商的 API Key（如 DashScope 的 APIKey）
 *   AI_BASE_URL - 可选，默认 https://dashscope.aliyuncs.com/compatible-mode/v1
 *                 智谱: https://open.bigmodel.cn/api/paas/v4   模型改 glm-4v
 *                 豆包: https://ark.cn-beijing.volces.com/api/v3  模型改对应 endpoint id
 *   AI_MODEL    - 可选，默认 qwen-vl-plus
 */
const AI_BASE_URL = (process.env.AI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/$/, '')
const AI_API_KEY = process.env.AI_API_KEY || ''
const AI_MODEL = process.env.AI_MODEL || 'qwen-vl-plus'

const PROMPT = [
  '你是一名小学一年级的作业辅导老师。请识别图片中的错题，提取信息并返回严格的 JSON（不要使用 markdown 代码块，不要额外解释）。',
  'JSON 字段如下：',
  '{"subject":"语文|数学|英语|其他","questionType":"选择题|填空题|计算题|应用题|看图写话|其他","knowledgePoint":"用一个短语概括知识点","content":"题目原文，尽量完整保留","answer":"正确答案","wrongAnswer":"孩子在图中写错的答案；若图中看不出来则填空字符串"}',
  '只返回这一个 JSON 对象。'
].join('\n')

function postJSON(urlStr, body, apiKey) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr)
    const lib = u.protocol === 'https:' ? https : http
    const data = Buffer.from(body, 'utf8')
    const req = lib.request(
      {
        method: 'POST',
        hostname: u.hostname,
        port: u.port || (u.protocol === 'https:' ? 443 : 80),
        path: u.pathname + u.search,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'Content-Length': data.length
        },
        timeout: 30000
      },
      (res) => {
        let chunks = ''
        res.on('data', (c) => (chunks += c))
        res.on('end', () => {
          try {
            resolve(JSON.parse(chunks))
          } catch (e) {
            reject(new Error('模型返回解析失败: ' + chunks.slice(0, 200)))
          }
        })
      }
    )
    req.on('error', reject)
    req.on('timeout', () => {
      req.destroy(new Error('请求模型超时'))
    })
    req.write(data)
    req.end()
  })
}

function extractJSON(text) {
  if (!text) return null
  // 去掉可能的 markdown 代码块标记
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

exports.main = async (event) => {
  try {
    if (!AI_API_KEY) {
      return { code: -1, message: '云函数未配置 AI_API_KEY 环境变量，请先在云函数控制台设置后再使用识别功能。', data: null }
    }
    const fileID = event && event.fileID
    if (!fileID) {
      return { code: -1, message: '缺少图片 fileID', data: null }
    }

    // 1. 从云存储下载图片
    const dl = await cloud.downloadFile({ fileID })
    const buffer = dl.fileContent
    if (!buffer || buffer.length === 0) {
      return { code: -1, message: '图片下载失败', data: null }
    }
    const base64 = buffer.toString('base64')
    const dataUrl = `data:image/jpeg;base64,${base64}`

    // 2. 调用视觉大模型
    const body = JSON.stringify({
      model: AI_MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: PROMPT },
            { type: 'image_url', image_url: { url: dataUrl } }
          ]
        }
      ],
      temperature: 0.2,
      max_tokens: 1000
    })

    const resp = await postJSON(`${AI_BASE_URL}/chat/completions`, body, AI_API_KEY)
    const content = resp && resp.choices && resp.choices[0] && resp.choices[0].message && resp.choices[0].message.content
    const parsed = extractJSON(content)
    if (!parsed) {
      return { code: -1, message: '识别结果解析失败，请重试', data: null }
    }

    // 3. 规范化字段
    const validSubjects = ['语文', '数学', '英语', '其他']
    const validTypes = ['选择题', '填空题', '计算题', '应用题', '看图写话', '其他']
    const data = {
      subject: validSubjects.includes(parsed.subject) ? parsed.subject : '其他',
      questionType: validTypes.includes(parsed.questionType) ? parsed.questionType : '其他',
      knowledgePoint: parsed.knowledgePoint || '',
      content: parsed.content || '',
      answer: parsed.answer || '',
      wrongAnswer: parsed.wrongAnswer || ''
    }
    return { code: 0, message: 'ok', data }
  } catch (e) {
    console.error('[recognizeMistake] error:', e)
    return { code: -1, message: e.message || '识别失败', data: null }
  }
}
