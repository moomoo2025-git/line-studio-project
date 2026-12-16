import {existsSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as line from '../lib/line'
import {checkAccount} from './common'
type Menu={image:string,default:boolean,alias?:string,richMenu:{name:string,chatBarText:string,size:{width:number,height:number},areas:unknown[]}}
export async function menus(apply:boolean){
 const path='config/rich-menus.json'
 if(!existsSync(path)){console.log('メニュー変更なし。送信・削除・設定変更はありません。');return}
 const defs:Menu[]=JSON.parse(readFileSync(path,'utf8'))
 if(!apply){console.log('メニュー案 '+defs.length+'件。反映はしていません。');return}
 if(defs.filter(d=>d.default).length!==1)throw Error('既定のメニューを1件指定してください。')
 const items=defs.map(d=>{
 const png=readFileSync(d.image)
 const {width,height}=d.richMenu.size
 if(png.length>1000000||png.toString('hex',0,8)!=='89504e470d0a1a0a'||png.readUInt32BE(16)!==width||png.readUInt32BE(20)!==height||d.richMenu.chatBarText.length>14)throw Error('画像のサイズやメニュー名を確認してください。')
 const hash=createHash('sha256').update(JSON.stringify(d.richMenu)).update(png).digest('hex').slice(0,16)
 return {...d,name:d.richMenu.name.slice(0,275)+'-'+hash}
 })
 await checkAccount()
 const existing=(await line.listMenus()).richmenus
 let defaultId=''
 for(const d of items){
 const previous=existing.find(m=>m.name===d.name)
 const {richMenuId:id}=previous??await line.createRichMenu({...d.richMenu,name:d.name})
 if(!previous||!(await line.hasImage(id)))await line.uploadRichMenuImage(id,d.image)
 if(d.alias)await line.ensureAlias(d.alias,id)
 if(d.default)defaultId=id
 }
 await line.setDefaultRichMenu(defaultId)
 console.log('既定のメニューを設定しました。既存メニューは残しています。')
}
