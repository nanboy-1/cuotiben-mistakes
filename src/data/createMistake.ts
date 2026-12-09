import type { Mistake } from '@/types/mistake'
import { genId } from '@/constants'

export default function createMistake(data?: { mistake?: Mistake }): Mistake {
  const m = data?.mistake
  if (!m) {
    throw new Error('缺少错题数据')
  }
  return { ...m, id: m.id || genId() }
}
