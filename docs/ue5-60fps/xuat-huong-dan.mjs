// Chuyển các khối trong ke-hoach.md sang trang đọc ngoại tuyến.
import {readFileSync,writeFileSync} from 'node:fs';
const url=f=>new URL(f,import.meta.url);
const esc=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const inline=s=>esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>').replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const rows=readFileSync(url('ke-hoach.md'),'utf8').replaceAll('\r','').split('\n');
let html='',menu='',number=0;
const sections=['Lông, giáp và bóng','Mái và núi','Xác nhận đòn','Mưa và gió','Kỹ năng','Ngân sách GPU','Ba sprint','Vật liệu','Chạy lại'];
for(let i=0;i<rows.length;i++){
 const s=rows[i];
 if(!s)continue;
 if(s.startsWith('```')){
  const lines=[];
  while(++i<rows.length&&!rows[i].startsWith('```'))lines.push(rows[i]);
  html+='<pre>'+esc(lines.join('\n'))+'</pre>';
 }else if(s.startsWith('|')){
  html+='<div class="table"><table>';
  let first=true;
  while(i<rows.length&&rows[i].startsWith('|')){
   const r=rows[i++];if(r.startsWith('|---'))continue;
   const cell=first?'th':'td';first=false;
   html+='<tr>'+r.slice(1,-1).split('|').map(x=>'<'+cell+'>'+inline(x.trim())+'</'+cell+'>').join('')+'</tr>';
  }
  i--;html+='</table></div>';
 }else if(s.startsWith('## ')){
  number++;
  menu+='<a href="#s'+number+'">'+number+' · '+sections[number-1]+'</a>';
  html+='<h2 id="s'+number+'">'+inline(s.slice(3))+'</h2>';
 }else if(s.startsWith('# '))html+='<h1>'+inline(s.slice(2))+'</h1>';
 else if(s.startsWith('### '))html+='<h3>'+inline(s.slice(4))+'</h3>';
 else if(s.startsWith('- '))html+='<p class="list">'+inline(s.slice(2))+'</p>';
 else html+='<p>'+inline(s)+'</p>';
}
if(number!==sections.length)throw Error('Kiểm tra lại mục lục');
const css=`
*{box-sizing:border-box}body{margin:auto;max-width:1260px;background:#10191d;color:#d4e2e3;font:17px/1.65 "Segoe UI",sans-serif}
main{padding:34px 5% 70px;display:grid;grid-template-columns:190px minmax(0,1fr);gap:5%}
nav{position:sticky;align-self:start;top:24px;font-size:15px}nav a{display:block;text-decoration:none;padding:6px 0;color:#bdd3cf}nav a:hover{color:#ffdc91}
small{color:#90beb6;letter-spacing:.08em}a,h1,h2,h3{color:#f2cf9c}a{overflow-wrap:anywhere}
h1,h2,h3{font:normal 1.4em/1.3 Georgia,serif}h1{font-size:clamp(34px,4.2vw,55px);margin-top:0}h2{font-size:1.85em;border-top:1px solid #4b5a5f;padding-top:32px;margin:45px 0 20px;scroll-margin-top:5px}
p{margin:14px 0}strong{color:#f3f5ef}.list{padding-left:18px;border-left:2px solid #527672}
pre,code{background:#1e3239;color:#d0f3ef;font:15px/1.65 Consolas,monospace}code{padding:1px 4px;overflow-wrap:anywhere}pre{padding:20px;border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere}
.table{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:560px;font-size:15px}th,td{padding:11px 12px;text-align:left;vertical-align:top;border-bottom:1px solid #405458}th{background:#23393f}td:first-child{color:#e2c298}
@media(max-width:830px){main{display:block}nav{position:static;margin-bottom:22px}nav a{display:inline-block;padding:3px 14px 3px 0}body{font-size:16px}}
@media print{body{background:white;color:#121a23;font:11pt/1.4 Arial}main{display:block;padding:0}nav,small{display:none}pre,code,strong,td:first-child,th,a,h1,h2,h3{color:#162522;background:white}pre,code{font-size:9pt}tr{break-inside:avoid}h2,h3{break-after:avoid}.table{overflow:visible}table{min-width:0;font-size:9pt}}
`;
writeFileSync(url('huong-dan.html'),'<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Thiết kế kỹ thuật UE5 · Đài Vọng Nguyệt</title><style>'+css+'</style><main><nav><small>ĐÀI VỌNG NGUYỆT</small><a href="index.html">← Tra 179 chiêu</a>'+menu+'<a href="index.html#gpu">Tính chi phí GPU ↗</a></nav><article>'+html+'</article></main></html>');
