import {run} from './common'
import {menus} from './menus'
run(()=>menus(process.argv.includes('--apply')))
