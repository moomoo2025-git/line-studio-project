import {broadcast} from '../lib/line'
import {template} from '../lib/messages'
import {run,checkAccount} from './common'
import account from '../config/account.json'
run(async()=>{
 const messages=template(process.argv[2])
 if(!process.argv.includes('--send-all')){console.log('見本のみ。未送信です。',JSON.stringify(messages,null,2));return}
 if([account.hours,account.closed].some(s=>!s.trim()||s.includes('要確認')))throw Error('営業時間と定休日を入力してから配信してください。')
 await checkAccount()
 await broadcast(messages)
 console.log('全員への配信をLINEが受け付けました。')
})
