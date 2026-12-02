/**
 * SplashScreen.tsx
 */
import React from 'react'
const logoUrl = '/app_logo.png'

const CHANGELOG = [
  { date: '2026年12月2日', note: '提供元を個人名義（YUSUKE TSUYAMA）に変更しました' },
  { date: '2026年6月16日', note: '操作画面を改修しました' },
]

const SplashScreen: React.FC = () => (
  <div className="splash-screen">
    <div className="splash-main">
      <img src={logoUrl} alt="デスク姿勢コーチ" className="splash-logo" />
      <h1 className="splash-title">デスク姿勢コーチ</h1>
      <p className="splash-company">provided by YUSUKE TSUYAMA</p>
    </div>
    <div className="splash-changelog">
      <h2 className="splash-changelog-title">更新履歴</h2>
      <ul className="splash-changelog-list">
        {CHANGELOG.map((item) => (
          <li key={item.date} className="splash-changelog-item">
            <span className="splash-changelog-date">{item.date}</span>
            <span className="splash-changelog-note">{item.note}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
)

export default SplashScreen
