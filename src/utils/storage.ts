/**
 * storage.ts
 * localStorage を使った baseline の永続化
 */

import type { PostureBaseline } from './posture'

const STORAGE_KEY = 'posture_coach_baseline'

/** baseline を localStorage に保存する */
export const saveBaseline = (baseline: PostureBaseline): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(baseline))
  } catch (err) {
    console.warn('baseline の保存に失敗しました:', err)
  }
}

/** baseline を localStorage から読み込む */
export const loadBaseline = (): PostureBaseline | null => {
  try {
    const json = localStorage.getItem(STORAGE_KEY)
    if (!json) return null
    return JSON.parse(json) as PostureBaseline
  } catch (err) {
    console.warn('baseline の読み込みに失敗しました:', err)
    return null
  }
}

/** baseline を削除する */
export const clearBaseline = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (err) {
    console.warn('baseline の削除に失敗しました:', err)
  }
}
