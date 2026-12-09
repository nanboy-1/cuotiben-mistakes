const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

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
    const res = await db.collection('mistakes').add({ data: doc })
    return { code: 0, message: 'ok', data: { ...doc, _id: res._id } }
  } catch (e) {
    console.error('[createMistake] error:', e)
    return { code: -1, message: e.message || '创建失败', data: null }
  }
}
