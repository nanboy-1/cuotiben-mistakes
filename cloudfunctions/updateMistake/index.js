const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

// 更新错题（按 id + _openid 定位，防止越权）
exports.main = async (event) => {
  try {
    const { OPENID } = cloud.getWXContext()
    const m = event.mistake || {}
    if (!m.id) return { code: -1, message: '缺少 id', data: null }
    const updateData = {
      subject: m.subject,
      source: m.source,
      questionType: m.questionType,
      knowledgePoint: m.knowledgePoint,
      content: m.content,
      answer: m.answer,
      wrongAnswer: m.wrongAnswer,
      images: Array.isArray(m.images) ? m.images : [],
      remark: m.remark,
      status: m.status,
      reviewCount: Number(m.reviewCount) || 0,
      lastReviewAt: m.lastReviewAt ? Number(m.lastReviewAt) : null
    }
    // 移除 undefined 字段
    Object.keys(updateData).forEach((k) => {
      if (updateData[k] === undefined) delete updateData[k]
    })
    await db
      .collection('mistakes')
      .where({ _openid: OPENID, id: String(m.id) })
      .update({ data: updateData })
    return { code: 0, message: 'ok', data: { ...m, _openid: OPENID } }
  } catch (e) {
    console.error('[updateMistake] error:', e)
    return { code: -1, message: e.message || '更新失败', data: null }
  }
}
