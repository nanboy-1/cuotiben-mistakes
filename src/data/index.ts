import type { Mistake, RecognizeResult } from '@/types/mistake'
import getMistakes from './getMistakes'
import createMistake from './createMistake'
import updateMistake from './updateMistake'
import deleteMistake from './deleteMistake'
import recognizeMistake from './recognizeMistake'

// H5 预览用的 mock 注册表（静态导入，避免动态 import chunk 在沙箱构建中拉取失败）。
// 微信端 isWeapp 为 true，调用方的 if (!isWeapp) 分支为死代码，这些 mock 会被 tree-shake 移除。
export const mocks: Record<string, (data?: any) => any> = {
  getMistakes: (): Mistake[] => getMistakes(),
  createMistake: (data?: { mistake?: Mistake }): Mistake => createMistake(data),
  updateMistake: (data?: { mistake?: Mistake }): Mistake => updateMistake(data),
  deleteMistake: (data?: { id?: string }): boolean => deleteMistake(data),
  recognizeMistake: (data?: { fileID?: string }): RecognizeResult => recognizeMistake(data)
}
