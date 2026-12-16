import account from '../config/account.json'
import welcome from '../config/greeting.json'
import Preview from './preview'
export default function Page(){
 return <main>
 <header><div className="flex items-center gap-4"><img src="/logo.png" alt="" width="64" height="64" className="rounded-full"/><div>阿部睦<br/>犬と人の幸福学PROJECT</div></div>
 <h1>相談室の運用ノート</h1>
 <dl>{[['営業時間',account.hours],['定休日',account.closed]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 </header>
 <section><h2>返信の設定</h2>
 {['チャット','あいさつ','自動の返事'].map((k,i)=><div className="row" key={k}><span>{k}</span><strong>{['利用中',welcome.enabled?'オン':'オフ',process.env.LINE_REPLY_MODE==='webhook'?'このキット':'管理画面'][i]}</strong></div>)}
 <p className="mt-5">読み込み時の設定と今回の案です。</p></section>
 <div className="wave" aria-hidden="true"/>
 <Preview/>
 </main>
}
