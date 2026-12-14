const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

const COLLECTION = 'mistakes'

// 集合不存在时（-502005）先创建集合，首次保存即可自动完成初始化
async function addToCollection(data) {
  try {
    return await db.collection(COLLECTION).add({ data })
  } catch (e) {
    const notExists =
      (e && e.errCode === -502005) || /collection not exists|集合不存在/i.test((e && e.message) || '')
    if (!notExists) throw e
    try {
      await db.createCollection(COLLECTION)
    } catch (createError) {
      const alreadyExists = /already exists|已存在/i.test((createError && createError.message) || '')
      if (!alreadyExists) throw createError
    }
    return await db.collection(COLLECTION).add({ data })
  }
}

// 新增一道错题
exports.main = async (event) => {
  try {
    const { OPENID } = cloud.getWXContext()
    const m = event.mistake || {}
    const now = Date.now()
    const doc = {
      id: String(m.id || `m_${now}_${Math.random().toString(36).slice(2, 8)}`),
      subject: m.subject || '其他',
      source: m.source || '其他',
      questionType: m.questionType || '其他',
      knowledgePoint: m.knowledgePoint || '',
      content: m.content || '',
      answer: m.answer || '',
      wrongAnswer: m.wrongAnswer || '',
      images: Array.isArray(m.images) ? m.images : [],
      remark: m.remark || '',
      status: m.status === 'mastered' ? 'mastered' : 'pending',
      reviewCount: Number(m.reviewCount) || 0,
      createTime: Number(m.createTime) || now,
      lastReviewAt: m.lastReviewAt ? Number(m.lastReviewAt) : null,
      _openid: OPENID
    }
    const res = await addToCollection(doc)
    return { code: 0, message: 'ok', data: { ...doc, _id: res._id } }
  } catch (e) {
    console.error('[createMistake] error:', e)
    return { code: -1, message: e.message || '创建失败', data: null }
  }
}
