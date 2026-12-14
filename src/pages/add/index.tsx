import React, { useEffect, useRef, useState } from 'react'
import { View, Text, ScrollView, Image, Textarea } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import { useMistakeStore } from '@/store/mistakeStore'
import { persistMistakeImages } from '@/utils/upload'
import { recognizeMistake } from '@/services/recognize'
import {
  SUBJECTS,
  SOURCES,
  QUESTION_TYPES,
  KNOWLEDGE_POINTS
} from '@/constants'
import type { Subject, Source, QuestionType } from '@/types/mistake'
import styles from './index.module.scss'

const AddPage: React.FC = () => {
  const router = useRouter()
  const from = (router.params.from as string) || 'manual'
  const { add } = useMistakeStore()

  const [subject, setSubject] = useState<Subject>('数学')
  const [source, setSource] = useState<Source>('作业')
  const [questionType, setQuestionType] = useState<QuestionType>('计算题')
  const [knowledgePoint, setKnowledgePoint] = useState('')
  const [content, setContent] = useState('')
  const [answer, setAnswer] = useState('')
  const [wrongAnswer, setWrongAnswer] = useState('')
  const [remark, setRemark] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [recognizing, setRecognizing] = useState(false)
  const [recognized, setRecognized] = useState(false)
  const [saving, setSaving] = useState(false)
  const autoRecognized = useRef(false)
  // 始终指向最新一次渲染的保存函数，供识别确认弹层回调使用
  const saveRef = useRef<() => void>(() => {})

  // 拍照模式进入时自动拉起相机
  useEffect(() => {
    if (from === 'camera') {
      if (process.env.TARO_ENV === 'h5') {
        // H5 预览：seed 一张示例图，让「一键识别」按钮立刻可见并自动演示填充效果
        setImages(['https://picsum.photos/id/582/400/300'])
        const t = setTimeout(() => doRecognize(), 500)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => {
        chooseImages(true)
      }, 300)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const kpOptions = KNOWLEDGE_POINTS[subject] || ['其他']

  const chooseImages = async (fromCamera = false) => {
    const remain = 3 - images.length
    if (remain <= 0) {
      Taro.showToast({ title: '最多添加 3 张图片', icon: 'none' })
      return
    }
    try {
      const sourceType = fromCamera ? (['camera'] as any) : (['album', 'camera'] as any)
      const res: any = await Taro.chooseImage({
        count: remain,
        sizeType: ['compressed'],
        sourceType
      })
      const paths: string[] = res?.tempFilePaths || []
      if (!paths.length) return
      Taro.showLoading({ title: '处理图片...', mask: true })
      const persisted = await persistMistakeImages(paths)
      setImages((prev) => [...prev, ...persisted].slice(0, 3))
      Taro.hideLoading()
      // 拍照模式下，首次选图后自动识别
      if (fromCamera && !autoRecognized.current) {
        autoRecognized.current = true
        setTimeout(() => doRecognize(), 200)
      }
    } catch (e) {
      Taro.hideLoading()
      console.error('[Add] chooseImage error', e)
    }
  }

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
  }

  const doRecognize = async () => {
    if (!images[0]) {
      Taro.showToast({ title: '请先拍照或选择图片', icon: 'none' })
      return
    }
    if (recognizing) return
    setRecognizing(true)
    Taro.showLoading({ title: 'AI 识别中...', mask: true })
    try {
      const result = await recognizeMistake(images[0])
      if (result.subject) setSubject(result.subject)
      if (result.questionType) setQuestionType(result.questionType)
      if (result.knowledgePoint) setKnowledgePoint(result.knowledgePoint)
      if (result.content) setContent(result.content)
      if (result.answer) setAnswer(result.answer)
      if (result.wrongAnswer) setWrongAnswer(result.wrongAnswer)
      setRecognized(true)
      Taro.hideLoading()
      const { confirm } = await Taro.showModal({
        title: '请确认识别结果',
        content: `题目：${result.content || '未识别到'}\n\n孩子的答案：${result.wrongAnswer || '未识别到'}\n\nAI 给出的正确答案：${result.answer || '未识别到'}`,
        confirmText: '确认保存',
        cancelText: '我要修改'
      })
      if (confirm) {
        setTimeout(() => saveRef.current(), 200)
      } else {
        Taro.showToast({ title: '可直接在下方修改后保存', icon: 'none' })
      }
    } catch (e: any) {
      Taro.hideLoading()
      console.error('[Add] recognize error', e)
      Taro.showModal({
        title: '识别暂不可用',
        content: `${e?.message || '识别失败'}\n\n请先部署云函数（回复「帮我部署」），或手动填写题目内容。`,
        showCancel: false,
        confirmText: '知道了'
      })
    } finally {
      setRecognizing(false)
    }
  }

  const canSave = content.trim().length > 0 || images.length > 0

  const handleSave = async () => {
    if (!canSave) {
      Taro.showToast({ title: '请填写题目或添加图片', icon: 'none' })
      return
    }
    if (saving) return
    setSaving(true)
    try {
      await add({
        subject,
        source,
        questionType,
        knowledgePoint,
        content: content.trim(),
        answer: answer.trim(),
        wrongAnswer: wrongAnswer.trim(),
        images,
        remark: remark.trim()
      })
      Taro.showToast({ title: '已保存', icon: 'success' })
      setTimeout(() => {
        try {
          Taro.navigateBack({ delta: 1 })
        } catch (e) {
          console.error('[Add] navigateBack error, switchTab', e)
          Taro.switchTab({ url: '/pages/mistakes/index' })
        }
      }, 600)
    } catch (e: any) {
      Taro.showToast({ title: e?.message || '保存失败', icon: 'none' })
    } finally {
      setSaving(false)
    }
  }
  saveRef.current = handleSave

  return (
    <View className={styles.page}>
      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.content}>
          {/* 图片区 */}
          <View className={styles.section}>
            <View className={styles.sectionHead}>
              <Text className={styles.sectionTitle}>题目图片</Text>
              <Text className={styles.sectionHint}>最多 3 张</Text>
            </View>
            <View className={styles.imageGrid}>
              {images.map((img, i) => (
                <View key={i} className={styles.imageCell}>
                  <Image
                    className={styles.image}
                    src={img}
                    mode='aspectFill'
                    onError={(e) => console.error('[Add] image error', e)}
                  />
                  <View className={styles.imageDel} onClick={() => removeImage(i)}>
                    <Text>×</Text>
                  </View>
                </View>
              ))}
              {images.length < 3 && (
                <View className={styles.imageAdd} onClick={() => chooseImages(false)}>
                  <Text className={styles.imageAddIcon}>📷</Text>
                  <Text className={styles.imageAddText}>添加图片</Text>
                </View>
              )}
            </View>

            {images.length > 0 && (
              <View
                className={classnames(styles.recognizeBtn, recognizing && styles.recognizeBtnDisabled)}
                onClick={doRecognize}
              >
                <Text className={styles.recognizeIcon}>🔍</Text>
                <Text>{recognizing ? '识别中...' : '一键识别题目（AI 自动填写）'}</Text>
              </View>
            )}
          </View>

          {/* 学科 / 来源 / 题型 */}
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>学科</Text>
            <View className={styles.chipRow}>
              {SUBJECTS.map((s) => (
                <Text
                  key={s}
                  className={classnames(styles.chip, subject === s && styles.chipActive)}
                  onClick={() => {
                    setSubject(s)
                    setKnowledgePoint('')
                  }}
                >
                  {s}
                </Text>
              ))}
            </View>

            <Text className={styles.sectionTitle}>来源</Text>
            <View className={styles.chipRow}>
              {SOURCES.map((s) => (
                <Text
                  key={s}
                  className={classnames(styles.chip, source === s && styles.chipActive)}
                  onClick={() => setSource(s)}
                >
                  {s}
                </Text>
              ))}
            </View>

            <Text className={styles.sectionTitle}>题型</Text>
            <View className={styles.chipRow}>
              {QUESTION_TYPES.map((t) => (
                <Text
                  key={t}
                  className={classnames(styles.chip, questionType === t && styles.chipActive)}
                  onClick={() => setQuestionType(t)}
                >
                  {t}
                </Text>
              ))}
            </View>

            <Text className={styles.sectionTitle}>知识点</Text>
            <ScrollView scrollX className={styles.chipScroll}>
              <View className={styles.chipRow}>
                {kpOptions.map((k) => (
                  <Text
                    key={k}
                    className={classnames(styles.chip, knowledgePoint === k && styles.chipActive)}
                    onClick={() => setKnowledgePoint(k)}
                  >
                    {k}
                  </Text>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* 题目内容 */}
          <View className={styles.section}>
            <View className={styles.sectionHead}>
              <Text className={styles.sectionTitle}>题目内容</Text>
              {recognized && <Text className={styles.aiBadge}>✨ AI 已识别</Text>}
            </View>
            <Textarea
              className={styles.textarea}
              placeholder='请输入题目内容，或拍照后点「一键识别」'
              value={content}
              onInput={(e) => {
                setContent(e.detail.value)
                setRecognized(false)
              }}
              maxlength={-1}
              autoHeight
            />
          </View>

          {/* 正确 / 错误答案 */}
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>孩子写错的答案</Text>
            <Textarea
              className={styles.textarea}
              placeholder='孩子原来写的答案（选填）'
              value={wrongAnswer}
              onInput={(e) => setWrongAnswer(e.detail.value)}
              maxlength={-1}
              autoHeight
            />
            <Text className={styles.sectionTitle}>正确答案</Text>
            <Textarea
              className={styles.textarea}
              placeholder='正确答案（复习时会展示）'
              value={answer}
              onInput={(e) => setAnswer(e.detail.value)}
              maxlength={-1}
              autoHeight
            />
          </View>

          {/* 备注 */}
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>备注（选填）</Text>
            <Textarea
              className={styles.textarea}
              placeholder='错因分析、讲解要点等'
              value={remark}
              onInput={(e) => setRemark(e.detail.value)}
              maxlength={-1}
              autoHeight
            />
          </View>
        </View>
      </ScrollView>

      {/* 底部保存栏 */}
      <View className={styles.bottomBar}>
        <View
          className={classnames(styles.saveBtn, (!canSave || saving) && styles.saveBtnDisabled)}
          onClick={handleSave}
        >
          <Text>{saving ? '保存中...' : '保存错题'}</Text>
        </View>
      </View>
    </View>
  )
}

export default AddPage
