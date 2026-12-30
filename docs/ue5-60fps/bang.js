const $=id=>document.getElementById(id), add=(e,t,v)=>$(e).add(new Option(t,v));
const how={Once:'Một lần mỗi mục tiêu',ConfirmChain:'Khóa đòn liên kích',PerPulse:'Xét lại mỗi đợt',Self:'Tự dùng',Keep:'Giữ nguyên'};
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
const text=(id,s)=>$(id).textContent=s;
for(const s of new Set(moves.map(m=>m.School)))add('school',s,s);
for(const [v,s] of Object.entries(how))add('rule',s,v);
const bar=(id,w,c)=>{
 const i=document.createElement('i');i.style.width=w+'%';i.style.background=c;$(id).append(i);
};
function filter(initial){
 const old=$('move').value||initial;
 const f=clean($('find').value.trim());
 const rows=moves.filter(r=>(!$('school').value||r.School===$('school').value)&&(!$('rule').value||r.ProposedPolicy===$('rule').value)&&clean(r.Skill+' '+r.Name+' '+r.Input).includes(f));
 $('move').replaceChildren();
 rows.forEach((r,i)=>add('move',(i+1)+'/'+rows.length+'  ·  '+r.Skill+'  ·  '+r.Input,r.Name));
 if(rows.some(r=>r.Name===old))$('move').value=old;
 $('empty').hidden=!!rows.length;
 document.querySelector('article').hidden=!rows.length;
 $('next').disabled=$('prev').disabled=rows.length<=1;
 if(rows.length)show();
}
function show(){
 const r=moves.find(m=>m.Name===$('move').value);
 text('id',r.School+'  /  '+r.Name);
 text('name',r.Skill);
 text('kind',r.Volume+' · '+r.Reaction+' · '+r.Hits+' nhịp · '+r.BaseDamage+' sát thương gốc');
 $('timing').replaceChildren();
 const t=[0,r.BuildMs,r.HoldStartMs,r.HitMs,r.HitMs+50,r.LifeMs];
 ['#458d98','#95c9c5','#c28c61','#ffebad','#596779'].forEach((c,i)=>bar('timing',(t[i+1]-t[i])/r.LifeMs*100,c));
 text('beats','Tụ '+r.BuildMs+' ms · Báo '+(r.HoldStartMs-r.BuildMs)+' ms · Giữ '+r.HoldMs+' ms · Chạm ở '+r.HitMs+' ms · Tắt ở '+r.LifeMs+' ms');
 text('score','Mốc đánh từ lúc thi triển (ms)  ·  '+Array.from({length:r.Hits},(_,i)=>r.HitMs+i*r.IntervalMs).join(' / '));
 $('paints').replaceChildren();
 if(r.Body)for(const c of [r.Shade,r.Body,r.Core]){
  const s=document.createElement('span'),b=document.createElement('i');s.className='swatch';b.style.background=c;s.append(b,c);$('paints').append(s);
 }
 const list=r.Body?[['Tư thế',r.Pose],['Đường đi',r.Path],['Vệt',r.Trail],['Trúng đòn',how[r.ProposedPolicy]]]:[['Giữ nguyên','Dùng lại toàn bộ công thức hố đen, nhịp, chuyển động và lực hút.']];
 $('proposal').replaceChildren();
 for(const [k,v] of list){const p=document.createElement('div'),b=document.createElement('b');b.textContent=k+' · ';p.append(b,v);$('proposal').append(p);}
 $('sheet').alt='Tám khung '+r.Skill;
 $('full').href=$('sheet').src='../../proof/spells/desktop/'+r.Name+'.png';
}
for(const id of ['find','school','rule'])$(id).oninput=()=>filter();
$('move').onchange=show;
for(const [id,d] of [['next',1],['prev',-1]])$(id).onclick=()=>{
 const e=$('move');e.selectedIndex=(e.selectedIndex+d+e.length)%e.length;show();
};
filter('cu-kiem-mon-jjj');
const costs=[3,1.8,4,1.2,.8,1.6,2,.6],heavy=[3,2.1,4,1.7,1.4,2.8,2,.6],limit=1000/60;
const labels=['Nền, hình học và ánh sáng trực tiếp','Bóng đổ và tiếp xúc','GI, phản xạ và sương','Lông, cánh và giáp bổ sung','Mưa, ướt và cây cỏ','Chiêu, hạt và vệt','TSR và hậu kỳ','UI, ghép ảnh và phần còn lại'];
const colors=['#b8b9a2','#9ebfdf','#eac482','#b88b68','#66acbc','#d78982','#8ac5a8','#bfa3cf'];
const ms=x=>x.toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2})+' ms';
function calc(){
 const a=Array.from(document.querySelectorAll('#items input'),n=>n.valueAsNumber);
 $('budget').replaceChildren();
 if(a.some(v=>!Number.isFinite(v)||v<0)){text('result','Nhập đủ tám giá trị từ 0 trở lên');return;}
 const total=a.reduce((s,v)=>s+v,0);
 text('result',ms(total)+(total>limit?'  ·  Vượt '+ms(total-limit):'  ·  Còn '+ms(limit-total)));
 $('result').style.color=total>limit?'#ff9d8c':total>15.001?'#ffda90':'#a9e8ca';
 a.forEach((v,i)=>bar('budget',100*v/Math.max(total,limit),colors[i]));
}
function fill(nums){
 $('items').replaceChildren();
 nums.forEach((v,i)=>{
  const l=document.createElement('label'),n=document.createElement('input'),b=document.createElement('i');
  b.style.background=colors[i];n.type='number';n.step=.05;n.min=0;n.value=v;n.oninput=calc;
  l.append(b,labels[i],n);$('items').append(l);
 });
 calc();
}
$('reset').onclick=()=>fill(costs);$('stress').onclick=()=>fill(heavy);fill(costs);
