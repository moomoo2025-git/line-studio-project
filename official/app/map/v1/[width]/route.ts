import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
export const dynamic='force-static'
export const dynamicParams=false
export function generateStaticParams(){return ['240','300','460','700','1040'].map(width=>({width}))}
export async function GET(_:Request,{params}:{params:Promise<{width:string}>}){
 const {width}=await params
 if(!generateStaticParams().some(p=>p.width===width))return new Response(null,{status:404})
 const image=await readFile(join(process.cwd(),'public','maps',width+'.png'))
 return new Response(new Uint8Array(image),{headers:{'Content-Type':'image/png'}})
}
