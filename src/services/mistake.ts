import { callFunction } from './cloud'
import {
  getLocalMistakes,
  upsertLocalMistake,
  removeLocalMistakeById,
  normalizeMistake
} from './localMistake'
import type { Mistake, MistakeInput } from '@/types/mistake'
import { genId } from '@/constants'

const isWeapp = process.env.TARO_ENV === 'weapp'

/**
 * 拉取错题列表：云优先，失败降级到本地存储。
 * 云成功时（仅微信端）尝试把本地尚未上云的数据迁移上去。
 */
export async function fetchMistakes(): Promise<Mistake[]> {
  try {
    const cloudList = await callFunction<Mistake[]>('getMistakes')
    if (isWeapp) {
      await migrateLocalToCloud(cloudList || [])
    }
    return (cloudList || []).map(normalizeMistake)
  } catch (e) {
    console.error('[Mistake] cloud fetch failed, fallback to local:', e)
    return getLocalMistakes()
  }
}

export async function addMistake(input: MistakeInput): Promise<Mistake> {
  const now = Date.now()
  const mistake: Mistake = {
    id: input.id || genId(),
    subject: input.subject,
    source: input.source,
    questionType: input.questionType,
    knowledgePoint: input.knowledgePoint,
    content: input.content,
    answer: input.answer,
    wrongAnswer: input.wrongAnswer,
    images: input.images || [],
    remark: input.remark || '',
    status: input.status || 'pending',
    reviewCount: input.reviewCount || 0,
    createTime: input.createTime || now,
    lastReviewAt: input.lastReviewAt || null
  }
  try {
    const created = await callFunction<Mistake>('createMistake', { mistake })
    const result = normalizeMistake(created || mistake)
    removeLocalMistakeById(result.id) // 上云成功，清理本地副本
    return result
  } catch (e) {
    console.error('[Mistake] cloud create failed, save local:', e)
    upsertLocalMistake(mistake)
    return mistake
  }
}

export async function updateMistake(mistake: Mistake): Promise<Mistake> {
  try {
    await callFunction('updateMistake', { mistake })
    removeLocalMistakeById(mistake.id)
  } catch (e) {
    console.error('[Mistake] cloud update failed, save local:', e)
    upsertLocalMistake(mistake)
  }
  return mistake
}

export async function deleteMistake(id: string): Promise<void> {
  try {
    await callFunction('deleteMistake', { id })
  } catch (e) {
    console.error('[Mistake] cloud delete failed, remove local:', e)
  }
  removeLocalMistakeById(id)
}

/**
 * 仅微信端：把本地有、云端没有的错题迁移上云（部署云函数后首次进入自动触发）
 */
async function migrateLocalToCloud(cloudList: Mistake[]) {
  try {
    const local = getLocalMistakes()
    if (!local.length) return
    const cloudIds = new Set((cloudList || []).map((m) => String(m.id)))
    const toMigrate = local.filter((m) => !cloudIds.has(String(m.id)))
    for (const m of toMigrate) {
      try {
        await callFunction('createMistake', { mistake: m })
        removeLocalMistakeById(m.id)
        console.info('[Mistake] migrated local -> cloud:', m.id)
      } catch (e) {
        console.error('[Mistake] migrate one failed (kept local):', e)
      }
    }
  } catch (e) {
    console.error('[Mistake] migrateLocalToCloud error:', e)
  }
}
