import type { RecognizeResult } from '@/types/mistake'

// H5 预览演示用：返回一个一年级数学题的识别结果，让用户在预览中看到自动填充效果
export default function recognizeMistake(_data?: { fileID?: string }): RecognizeResult {
  return {
    subject: '数学',
    questionType: '计算题',
    knowledgePoint: '20以内加减法',
    content: '13 - 5 = ？\n小红有 13 颗糖，吃了 5 颗，还剩几颗？',
    answer: '8',
    wrongAnswer: '7'
  }
}
