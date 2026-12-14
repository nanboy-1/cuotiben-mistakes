import Taro from '@tarojs/taro'
import { mocks } from '@/data'

const isWeapp = process.env.TARO_ENV === 'weapp'

// 云开发环境 ID（微信云开发 → 概览中查看）
export const CLOUD_ENV = 'cloud1-d0g0sq27lbf591204'

let cloudInited = false

export function ensureCloudInit() {
  if (!isWeapp || cloudInited) return
  try {
    if (!Taro.cloud) {
      console.error('[Cloud] Taro.cloud is unavailable in current runtime')
      return
    }
    Taro.cloud.init({ env: CLOUD_ENV || undefined, traceUser: true })
    cloudInited = true
    console.info('[Cloud] initialized')
  } catch (e) {
    console.error('[Cloud] init failed:', e)
  }
}

/**
 * 统一云函数调用：
 * - 非微信（H5 预览等）：走 src/data 下的静态 mock 注册表
 * - 微信：callFunction，失败自动重试 1 次（300ms），再失败抛错由上层降级到本地
 */
export async function callFunction<T = any>(name: string, data?: Record<string, any>): Promise<T> {
  if (!isWeapp) {
    const fn = mocks[name]
    if (!fn) {
      throw new Error(`未找到 mock 函数: ${name}`)
    }
    return fn(data) as T
  }
  ensureCloudInit()
  let lastErr: any
  for (let i = 0; i < 2; i++) {
    try {
      const res = await Taro.cloud.callFunction({ name, data })
      const result = res.result as { code: number; message: string; data: T }
      if (!result || result.code !== 0) {
        throw new Error((result && result.message) || '请求失败')
      }
      return result.data
    } catch (e) {
      lastErr = e
      console.error(`[Cloud] ${name} attempt ${i + 1} failed:`, e)
      if (i === 0) {
        await new Promise((r) => setTimeout(r, 300))
      }
    }
  }
  throw lastErr
}

export function getDatabase() {
  if (!isWeapp) return null
  ensureCloudInit()
  try {
    return Taro.cloud.database()
  } catch (e) {
    console.error('[Cloud] getDatabase failed:', e)
    return null
  }
}
