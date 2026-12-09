import React, { useMemo, useState } from 'react'
import { View, Text, ScrollView, Image } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import classnames from 'classnames'
import { useMistakeStore } from '@/store/mistakeStore'
import { SUBJECT_COLOR } from '@/constants'
import EmptyState from '@/components/EmptyState'
import type { Mistake } from '@/types/mistake'
import styles from './index.module.scss'

const ReviewPage: React.FC = () => {
  const { list, load, update } = useMistakeStore()
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [doneCount, setDoneCount] = useState(0)

  useDidShow(() => {
    setIndex(0)
    setFlipped(false)
    setDoneCount(0)
    load().catch((e) => console.error('[Review] load error', e))
  })

  const pending = useMemo(() => list.filter((m) => m.status === 'pending'), [list])
  const current: Mistake | undefined = pending[index]
  const finished = pending.length > 0 && index >= pending.length

  const mark = async (action: 'again' | 'mastered') => {
    if (!current) return
    const next: Mistake = {
      ...current,
      reviewCount: current.reviewCount + 1,
      lastReviewAt: Date.now(),
      status: action === 'mastered' ? 'mastered' : 'pending'
    }
    try {
      await update(next)
    } catch (e) {
      console.error('[Review] update error', e)
    }
    setDoneCount((c) => c + 1)
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  const restart = () => {
    setIndex(0)
    setFlipped(false)
    setDoneCount(0)
    load().catch((e) => console.error('[Review] reload error', e))
  }

  if (pending.length === 0) {
    return (
      <View className={styles.page}>
        <EmptyState
          icon='🎉'
          text='暂时没有待复习的错题'
          hint='去录入一些错题，再来复习巩固吧'
          actionText='去录入'
          onAction={() => Taro.navigateTo({ url: '/pages/add/index?from=camera' })}
        />
      </View>
    )
  }

  if (finished || !current) {
    const masteredInSession = doneCount
    return (
      <View className={styles.page}>
        <View className={styles.finishWrap}>
          <Text className={styles.finishIcon}>🎊</Text>
          <Text className={styles.finishTitle}>本轮复习完成！</Text>
          <Text className={styles.finishDesc}>共复习 {doneCount} 道错题，继续加油～</Text>
          <View className={styles.finishActions}>
            <View
              className={classnames(styles.actionBtn, styles.actionPrimary)}
              onClick={restart}
            >
              <Text>再来一轮</Text>
            </View>
            <View
              className={classnames(styles.actionBtn, styles.actionGhost)}
              onClick={() => Taro.switchTab({ url: '/pages/mistakes/index' })}
            >
              <Text>查看错题本</Text>
            </View>
          </View>
        </View>
      </View>
    )
  }

  const subjectColor = SUBJECT_COLOR[current.subject] || '#86909c'
  const progress = pending.length > 0 ? Math.round((index / pending.length) * 100) : 0

  return (
    <View className={styles.page}>
      <View className={styles.progressWrap}>
        <View className={styles.progressBar}>
          <View className={styles.progressInner} style={{ width: `${progress}%` }} />
        </View>
        <Text className={styles.progressText}>
          {index + 1} / {pending.length}
        </Text>
      </View>

      <ScrollView scrollY className={styles.cardScroll}>
        <View className={styles.cardArea}>
          <View
            className={classnames(styles.flipCard, flipped && styles.flipped)}
            onClick={() => setFlipped((f) => !f)}
          >
            {/* 正面：题目 */}
            <View className={classnames(styles.cardFace, styles.cardFront)}>
              <View className={styles.cardTop}>
                <Text className={styles.subjectTag} style={{ color: subjectColor, borderColor: subjectColor }}>
                  {current.subject}
                </Text>
                {current.knowledgePoint ? (
                  <Text className={styles.kpTag}>{current.knowledgePoint}</Text>
                ) : null}
              </View>
              <ScrollView scrollY className={styles.questionScroll}>
                <Text className={styles.question}>{current.content || '（无题目内容）'}</Text>
              </ScrollView>
              {current.images && current.images.length > 0 ? (
                <View className={styles.imgRow}>
                  {current.images.slice(0, 3).map((img, i) => (
                    <Image
                      key={i}
                      className={styles.img}
                      src={img}
                      mode='aspectFill'
                      onError={(e) => console.error('[Review] image error', e)}
                    />
                  ))}
                </View>
              ) : null}
              <Text className={styles.flipHint}>👆 点击卡片查看答案</Text>
            </View>

            {/* 背面：答案对比 */}
            <View className={classnames(styles.cardFace, styles.cardBack)}>
              <Text className={styles.backLabel}>答案对比</Text>
              {current.wrongAnswer ? (
                <View className={styles.ansBlock}>
                  <Text className={styles.ansTagWrong}>孩子写的</Text>
                  <Text className={styles.ansWrong}>{current.wrongAnswer}</Text>
                </View>
              ) : null}
              <View className={styles.ansBlock}>
                <Text className={styles.ansTagRight}>正确答案</Text>
                <Text className={styles.ansRight}>{current.answer || '（未填写）'}</Text>
              </View>
              {current.remark ? (
                <View className={styles.remarkBlock}>
                  <Text className={styles.remarkLabel}>备注</Text>
                  <Text className={styles.remarkText}>{current.remark}</Text>
                </View>
              ) : null}
              <Text className={styles.flipHint}>👆 点击返回题目</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className={styles.bottomBar}>
        <View className={classnames(styles.actionBtn, styles.actionGhost)} onClick={() => mark('again')}>
          <Text>还要再练</Text>
        </View>
        <View className={classnames(styles.actionBtn, styles.actionPrimary)} onClick={() => mark('mastered')}>
          <Text>已掌握</Text>
        </View>
      </View>
    </View>
  )
}

export default ReviewPage
