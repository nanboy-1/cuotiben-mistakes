import { callFunction } from './cloud'
import type { RecognizeResult } from '@/types/mistake'

/**
 * 调用云函数识别图片中的错题：
 * - H5 预览：返回示例识别结果，用于演示流程
 * - 微信端：调用 recognizeMistake 云函数（视觉大模型），返回结构化字段
 * 识别失败时抛错，由调用方提示并降级为手动填写。
 */
export async function recognizeMistake(fileID: string): Promise<RecognizeResult> {
  if (!fileID) {
    throw new Error('请先拍照或选择图片')
  }
  return callFunction<RecognizeResult>('recognizeMistake', { fileID })
}
