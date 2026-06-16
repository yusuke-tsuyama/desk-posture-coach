/**
 * usePostureScore.ts
 * 姿勢スコアの管理・警告タイマー・キャリブレーションを担うカスタムフック
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  computeBaseline,
  evaluatePosture,
  movingAverage,
  type Point,
  type PostureBaseline,
  type PostureResult,
} from '../utils/posture'
import { saveBaseline, loadBaseline } from '../utils/storage'
import { startWarningBeep, stopWarningBeep } from '../utils/audio'

interface UsePostureScoreOptions {
  soundEnabled: boolean
}

interface UsePostureScoreReturn {
  result: PostureResult | null
  smoothedScore: number
  baseline: PostureBaseline | null
  calibrating: boolean
  calibrationCountdown: number
  isWarning: boolean
  startCalibration: () => void
  processPose: (landmarks: Point[]) => void
  resetBaseline: () => void
}

const WARNING_SCORE_THRESHOLD = 70
const WARNING_DURATION_MS = 2000
const SCORE_HISTORY_SIZE = 30

export const usePostureScore = ({
  soundEnabled,
}: UsePostureScoreOptions): UsePostureScoreReturn => {
  const [result, setResult] = useState<PostureResult | null>(null)
  const [smoothedScore, setSmoothedScore] = useState(100)
  const [baseline, setBaseline] = useState<PostureBaseline | null>(
    () => loadBaseline(),
  )
  const [calibrating, setCalibrating] = useState(false)
  const [calibrationCountdown, setCalibrationCountdown] = useState(3)
  const [isWarning, setIsWarning] = useState(false)

  // スコア履歴 (移動平均用)
  const scoreHistoryRef = useRef<number[]>([])
  // 悪姿勢継続開始時刻
  const badPostureStartRef = useRef<number | null>(null)
  // 最後に警告を鳴らした時刻
  // キャリブレーション用ランドマーク収集
  const baselineRef = useRef(baseline)
  const calibFramesRef = useRef<Point[][]>([])
  const calibTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const calibratingRef = useRef(false)
  useEffect(() => { baselineRef.current = baseline }, [baseline])

  /** ポーズ処理のメインロジック */
  const processPose = useCallback(
    (landmarks: Point[]) => {
      if (!baselineRef.current || landmarks.length === 0) {
        // フレームアウト時はスコアをリセット、警告音停止
        stopWarningBeep()
        setIsWarning(false)
        badPostureStartRef.current = null
        return
      }

      const res = evaluatePosture(landmarks, baselineRef.current)
      setResult(res)

      // 移動平均
      scoreHistoryRef.current.push(res.score)
      if (scoreHistoryRef.current.length > SCORE_HISTORY_SIZE) {
        scoreHistoryRef.current.shift()
      }
      const avg = movingAverage(scoreHistoryRef.current)
      setSmoothedScore(avg)

      // 警告ロジック
      const now = Date.now()
      if (avg < WARNING_SCORE_THRESHOLD) {
        if (badPostureStartRef.current === null) {
          badPostureStartRef.current = now
        } else {
          const elapsed = now - badPostureStartRef.current
          if (elapsed >= WARNING_DURATION_MS) {
            setIsWarning(true)
            // 30秒に1回警告音を鳴らす
            if (soundEnabled) {
              startWarningBeep()
            }
          }
        }
      } else {
        badPostureStartRef.current = null
        setIsWarning(false)
        stopWarningBeep()
      }
    },
    [baseline, soundEnabled],
  )

  /** キャリブレーション開始 */
  const startCalibration = useCallback(() => {
    calibFramesRef.current = []
    setCalibrating(true)
    calibratingRef.current = true
    setCalibrationCountdown(3)

    let count = 3
    calibTimerRef.current = setInterval(() => {
      count -= 1
      setCalibrationCountdown(count)
      if (count <= 0) {
        clearInterval(calibTimerRef.current!)
        calibTimerRef.current = null
        // 収集したフレームから baseline を計算
        const bl = computeBaseline(calibFramesRef.current)
        if (bl) {
          setBaseline(bl)
          saveBaseline(bl)
        }
        calibratingRef.current = false
        setCalibrating(false)
      }
    }, 1000)
  }, [])

  /** キャリブレーション中のランドマーク収集 */
  const processPoseWithCalib = useCallback(
    (landmarks: Point[]) => {
      if (calibratingRef.current && landmarks.length > 0) {
        calibFramesRef.current.push([...landmarks])
      }
      processPose(landmarks)
    },
    [processPose],
  )

  // アンマウント時タイマー解除
  useEffect(() => {
    return () => {
      if (calibTimerRef.current) clearInterval(calibTimerRef.current)
    }
  }, [])

  const resetBaseline = useCallback(() => {
    setBaseline(null)
    setResult(null)
    stopWarningBeep()
    setIsWarning(false)
    badPostureStartRef.current = null
  }, [])

  return {
    result,
    smoothedScore,
    baseline,
    calibrating,
    calibrationCountdown,
    isWarning,
    startCalibration,
    processPose: processPoseWithCalib,
    resetBaseline,
  }
}
