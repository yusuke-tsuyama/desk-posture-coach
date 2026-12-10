/**
 * App.tsx
 * アプリのルートコンポーネント
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import SplashScreen from './components/SplashScreen'
import TermsScreen from './components/TermsScreen'
import GuideScreen from './components/GuideScreen'
import CameraView from './components/CameraView'
import ScorePanel from './components/ScorePanel'
import Controls from './components/Controls'
import { usePoseDetection } from './hooks/usePoseDetection'
import { stopWarningBeep } from './utils/audio'
import { usePostureScore } from './hooks/usePostureScore'
import type { Point } from './utils/posture'
const logoUrl = '/app_logo.png'

const AGREED_KEY = 'posture_coach_agreed'

type Screen = 'splash' | 'terms' | 'guide1' | 'guide2' | 'main'

function App() {
  const hasAgreed = localStorage.getItem(AGREED_KEY) === 'true'
  const [screen, setScreen] = useState<Screen>('splash')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showLandmarks, setShowLandmarks] = useState(true)

  const videoRef = useRef<HTMLVideoElement>(null!) as React.RefObject<HTMLVideoElement>
  const canvasRef = useRef<HTMLCanvasElement>(null!) as React.RefObject<HTMLCanvasElement>

  const {
    result,
    smoothedScore,
    baseline,
    calibrating,
    calibrationCountdown,
    isWarning,
    startCalibration,
    processPose,
    resetBaseline,
  } = usePostureScore({ soundEnabled })

  const handleLandmarks = useCallback(
    (landmarks: Point[]) => processPose(landmarks),
    [processPose],
  )

  const handlePresenceChange = useCallback((present: boolean) => {
    if (!present) stopWarningBeep()
  }, [])

  const { status, errorMessage, fps, startCamera, stopCamera } = usePoseDetection({
    videoRef,
    canvasRef,
    showLandmarks,
    onLandmarks: handleLandmarks,
    currentScore: smoothedScore,
    onPresenceChange: handlePresenceChange,
  })

  // スプラッシュ: 4秒後に自動遷移
  useEffect(() => {
    if (screen !== 'splash') return
    const timer = setTimeout(() => {
      setScreen(hasAgreed ? 'main' : 'terms')
    }, 4000)
    return () => clearTimeout(timer)
  }, [screen, hasAgreed])

  // 節電: タブが非表示になったらカメラを自動停止
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && status === 'running') {
        stopCamera()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [status, stopCamera])

  const handleAgree = useCallback(() => {
    localStorage.setItem(AGREED_KEY, 'true')
    setScreen('guide1')
  }, [])

  const handleShowGuide = useCallback(() => setScreen('guide1'), [])

  if (screen === 'splash') return <SplashScreen />
  if (screen === 'terms') return <TermsScreen onAgree={handleAgree} />
  if (screen === 'guide1') return <GuideScreen page={1} onNext={() => setScreen('guide2')} />
  if (screen === 'guide2') return <GuideScreen page={2} onNext={() => setScreen('main')} />

  return (
    <div className="app">
      <header className="app-header">
        <img src={logoUrl} alt="デスク姿勢コーチ" className="app-logo" />
        <div className="app-header-text">
          <h1 className="app-title">デスク姿勢コーチ</h1>
          <p className="app-company">provided by YUSUKE TSUYAMA</p>
        </div>
      </header>

      <main className="app-main">
        <section className="camera-section" aria-label="カメラ映像">
          <CameraView
            videoRef={videoRef}
            canvasRef={canvasRef}
            status={status}
            errorMessage={errorMessage}
            calibrating={calibrating}
            calibrationCountdown={calibrationCountdown}
            isWarning={isWarning}
          />
          <div className="camera-controls">
            <Controls
              status={status}
              soundEnabled={soundEnabled}
              showLandmarks={showLandmarks}
              calibrating={calibrating}
              onStartCamera={startCamera}
              onStopCamera={stopCamera}
              onCalibrate={() => { resetBaseline(); startCalibration() }}
              onToggleSound={() => setSoundEnabled((v) => !v)}
              onToggleLandmarks={() => setShowLandmarks((v) => !v)}
              onShowGuide={handleShowGuide}
              baseline={!!baseline}
            />
          </div>
        </section>

        <section className="score-section" aria-label="姿勢スコア">
          <ScorePanel
            score={smoothedScore}
            result={result}
            baseline={baseline}
            isRunning={status === 'running'}
            calibrating={calibrating}
            calibrationCountdown={calibrationCountdown}
          />
        </section>
      </main>

      <footer className="app-footer">
        <p>🔒 カメラ映像は端末内でのみ処理されます。画像や動画は保存・送信されません。</p>
        {status === 'running' && (
          <p className="app-footer-fps">検出レート: {fps}fps（良い姿勢ほど省電力）</p>
        )}
        <p className="app-footer-contact">
          本アプリの不具合が発生した場合、運営者（YUSUKE TSUYAMA）<a href="mailto:la-promenade@hotmail.co.jp">la-promenade@hotmail.co.jp</a> へお問い合わせください。
        </p>
      </footer>
    </div>
  )
}

export default App
