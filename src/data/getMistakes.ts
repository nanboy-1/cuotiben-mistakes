import type { Mistake } from '@/types/mistake'

const now = Date.now()
const DAY = 24 * 60 * 60 * 1000

function mk(over: Partial<Mistake> & { id: string }): Mistake {
  return {
    subject: '数学',
    source: '作业',
    questionType: '计算题',
    knowledgePoint: '',
    content: '',
    answer: '',
    wrongAnswer: '',
    images: [],
    remark: '',
    status: 'pending',
    reviewCount: 0,
    createTime: now,
    lastReviewAt: null,
    ...over
  }
}

const mockMistakes: Mistake[] = [
  mk({
    id: 'demo_1',
    subject: '数学',
    source: '作业',
    questionType: '计算题',
    knowledgePoint: '20以内加减法',
    content: '13 - 5 = ？',
    answer: '8',
    wrongAnswer: '7',
    images: [],
    status: 'pending',
    reviewCount: 1,
    createTime: now - 1 * DAY,
    lastReviewAt: now - 1 * DAY
  }),
  mk({
    id: 'demo_2',
    subject: '数学',
    source: '考试',
    questionType: '应用题',
    knowledgePoint: '应用题',
    content: '小红有 9 支铅笔，小明比小红多 4 支，小明有几支？',
    answer: '13 支',
    wrongAnswer: '5 支',
    images: [],
    status: 'pending',
    reviewCount: 0,
    createTime: now - 2 * DAY
  }),
  mk({
    id: 'demo_3',
    subject: '语文',
    source: '作业',
    questionType: '看图写话',
    knowledgePoint: '看图写话',
    content: '看图写话：图上有一只小猫在钓鱼，请写几句话。',
    answer: '一只小猫坐在河边钓鱼，它专心地盯着水面，不一会儿就钓到了一条大鱼。',
    wrongAnswer: '小猫在玩。',
    images: ['https://picsum.photos/id/582/400/300'],
    status: 'mastered',
    reviewCount: 3,
    createTime: now - 3 * DAY,
    lastReviewAt: now - 1 * DAY
  }),
  mk({
    id: 'demo_4',
    subject: '语文',
    source: '作业',
    questionType: '填空题',
    knowledgePoint: '拼音',
    content: '给加点字选择正确的读音，打“√”。\n绿（lǜ / lù）色　　山（shān / sān）',
    answer: 'lǜ √　shān √',
    wrongAnswer: 'lù √　sān √',
    images: [],
    status: 'pending',
    reviewCount: 2,
    createTime: now - 4 * DAY
  }),
  mk({
    id: 'demo_5',
    subject: '数学',
    source: '练习',
    questionType: '填空题',
    knowledgePoint: '认识钟表',
    content: '钟面上时针指向 3，分针指向 12，现在是（　）时。',
    answer: '3',
    wrongAnswer: '12',
    images: [],
    status: 'pending',
    reviewCount: 1,
    createTime: now - 2 * DAY
  }),
  mk({
    id: 'demo_6',
    subject: '英语',
    source: '作业',
    questionType: '其他',
    knowledgePoint: '单词',
    content: '翻译：苹果 ____　　香蕉 ____',
    answer: 'apple　banana',
    wrongAnswer: 'appel　banan',
    images: [],
    status: 'mastered',
    reviewCount: 2,
    createTime: now - 5 * DAY,
    lastReviewAt: now - 2 * DAY
  }),
  mk({
    id: 'demo_7',
    subject: '数学',
    source: '考试',
    questionType: '计算题',
    knowledgePoint: '100以内加减法',
    content: '46 + 27 = ？',
    answer: '73',
    wrongAnswer: '63',
    images: [],
    status: 'pending',
    reviewCount: 0,
    createTime: now - 1 * DAY
  }),
  mk({
    id: 'demo_8',
    subject: '语文',
    source: '作业',
    questionType: '其他',
    knowledgePoint: '组词',
    content: '比一比，再组词。\n日（　　）　目（　　）',
    answer: '日子　目光',
    wrongAnswer: '日月　目的',
    images: [],
    status: 'pending',
    reviewCount: 1,
    createTime: now - 3 * DAY
  }),
  mk({
    id: 'demo_9',
    subject: '数学',
    source: '作业',
    questionType: '选择题',
    knowledgePoint: '认识图形',
    content: '下面哪个是长方形？\nA. ○　B. □　C. △',
    answer: 'B',
    wrongAnswer: 'A',
    images: [],
    status: 'mastered',
    reviewCount: 4,
    createTime: now - 6 * DAY,
    lastReviewAt: now - 3 * DAY
  }),
  mk({
    id: 'demo_10',
    subject: '语文',
    source: '作业',
    questionType: '其他',
    knowledgePoint: '古诗',
    content: '《咏鹅》中“白毛浮绿水”的下一句是？',
    answer: '红掌拨清波',
    wrongAnswer: '红掌拨青波',
    images: [],
    status: 'pending',
    reviewCount: 0,
    createTime: now - 2 * DAY
  }),
  mk({
    id: 'demo_11',
    subject: '数学',
    source: '练习',
    questionType: '计算题',
    knowledgePoint: '10以内加减法',
    content: '7 + 6 = ？',
    answer: '13',
    wrongAnswer: '12',
    images: [],
    status: 'pending',
    reviewCount: 2,
    createTime: now - 4 * DAY
  }),
  mk({
    id: 'demo_12',
    subject: '其他',
    source: '其他',
    questionType: '其他',
    knowledgePoint: '其他',
    content: '手工课上剪错了一个图形，重新再剪一次。',
    answer: '沿直线慢慢剪，拐角处转动纸张。',
    wrongAnswer: '',
    images: [],
    status: 'mastered',
    reviewCount: 1,
    createTime: now - 7 * DAY,
    lastReviewAt: now - 4 * DAY
  })
]

export default function getMistakes(): Mistake[] {
  return mockMistakes
}
