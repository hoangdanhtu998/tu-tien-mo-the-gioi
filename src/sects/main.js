// The sect chooser: pick a sect, see its logo, element, power and strengths, then pick the figure and go into the game.
import './sects.css';
import { SECTS, KINDS } from '../data/sects.js';
import { logoSvg } from './logo.js';
import { PEOPLE } from '../player/person.js';

const have = new Set(PEOPLE.map(([id]) => id));
const params = new URLSearchParams(location.search);
let kind = 'all', current = null, gender = 'nam';

const kindsEl = document.getElementById('kinds'), gridEl = document.getElementById('grid'), detailEl = document.getElementById('detail');

// A sect is playable when it has at least one figure in the game.
const playable = (s) => Object.values(s.people).some((id) => have.has(id));
const figureFor = (s, g) => s.people[g] ?? Object.values(s.people)[0];
const figureLabels = {nu:'Nữ',nam:'Nam',nam2:'Vũ Thủy'};

function renderKinds() {
  kindsEl.replaceChildren();
  for (const [id, label] of Object.entries(KINDS)) {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = id === kind ? 'on' : '';
    b.onclick = () => { kind = id; renderKinds(); renderGrid(); };
    kindsEl.append(b);
  }
}

function renderGrid() {
  gridEl.replaceChildren();
  for (const s of SECTS.filter((x) => kind === 'all' || x.kind === kind)) {
    const b = document.createElement('button');
    b.className = 'card' + (s === current ? ' on' : '') + (playable(s) ? '' : ' locked');
    b.innerHTML = `<div class="logo">${logoSvg(s.id, s.accent)}</div><div class="nm"></div><div class="han"></div><div class="el"></div>`;
    b.querySelector('.nm').textContent = s.name;
    b.querySelector('.han').textContent = s.han ?? '';
    b.querySelector('.el').textContent = s.element;
    if (!playable(s)) { const t = document.createElement('span'); t.className = 'badge'; t.textContent = 'Sắp có'; b.append(t); }
    if (s.unverified) { const t = document.createElement('span'); t.className = 'badge'; t.style.right = 'auto'; t.style.left = '8px'; t.textContent = 'Chưa kiểm chứng'; b.append(t); }
    b.onclick = () => { current = s; gender = s.people.nam ? 'nam' : Object.keys(s.people)[0] ?? 'nu'; renderGrid(); renderDetail(); };
    gridEl.append(b);
  }
}

// Adds one list item per text, with the text set as plain text (never as markup).
function fill(ul, items) { ul.replaceChildren(...items.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; })); }

function dots(n) { return `<span class="dots" aria-label="${n} trên 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span>`; }

function renderDetail() {
  const s = current;
  if (!s) { detailEl.innerHTML = '<p class="blurb">Chọn một môn phái để xem chi tiết.</p>'; return; }
  const genders = Object.keys(s.people);
  const id = figureFor(s, gender);
  detailEl.innerHTML = `
    <div class="hero"><div class="logo">${logoSvg(s.id, s.accent)}</div>
      <div><h2></h2><div class="han"></div><div class="elem"><span class="sw"></span><span class="ename"></span></div></div></div>
    <p class="blurb"></p>
    <div class="stat"><span>Sức mạnh</span>${dots(s.power)}</div>
    <div class="list"><h3>Ưu điểm</h3><ul class="pro"></ul></div>
    <div class="list"><h3>Nhược điểm</h3><ul class="con"></ul></div>
    ${s.unverified ? '<p class="note">Tên môn này chưa kiểm chứng với nguồn.</p>' : ''}
    <div class="gender"></div>
    <button class="choose" ${playable(s) ? '' : 'disabled'}>${playable(s) ? 'Chọn môn này' : 'Sắp có nhân vật'}</button>`;
  detailEl.querySelector('h2').textContent = s.name;
  detailEl.querySelector('.han').textContent = s.han ?? '';
  detailEl.querySelector('.ename').textContent = s.element;
  detailEl.querySelector('.sw').style.background = s.accent;
  detailEl.querySelector('.blurb').textContent = s.blurb;
  fill(detailEl.querySelector('.pro'), s.strengths);
  fill(detailEl.querySelector('.con'), s.weaknesses);
  if(genders.length>1)for(const g of genders){
    const b=document.createElement('button');
    b.dataset.g=g;b.textContent=figureLabels[g]??g;
    detailEl.querySelector('.gender').append(b);
  }
  detailEl.querySelectorAll('.gender button').forEach((b) => { b.classList.toggle('on', b.dataset.g === gender); b.disabled = !s.people[b.dataset.g]; b.onclick = () => { gender = b.dataset.g; renderDetail(); }; });
  detailEl.querySelector('.choose').onclick = () => {
    try { localStorage.setItem('person', id); } catch { /* private mode */ }
    location.href = `./index.html?p=${id}`;
  };
}

renderKinds(); renderGrid(); renderDetail();
const want = params.get('p'), pre = SECTS.find((s) => Object.values(s.people).includes(want));
if (pre) { current = pre; gender = Object.keys(pre.people).find((g) => pre.people[g] === want) ?? gender; renderGrid(); renderDetail(); }
