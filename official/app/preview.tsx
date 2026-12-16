'use client'
import {useRef,useState} from 'react'
import data from '../config/messages.json'
import account from '../config/account.json'
export default function Preview(){
 const dialog=useRef<HTMLDialogElement>(null)
 const [index,setIndex]=useState(0)
 const item=data.cards.items[index]
 function show(i:number){setIndex(i);dialog.current?.showModal()}
 return <section id="topics"><h2>配信の見本</h2><p>項目を押すと、返事を試せます。</p>
 <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-7">{data.cards.items.map((x,i)=><button key={x.data} onClick={()=>show(i)}>
 <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={['M3 10h18l-3-6H6zM5 10v10h14V10M10 20v-6h4v6','M3 3v18h18M6 15l5-6 4 3 6-8M15 4h6v6','M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M17 14q5 1 5 6','M3 4h18v12H3zM12 16v5M7 21h10M8 8h8M8 12h4','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2','M3 4h18v13H9l-6 4zM8 9h8M8 13h5'][i]}/></svg>{x.title}</button>)}</div>
 <button className="float" onClick={()=>show(4)}>営業時間・休み</button>
 <dialog ref={dialog}><h2>{item.title}</h2><p className="whitespace-pre-line">{data.postbacks[item.data as keyof typeof data.postbacks].replace('{hours}',account.hours).replace('{closed}',account.closed)}</p><button onClick={()=>dialog.current?.close()}>閉じる</button></dialog></section>
}
