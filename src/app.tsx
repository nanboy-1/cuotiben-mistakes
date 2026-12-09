import { useEffect } from 'react'
import { useDidShow, useDidHide } from '@tarojs/taro'
import Taro from '@tarojs/taro'
import { ensureCloudInit } from '@/services/cloud'
import { useMistakeStore } from '@/store/mistakeStore'
import './app.scss'

function App(props) {
  useEffect(() => {
    // 云开发初始化下沉到调用前，此处仅预加载错题数据
    if (process.env.TARO_ENV === 'weapp') {
      try {
        ensureCloudInit()
      } catch (e) {
        console.error('[App] cloud init error', e)
      }
    }
    // 预热全局数据（失败不阻塞，页面会各自兜底）
    useMistakeStore.getState().load().catch((e) => {
      console.error('[App] preload mistakes error', e)
    })
  }, [])

  useDidShow(() => {})
  useDidHide(() => {})

  return props.children
}

export default App
