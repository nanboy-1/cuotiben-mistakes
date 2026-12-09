const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 查询当前用户的所有错题（按创建时间倒序）
exports.main = async () => {
  try {
    const { OPENID } = cloud.getWXContext()
    const res = await db
      .collection('mistakes')
      .where({ _openid: OPENID })
      .orderBy('createTime', 'desc')
      .limit(1000)
      .get()
    return { code: 0, message: 'ok', data: res.data || [] }
  } catch (e) {
    console.error('[getMistakes] error:', e)
    return { code: -1, message: e.message || '查询失败', data: [] }
  }
}
