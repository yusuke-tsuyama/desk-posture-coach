/**
 * usePoseDetection.ts
 * MediaPipe PoseLandmarker を使ってカメラ映像から姿勢ランドマークを取得するカスタムフック
 *
 * 節電対策:
 *  - 姿勢が良い(score >= 85)とき → 5fps に落とす
 *  - 姿勢が悪い(score < 70)とき  → 15fps で監視強化
 *  - 通常時                        → 10fps
 *  - requestAnimationFrame の毎フレーム処理をやめ setInterval ベースに変更
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  PoseLandmarker,
  FilesetResolver,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision'
import type { Point } from '../utils/posture'

export type CameraStatus =
  | 'idle'
  | 'initializing'
  | 'running'
  | 'stopped'
  | 'error'
  | 'permission_denied'

interface UsePoseDetectionOptions {
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  showLandmarks: boolean
  onLandmarks: (landmarks: Point[]) => void
  /** 直近のスコア（フレームレート調整に使用）*/
  currentScore?: number
  /** 離席/復帰コールバック */
  onPresenceChange?: (present: boolean) => void
}

interface UsePoseDetectionReturn {
  status: CameraStatus
  errorMessage: string
  fps: number
  startCamera: () => Promise<void>
  stopCamera: () => void
}

/** fps に応じたインターバル(ms) */
const scoreToInterval = (score: number): number => {
  if (score >= 85) return 200  //  5fps — 良い姿勢は低頻度でOK
  if (score < 70)  return  67  // 15fps — 悪い姿勢は細かく監視
  return 100                   // 10fps — 通常
}

/** ランドマークをキャンバスに描画する */
const drawLandmarks = (
  ctx: CanvasRenderingContext2D,
  landmarks: NormalizedLandmark[],
  width: number,
  height: number,
) => {
  const connections: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 7],
    [0, 4], [4, 5], [5, 6], [6, 8],
    [9, 10],
    [11, 12], [11, 13], [13, 15],
    [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24],
  ]

  ctx.strokeStyle = 'rgba(0, 200, 100, 0.8)'
  ctx.lineWidth = 2

  for (const [a, b] of connections) {
    const la = landmarks[a]
    const lb = landmarks[b]
    if (!la || !lb) continue
    if ((la.visibility ?? 1) < 0.4 || (lb.visibility ?? 1) < 0.4) continue
    ctx.beginPath()
    ctx.moveTo(la.x * width, la.y * height)
    ctx.lineTo(lb.x * width, lb.y * height)
    ctx.stroke()
  }

  for (const lm of landmarks) {
    if ((lm.visibility ?? 1) < 0.4) continue
    ctx.fillStyle = 'rgba(255, 100, 50, 0.9)'
    ctx.beginPath()
    ctx.arc(lm.x * width, lm.y * height, 4, 0, Math.PI * 2)
    ctx.fill()
  }
}

export const usePoseDetection = ({
  videoRef,
  canvasRef,
  showLandmarks,
  onLandmarks,
  currentScore = 100,
  onPresenceChange,
}: UsePoseDetectionOptions): UsePoseDetectionReturn => {
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [fps, setFps] = useState(10)

  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isRunningRef = useRef(false)
  const noFaceCountRef = useRef(0)
  const pausedForAbsenceRef = useRef(false)
  const currentScoreRef = useRef(currentScore)
  const onPresenceChangeRef = useRef(onPresenceChange)

  // currentScore の最新値を ref に同期
  useEffect(() => { currentScoreRef.current = currentScore }, [currentScore])
  useEffect(() => { onPresenceChangeRef.current = onPresenceChange }, [onPresenceChange])

  /** MediaPipe 初期化（GPU失敗時はCPUへ自動フォールバック） */
  const initPoseLandmarker = useCallback(async () => {
    if (poseLandmarkerRef.current) return

    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm',
    )

    const modelAssetPath =
      'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

    const commonOptions = {
      runningMode: 'VIDEO' as const,
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    }

    // まず GPU で試みる
    try {
      poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: 'GPU' },
        ...commonOptions,
      })
    } catch {
      // GPU が使えない環境（Windows + 一部GPU）は CPU にフォールバック
      console.warn('GPU delegate failed, falling back to CPU')
      poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: 'CPU' },
        ...commonOptions,
      })
    }
  }, [])

  /** 1フレーム処理 */
  const processFrame = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const landmarker = poseLandmarkerRef.current
    if (!video || !canvas || !landmarker || !isRunningRef.current) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const results = landmarker.detectForVideo(video, performance.now())
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (results.landmarks && results.landmarks.length > 0) {
      const lms = results.landmarks[0]
      if (showLandmarks) drawLandmarks(ctx, lms, canvas.width, canvas.height)
      onLandmarks(lms.map((lm) => ({ x: lm.x, y: lm.y, z: lm.z, visibility: lm.visibility })))
      // 顔が戻ったら一時停止解除
      if (pausedForAbsenceRef.current) {
        pausedForAbsenceRef.current = false
        onPresenceChangeRef.current?.(true)
      }
      noFaceCountRef.current = 0
    } else {
      onLandmarks([])
      noFaceCountRef.current += 1
      // 30フレーム（約3秒）顔が映らなければ離席とみなす
      if (noFaceCountRef.current >= 30 && !pausedForAbsenceRef.current) {
        pausedForAbsenceRef.current = true
        onPresenceChangeRef.current?.(false)
      }
    }
  }, [videoRef, canvasRef, showLandmarks, onLandmarks])

  /** スコアに応じてインターバルを動的調整するループ */
  const startLoop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)

    const tick = () => {
      if (!isRunningRef.current) return
      processFrame()

      // スコアが変わったらインターバルを張り直す
      const newInterval = scoreToInterval(currentScoreRef.current)
      const newFps = Math.round(1000 / newInterval)
      setFps(newFps)

      if (intervalRef.current) clearInterval(intervalRef.current)
      intervalRef.current = setInterval(tick, newInterval)
    }

    const initInterval = scoreToInterval(currentScoreRef.current)
    intervalRef.current = setInterval(tick, initInterval)
    setFps(Math.round(1000 / initInterval))
  }, [processFrame])

  const startCamera = useCallback(async () => {
    setStatus('initializing')
    setErrorMessage('')
    try {
      await initPoseLandmarker()
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      })
      streamRef.current = stream
      const video = videoRef.current
      if (!video) throw new Error('video element not found')
      video.srcObject = stream
      await video.play()
      isRunningRef.current = true
      setStatus('running')
      startLoop()
    } catch (err) {
      isRunningRef.current = false
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setStatus('permission_denied')
        setErrorMessage('カメラへのアクセスが拒否されました。ブラウザの設定からカメラ権限を許可してください。')
      } else {
        setStatus('error')
        setErrorMessage(`カメラの起動に失敗しました: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }, [initPoseLandmarker, videoRef, startLoop])

  const stopCamera = useCallback(() => {
    isRunningRef.current = false
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    const video = videoRef.current
    if (video) video.srcObject = null
    setStatus('stopped')
    onLandmarks([])
  }, [videoRef, onLandmarks])

  useEffect(() => {
    return () => {
      isRunningRef.current = false
      if (intervalRef.current) clearInterval(intervalRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
      poseLandmarkerRef.current?.close()
    }
  }, [])

  return { status, errorMessage, fps, startCamera, stopCamera }
}
