/**
 * audio.ts
 * Web Audio API を使ったビープ音ユーティリティ
 * 外部音声ファイルは使用しない
 */

let audioCtx: AudioContext | null = null

/** AudioContext を遅延初期化する */
const getAudioContext = (): AudioContext => {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

/**
 * 短いビープ音を鳴らす
 * @param frequency 周波数 (Hz), デフォルト 440
 * @param duration  鳴らす時間 (ms), デフォルト 300
 * @param volume    音量 0〜1, デフォルト 0.3
 */
export const playBeep = (
  frequency = 440,
  duration = 300,
  volume = 0.3,
): void => {
  try {
    const ctx = getAudioContext()
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime)

    // フェードアウトで自然に終わらせる
    gainNode.gain.setValueAtTime(volume, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + duration / 1000,
    )

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + duration / 1000)
  } catch (err) {
    console.warn('ビープ音の再生に失敗しました:', err)
  }
}

let warningInterval: ReturnType<typeof setInterval> | null = null

/**
 * 警告音を鳴らし続ける
 */
export const startWarningBeep = (): void => {
  if (warningInterval) return
  const beep = () => {
    playBeep(520, 150, 0.2)
    setTimeout(() => playBeep(440, 150, 0.15), 200)
  }
  beep()
  warningInterval = setInterval(beep, 800)
}

/**
 * 警告音を止める
 */
export const stopWarningBeep = (): void => {
  if (warningInterval) {
    clearInterval(warningInterval)
    warningInterval = null
  }
}

/**
 * 警告用の2音ビープを鳴らす（後方互換）
 */
export const playWarningBeep = (): void => {
  playBeep(520, 200, 0.25)
  setTimeout(() => playBeep(440, 250, 0.2), 250)
}
