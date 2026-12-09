import React from 'react'
import { View, Text, Button } from '@tarojs/components'
import styles from './index.module.scss'

interface Props {
  icon?: string
  text: string
  hint?: string
  actionText?: string
  onAction?: () => void
}

const EmptyState: React.FC<Props> = ({ icon = '📭', text, hint, actionText, onAction }) => {
  return (
    <View className={styles.wrap}>
      <Text className={styles.icon}>{icon}</Text>
      <Text className={styles.text}>{text}</Text>
      {hint ? <Text className={styles.hint}>{hint}</Text> : null}
      {actionText ? (
        <Button className={styles.action} onClick={onAction}>
          {actionText}
        </Button>
      ) : null}
    </View>
  )
}

export default EmptyState
