/**
 * GuideScreen.tsx
 */
import React from 'react'
const logoUrl = '/app_logo.png'

interface GuideScreenProps {
  page: 1 | 2
  onNext: () => void
}

const GuideScreen: React.FC<GuideScreenProps> = ({ page, onNext }) => (
  <div className="guide-screen">
    <header className="guide-header">
      <img src={logoUrl} alt="デスク姿勢コーチ" className="guide-logo" />
      <div>
        <h1 className="guide-title">デスク姿勢コーチ</h1>
        <p className="guide-company-small">provided by YUSUKE TSUYAMA</p>
      </div>
    </header>

    <div className="guide-dots">
      <span className={`guide-dot ${page === 1 ? 'active' : ''}`} />
      <span className={`guide-dot ${page === 2 ? 'active' : ''}`} />
    </div>

    {page === 1 && (
      <div className="guide-page">
        <img
          src="/tutorial.png"
          alt="デスク姿勢コーチの使い方"
          style={{ width: '100%', borderRadius: '12px' }}
        />
      </div>
    )}

    {page === 2 && (
      <div className="guide-page">
        <h2 className="guide-section-title">カメラの置き方・映り方</h2>
        <div className="guide-frame-tips">
          <div className="guide-frame-tip good">
            <span className="guide-frame-icon">✅</span>
            <div>
              <strong>理想の映り方</strong>
              <p>胸・肩・頭がすべてフレームに入る距離。顔が画面の上半分に来るように。</p>
            </div>
          </div>
          <div className="guide-frame-tip bad">
            <span className="guide-frame-icon">❌</span>
            <div>
              <strong>近すぎ・遠すぎはNG</strong>
              <p>顔だけが大きく映る（近すぎ）や、体が小さく映りすぎる（遠すぎ）は精度が下がります。</p>
            </div>
          </div>
          <div className="guide-frame-tip good">
            <span className="guide-frame-icon">🔒</span>
            <div>
              <strong>プライバシー保護のぼかし処理</strong>
              <p>映像にはぼかし処理を施して出力します。カメラ映像はすべて端末内でのみ処理され、外部に送信されることはありません。</p>
            </div>
          </div>
        </div>
      </div>
    )}

    <p className="guide-privacy">
      🔒 カメラ映像は端末内でのみ処理されます。画像や動画は保存・送信されません。
    </p>

    <div className="guide-nav">
      <button className="btn btn-primary guide-next-btn" onClick={onNext}>
        {page === 2 ? 'カメラを起動してはじめる →' : '次へ →'}
      </button>
    </div>
  </div>
)

export default GuideScreen
