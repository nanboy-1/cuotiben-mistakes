import type { Subject, Source, QuestionType, MistakeStatus } from '@/types/mistake'

export const SUBJECTS: Subject[] = ['语文', '数学', '英语', '其他']

export const SOURCES: Source[] = ['作业', '考试', '练习', '其他']

export const QUESTION_TYPES: QuestionType[] = ['选择题', '填空题', '计算题', '应用题', '看图写话', '其他']

export const STATUS_LABEL: Record<MistakeStatus, string> = {
  pending: '待复习',
  mastered: '已掌握'
}

// 各学科常见知识点（用于选择，也可手动输入）
export const KNOWLEDGE_POINTS: Record<Subject, string[]> = {
  语文: ['拼音', '识字', '组词', '造句', '看图写话', '古诗', '阅读理解', '其他'],
  数学: ['10以内加减法', '20以内加减法', '100以内加减法', '认识图形', '认识钟表', '应用题', '其他'],
  英语: ['字母', '单词', '日常用语', '其他'],
  其他: ['其他']
}

// 学科对应主题色（用于标签）
export const SUBJECT_COLOR: Record<Subject, string> = {
  语文: '#ff7a45',
  数学: '#165dff',
  英语: '#00b42a',
  其他: '#86909c'
}

export const STATUS_COLOR: Record<MistakeStatus, string> = {
  pending: '#ff7a45',
  mastered: '#52c41a'
}

export function genId(): string {
  return `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}
