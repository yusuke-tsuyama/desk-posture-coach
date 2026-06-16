/**
 * CameraView.tsx
 * カメラ映像とランドマーク描画キャンバスを重ねて表示するコンポーネント
 */

import React from 'react'
import type { CameraStatus } from '../hooks/usePoseDetection'

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  status: CameraStatus
  errorMessage: string
  calibrating: boolean
  calibrationCountdown: number
  isWarning: boolean
}

const statusMessages: Partial<Record<CameraStatus, string>> = {
  idle: 'カメラを起動してください',
  initializing: 'カメラを初期化中...',
  stopped: 'カメラを停止しています',
}

const CameraView: React.FC<CameraViewProps> = ({
  videoRef,
  canvasRef,
  status,
  errorMessage,
  calibrating,
  calibrationCountdown,
  isWarning,
}) => {
  const showOverlay = status !== 'running'
  const showVideo = status === 'running' || status === 'initializing'

  return (
    <div className={`camera-container ${isWarning ? 'camera-warning' : ''}`}>
      {/* カメラ映像 */}
      <video
        ref={videoRef}
        className="camera-video"
        playsInline
        muted
        style={{ display: showVideo ? 'block' : 'none', transform: 'scaleX(-1) scale(1.05)', filter: 'blur(8px)' }}
        aria-label="カメラ映像"
      />

      {/* ランドマーク描画レイヤー */}
      <canvas
        ref={canvasRef}
        className="camera-canvas"
        style={{ display: showVideo ? 'block' : 'none', transform: 'scaleX(-1)' }}
        aria-hidden="true"
      />

      {/* オーバーレイ (カメラ停止中など) */}
      {showOverlay && (
        <div className="camera-overlay">
          {status === 'permission_denied' ? (
            <div className="camera-error">
              <span className="camera-error-icon">🔒</span>
              <p>{errorMessage}</p>
              <p className="camera-error-hint">
                ブラウザのアドレスバー横のカメラアイコンから許可してください。
              </p>
            </div>
          ) : status === 'error' ? (
            <div className="camera-error">
              <span className="camera-error-icon">⚠️</span>
              <p>{errorMessage}</p>
            </div>
          ) : (
            <div className="camera-placeholder">
              <span className="camera-placeholder-icon">📷</span>
              <p>{statusMessages[status] ?? ''}</p>
            </div>
          )}
        </div>
      )}

      {/* キャリブレーション カウントダウン */}
      {calibrating && (
        <div className="calibration-overlay">
          <div className="calibration-box">
            <p className="calibration-message">
              🧘 良い姿勢で座ってください
            </p>
            <div className="calibration-countdown">{calibrationCountdown}</div>
            <p className="calibration-sub">秒後に登録します</p>
          </div>
        </div>
      )}

      {/* 警告バナー */}
      {isWarning && status === 'running' && (
        <div className="warning-banner" role="alert">
          😮‍💨 猫背気味です。顎を軽く引いて、肩の力を抜きましょう。
        </div>
      )}

      {/* プライバシー表示 */}
      <div className="camera-privacy">
        🔒 プライバシー保護のため、映像はぼかし処理を施して出力します。
      </div>
    </div>
  )
}

export default CameraView
