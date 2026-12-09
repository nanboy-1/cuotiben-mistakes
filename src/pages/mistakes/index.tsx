import React, { useMemo, useState } from 'react'
import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { useDidShow, usePullDownRefresh } from '@tarojs/taro'
import classnames from 'classnames'
import { useMistakeStore } from '@/store/mistakeStore'
import { SUBJECTS, STATUS_LABEL } from '@/constants'
import MistakeCard from '@/components/MistakeCard'
import EmptyState from '@/components/EmptyState'
import type { Mistake, MistakeStatus } from '@/types/mistake'
import styles from './index.module.scss'

type SubjectFilter = '全部' | (typeof SUBJECTS)[number]
type StatusFilter = '全部' | MistakeStatus

const MistakesPage: React.FC = () => {
  const { list, load } = useMistakeStore()
  const [keyword, setKeyword] = useState('')
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('全部')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('全部')

  useDidShow(() => {
    load().catch((e) => console.error('[Mistakes] load error', e))
  })

  usePullDownRefresh(() => {
    load()
      .catch((e) => console.error('[Mistakes] refresh error', e))
      .finally(() => {
        try {
          Taro.stopPullDownRefresh()
        } catch (e) {
          console.error('[Mistakes] stopPullDownRefresh error', e)
        }
      })
  })

  const subjectOptions: SubjectFilter[] = ['全部', ...SUBJECTS]
  const statusOptions: StatusFilter[] = ['全部', 'pending', 'mastered']

  const filtered = useMemo(() => {
    const k = keyword.trim().toLowerCase()
    return list.filter((m) => {
      if (subjectFilter !== '全部' && m.subject !== subjectFilter) return false
      if (statusFilter !== '全部' && m.status !== statusFilter) return false
      if (k) {
        const hay = `${m.content} ${m.answer} ${m.wrongAnswer} ${m.knowledgePoint} ${m.remark}`.toLowerCase()
        if (!hay.includes(k)) return false
      }
      return true
    })
  }, [list, keyword, subjectFilter, statusFilter])

  const goDetail = (m: Mistake) => {
    Taro.navigateTo({ url: `/pages/detail/index?id=${m.id}` })
  }

  const goAdd = () => {
    Taro.navigateTo({ url: '/pages/add/index?from=manual' })
  }

  return (
    <View className={styles.page}>
      {/* 搜索 */}
      <View className={styles.searchWrap}>
        <View className={styles.searchBox}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.searchInput}
            placeholder='搜索题目、答案、知识点'
            value={keyword}
            onInput={(e) => setKeyword(e.detail.value)}
            confirmType='search'
          />
        </View>
      </View>

      {/* 筛选 */}
      <ScrollView scrollX className={styles.filterScroll}>
        <View className={styles.filterRow}>
          {subjectOptions.map((s) => (
            <Text
              key={`sub_${s}`}
              className={classnames(styles.chip, subjectFilter === s && styles.chipActive)}
              onClick={() => setSubjectFilter(s)}
            >
              {s}
            </Text>
          ))}
        </View>
      </ScrollView>
      <ScrollView scrollX className={styles.filterScroll}>
        <View className={styles.filterRow}>
          {statusOptions.map((s) => (
            <Text
              key={`st_${s}`}
              className={classnames(styles.chip, styles.chipStatus, statusFilter === s && styles.chipActive)}
              onClick={() => setStatusFilter(s)}
            >
              {s === '全部' ? '全部状态' : STATUS_LABEL[s]}
            </Text>
          ))}
        </View>
      </ScrollView>

      <ScrollView scrollY className={styles.listScroll}>
        <View className={styles.list}>
          {filtered.length === 0 ? (
            <EmptyState
              icon='🔍'
              text={keyword || subjectFilter !== '全部' || statusFilter !== '全部' ? '没有匹配的错题' : '还没有错题'}
              hint={keyword || subjectFilter !== '全部' || statusFilter !== '全部' ? '换个关键词或筛选条件试试' : '点击右下角 + 录入第一道错题'}
              actionText='去录入'
              onAction={goAdd}
            />
          ) : (
            filtered.map((m) => <MistakeCard key={m.id} mistake={m} onClick={goDetail} />)
          )}
        </View>
      </ScrollView>

      {/* 悬浮新增按钮 */}
      <View
        className={classnames(styles.fab, process.env.TARO_ENV === 'h5' && styles.fabH5)}
        onClick={goAdd}
      >
        <Text className={styles.fabIcon}>+</Text>
      </View>
    </View>
  )
}

export default MistakesPage
