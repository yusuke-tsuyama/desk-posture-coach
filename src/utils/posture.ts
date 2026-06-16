/**
 * posture.ts
 * 姿勢判定ユーティリティ（正面カメラ対応版）
 * キャリブレーション差分ベースで前屈み・猫背・傾きを検知
 */

export const LM = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  RIGHT_EYE: 5,
  RIGHT_EYE_INNER: 4,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
} as const

export interface Point {
  x: number
  y: number
  z: number
  visibility?: number
}

export interface PostureBaseline {
  // 顔系（必須）
  noseY: number
  noseX: number
  earCenterY: number
  earCenterX: number
  leftEarY: number
  rightEarY: number
  leftEarX: number
  rightEarX: number
  /** 両耳の距離（前後距離の代理指標） */
  earSpan: number
  /** 鼻Y - 耳中心Y（頭の前後傾き用） */
  noseToeEarDeltaY: number
  /** 鼻X - 耳中心X */
  noseToEarDeltaX: number
  // 肩系（任意）
  hasShoulder: boolean
  leftShoulderY: number
  rightShoulderY: number
  leftShoulderX: number
  rightShoulderX: number
  /** 肩幅（猫背の代理指標） */
  shoulderWidth: number
  earToShoulderDeltaY: number
  noseToShoulderDeltaX: number
  noseToShoulderDeltaY: number
}

export interface PostureDeduction {
  headForward: number   // 前屈み（顔の接近）
  headTilt: number      // 頭の左右傾き
  shoulderTilt: number  // 肩の左右差
  shoulderShrug: number // 猫背（肩幅の縮み）
  instability: number
}

export interface PostureResult {
  score: number
  deduction: PostureDeduction
  advices: string[]
  status: '良い姿勢' | '少し崩れています' | '猫背気味です' | '休憩しましょう'
  landmarkVisible: boolean
  mode: 'face' | 'full'
}

const midpoint = (a: Point, b: Point): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
  z: (a.z + b.z) / 2,
})

const getLandmark = (landmarks: Point[], idx: number, threshold = 0.3): Point | undefined => {
  const lm = landmarks[idx]
  if (!lm) return undefined
  if ((lm.visibility ?? 1) < threshold) return undefined
  return lm
}

const dist2d = (a: Point, b: Point): number =>
  Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)

const extractKey = (landmarks: Point[]): PostureBaseline | undefined => {
  const nose = getLandmark(landmarks, LM.NOSE)
  const leftEar = getLandmark(landmarks, LM.LEFT_EAR)
  const rightEar = getLandmark(landmarks, LM.RIGHT_EAR)
  if (!nose || !leftEar || !rightEar) return undefined

  const earCenter = midpoint(leftEar, rightEar)
  const earSpan = dist2d(leftEar, rightEar)

  const leftShoulder = getLandmark(landmarks, LM.LEFT_SHOULDER)
  const rightShoulder = getLandmark(landmarks, LM.RIGHT_SHOULDER)
  const hasShoulder = !!(leftShoulder && rightShoulder)
  const shoulderCenter = hasShoulder ? midpoint(leftShoulder!, rightShoulder!) : earCenter

  return {
    noseY: nose.y,
    noseX: nose.x,
    earCenterY: earCenter.y,
    earCenterX: earCenter.x,
    leftEarY: leftEar.y,
    rightEarY: rightEar.y,
    leftEarX: leftEar.x,
    rightEarX: rightEar.x,
    earSpan,
    noseToeEarDeltaY: nose.y - earCenter.y,
    noseToEarDeltaX: nose.x - earCenter.x,
    hasShoulder,
    leftShoulderY: leftShoulder?.y ?? 0,
    rightShoulderY: rightShoulder?.y ?? 0,
    leftShoulderX: leftShoulder?.x ?? 0,
    rightShoulderX: rightShoulder?.x ?? 0,
    shoulderWidth: hasShoulder ? dist2d(leftShoulder!, rightShoulder!) : 0,
    earToShoulderDeltaY: earCenter.y - shoulderCenter.y,
    noseToShoulderDeltaX: nose.x - shoulderCenter.x,
    noseToShoulderDeltaY: nose.y - shoulderCenter.y,
  }
}

export const computeBaseline = (frames: Point[][]): PostureBaseline | undefined => {
  const keys = frames.map(extractKey).filter((k): k is PostureBaseline => k !== undefined)
  if (keys.length === 0) return undefined
  const n = keys.length
  const sum = (fn: (k: PostureBaseline) => number) =>
    keys.reduce((acc, k) => acc + fn(k), 0) / n

  return {
    noseY: sum((k) => k.noseY),
    noseX: sum((k) => k.noseX),
    earCenterY: sum((k) => k.earCenterY),
    earCenterX: sum((k) => k.earCenterX),
    leftEarY: sum((k) => k.leftEarY),
    rightEarY: sum((k) => k.rightEarY),
    leftEarX: sum((k) => k.leftEarX),
    rightEarX: sum((k) => k.rightEarX),
    earSpan: sum((k) => k.earSpan),
    noseToeEarDeltaY: sum((k) => k.noseToeEarDeltaY),
    noseToEarDeltaX: sum((k) => k.noseToEarDeltaX),
    hasShoulder: keys.some((k) => k.hasShoulder),
    leftShoulderY: sum((k) => k.leftShoulderY),
    rightShoulderY: sum((k) => k.rightShoulderY),
    leftShoulderX: sum((k) => k.leftShoulderX),
    rightShoulderX: sum((k) => k.rightShoulderX),
    shoulderWidth: sum((k) => k.shoulderWidth),
    earToShoulderDeltaY: sum((k) => k.earToShoulderDeltaY),
    noseToShoulderDeltaX: sum((k) => k.noseToShoulderDeltaX),
    noseToShoulderDeltaY: sum((k) => k.noseToShoulderDeltaY),
  }
}

export const evaluatePosture = (
  landmarks: Point[],
  baseline: PostureBaseline,
): PostureResult => {
  const nose = getLandmark(landmarks, LM.NOSE)
  const leftEar = getLandmark(landmarks, LM.LEFT_EAR)
  const rightEar = getLandmark(landmarks, LM.RIGHT_EAR)

  if (!nose || !leftEar || !rightEar) {
    return {
      score: 100,
      deduction: { headForward: 0, headTilt: 0, shoulderTilt: 0, shoulderShrug: 0, instability: 10 },
      advices: ['顔がカメラに映るよう調整してください'],
      status: '少し崩れています',
      landmarkVisible: false,
      mode: 'face',
    }
  }

  const earSpan = dist2d(leftEar, rightEar)
  const scale = baseline.earSpan > 0.01 ? baseline.earSpan : earSpan

  // --- 1. 前屈み（顔の接近）最大35点 ---
  // earSpanがベースラインより大きい＝顔が近づいている
  const earSpanDelta = (earSpan - baseline.earSpan) / scale
  // 鼻のY座標がベースラインより下がる＝前屈みで目線が下がる
  const noseYDelta = (nose.y - baseline.noseY) / scale
  const headForward = Math.min(35, Math.max(0, earSpanDelta * 120) + Math.max(0, noseYDelta * 80))

  // --- 2. 頭の左右傾き 最大20点 ---
  const earTiltCurrent = Math.abs(leftEar.y - rightEar.y)
  const earTiltBaseline = Math.abs(baseline.leftEarY - baseline.rightEarY)
  const headTiltDelta = (earTiltCurrent - earTiltBaseline) / scale
  const headTilt = Math.min(20, Math.max(0, headTiltDelta * 150))

  // --- 3. 肩の左右差・猫背 最大30点（肩が映っている場合のみ）---
  const leftShoulder = getLandmark(landmarks, LM.LEFT_SHOULDER)
  const rightShoulder = getLandmark(landmarks, LM.RIGHT_SHOULDER)
  let shoulderTilt = 0
  let shoulderShrug = 0

  if (leftShoulder && rightShoulder && baseline.hasShoulder) {
    const shoulderScale = baseline.shoulderWidth > 0.01 ? baseline.shoulderWidth : scale

    // 肩の左右差
    const shoulderTiltCurrent = Math.abs(leftShoulder.y - rightShoulder.y)
    const shoulderTiltBase = Math.abs(baseline.leftShoulderY - baseline.rightShoulderY)
    shoulderTilt = Math.min(20, Math.max(0, (shoulderTiltCurrent - shoulderTiltBase) / shoulderScale * 200))

    // 猫背：肩幅がベースラインより縮む＝肩が前に出ている
    const shoulderWidth = dist2d(leftShoulder, rightShoulder)
    const shoulderWidthDelta = (baseline.shoulderWidth - shoulderWidth) / shoulderScale
    shoulderShrug = Math.min(15, Math.max(0, shoulderWidthDelta * 150))
  }

  const totalDeduction = headForward + headTilt + shoulderTilt + shoulderShrug
  const score = Math.max(0, Math.round(100 - totalDeduction))

  const advices: string[] = []
  if (headForward > 12) advices.push('顔が近づいています。背筋を伸ばして画面から離れましょう')
  if (headForward > 25) advices.push('かなり前屈みです。椅子に深く座り直しましょう')
  if (headTilt > 8) advices.push('頭が傾いています。首をまっすぐにしましょう')
  if (shoulderTilt > 8) advices.push('左右の肩の高さがズレています')
  if (shoulderShrug > 6) advices.push('肩が前に出ています。胸を張って肩甲骨を寄せましょう')

  let status: PostureResult['status']
  if (score >= 85) status = '良い姿勢'
  else if (score >= 70) status = '少し崩れています'
  else if (score >= 50) status = '猫背気味です'
  else status = '休憩しましょう'

  const mode = leftShoulder && rightShoulder ? 'full' : 'face'

  return {
    score,
    deduction: { headForward, headTilt, shoulderTilt, shoulderShrug, instability: 0 },
    advices,
    status,
    landmarkVisible: true,
    mode,
  }
}

export const movingAverage = (scores: number[], window = 10): number => {
  if (scores.length === 0) return 100
  const slice = scores.slice(-window)
  return Math.round(slice.reduce((a, b) => a + b, 0) / slice.length)
}
