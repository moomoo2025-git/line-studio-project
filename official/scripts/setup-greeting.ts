import {push} from '../lib/line'
import {greeting} from '../lib/messages'
import {run,checkAccount} from './common'
run(async()=>{
 const id=process.env.LINE_TEST_USER_ID
 if(!id||!/^U[0-9a-f]{32}$/i.test(id)||!process.argv.includes('--send'))throw Error('自分の LINE_TEST_USER_ID と --send が必要です。')
 await checkAccount()
 await push(id,greeting())
 console.log('テスト送信をLINEが受け付けました。')
})
