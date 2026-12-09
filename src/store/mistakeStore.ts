import { create } from 'zustand'
import type { Mistake, MistakeInput } from '@/types/mistake'
import * as mistakeService from '@/services/mistake'

interface MistakeState {
  list: Mistake[]
  loading: boolean
  error: string | null
  load: () => Promise<void>
  add: (input: MistakeInput) => Promise<Mistake>
  update: (m: Mistake) => Promise<void>
  remove: (id: string) => Promise<void>
  getById: (id: string) => Mistake | undefined
}

export const useMistakeStore = create<MistakeState>((set, get) => ({
  list: [],
  loading: false,
  error: null,
  async load() {
    set({ loading: true, error: null })
    try {
      const list = await mistakeService.fetchMistakes()
      set({ list, loading: false })
    } catch (e: any) {
      set({ loading: false, error: e?.message || '加载失败' })
    }
  },
  async add(input) {
    const m = await mistakeService.addMistake(input)
    set((s) => ({ list: [m, ...s.list.filter((x) => x.id !== m.id)] }))
    return m
  },
  async update(m) {
    await mistakeService.updateMistake(m)
    set((s) => ({ list: s.list.map((x) => (x.id === m.id ? m : x)) }))
  },
  async remove(id) {
    await mistakeService.deleteMistake(id)
    set((s) => ({ list: s.list.filter((x) => x.id !== id) }))
  },
  getById(id) {
    return get().list.find((m) => m.id === id)
  }
}))
