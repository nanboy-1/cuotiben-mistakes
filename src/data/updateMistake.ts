import type { Mistake } from '@/types/mistake'

export default function updateMistake(data?: { mistake?: Mistake }): Mistake {
  const m = data?.mistake
  if (!m) {
    throw new Error('缺少错题数据')
  }
  return m
}
