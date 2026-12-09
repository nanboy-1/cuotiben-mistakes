import Taro from '@tarojs/taro'
import { ensureCloudInit } from '@/services/cloud'

/**
 * 持久化错题图片：
 * - 非微信（H5 预览）：直接保留临时路径
 * - 微信端：优先上传到云存储，失败则保存到本地文件，保证图片不丢
 */
export async function persistMistakeImages(filePaths: string[]): Promise<string[]> {
  if (process.env.TARO_ENV !== 'weapp') {
    return filePaths.filter(Boolean)
  }
  ensureCloudInit()
  const out: string[] = []
  for (const p of filePaths) {
    if (!p) continue
    if (p.startsWith('cloud://') || p.startsWith('http://') || p.startsWith('https://')) {
      out.push(p)
      continue
    }
    try {
      const res = await Taro.cloud.uploadFile({
        cloudPath: `mistakes/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`,
        filePath: p
      })
      out.push(res.fileID)
    } catch (e) {
      console.error('[Upload] cloud uploadFile failed, fallback saveFile:', e)
      try {
        const saved = await Taro.saveFile({ tempFilePath: p })
        out.push(saved.savedFilePath)
      } catch (e2) {
        console.error('[Upload] saveFile failed, keep temp path:', e2)
        out.push(p)
      }
    }
  }
  return out
}
