import React, { useMemo, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useMistakeStore } from '@/store/mistakeStore'
import { getChildProfile, saveChildProfile, getLocalMistakes, saveLocalMistakes } from '@/services/localMistake'
import { SUBJECTS, SUBJECT_COLOR } from '@/constants'
import type { ChildProfile } from '@/services/localMistake'
import styles from './index.module.scss'

const MinePage: React.FC = () => {
  const { list, load } = useMistakeStore()
  const [profile, setProfile] = useState<ChildProfile>({ nickname: '' })

  useDidShow(() => {
    setProfile(getChildProfile())
    load().catch((e) => console.error('[Mine] load error', e))
  })

  const stats = useMemo(() => {
    const total = list.length
    const mastered = list.filter((m) => m.status === 'mastered').length
    const rate = total > 0 ? Math.round((mastered / total) * 100) : 0
    const bySubject = SUBJECTS.map((s) => ({
      subject: s,
      count: list.filter((m) => m.subject === s).length
    })).filter((x) => x.count > 0)
    const maxCount = Math.max(1, ...bySubject.map((x) => x.count))
    return { total, mastered, rate, bySubject, maxCount }
  }, [list])

  const editName = () => {
    Taro.showModal({
      title: '设置孩子昵称',
      editable: true,
      content: profile.nickname,
      placeholderText: '请输入昵称',
      success: (res) => {
        if (res.confirm) {
          const name = (res.content || '').trim() || '小朋友'
          const next = { nickname: name }
          saveChildProfile(next)
          setProfile(next)
        }
      },
      fail: (e) => console.error('[Mine] showModal error', e)
    })
  }

  const clearLocal = () => {
    Taro.showModal({
      title: '清空本地数据',
      content: '确定要清空本机保存的错题吗？此操作不可恢复（云端数据不受影响）。',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          saveLocalMistakes([])
          load().catch((e) => console.error('[Mine] reload error', e))
          Taro.showToast({ title: '已清空', icon: 'success' })
        }
      }
    })
  }

  const aboutCloud = () => {
    Taro.showModal({
      title: '云同步说明',
      content:
        '部署云函数后，错题会自动同步到云端，支持多设备共享。\n\n真机首次使用会先保存到本地，部署后首次进入自动迁移上云。\n\n如需部署，请回复「帮我部署」。',
      showCancel: false,
      confirmText: '知道了'
    })
  }

  const localCount = getLocalMistakes().length

  return (
    <ScrollView scrollY className={styles.page}>
      {/* 头部 */}
      <View className={styles.header}>
        <View className={styles.avatar}>{(profile.nickname || '小').slice(0, 1)}</View>
        <View className={styles.headerInfo}>
          <Text className={styles.nickname} onClick={editName}>
            {profile.nickname || '点击设置昵称'} ✎
          </Text>
          <Text className={styles.subInfo}>共收录 {stats.total} 道错题 · 本地 {localCount} 道</Text>
        </View>
      </View>

      {/* 掌握率 */}
      <View className={styles.card}>
        <View className={styles.cardTitle}>掌握率</View>
        <View className={styles.rateRow}>
          <Text className={styles.rateNum}>{stats.rate}%</Text>
          <Text className={styles.rateDesc}>
            已掌握 {stats.mastered} / 共 {stats.total}
          </Text>
        </View>
        <View className={styles.rateBar}>
          <View className={styles.rateInner} style={{ width: `${stats.rate}%` }} />
        </View>
      </View>

      {/* 学科分布 */}
      <View className={styles.card}>
        <View className={styles.cardTitle}>学科分布</View>
        {stats.bySubject.length === 0 ? (
          <Text className={styles.emptyHint}>还没有数据，去录入错题吧</Text>
        ) : (
          stats.bySubject.map((item) => (
            <View key={item.subject} className={styles.distRow}>
              <Text className={styles.distLabel}>{item.subject}</Text>
              <View className={styles.distBar}>
                <View
                  className={styles.distInner}
                  style={{
                    width: `${(item.count / stats.maxCount) * 100}%`,
                    background: SUBJECT_COLOR[item.subject]
                  }}
                />
              </View>
              <Text className={styles.distCount}>{item.count}</Text>
            </View>
          ))
        )}
      </View>

      {/* 菜单 */}
      <View className={styles.card}>
        <View className={styles.menuItem} onClick={aboutCloud}>
          <Text className={styles.menuIcon}>☁️</Text>
          <Text className={styles.menuText}>云同步说明</Text>
          <Text className={styles.menuArrow}>›</Text>
        </View>
        <View className={styles.menuItem} onClick={clearLocal}>
          <Text className={styles.menuIcon}>🗑️</Text>
          <Text className={styles.menuText}>清空本地数据</Text>
          <Text className={styles.menuArrow}>›</Text>
        </View>
        <View
          className={styles.menuItem}
          onClick={() =>
            Taro.showModal({
              title: '关于',
              content: '一年级错题本 · 拍照自动识别错题\n数据本地存储，支持云同步',
              showCancel: false
            })
          }
        >
          <Text className={styles.menuIcon}>ℹ️</Text>
          <Text className={styles.menuText}>关于</Text>
          <Text className={styles.menuArrow}>›</Text>
        </View>
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  )
}

export default MinePage
