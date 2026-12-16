import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {verifySignature} from '../lib/line'
import {POST} from '../app/api/webhook/route'
import {responseFor,template,cards,imagemap} from '../lib/messages'
import oa from '../config/oa-manager.json'
import welcome from '../config/greeting.json'
import rules from '../config/auto-replies.json'
import sharp from 'sharp'
test('署名と空イベント',async()=>{
 process.env.LINE_CHANNEL_SECRET='test-only'
 delete process.env.HARNESS_WEBHOOK_URL
 const body='{ "events": [] }'
 const sig=createHmac('sha256','test-only').update(body).digest('base64')
 assert.equal(verifySignature(body+' ',sig,'test-only'),false)
 for(const [signature,status] of [[sig,200],['x',401]] as const){
 const res=await POST(new Request('http://localhost/',{method:'POST',body,headers:{'x-line-signature':signature}}))
 assert.equal(res.status,status)
 }
})
test('現状維持と返信切替',()=>{
 assert.deepEqual(oa.instantResponses,rules)
 assert.equal(oa.welcomeMessage.text,welcome.text)
 assert.deepEqual(responseFor({type:'follow'}),[])
 const e={type:'message',message:{type:'text',text:'相談'}}
 process.env.LINE_REPLY_MODE='manager'
 assert.deepEqual(responseFor(e),[])
 process.env.LINE_REPLY_MODE='webhook'
 assert.deepEqual(responseFor(e),[{type:'text',text:rules[0].text}])
 assert.deepEqual(responseFor({...e,mode:'standby'}),[])
 for(const c of cards().contents.contents){
 const data=c.body.contents[2].action!.data
 assert.equal(responseFor({type:'postback',postback:{data}}).length,1)
 }
 assert.throws(()=>template('なし'))
 process.env.PUBLIC_BASE_URL='https://example.org'
 assert.equal(imagemap().actions.length,6)
})
test('画像の寸法と不透明度',async()=>{
 for(const [file,w,h] of [['logo.png',1024,1024],['assets/richmenu/richmenu-main.png',2500,1686]] as const){
 const m=await sharp(file).metadata()
 assert.equal(m.width,w);assert.equal(m.height,h)
 assert.equal((await sharp(file).stats()).isOpaque,true)
 }
})
