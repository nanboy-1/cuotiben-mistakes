import Taro from '@tarojs/taro'
import type { Mistake, MistakeStatus } from '@/types/mistake'
import { SUBJECTS, SOURCES, QUESTION_TYPES, genId } from '@/constants'

// 本地存储 key：保持不变，确保设备上已录入的错题不丢失
const STORAGE_KEY = 'cuoti_local_mistakes'

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length]
}

// 兼容历史数据：缺失字段补齐、_id 归一为 id
export function normalizeMistake(raw: any): Mistake {
  const item = raw || {}
  const status: MistakeStatus = item.status === 'mastered' ? 'mastered' : 'pending'
  return {
    id: String(item.id || item._id || genId()),
    subject: SUBJECTS.includes(item.subject) ? item.subject : pick(SUBJECTS, 0),
    source: SOURCES.includes(item.source) ? item.source : pick(SOURCES, 0),
    questionType: QUESTION_TYPES.includes(item.questionType) ? item.questionType : pick(QUESTION_TYPES, 5),
    knowledgePoint: item.knowledgePoint || '',
    content: item.content || '',
    answer: item.answer || '',
    wrongAnswer: item.wrongAnswer || '',
    images: Array.isArray(item.images) ? item.images.filter(Boolean) : [],
    remark: item.remark || '',
    status,
    reviewCount: Number(item.reviewCount) || 0,
    createTime: Number(item.createTime) || Date.now(),
    lastReviewAt: item.lastReviewAt ? Number(item.lastReviewAt) : null
  }
}

export function getLocalMistakes(): Mistake[] {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY)
    if (!raw) return []
    const arr = Array.isArray(raw) ? raw : []
    return arr.map(normalizeMistake)
  } catch (e) {
    console.error('[LocalMistake] read failed:', e)
    return []
  }
}

export function saveLocalMistakes(list: Mistake[]) {
  try {
    Taro.setStorageSync(STORAGE_KEY, list)
  } catch (e) {
    console.error('[LocalMistake] save failed:', e)
  }
}

export function upsertLocalMistake(mistake: Mistake) {
  const list = getLocalMistakes()
  const idx = list.findIndex((m) => m.id === mistake.id)
  if (idx >= 0) {
    list[idx] = mistake
  } else {
    list.unshift(mistake)
  }
  saveLocalMistakes(list)
}

export function removeLocalMistakeById(id: string) {
  const list = getLocalMistakes().filter((m) => m.id !== id)
  saveLocalMistakes(list)
}

// 子档案（昵称等）
const PROFILE_KEY = 'cuoti_child_profile'
export interface ChildProfile {
  nickname: string
}
export function getChildProfile(): ChildProfile {
  try {
    const raw = Taro.getStorageSync(PROFILE_KEY)
    if (raw && typeof raw === 'object') return { nickname: raw.nickname || '' }
  } catch (e) {
    console.error('[LocalMistake] profile read failed:', e)
  }
  return { nickname: '' }
}
export function saveChildProfile(p: ChildProfile) {
  try {
    Taro.setStorageSync(PROFILE_KEY, p)
  } catch (e) {
    console.error('[LocalMistake] profile save failed:', e)
  }
}
