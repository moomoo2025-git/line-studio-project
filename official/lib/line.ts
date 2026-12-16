import {createHmac,timingSafeEqual} from 'node:crypto'
import {readFile} from 'node:fs/promises'

export function verifySignature(body:string|Buffer,signature:string|null,channelSecret:string){
 if(!signature||!channelSecret)return false
 const expected=Buffer.from(createHmac('sha256',channelSecret).update(body).digest('base64'))
 const actual=Buffer.from(signature)
 return expected.length===actual.length && timingSafeEqual(expected,actual)
}
export function token(){
 const value=process.env.LINE_CHANNEL_ACCESS_TOKEN?.trim()
 if(!value) throw Error('.env に LINE_CHANNEL_ACCESS_TOKEN を設定してください。')
 return value
}
async function api<T=unknown>(path:string,body?:unknown,method='POST',image=false):Promise<T>{
 const response=await fetch('https://'+(image?'api-data':'api')+'.line.me/v2/bot/'+path,{
 method,headers:{Authorization:'Bearer '+token(),'Content-Type':image?'image/png':'application/json'},
 body:image?body as BodyInit:JSON.stringify(body),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)})
 const result=await response.text()
 if(!response.ok)throw Error('LINE '+response.status+' '+result)
 return JSON.parse(result||'{}') as T
}
export const reply=(replyToken:string,messages:unknown[])=>api('message/reply',{replyToken,messages})
export const push=(to:string,messages:unknown[])=>api('message/push',{to,messages})
export const broadcast=(messages:unknown[])=>api('message/broadcast',{messages})
export const botInfo=()=>api<{basicId:string}>('info',undefined,'GET')
export const createRichMenu=(def:object)=>api<{richMenuId:string}>('richmenu',def)
export const uploadRichMenuImage=async(id:string,path:string)=>api('richmenu/'+id+'/content',new Uint8Array(await readFile(path)),'POST',true)
export const setDefaultRichMenu=(id:string)=>api('user/all/richmenu/'+id)
export const createRichMenuAlias=(richMenuAliasId:string,richMenuId:string)=>api('richmenu/alias',{richMenuAliasId,richMenuId})
export const listMenus=()=>api<{richmenus:{richMenuId:string,name:string}[]}>('richmenu/list',undefined,'GET')
export async function hasImage(id:string){
 const r=await fetch('https://api-data.line.me/v2/bot/richmenu/'+id+'/content',{headers:{Authorization:'Bearer '+token()}})
 if(r.status===404)return false
 if(!r.ok)throw Error(await r.text())
 await r.body?.cancel()
 return true
}
export async function ensureAlias(alias:string,id:string){
 const {aliases}=await api<{aliases:{richMenuAliasId:string,richMenuId:string}[]}>('richmenu/alias/list',undefined,'GET')
 const current=aliases.find(a=>a.richMenuAliasId===alias)
 if(!current)await createRichMenuAlias(alias,id)
 else if(current.richMenuId!==id)await api('richmenu/alias/'+encodeURIComponent(alias),{richMenuId:id})
}
// 反映コマンドからは呼ばない。直前に確認した全IDと一致する場合だけ使える。
export async function deleteAllRichMenus(confirmedIds:string[]){
 const ids=(await listMenus()).richmenus.map(m=>m.richMenuId)
 if(!ids.length||ids.sort().join()!==[...confirmedIds].sort().join())throw Error('削除対象を確認してください。')
 for(const id of ids)await api('richmenu/'+id,undefined,'DELETE')
}
