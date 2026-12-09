const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 删除错题（按 id + _openid 定位）
exports.main = async (event) => {
  try {
    const { OPENID } = cloud.getWXContext()
    const id = event.id
    if (!id) return { code: -1, message: '缺少 id', data: null }
    await db.collection('mistakes').where({ _openid: OPENID, id: String(id) }).remove()
    return { code: 0, message: 'ok', data: true }
  } catch (e) {
    console.error('[deleteMistake] error:', e)
    return { code: -1, message: e.message || '删除失败', data: null }
  }
}
