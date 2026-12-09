import React, { useMemo, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro'
import classnames from 'classnames'
import { useMistakeStore } from '@/store/mistakeStore'
import { getChildProfile } from '@/services/localMistake'
import MistakeCard from '@/components/MistakeCard'
import EmptyState from '@/components/EmptyState'
import type { Mistake } from '@/types/mistake'
import styles from './index.module.scss'

const HomePage: React.FC = () => {
  const { list, load, loading } = useMistakeStore()
  const [nickname, setNickname] = useState('小朋友')

  useDidShow(() => {
    const p = getChildProfile()
    if (p.nickname) setNickname(p.nickname)
    load().catch((e) => console.error('[Home] load error', e))
  })

  const stats = useMemo(() => {
    const pending = list.filter((m) => m.status === 'pending')
    const mastered = list.filter((m) => m.status === 'mastered')
    const now = Date.now()
    const weekMs = 7 * 24 * 60 * 60 * 1000
    const weekNew = list.filter((m) => now - m.createTime <= weekMs).length
    const total = list.length
    const rate = total > 0 ? Math.round((mastered.length / total) * 100) : 0
    return { pending: pending.length, mastered: mastered.length, weekNew, rate, total }
  }, [list])

  const pendingList = useMemo(
    () => list.filter((m) => m.status === 'pending').slice(0, 5),
    [list]
  )

  const sysInfo = Taro.getSystemInfoSync()
  const statusBarHeight = sysInfo.statusBarHeight || 20
  let navContentHeight = 44
  if (process.env.TARO_ENV === 'weapp') {
    try {
      const btn = Taro.getMenuButtonBoundingClientRect()
      navContentHeight = (btn.top - statusBarHeight) * 2 + btn.height
    } catch (e) {
      console.error('[Home] getMenuButton error', e)
    }
  }

  const goAdd = (from: 'camera' | 'manual') => {
    Taro.navigateTo({ url: `/pages/add/index?from=${from}` })
  }

  const goDetail = (m: Mistake) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${m.id}` })
  }

  const goMistakes = () => {
    Taro.switchTab({ url: '/pages/mistakes/index' })
  }

  usePullDownRefresh(() => {
    load()
      .catch((e) => console.error('[Home] refresh error', e))
      .finally(() => {
        try {
          Taro.stopPullDownRefresh()
        } catch (e) {
          console.error('[Home] stopPullDownRefresh error', e)
        }
      })
  })

  return (
    <View className={styles.page}>
      {/* 自定义导航栏 */}
      <View
        className={styles.navBar}
        style={{ paddingTop: `${statusBarHeight}px`, height: `${statusBarHeight + navContentHeight}px` }}
      >
        <View className={styles.navContent} style={{ height: `${navContentHeight}px` }}>
          <View>
            <Text className={styles.greeting}>你好，{nickname} 👋</Text>
            <Text className={styles.subGreeting}>今天也要加油哦～</Text>
          </View>
        </View>
      </View>

      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.content}>
          {/* 统计卡片 */}
          <View className={styles.statsCard}>
            <View className={styles.statsRow}>
              <View className={styles.statItem}>
                <Text className={styles.statNum}>{stats.pending}</Text>
                <Text className={styles.statLabel}>待复习</Text>
              </View>
              <View className={styles.statDivider} />
              <View className={styles.statItem}>
                <Text className={styles.statNum}>{stats.weekNew}</Text>
                <Text className={styles.statLabel}>本周新增</Text>
              </View>
              <View className={styles.statDivider} />
              <View className={styles.statItem}>
                <Text className={styles.statNum}>{stats.mastered}</Text>
                <Text className={styles.statLabel}>已掌握</Text>
              </View>
              <View className={styles.statDivider} />
              <View className={styles.statItem}>
                <Text className={styles.statNum}>{stats.rate}%</Text>
                <Text className={styles.statLabel}>掌握率</Text>
              </View>
            </View>
          </View>

          {/* 录入入口 */}
          <View className={styles.entryRow}>
            <View className={classnames(styles.entryCard, styles.entryCamera)} onClick={() => goAdd('camera')}>
              <Text className={styles.entryIcon}>📷</Text>
              <Text className={styles.entryTitle}>拍照录入</Text>
              <Text className={styles.entryDesc}>AI 自动识别题目</Text>
            </View>
            <View className={classnames(styles.entryCard, styles.entryManual)} onClick={() => goAdd('manual')}>
              <Text className={styles.entryIcon}>✏️</Text>
              <Text className={styles.entryTitle}>手动录入</Text>
              <Text className={styles.entryDesc}>自己填写题目</Text>
            </View>
          </View>

          {/* 待复习列表 */}
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>待复习</Text>
            {stats.pending > 0 ? (
              <Text className={styles.sectionMore} onClick={goMistakes}>
                查看全部 ›
              </Text>
            ) : null}
          </View>

          {loading && list.length === 0 ? (
            <EmptyState icon='⏳' text='加载中...' />
          ) : pendingList.length === 0 ? (
            <EmptyState
              icon='🎉'
              text='太棒了，没有待复习的错题'
              hint='去录入一道新错题吧'
              actionText='去录入'
              onAction={() => goAdd('camera')}
            />
          ) : (
            pendingList.map((m) => <MistakeCard key={m.id} mistake={m} onClick={goDetail} />)
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default HomePage
