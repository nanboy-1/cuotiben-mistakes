import React from 'react'
import { View, Text, Image } from '@tarojs/components'
import type { Mistake } from '@/types/mistake'
import { SUBJECT_COLOR, STATUS_LABEL, STATUS_COLOR } from '@/constants'
import styles from './index.module.scss'

interface Props {
  mistake: Mistake
  onClick?: (m: Mistake) => void
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  const now = new Date()
  const sameDay = d.toDateString() === now.toDateString()
  if (sameDay) return '今天'
  const diff = Math.floor((now.getTime() - ts) / (24 * 60 * 60 * 1000))
  if (diff < 7) return `${diff}天前`
  return `${d.getMonth() + 1}/${d.getDate()}`
}

const MistakeCard: React.FC<Props> = ({ mistake, onClick }) => {
  const subjectColor = SUBJECT_COLOR[mistake.subject] || '#86909c'
  const statusColor = STATUS_COLOR[mistake.status]

  const handleTap = () => {
    onClick?.(mistake)
  }

  return (
    <View className={styles.card} onClick={handleTap}>
      <View className={styles.header}>
        <View className={styles.tags}>
          <Text className={styles.subjectTag} style={{ color: subjectColor, borderColor: subjectColor }}>
            {mistake.subject}
          </Text>
          <Text className={styles.sourceTag}>{mistake.source}</Text>
        </View>
        <Text className={styles.statusTag} style={{ color: statusColor, borderColor: statusColor }}>
          {STATUS_LABEL[mistake.status]}
        </Text>
      </View>

      <Text className={styles.content}>{mistake.content || '（无题目内容）'}</Text>

      {(mistake.wrongAnswer || mistake.answer) && (
        <View className={styles.answerRow}>
          {mistake.wrongAnswer ? (
            <Text className={styles.wrongAns}>错：{mistake.wrongAnswer}</Text>
          ) : null}
          {mistake.answer ? <Text className={styles.rightAns}>对：{mistake.answer}</Text> : null}
        </View>
      )}

      {mistake.images && mistake.images.length > 0 && (
        <View className={styles.imageRow}>
          {mistake.images.slice(0, 3).map((img, i) => (
            <Image
              key={i}
              className={styles.thumb}
              src={img}
              mode='aspectFill'
              onError={(e) => console.error('[MistakeCard] image load error', img, e)}
            />
          ))}
        </View>
      )}

      <View className={styles.footer}>
        <Text className={styles.meta}>
          {mistake.knowledgePoint ? `${mistake.knowledgePoint} · ` : ''}复习 {mistake.reviewCount} 次
        </Text>
        <Text className={styles.time}>{formatTime(mistake.createTime)}</Text>
      </View>
    </View>
  )
}

export default MistakeCard
