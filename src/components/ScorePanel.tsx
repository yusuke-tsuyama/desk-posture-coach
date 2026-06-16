/**
 * ScorePanel.tsx
 * 姿勢スコア・状態・アドバイスを表示するパネル
 */

import React from 'react'
import type { PostureResult } from '../utils/posture'

interface ScorePanelProps {
  score: number
  result: PostureResult | null
  baseline: object | null
  isRunning: boolean
  calibrating: boolean
  calibrationCountdown: number
}

/** スコアに応じた色クラス */
const scoreColorClass = (score: number): string => {
  if (score >= 85) return 'score-good'
  if (score >= 70) return 'score-fair'
  if (score >= 50) return 'score-poor'
  return 'score-bad'
}

/** スコアに応じた絵文字 */
const scoreEmoji = (score: number): string => {
  if (score >= 85) return '😊'
  if (score >= 70) return '🙂'
  if (score >= 50) return '😐'
  return '😩'
}

const ScorePanel: React.FC<ScorePanelProps> = ({
  score,
  result,
  baseline,
  isRunning,
  calibrating,
  calibrationCountdown,
}) => {
  const colorClass = scoreColorClass(score)

  return (
    <div className="score-panel">
      {/* 使用上の注意 */}
      <p className="score-usage-note">⚠️ アプリを使用中は、本画面をブラウザ上でアクティブにしたままにしてください。</p>
      {/* スコア表示 */}
      <div className={`score-circle ${colorClass}`}>
        <span className="score-emoji">{scoreEmoji(score)}</span>
        <span className="score-number">{isRunning ? score : '--'}</span>
        <span className="score-label">点</span>
      </div>

      {/* 状態テキスト */}
      <div className={`score-status ${colorClass}`}>
        {!isRunning ? '待機中' : !baseline ? '姿勢を登録してください' : result ? result.status : '計測中...'}
      </div>

      {/* スコアバー */}
      {isRunning && (
        <div className="score-bar-bg" aria-label={`姿勢スコア ${score}点`}>
          <div
            className={`score-bar-fill ${colorClass}`}
            style={{ width: `${score}%` }}
          />
        </div>
      )}

      {/* アドバイス */}
      {isRunning && result && result.advices.length > 0 && (
        <ul className="advice-list" aria-live="polite">
          {result.advices.map((advice) => (
            <li key={advice} className="advice-item">
              💡 {advice}
            </li>
          ))}
        </ul>
      )}

      {/* 状態に応じたメッセージ */}
      {isRunning && calibrating && (
        <p style={{fontSize:'1rem', fontWeight:'bold', color:'var(--color-primary)', textAlign:'center'}}>
          📸 {calibrationCountdown}秒後に登録します。良い姿勢をキープ！
        </p>
      )}
      {isRunning && !calibrating && !baseline && (
        <p className="score-no-baseline">
          「良い姿勢を登録」ボタンを押して<br />基準となる姿勢を登録してください。
        </p>
      )}
      {isRunning && !calibrating && baseline && !result && (
        <p className="score-no-baseline">姿勢を検出しています...</p>
      )}
      {isRunning && !calibrating && baseline && result && (
        <p style={{fontSize:'0.8rem', color:'var(--color-accent)', textAlign:'center'}}>✅ 監視中</p>
      )}
    </div>
  )
}

export default ScorePanel
