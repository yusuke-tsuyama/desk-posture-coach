/**
 * TermsScreen.tsx
 * 利用規約・プライバシーポリシー同意画面
 */
import React from 'react'

interface TermsScreenProps {
  onAgree: () => void
}

const TermsScreen: React.FC<TermsScreenProps> = ({ onAgree }) => (
  <div className="terms-screen">
    <div className="terms-container">
      <h1 className="terms-main-title">デスク姿勢コーチ</h1>
      <p className="terms-main-sub">ご利用の前に以下をお読みください</p>

      <section className="terms-section">
        <h2 className="terms-heading">利用規約</h2>

        <h3 className="terms-sub">第1条　総則</h3>
        <p>本利用規約（以下「本規約」）は、YUSUKE TSUYAMA（以下「運営者」）が個人として制作・運営するWebアプリケーション「デスク姿勢コーチ」（以下「本サービス」）の利用条件を定めるものです。本サービスを利用した時点で、本規約に同意したものとみなします。</p>

        <h3 className="terms-sub">第2条　サービスの概要</h3>
        <p>本サービスは、PCに内蔵または接続されたWebカメラを使用し、デスクワーク中の姿勢をリアルタイムで検知・スコアリングすることで、姿勢の改善を促すことを目的としたツールです。</p>

        <h3 className="terms-sub">第3条　免責事項</h3>
        <p><strong>（1）判定精度について</strong><br />本サービスが提供する姿勢スコアおよびアドバイスは参考情報であり、その正確性を保証するものではありません。カメラの設置位置・照明環境・体型等の条件によって、AIによる判定精度は変動します。</p>
        <p><strong>（2）医療行為ではないことについて</strong><br />本サービスは医療機器ではなく、医療法に基づく診断・治療・処方に相当するものを提供しません。肩こり・腰痛・姿勢矯正等に関して医療的判断を要する場合は、医師または専門家にご相談ください。</p>
        <p><strong>（3）損害について</strong><br />本サービスの利用または利用不能によって生じたいかなる損害についても、運営者は責任を負いかねます。</p>

        <h3 className="terms-sub">第4条　カメラの使用</h3>
        <p>本サービスはWebカメラへのアクセス許可を必要とします。取得したカメラ映像はブラウザ内でのみ処理され、運営者のサーバーを含む外部への送信は一切行いません。</p>

        <h3 className="terms-sub">第5条　禁止事項</h3>
        <p>利用者は以下の行為を行ってはなりません。</p>
        <ul className="terms-list">
          <li>本サービスを違法な目的に使用すること</li>
          <li>本サービスのソースコードを無断で複製・改ざん・再配布すること</li>
          <li>本サービスの運営を妨害する行為</li>
        </ul>

        <h3 className="terms-sub">第6条　サービスの変更・停止</h3>
        <p>運営者は、事前の告知なく本サービスの内容を変更し、または提供を停止することがあります。これによって利用者に生じた損害について、運営者は責任を負いかねます。</p>

        <h3 className="terms-sub">第7条　規約の変更</h3>
        <p>運営者は必要に応じて本規約を変更することがあります。変更後の規約は本サービス上に掲載した時点で効力を生じるものとします。</p>
      </section>

      <section className="terms-section">
        <h2 className="terms-heading">プライバシーポリシー</h2>

        <h3 className="terms-sub">第1条　基本方針</h3>
        <p>運営者は、本サービスの運営において利用者のプライバシーを尊重し、個人情報および関連データの適切な取り扱いに努めます。</p>

        <h3 className="terms-sub">第2条　取得・保存する情報</h3>
        <table className="terms-table">
          <thead>
            <tr><th>情報の種類</th><th>内容</th><th>保存場所</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>基準姿勢データ</td>
              <td>良い姿勢として登録した体の各部位の座標値</td>
              <td>ブラウザのlocalStorage（端末内）</td>
            </tr>
          </tbody>
        </table>

        <p>なお、カメラ映像はプライバシー保護のためぼかし処理を施した上で画面に出力します。映像データそのものは端末外に送信されません。</p>

        <h3 className="terms-sub">第3条　取得・保存しない情報</h3>
        <ul className="terms-list">
          <li>Webカメラの映像データ</li>
          <li>姿勢スコアの履歴</li>
          <li>氏名・メールアドレス等の個人識別情報</li>
          <li>位置情報・IPアドレス等のネットワーク情報</li>
        </ul>

        <h3 className="terms-sub">第4条　外部サービスとの通信</h3>
        <p>本サービスは、姿勢検知AIモデル（MediaPipe：Google LLC提供）をCDN経由で読み込みます。この通信はモデルファイルの取得のみを目的とするものであり、カメラ映像・姿勢データ・個人情報が外部サーバーに送信されることはありません。</p>

        <h3 className="terms-sub">第5条　localStorageについて</h3>
        <p>基準姿勢データは利用者のブラウザのlocalStorageに保存されます。このデータは利用者の端末内にのみ存在し、運営者がアクセスすることはできません。ブラウザのデータを消去した場合、登録済みの基準姿勢データも同時に削除されます。</p>

        <h3 className="terms-sub">第6条　Cookieの使用</h3>
        <p>本サービスはCookieを使用しません。</p>

        <h3 className="terms-sub">第7条　第三者への情報提供</h3>
        <p>運営者は、取得した情報を第三者に販売・提供・開示しません。</p>

        <h3 className="terms-sub">第8条　お問い合わせ</h3>
        <p>運営者：YUSUKE TSUYAMA（個人）<br />メールアドレス：la-promenade@hotmail.co.jp</p>

        <p className="terms-notice">最終更新日：2026年12月2日</p>
      </section>

      <div className="terms-agree-area">
        <p className="terms-agree-note">🔒 カメラ映像は端末内でのみ処理され、外部への送信は一切行いません。</p>
        <button className="btn btn-primary terms-agree-btn" onClick={onAgree}>
          同意してはじめる →
        </button>
      </div>
    </div>
  </div>
)

export default TermsScreen
