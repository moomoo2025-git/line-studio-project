import {after} from 'next/server'
import {verifySignature,reply} from '../../../lib/line'
import {responseFor,type Event} from '../../../lib/messages'
export const runtime='nodejs'
export async function POST(request:Request){
 const body=Buffer.from(await request.arrayBuffer())
 const signature=request.headers.get('x-line-signature')
 if(!signature||!verifySignature(body,signature,process.env.LINE_CHANNEL_SECRET??''))return new Response(null,{status:401})
 const url=process.env.HARNESS_WEBHOOK_URL
 // ステップ配信は push なので reply と競合しない。Harness の reply は無効にする。
 if(url)after(async()=>{
 try{if(new URL(url).protocol==='https:')await fetch(url,{method:'POST',headers:{'content-type':'application/json','x-line-signature':signature},body:new Uint8Array(body),redirect:'error',signal:AbortSignal.timeout(5000)})}catch{/* 転送失敗はLINEへの応答に影響させない */}
 })
 let events:Event[]
 try{events=JSON.parse(body.toString('utf8')).events;if(!Array.isArray(events))throw Error()}catch{return new Response(null,{status:400})}
 const results=await Promise.allSettled(events.map(async e=>{
 if(!e.replyToken)return
 const messages=responseFor(e)
 if(messages.length)await reply(e.replyToken,messages)
 }))
 if(results.some(r=>r.status==='rejected')){console.error('LINEへの返信に失敗しました');return new Response(null,{status:502})}
 return new Response('OK')
}
