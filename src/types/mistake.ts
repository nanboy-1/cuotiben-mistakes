// 错题相关类型定义（字段与本地存储 / 云数据库保持一致，保证设备数据不丢失）

export type Subject = '语文' | '数学' | '英语' | '其他'

export type Source = '作业' | '考试' | '练习' | '其他'

export type QuestionType = '选择题' | '填空题' | '计算题' | '应用题' | '看图写话' | '其他'

export type MistakeStatus = 'pending' | 'mastered' // 待复习 / 已掌握

export interface Mistake {
  id: string
  subject: Subject
  source: Source
  questionType: QuestionType
  knowledgePoint: string
  content: string // 题目内容
  answer: string // 正确答案
  wrongAnswer: string // 孩子写错的答案
  images: string[] // 图片 fileID 或本地路径
  remark: string
  status: MistakeStatus
  reviewCount: number
  createTime: number
  lastReviewAt: number | null
}

// AI 识别返回的结构化结果
export interface RecognizeResult {
  subject: Subject
  questionType: QuestionType
  knowledgePoint: string
  content: string
  answer: string
  wrongAnswer: string
}

export type MistakeInput = Omit<Mistake, 'id' | 'status' | 'reviewCount' | 'createTime' | 'lastReviewAt'> &
  Partial<Pick<Mistake, 'id' | 'status' | 'reviewCount' | 'createTime' | 'lastReviewAt'>>
