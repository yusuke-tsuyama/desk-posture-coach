/**
 * Controls.tsx
 * 操作ボタン群コンポーネント
 */

import React from 'react'
import type { CameraStatus } from '../hooks/usePoseDetection'

interface ControlsProps {
  status: CameraStatus
  soundEnabled: boolean
  showLandmarks: boolean
  calibrating: boolean
  onStartCamera: () => void
  onStopCamera: () => void
  onCalibrate: () => void
  onToggleSound: () => void
  onToggleLandmarks: () => void
  onShowGuide: () => void
  baseline: boolean
}

const Controls: React.FC<ControlsProps> = ({
  status,
  soundEnabled,
  showLandmarks,
  calibrating,
  onStartCamera,
  onStopCamera,
  onCalibrate,
  onToggleSound,
  onToggleLandmarks,
  onShowGuide,
  baseline,
}) => {
  const isRunning = status === 'running'
  const isInitializing = status === 'initializing'

  return (
    <div className="controls">
      {/* カメラ起動/停止 */}
      <div className="controls-row">
        {!isRunning ? (
          <button
            className="btn btn-primary"
            onClick={onStartCamera}
            disabled={isInitializing}
            aria-label="カメラを起動する"
          >
            {isInitializing ? '⏳ 初期化中...' : '📷 カメラ開始'}
          </button>
        ) : (
          <button
            className="btn btn-danger"
            onClick={onStopCamera}
            aria-label="カメラを停止する"
          >
            ⏹ カメラ停止
          </button>
        )}

        {/* 良い姿勢を登録 / 再登録 */}
        <button
          className="btn btn-accent"
          onClick={onCalibrate}
          disabled={!isRunning || calibrating}
          aria-label="良い姿勢をキャリブレーションする"
        >
          {calibrating ? '⏳ 登録中...' : baseline ? '🔄 姿勢を再登録' : '✅ 良い姿勢を登録'}
        </button>
      </div>

      {/* トグル系ボタン */}
      <div className="controls-row controls-row-secondary">
        <button
          className={`btn btn-toggle ${soundEnabled ? 'active' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          aria-label={`警告音を${soundEnabled ? 'オフ' : 'オン'}にする`}
        >
          {soundEnabled ? '🔔 警告音 ON' : '🔕 警告音 OFF'}
        </button>

        <button
          className={`btn btn-toggle ${showLandmarks ? 'active' : ''}`}
          onClick={onToggleLandmarks}
          aria-pressed={showLandmarks}
          aria-label={`ランドマーク表示を${showLandmarks ? 'オフ' : 'オン'}にする`}
        >
          {showLandmarks ? '🦴 骨格 ON' : '🦴 骨格 OFF'}
        </button>

        <button
          className="btn btn-ghost"
          onClick={onShowGuide}
          aria-label="ガイドを表示する"
        >
          📖 ガイドを見る
        </button>
      </div>
    </div>
  )
}

export default Controls
