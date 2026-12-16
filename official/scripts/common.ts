import {existsSync} from 'node:fs'
import {botInfo,token} from '../lib/line'
import account from '../config/account.json'
export function run(task:()=>Promise<void>){
 if(existsSync('.env'))process.loadEnvFile('.env')
 Promise.resolve().then(()=>{token();return task()}).catch(e=>{console.error(e.message);process.exitCode=1})
}
export async function checkAccount(){
 const {basicId}=await botInfo()
 if(basicId!==account.id)throw Error('対象のアカウントが違います。処理を止めました。')
}
