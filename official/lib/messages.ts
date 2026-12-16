import account from '../config/account.json'
import config from '../config/messages.json'
import rules from '../config/auto-replies.json'
import welcome from '../config/greeting.json'
const text=(value:string)=>({type:'text',text:value.replaceAll('{hours}',account.hours).replaceAll('{closed}',account.closed).replaceAll('{AccountName}',account.name).replaceAll('{Nickname}さん\n','')})
export const greeting=()=>[text(welcome.text)]
export function cards(){
 return {type:'flex',altText:config.cards.altText,contents:{type:'carousel',contents:config.cards.items.map(item=>({
 type:'bubble',body:{type:'box',layout:'vertical',spacing:'xl',backgroundColor:account.accent,contents:[
 {type:'text',text:item.title,size:'26px',weight:'bold',color:account.primary,wrap:true},
 {type:'text',text:item.description,size:'18px',color:'#ffffff',wrap:true},
 {type:'box',layout:'vertical',paddingAll:'15px',cornerRadius:'10px',backgroundColor:account.primary,
 action:{type:'postback',label:item.label,data:item.data},contents:[{type:'text',text:item.label,align:'center',weight:'bold',size:'18px',color:account.accent}]}
 ]}}))}}
}
export function imagemap(){
 const {path,width,height,altText,actions}=config.imagemap
 const url=process.env.PUBLIC_BASE_URL
 if(!url||!url.startsWith('https://'))throw Error('PUBLIC_BASE_URL に公開先の https URL を設定してください。')
 return {type:'imagemap',baseUrl:new URL(path,url).href,baseSize:{width,height},altText,actions}
}
export function template(name:string){
 if(!Object.hasOwn(config.templates,name))throw Error('テンプレート名を指定してください。 '+Object.keys(config.templates).join(' / '))
 return config.templates[name as keyof typeof config.templates]==='cards'?[cards()]:[imagemap()]
}
export type Event={type:string,mode?:string,replyToken?:string,message?:{type:string,text?:string},postback?:{data:string}}
export function responseFor(e:Event){
 if(e.mode==='standby')return []
 if(e.type==='follow')return welcome.enabled?greeting():[]
 if(e.type==='postback'){
 const key=e.postback?.data??''
 if(Object.hasOwn(config.templates,key))return template(key)
 if(Object.hasOwn(config.postbacks,key))return [text(config.postbacks[key as keyof typeof config.postbacks])]
 }
 if(e.type==='message'&&e.message?.type==='text'&&process.env.LINE_REPLY_MODE==='webhook'){
 const input=e.message.text?.trim()??''
 const rule=rules.find(r=>r.enabled&&(r.keywords as string[]).includes(input))??rules.find(r=>r.enabled&&!r.keywords.length)
 return rule?[text(rule.text)]:[]
 }
 return []
}
