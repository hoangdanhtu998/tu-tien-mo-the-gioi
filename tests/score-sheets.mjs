import {RULES} from '../src/arena/rules.js';
import {openHarness} from './harness.mjs';
import fs from 'node:fs';
// Run after score-preview.mjs for the same label.
const [folder='final',mode='pc',view='all']=process.argv.slice(2);
if(!/^[a-zA-Z0-9_-]+$/.test(folder)||!['touch','pc'].includes(mode)||!['all','peak'].includes(view))throw Error('Expected a label, pc|touch and all|peak');
const root='proof/score/'+folder;
const {records}=JSON.parse(fs.readFileSync(root+'/'+mode+'.json'));
const h=await openHarness({port:5298});
try{
 const p=await h.browser.newPage();
 const ids=[...new Set(records.map(r=>RULES[r.key].id))];
 for(const school of ids){
   const list=records.filter(r=>RULES[r.key].id===school).map(r=>[r.key,fs.readFileSync(root+'/'+mode+'/'+r.key+'.jpg').toString('base64')]);
   const sheet=await p.evaluate(async({list,mode,view})=>{
     const el=document.createElement('canvas'),ctx=el.getContext('2d'),peak=view==='peak',mobile=mode==='touch';
     const width=peak?203:75,height=peak?157:60;
     const stride=peak?2:8,columns=peak?3:1,cell=width*stride+5;
     el.width=columns*cell;el.height=Math.ceil(list.length/columns)*(height+15);
     ctx.fillStyle='#141e28';ctx.fillRect(0,0,el.width,el.height);
     for(let i=0;i<list.length;i++){
       const img=new Image();img.src='data:image/jpeg;base64,'+list[i][1];await img.decode();
       const x=i%columns*cell,y=Math.floor(i/columns)*(height+15);
       ctx.fillStyle='#eee';ctx.font='12px sans-serif';ctx.fillText(list[i][0],x+2,y+12);
       const pick=peak?[3,5]:[0,1,2,3,4,5,6,7];
       for(const [j,k] of pick.entries()){
         const sw=mobile?184:peak?265:254,sh=mobile?215:206;
         const sx=(k%4)*(mobile?184:416)+(mobile?0:80),sy=Math.floor(k/4)*(mobile?398:234)+(mobile?68:0);
         ctx.drawImage(img,sx,sy,sw,sh,x+j*width,y+15,width-1,height);
       }
     }
     return el.toDataURL('image/jpeg',.94).split(',')[1];
   },{list,mode,view});
   fs.writeFileSync(root+'/'+mode+'-'+view+'-'+school+'.jpg',Buffer.from(sheet,'base64'));
 }
}finally{await h.close()}