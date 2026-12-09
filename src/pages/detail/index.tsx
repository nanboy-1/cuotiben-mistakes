import React, { useState } from 'react'
import { View, Text, ScrollView, Image } from '@tarojs/components'
import Taro, { useRouter, useDidShow } from '@tarojs/taro'
import classnames from 'classnames'
import { useMistakeStore } from '@/store/mistakeStore'
import { SUBJECT_COLOR, STATUS_LABEL, STATUS_COLOR } from '@/constants'
import EmptyState from '@/components/EmptyState'
import type { Mistake } from '@/types/mistake'
import styles from './index.module.scss'

function formatTime(ts: number): string {
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const DetailPage: React.FC = () => {
  const router = useRouter()
  const id = router.params.id as string
  const { load, update, remove } = useMistakeStore()
  const [mistake, setMistake] = useState<Mistake | undefined>(() =>
    useMistakeStore.getState().getById(id)
  )
  const [operating, setOperating] = useState(false)

  useDidShow(() => {
    if (!mistake) {
      load()
        .then(() => setMistake(useMistakeStore.getState().getById(id)))
        .catch((e) => console.error('[Detail] load error', e))
    }
  })

  if (!mistake) {
    return (
      <View className={styles.page}>
        <EmptyState
          icon='🤔'
          text='未找到这道错题'
          hint='可能已被删除'
          actionText='返回'
          onAction={() => Taro.navigateBack({ delta: 1 }).catch(() => Taro.switchTab({ url: '/pages/mistakes/index' }))}
        />
      </View>
    )
  }

  const subjectColor = SUBJECT_COLOR[mistake.subject] || '#86909c'
  const statusColor = STATUS_COLOR[mistake.status]

  const previewImages = (idx: number) => {
    if (!mistake.images || !mistake.images.length) return
    Taro.previewImage({ urls: mistake.images, current: mistake.images[idx] }).catch((e) =>
      console.error('[Detail] previewImage error', e)
    )
  }

  const toggleStatus = async () => {
    if (operating) return
    setOperating(true)
    const next: Mistake = {
      ...mistake,
      status: mistake.status === 'mastered' ? 'pending' : 'mastered',
      reviewCount: mistake.reviewCount + 1,
      lastReviewAt: Date.now()
    }
    try {
      await update(next)
      setMistake(next)
      Taro.showToast({ title: next.status === 'mastered' ? '已标记掌握' : '已移回复习', icon: 'success' })
    } catch (e: any) {
      Taro.showToast({ title: e?.message || '操作失败', icon: 'none' })
    } finally {
      setOperating(false)
    }
  }

  const handleDelete = () => {
    Taro.showModal({
      title: '删除错题',
      content: '确定要删除这道错题吗？删除后不可恢复。',
      confirmColor: '#ff4d4f',
      success: async (res) => {
        if (!res.confirm) return
        setOperating(true)
        try {
          await remove(mistake.id)
          Taro.showToast({ title: '已删除', icon: 'success' })
          setTimeout(() => {
            try {
              Taro.navigateBack({ delta: 1 })
            } catch (e) {
              Taro.switchTab({ url: '/pages/mistakes/index' })
            }
          }, 500)
        } catch (e: any) {
          Taro.showToast({ title: e?.message || '删除失败', icon: 'none' })
          setOperating(false)
        }
      }
    })
  }

  return (
    <ScrollView scrollY className={styles.page}>
      <View className={styles.content}>
        {/* 标签 */}
        <View className={styles.tagRow}>
          <Text className={styles.subjectTag} style={{ color: subjectColor, borderColor: subjectColor }}>
            {mistake.subject}
          </Text>
          <Text className={styles.miniTag}>{mistake.source}</Text>
          <Text className={styles.miniTag}>{mistake.questionType}</Text>
          {mistake.knowledgePoint ? <Text className={styles.miniTag}>{mistake.knowledgePoint}</Text> : null}
        </View>

        <View className={styles.card}>
          <Text className={styles.label}>题目</Text>
          <Text className={styles.question}>{mistake.content || '（无题目内容）'}</Text>
        </View>

        {mistake.images && mistake.images.length > 0 && (
          <View className={styles.card}>
            <Text className={styles.label}>题目图片</Text>
            <View className={styles.imageRow}>
              {mistake.images.map((img, i) => (
                <Image
                  key={i}
                  className={styles.image}
                  src={img}
                  mode='aspectFill'
                  onClick={() => previewImages(i)}
                  onError={(e) => console.error('[Detail] image error', e)}
                />
              ))}
            </View>
          </View>
        )}

        <View className={styles.card}>
          <Text className={styles.label}>答案对比</Text>
          {mistake.wrongAnswer ? (
            <View className={styles.ansBlock}>
              <Text className={styles.ansTagWrong}>孩子写错的</Text>
              <Text className={styles.ansWrong}>{mistake.wrongAnswer}</Text>
            </View>
          ) : null}
          <View className={styles.ansBlock}>
            <Text className={styles.ansTagRight}>正确答案</Text>
            <Text className={styles.ansRight}>{mistake.answer || '（未填写）'}</Text>
          </View>
        </View>

        {mistake.remark ? (
          <View className={styles.card}>
            <Text className={styles.label}>备注</Text>
            <Text className={styles.remark}>{mistake.remark}</Text>
          </View>
        ) : null}

        <View className={styles.metaRow}>
          <Text className={styles.meta}>复习 {mistake.reviewCount} 次</Text>
          <Text className={styles.meta}>收录于 {formatTime(mistake.createTime)}</Text>
          {mistake.lastReviewAt ? (
            <Text className={styles.meta}>最近复习 {formatTime(mistake.lastReviewAt)}</Text>
          ) : null}
        </View>

        <View className={styles.actions}>
          <View
            className={classnames(
              styles.actionBtn,
              mistake.status === 'mastered' ? styles.actionGhost : styles.actionPrimary
            )}
            onClick={toggleStatus}
          >
            <Text>{mistake.status === 'mastered' ? '移回复习' : '标记已掌握'}</Text>
          </View>
          <View className={classnames(styles.actionBtn, styles.actionDanger)} onClick={handleDelete}>
            <Text>删除</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export default DetailPage
