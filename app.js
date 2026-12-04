'use strict';
/* =========================================================
   Логіка застосунку. Дані — у localStorage (ключ trening-v1),
   формат не змінювався, тож старі записи зберігаються.
   ========================================================= */
const DS=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'];
const DF=['Понеділок','Вівторок','Середа','Четвер','Пʼятниця','Субота','Неділя'];
const DACC=['понеділок','вівторок','середу','четвер','пʼятницю','суботу','неділю'];
const MN=['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'];
const MG=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const MEALS=[['🍳','Сніданок'],['🍲','Обід'],['🍽️','Вечеря']];
const KEY='trening-v1';

function defaultPlan(){return [
 {id:'w1',day:0,groups:[
  {id:'legs',name:'Ноги',color:'#ff8a3d',ex:[
   {id:'squat',name:'Присідання зі штангою',en:'Barbell Squat',kg:true},
   {id:'legext',name:'Розгинання ніг у тренажері сидячи',en:'Leg Extension',kg:true},
   {id:'legcurl',name:'Згинання ніг у тренажері лежачи',en:'Lying Leg Curl',kg:true}]},
  {id:'abs',name:'Прес',color:'#ffd23f',ex:[
   {id:'crunch',name:'Скручування на прес',en:'Crunches',kg:false},
   {id:'pcrunch',name:'Короткі скручування на прес',en:'Partial Crunches',kg:false}]},
  {id:'shoulders',name:'Плечі',color:'#b98cff',ex:[
   {id:'frontraise',name:'Підйом гантелей перед собою стоячи',en:'Standing Dumbbell Front Raise',kg:true},
   {id:'revfly',name:'Розведення гантелей у нахилі стоячи',en:'Standing Bent-Over Dumbbell Reverse Fly',kg:true}]}]},
 {id:'w2',day:2,groups:[
  {id:'back',name:'Спина',color:'#4da3ff',ex:[
   {id:'seatedrow',name:'Горизонтальна тяга блока сидячи',en:'Seated Cable Row',kg:true},
   {id:'latpull',name:'Вертикальна тяга блока до грудей',en:'Lat Pulldown',kg:true},
   {id:'bbrow',name:'Тяга штанги в нахилі',en:'Bent-Over Barbell Row',kg:true}]},
  {id:'triceps',name:'Трицепс',color:'#2dd4bf',ex:[
   {id:'ropepush',name:'Розгинання рук на верхньому блоці з канатною рукояткою',en:'Rope Triceps Pushdown',kg:true},
   {id:'barpush',name:'Розгинання рук на верхньому блоці з прямою рукояткою',en:'Straight-Bar Triceps Pushdown',kg:true},
   {id:'ohext',name:'Розгинання гантелі з-за голови сидячи',en:'Seated Overhead Dumbbell Triceps Extension',kg:true}]}]},
 {id:'w3',day:4,groups:[
  {id:'chest',name:'Груди',color:'#ff5c7a',ex:[
   {id:'bench',name:'Жим штанги лежачи',en:'Barbell Bench Press',kg:true},
   {id:'incline',name:'Жим на похилій лаві',en:'Incline Bench Press',kg:true},
   {id:'pecdeck',name:'Зведення рук у тренажері «Метелик»',en:'Pec Deck Fly',kg:true},
   {id:'dips',name:'Віджимання на брусах',en:'Chest Dips',kg:true}]},
  {id:'biceps',name:'Біцепс',color:'#4ade80',ex:[
   {id:'dbcurl',name:'Підйом гантелей на біцепс стоячи',en:'Dumbbell Biceps Curl',kg:true},
   {id:'ezcurl',name:'Підйом EZ-штанги на біцепс',en:'EZ-Bar Curl',kg:true},
   {id:'conccurl',name:'Концентрований підйом гантелі на біцепс сидячи',en:'Concentration Curl',kg:true}]}]}
];}

/* ---------- сховище ---------- */
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Не вдалося зберегти')}}
let S=load();
if(!S||S.v!==1){S={v:1,start:'2026-11-30',plan:defaultPlan(),weeks:{},sessions:{},meals:{},body:{}};save();}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* ---------- утиліти ---------- */
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const dow=s=>(parse(s).getDay()+6)%7;
const weekOf=s=>addDays(s,-dow(s));
const today=()=>iso(new Date());
const fmt=s=>{const d=parse(s);return d.getDate()+' '+MG[d.getMonth()]};
const fmtS=s=>{const d=parse(s);return pad(d.getDate())+'.'+pad(d.getMonth()+1)};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural=(n,f)=>{const a=n%10,b=n%100;return f[a===1&&b!==11?0:a>=2&&a<=4&&(b<10||b>=20)?1:2]};
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:n};
const nfmt=n=>Number.isInteger(n)?String(n):String(Math.round(n*10)/10);
const tons=kg=>kg>=1000?nfmt(Math.round(kg/100)/10)+' т':nfmt(Math.round(kg))+' кг';

/* ---------- план, мʼязи ---------- */
const W=id=>S.plan.find(w=>w.id===id);
const wName=w=>w.groups.map(g=>g.name).join(' + ');
const grad=w=>{const c=w.groups.map(g=>g.color);return 'linear-gradient(135deg,'+(c.length>1?c.join(','):c[0]+','+c[0])+')'};
function allEx(){const m={};S.plan.forEach(w=>w.groups.forEach(g=>g.ex.forEach(e=>{m[e.id]={e,g,w}})));return m}
function exM(e,g){const i=INFO[e.id];if(i)return {p:i.p,s:i.s};return GROUP_MUSCLES[g.id]||{p:[],s:[]}}
function unionM(list){const p=new Set(),s=new Set();list.forEach(m=>{m.p.forEach(x=>p.add(x));m.s.forEach(x=>s.add(x))});p.forEach(x=>s.delete(x));return {p:[...p],s:[...s]}}
const groupM=g=>unionM(g.ex.map(e=>exM(e,g)).concat(g.ex.length?[]:[GROUP_MUSCLES[g.id]||{p:[],s:[]}]));
const workoutM=w=>unionM(w.groups.map(groupM));
const thumbG=(g,cls)=>{const m=groupM(g);return anatThumb(m.p,m.s,cls)};
const thumbE=(e,g,cls)=>{const m=exM(e,g);return anatThumb(m.p,m.s,cls)};

/* ---------- тижні та сесії ---------- */
function getWeek(wk){
  let st=S.weeks[wk];
  if(!st){
    st={};S.plan.forEach(w=>st[w.id]=addDays(wk,w.day));
    if(wk<=weekOf(today())&&wk>=weekOf(S.start)){S.weeks[wk]=st;save()}
  }else S.plan.forEach(w=>{if(!st[w.id])st[w.id]=addDays(wk,w.day)});
  return st;
}
const sKey=(wk,wid)=>wk+'|'+wid;
function sess(wk,wid,create){let s=S.sessions[sKey(wk,wid)];if(!s&&create)s=S.sessions[sKey(wk,wid)]={done:false,ex:{}};return s}
function status(wk,wid,date){
  const s=S.sessions[sKey(wk,wid)];if(s&&s.done)return 'done';
  if(date<S.start)return 'pre';
  const t=today();return date<t?'missed':date===t?'today':'planned';
}
const ST={done:['✓ Виконано','ok'],missed:['✕ Пропуск','bad'],today:['Сьогодні','now'],planned:['Заплановано','plan'],pre:['До старту','plan']};
const badge=st=>`<span class="badge ${ST[st][1]}">${ST[st][0]}</span>`;
const hasR=t=>t.r!==''&&t.r!=null;
const setDone=t=>t.d===true||(t.d!==false&&hasR(t));
const filled=x=>!!(x&&x.sets.some(hasR));
function slotDate(k){const[wk,wid]=k.split('|');return getWeek(wk)[wid]}
const sDate=k=>S.sessions[k].date||slotDate(k);
function history(id){
  const out=[];
  for(const k in S.sessions){const s=S.sessions[k],x=s.ex[id];if(filled(x))out.push({k,date:sDate(k),kg:x.kg,name:x.name,sets:x.sets.filter(hasR)})}
  return out.sort((a,b)=>a.date<b.date?-1:1);
}
function prevOf(id,key,date){const h=history(id).filter(x=>x.k!==key&&x.date<=date);return h[h.length-1]||null}
function best(h){return h.kg?Math.max(...h.sets.map(t=>num(t.w)||0)):Math.max(...h.sets.map(t=>num(t.r)||0))}
function prevMax(id,key){const h=history(id).filter(x=>x.k!==key&&x.kg);return h.length?Math.max(...h.map(best)):null}
const isPR=(t,pm)=>pm!=null&&hasR(t)&&(num(t.w)||0)>pm;
const setStr=(t,kg)=>kg?`${t.w===''?'—':esc(t.w)}×${esc(t.r)}`:`${esc(t.r)}`;
function sessVolume(s){let v=0;for(const id in s.ex){const x=s.ex[id];if(!x.kg)continue;x.sets.forEach(t=>{const w=num(t.w),r=num(t.r);if(w&&r)v+=w*r})}return v}
function ensureEx(s,e,key,date){
  if(!s.ex[e.id]){const p=prevOf(e.id,key,date);const n=Math.max(3,p?p.sets.length:0);
    s.ex[e.id]={name:e.name,kg:e.kg,sets:Array.from({length:n},()=>({w:'',r:''}))}}
  else{s.ex[e.id].name=e.name;s.ex[e.id].kg=e.kg}
  return s.ex[e.id];
}

/* ---------- навігація ---------- */
let tab='week';
const stacks={week:[{v:'week'}],lib:[{v:'lib'}],progress:[{v:'progress'}],health:[{v:'health'}],plan:[{v:'plan'}]};
const cur=()=>stacks[tab][stacks[tab].length-1];
function go(o){stacks[tab].push(o);render(true);window.scrollTo(0,0)}
function back(){if(stacks[tab].length>1)stacks[tab].pop();render(true);window.scrollTo(0,0)}
const TABS=[
 ['week','Тиждень','<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
 ['lib','Вправи','<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'],
 ['progress','Прогрес','<path d="M4 20V13M10 20V8M16 20v-9M21 20V4M2 20h20"/>'],
 ['health','Здоровʼя','<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>'],
 ['plan','План','<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>']];
const VIEWS={};
function render(anim){
  const o=cur(),r=VIEWS[o.v](o);
  document.body.classList.toggle('focus',o.v==='group');
  document.getElementById('top').innerHTML=(stacks[tab].length>1?'<button class="bk press" data-a="back" aria-label="Назад">‹</button>':'')+
    `<div class="tt"><h1>${r.title}</h1>${r.sub?`<div class="sb">${r.sub}</div>`:''}</div>`;
  const app=document.getElementById('app');
  app.className=anim?'anim':'';
  app.innerHTML=r.html;
  if(anim)[...app.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,12)));
  document.getElementById('tabs').innerHTML=TABS.map(([id,l,ic])=>`<button class="${tab===id?'on':''}" data-a="tab" data-t="${id}" aria-label="${l}"><svg viewBox="0 0 24 24">${ic}</svg>${l}</button>`).join('');
}

/* ---------- спільні елементи ---------- */
function mealDots(d){const m=S.meals[d]||[];return `<div class="mdots">${MEALS.map((x,i)=>`<button class="md ${m[i]?'on':''}" data-a="meal" data-d="${d}" data-i="${i}" aria-label="${x[1]}">${x[0]}</button>`).join('')}</div>`}
function ring(v,total,color){
  const r=27,c=2*Math.PI*r,p=total?Math.min(v/total,1):0;
  return `<div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="7"/>
   <circle cx="32" cy="32" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c*p} ${c}"/></svg><b>${v}/${total}</b></div>`;
}
const mList=(arr)=>arr.map(m=>MNAME[m]).join(', ');
function muscleBlock(m){
  return `${m.p.length?`<div class="mrowx"><span class="mdot p"></span><div><b>Основні:</b> ${mList(m.p)}</div></div>`:''}
    ${m.s.length?`<div class="mrowx"><span class="mdot s"></span><div><b>Допоміжні:</b> ${mList(m.s)}</div></div>`:''}`;
}

/* ---------- ТИЖДЕНЬ ---------- */
function todayHero(){
  const t=today(),wk=weekOf(t),st=getWeek(wk);
  const card=(w,lab,title,sub,btn,dim)=>{const m=workoutM(w);
    return `<div class="hero${dim?' dim':''}" style="--g:${grad(w)}"><div class="hgrid"><div class="grow"><div class="hlab">${lab}</div>
      <div class="hname">${title}</div>${sub}</div><div class="hfig">${anatFull(m.p,m.s)}</div></div>${btn}</div>`};
  if(t<S.start){
    const sw=weekOf(S.start),ss=getWeek(sw),wid=Object.keys(ss).sort((a,b)=>ss[a]<ss[b]?-1:1)[0],w=W(wid);
    const n=Math.round((parse(S.start)-parse(t))/864e5);
    return card(w,'🚀 Старт '+fmt(S.start),`Ще ${n} ${plural(n,['день','дні','днів'])}`,`<div class="small mute">Перше тренування: <b class="wh">${esc(wName(w))}</b></div>`,
      `<button class="hcta press" data-a="open" data-wk="${sw}" data-w="${wid}">Переглянути вправи →</button>`);
  }
  const wid=Object.keys(st).find(k=>st[k]===t);
  if(wid){const w=W(wid),s=status(wk,wid,t);
    return card(w,'🔥 Сьогодні',esc(wName(w)),`<div class="chips">${w.groups.map(g=>`<span class="chip" style="--c:${g.color}">${esc(g.name)}</span>`).join('')}</div>`,
      s==='done'?`<button class="hcta done press" data-a="open" data-wk="${wk}" data-w="${wid}">✓ Тренування виконано</button>`:`<button class="hcta press" data-a="open" data-wk="${wk}" data-w="${wid}">Почати тренування →</button>`);
  }
  let nwk=wk,nid=null;
  for(let k=0;k<2&&!nid;k++){const s2=getWeek(nwk);nid=Object.keys(s2).filter(x=>s2[x]>t&&status(nwk,x,s2[x])!=='done').sort((a,b)=>s2[a]<s2[b]?-1:1)[0];if(!nid)nwk=addDays(nwk,7)}
  if(!nid)return '';
  const w=W(nid),nd=getWeek(nwk)[nid];
  return card(w,'😴 Сьогодні відпочинок','Наступне: '+DACC[dow(nd)],`<div class="small mute">${esc(wName(w))} · ${fmt(nd)}</div>`,
    `<button class="hcta ghost press" data-a="open" data-wk="${nwk}" data-w="${nid}">Переглянути вправи →</button>`,true);
}
VIEWS.week=function(o){
  const t=today();
  if(!o.wk)o.wk=weekOf(t<S.start?S.start:t);
  const wk=o.wk,st=getWeek(wk),cw=weekOf(t);
  const byDate={};for(const wid in st)(byDate[st[wid]]=byDate[st[wid]]||[]).push(wid);
  let h=todayHero();
  if(t>=S.start&&!S.body[cw])h+=`<button class="banner press" data-a="toHealth"><div class="ic">⚖️</div><div><b>Запиши вагу цього тижня</b><span class="small mute">Раз на тиждень, наприклад у понеділок</span></div></button>`;
  const ids=Object.keys(st),done=ids.filter(wid=>status(wk,wid,st[wid])==='done').length;
  const strip=[...Array(7)].map((_,i)=>{const d=addDays(wk,i),w=(byDate[d]||[])[0];const s=w?status(wk,w,d):'';return `<span class="${w?'w ':''}${s} ${d===t?'now':''}"></span>`}).join('');
  h+=`<div class="card"><div class="wsum">${ring(done,ids.length,'#34d399')}<div class="grow"><b>${done===ids.length&&ids.length?'Тиждень закрито! 🏆':'Тренування за тиждень'}</b>
    <div class="small mute">Виконано ${done} з ${ids.length}</div><div class="strip">${strip}</div></div></div></div>`;
  if(wk===cw){const m=S.meals[t]||[];const n=m.filter(Boolean).length;
    h+=`<div class="card mealmini"><div><b>Їжа сьогодні</b><div class="small mute">${n} з 3 прийомів ${n===3?'✅':''}</div></div>${mealDots(t)}</div>`}
  h+=`<div class="weeknav"><button class="arr press" data-a="wk" data-d="-7" aria-label="Попередній тиждень">‹</button><div class="mid"><b>${fmt(wk)} – ${fmt(addDays(wk,6))}</b>
     ${wk!==weekOf(t<S.start?S.start:t)?'<button data-a="wkNow">↺ до поточного тижня</button>':'<span class="small mute">Розклад тижня</span>'}</div><button class="arr press" data-a="wk" data-d="7" aria-label="Наступний тиждень">›</button></div>`;
  for(let i=0;i<7;i++){
    const d=addDays(wk,i),wids=byDate[d]||[];
    h+=`<div class="day ${d===t?'today':''}"><div class="dlab"><b>${DS[i]}</b><span>${parse(d).getDate()}</span></div>`;
    if(wids.length){h+='<div class="grow">';wids.forEach((wid,j)=>{const w=W(wid);if(!w)return;const s=status(wk,wid,d);const def=addDays(wk,w.day);
      h+=`<button class="wcard press" style="--g:${grad(w)};${j?'margin-top:8px':''}" data-a="open" data-wk="${wk}" data-w="${wid}">
        <div class="grow"><div class="nm">${esc(wName(w))}</div>${badge(s)}${def!==d?`<div class="moved">↪ перенесено з ${DACC[dow(def)]}</div>`:''}</div>
        <div class="stack">${w.groups.map(g=>thumbG(g,'sm')).join('')}</div></button>`});h+='</div>'}
    else h+=`<div class="rest">Відпочинок</div>`;
    h+='</div>';
  }
  return {title:'Мій тиждень',sub:DF[dow(t)]+', '+fmt(t),html:h};
};

/* ---------- ТРЕНУВАННЯ ---------- */
VIEWS.workout=function(o){
  const w=W(o.wid),st=getWeek(o.wk),date=st[o.wid],s=sess(o.wk,o.wid),stt=status(o.wk,o.wid,date),t=today();
  const def=addDays(o.wk,w.day),m=workoutM(w);
  let tot=0,fil=0;w.groups.forEach(g=>g.ex.forEach(e=>{tot++;if(s&&filled(s.ex[e.id]))fil++}));
  let h=`<div class="hero" style="--g:${grad(w)}">${badge(stt)}<div class="hname" style="margin-bottom:4px">${esc(wName(w))}</div>
    <div class="small mute">${DF[dow(date)]}, ${fmt(date)}${def!==date?` · перенесено з ${DACC[dow(def)]}`:''}</div>
    <div class="bigfig">${anatFull(m.p,m.s,true)}</div>${anatLegend()}
    <div class="bar" style="--c:#fff;margin-top:14px"><i style="width:${tot?fil/tot*100:0}%"></i></div><div class="small mute" style="margin-top:6px">Записано ${fil} з ${tot} вправ</div></div>
    <div class="h2">Групи мʼязів</div>`;
  w.groups.forEach(g=>{const n=g.ex.length,f=g.ex.filter(e=>s&&filled(s.ex[e.id])).length;
    h+=`<button class="gcard press" style="--c:${g.color}" data-a="group" data-g="${g.id}">${thumbG(g)}
      <div class="grow"><b>${esc(g.name)}</b><span class="small mute">${n} ${plural(n,['вправа','вправи','вправ'])}</span><div class="bar"><i style="width:${n?f/n*100:0}%"></i></div></div>
      <div class="gprog">${f}/${n}</div><span class="chev">›</span></button>`});
  if(s&&s.done){
    const at=new Date(s.doneAt);
    h+=`<div class="btn ok">✓ Тренування виконано</div><div class="note">Відмічено ${fmt(iso(at))} о ${pad(at.getHours())}:${pad(at.getMinutes())} · обʼєм ${tons(sessVolume(s))}</div>
      <button class="btn ghost" data-a="undo">Скасувати відмітку</button>`;
  }else{
    const fut=date>t;
    h+=`<button class="btn pri press" data-a="finish" ${fut||date<S.start?'disabled':''}>Завершити тренування 💪</button>`;
    if(fut)h+=`<div class="note">${date<S.start?'Тренування ще не стартували, поки можна подивитися вправи.':'Цей день ще не настав. Можеш перенести тренування на сьогодні, якщо день вільний.'}</div>`;
    else if(stt==='missed')h+=`<div class="note">День минув, тренування рахується як пропуск. Можна відмітити заднім числом або перенести.</div>`;
    h+=`<button class="btn sec press" data-a="move">📅 Перенести на інший день</button>`;
  }
  return {title:DF[dow(date)],sub:fmt(date),html:h};
};

/* ---------- ГРУПА (режим тренування) ---------- */
const openTech=new Set();
function techBox(e,g){
  const i=INFO[e.id],m=exM(e,g);
  if(!i)return `<div class="tech">${muscleBlock(m)}<div class="small mute" style="margin-top:8px">Для цієї вправи немає опису техніки.</div></div>`;
  return `<div class="tech"><div class="techfig">${anatFull(m.p,m.s)}</div>${anatLegend()}${muscleBlock(m)}
    <div class="tsec"><b>Виконання</b><p>${esc(i.exec)}</p></div>
    <div class="tsec"><b>Типові помилки</b><ul>${i.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <button class="sbtn press" data-a="ex" data-e="${e.id}">Повний опис і прогрес →</button></div>`;
}
VIEWS.group=function(o){
  const w=W(o.wid),gi=w.groups.findIndex(x=>x.id===o.gid),g=w.groups[gi],key=sKey(o.wk,o.wid),date=getWeek(o.wk)[o.wid];
  const s=sess(o.wk,o.wid,true);
  const f=g.ex.filter(e=>filled(s.ex[e.id])).length,gm=groupM(g);
  let h=`<div class="ghead" style="--c:${g.color}">${anatThumb(gm.p,gm.s,'lg')}<div class="grow"><div class="hlab" style="color:${g.color}">${DF[dow(date)]}</div><div class="gn">${esc(g.name)}</div>
    <div class="small mute">${g.ex.length} ${plural(g.ex.length,['вправа','вправи','вправ'])} · записано ${f}</div></div></div>`;
  g.ex.forEach((e,i)=>{
    const x=ensureEx(s,e,key,date),p=prevOf(e.id,key,date),pm=e.kg?prevMax(e.id,key):null,inf=INFO[e.id],op=openTech.has(e.id);
    h+=`<div class="ex" style="--c:${g.color}"><div class="exh"><span class="exnum">${i+1}</span><div class="grow"><div class="exn">${esc(e.name)}</div>
        <div class="exmeta">${inf?`<span>${esc(EQ[inf.tag[0]])}</span><span>${esc(inf.rec)}</span>`:''}${pm!=null?`<span>🏆 ${nfmt(pm)} кг</span>`:''}</div></div>
        <button class="exthumb press" data-a="tech" data-e="${e.id}" aria-label="Мʼязи і техніка">${thumbE(e,g,'sm')}</button></div>
      ${p?`<div class="prev"><span>🕑</span><span>Минулого разу (${fmt(p.date)}): <b>${p.sets.map(t=>setStr(t,p.kg)).join(' · ')}</b></span></div>`:'<div class="prev"><span>✨</span><span>Перший раз — запиши, з чого починаєш</span></div>'}
      ${x.sets.map((t,j)=>{const pt=p&&p.sets[j];const dn=setDone(t),pr=e.kg&&isPR(t,pm);return `<div class="set ${dn?'f':''} ${pr?'pr':''}">
        <button class="sn" data-a="setDone" data-e="${e.id}" data-i="${j}" aria-label="Підхід ${j+1} виконано">${dn?'✓':j+1}</button>
        ${e.kg?`<input class="in" type="text" inputmode="decimal" placeholder="${pt&&pt.w?esc(pt.w):'кг'}" value="${esc(t.w)}" data-k="${key}" data-e="${e.id}" data-i="${j}" data-f="w" aria-label="Вага, кг"><span class="x">кг ×</span>`:''}
        <input class="in" type="text" inputmode="numeric" placeholder="${pt?esc(pt.r):'повт'}" value="${esc(t.r)}" data-k="${key}" data-e="${e.id}" data-i="${j}" data-f="r" aria-label="Повторення"><span class="x">повт.</span><span class="prtag" title="Новий рекорд">🏆</span></div>`}).join('')}
      <div class="setbtns"><button class="sbtn press" data-a="addSet" data-e="${e.id}">+ підхід</button>
        ${x.sets.length>1?`<button class="sbtn press" data-a="delSet" data-e="${e.id}">− підхід</button>`:''}
        ${p?`<button class="sbtn press" data-a="copyPrev" data-e="${e.id}">↺ як минулого разу</button>`:''}
        <button class="sbtn press ${op?'on':''}" data-a="tech" data-e="${e.id}">${op?'Сховати техніку ▴':'Техніка ▾'}</button></div>
      ${op?techBox(e,g):''}</div>`;
  });
  save();
  const nx=w.groups[gi+1];
  h+=nx?`<button class="btn pri press" data-a="nextGroup" data-g="${nx.id}">Далі: ${esc(nx.name)} →</button><button class="btn ghost" data-a="back">‹ До тренування</button>`
       :`<button class="btn pri press" data-a="back">Готово, до тренування ✓</button>`;
  return {title:esc(g.name),sub:DF[dow(date)]+', '+fmt(date),html:h};
};

/* ---------- ДОВІДНИК ВПРАВ ---------- */
function libItems(o){
  const q=(o.q||'').trim().toLowerCase(),out=[];
  S.plan.forEach(w=>w.groups.forEach(g=>g.ex.forEach(e=>{
    const i=INFO[e.id];
    if(o.mg&&g.id!==o.mg)return;
    if(o.eq&&!(i&&i.tag.includes(o.eq)))return;
    if(q&&!(e.name.toLowerCase().includes(q)||(e.en||'').toLowerCase().includes(q)||g.name.toLowerCase().includes(q)))return;
    out.push({e,g,w,i});
  })));
  return out;
}
function libList(o){
  const it=libItems(o);
  if(!it.length)return '<div class="empty">Нічого не знайдено 🤷</div>';
  return it.map(({e,g,w,i})=>{const m=exM(e,g);
    return `<button class="lcard press" data-a="ex" data-e="${e.id}">${thumbE(e,g)}<div class="grow">
      <div class="lname">${esc(e.name)}</div>
      <div class="lmeta"><span class="chip" style="--c:${g.color}">${esc(g.name)}</span>${i?`<span class="tagq">${esc(EQ[i.tag[0]])}</span><span class="tagq">${esc(i.rec)}</span>`:''}</div>
      <div class="small mute lmus">${mList(m.p)}</div></div><span class="chev">›</span></button>`}).join('');
}
VIEWS.lib=function(o){
  const groups=[];S.plan.forEach(w=>w.groups.forEach(g=>groups.push(g)));
  let h=`<div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="Пошук вправи…" value="${esc(o.q||'')}" autocomplete="off"></div>
   <div class="fl"><button class="fchip ${!o.mg?'on':''}" data-a="fmg" data-v="">Усі</button>${groups.map(g=>`<button class="fchip ${o.mg===g.id?'on':''}" style="--c:${g.color}" data-a="fmg" data-v="${g.id}">${esc(g.name)}</button>`).join('')}</div>
   <div class="fl"><button class="fchip ${!o.eq?'on':''}" data-a="feq" data-v="">Будь-яке обладнання</button>${Object.keys(EQ).map(k=>`<button class="fchip ${o.eq===k?'on':''}" data-a="feq" data-v="${k}">${EQ[k]}</button>`).join('')}</div>
   <div id="libList">${libList(o)}</div>`;
  return {title:'Вправи',sub:'Мʼязи, техніка та прогрес',html:h};
};

/* ---------- ВПРАВА: опис + прогрес ---------- */
let gid=0;
function chart(pts,color,unit){
  if(pts.length<2)return `<div class="empty">${pts.length?'Графік зʼявиться після 2-го запису 📈':'Ще немає записів'}</div>`;
  const Wd=330,H=170,pl=36,pr=14,pt=22,pb=26,vals=pts.map(p=>p.v);let mn=Math.min(...vals),mx=Math.max(...vals);
  if(mn===mx){mn-=1;mx+=1}const pv=(mx-mn)*.18;mn-=pv;mx+=pv;
  const x=i=>pl+(Wd-pl-pr)*i/(pts.length-1),y=v=>pt+(H-pt-pb)*(1-(v-mn)/(mx-mn));
  const line=pts.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p.v).toFixed(1)).join(' ');const id='g'+(++gid);
  let s=`<svg class="chart" viewBox="0 0 ${Wd} ${H}" role="img"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
  for(let k=0;k<=2;k++){const v=mn+(mx-mn)*(.15+.35*k),yy=y(v);s+=`<line x1="${pl}" x2="${Wd-pr}" y1="${yy}" y2="${yy}" stroke="rgba(255,255,255,.08)" stroke-dasharray="3 4"/><text x="${pl-6}" y="${yy+4}" text-anchor="end" font-size="10" fill="#8b90a7">${mx-mn>4?Math.round(v):nfmt(v)}</text>`}
  s+=`<path d="${line} L${x(pts.length-1)} ${H-pb} L${x(0)} ${H-pb}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach((p,i)=>{s+=`<circle cx="${x(i)}" cy="${y(p.v)}" r="${i===pts.length-1?5:3.2}" fill="${i===pts.length-1?color:'#11131c'}" stroke="${color}" stroke-width="2.2"/>`});
  const step=Math.ceil(pts.length/5);pts.forEach((p,i)=>{if(i%step===0||i===pts.length-1)s+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="10" fill="#8b90a7">${p.l}</text>`});
  const L=pts[pts.length-1];s+=`<text x="${x(pts.length-1)}" y="${y(L.v)-11}" text-anchor="end" font-size="12.5" font-weight="800" fill="#fff">${nfmt(L.v)} ${unit}</text></svg>`;
  return s;
}
function barChart(data,color,fmtV,target){
  const Wd=330,H=150,pl=8,pr=8,pt=20,pb=24,n=data.length,mx=Math.max(target||0,...data.map(d=>d.v),1);
  const bw=(Wd-pl-pr)/n,y=v=>pt+(H-pt-pb)*(1-v/mx);
  let s=`<svg class="chart" viewBox="0 0 ${Wd} ${H}" role="img">`;
  if(target)s+=`<line x1="${pl}" x2="${Wd-pr}" y1="${y(target)}" y2="${y(target)}" stroke="rgba(255,255,255,.18)" stroke-dasharray="4 4"/><text x="${Wd-pr}" y="${y(target)-4}" text-anchor="end" font-size="9.5" fill="#8b90a7">ціль ${target}</text>`;
  data.forEach((d,i)=>{const x=pl+i*bw+bw*.18,w=bw*.64,yy=y(d.v),hh=H-pb-yy;
    s+=`<rect x="${x}" y="${d.v?yy:H-pb-2}" width="${w}" height="${d.v?Math.max(hh,2):2}" rx="5" fill="${d.v?color:'rgba(255,255,255,.08)'}" ${i===n-1?'':'fill-opacity=".75"'}/>`;
    if(d.v)s+=`<text x="${x+w/2}" y="${yy-5}" text-anchor="middle" font-size="10" font-weight="700" fill="#e6e8f2">${fmtV(d.v)}</text>`;
    s+=`<text x="${x+w/2}" y="${H-8}" text-anchor="middle" font-size="9.5" fill="#8b90a7">${d.l}</text>`});
  return s+'</svg>';
}
VIEWS.exercise=function(o){
  const info=allEx()[o.id],hs=history(o.id),inf=INFO[o.id];const name=info?info.e.name:(hs.length?hs[hs.length-1].name:'Вправа');
  const kg=info?info.e.kg:(hs.length?hs[hs.length-1].kg:true),unit=kg?'кг':'повт',color='#ff4d5e';
  const m=info?exM(info.e,info.g):(inf?{p:inf.p,s:inf.s}:{p:[],s:[]});
  let h=`<div class="dhead">${info?`<div class="hlab" style="color:${info.g.color}">${esc(info.g.name)} · ${DF[info.w.day]}</div>`:''}<div class="dname">${esc(name)}</div>
    ${info&&info.e.en?`<div class="small mute">${esc(info.e.en)}</div>`:''}
    ${inf?`<div class="lmeta" style="margin-top:10px"><span class="tagq">🏋️ ${esc(inf.eq)}</span><span class="tagq">🔁 ${esc(inf.rec)}</span></div>`:''}
    <div class="bigfig">${anatFull(m.p,m.s,true)}</div>${anatLegend()}<div class="mbox">${muscleBlock(m)}</div></div>`;
  if(inf){
    h+=`<div class="card tcard"><div class="tsec"><b>1 · Вихідне положення</b><p>${esc(inf.start)}</p></div>
      <div class="tsec"><b>2 · Виконання</b><p>${esc(inf.exec)}</p></div>
      <div class="tsec"><b>3 · Дихання</b><p>${esc(inf.breath)}</p></div></div>
      <div class="card warnc"><b>⚠️ Типові помилки</b><ul>${inf.mistakes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
      ${inf.note?`<div class="card notec">💡 ${esc(inf.note)}</div>`:''}
      <div class="card"><b>🔄 Альтернативи</b><div class="lmeta" style="margin-top:8px">${inf.alt.map(a=>`<span class="tagq">${esc(a)}</span>`).join('')}</div></div>`;
  }
  h+='<div class="h2">Мій прогрес</div>';
  if(hs.length){const b0=best(hs[0]),b1=best(hs[hs.length-1]),mx=Math.max(...hs.map(best)),d=b1-b0;
    h+=`<div class="tiles"><div class="tile"><div class="v">${nfmt(b1)}<span class="small mute"> ${unit}</span></div><div class="l">останній раз (макс.)</div></div>
      <div class="tile y"><span class="ti">🏆</span><div class="v">${nfmt(mx)}<span class="small mute"> ${unit}</span></div><div class="l">рекорд</div></div>
      <div class="tile"><div class="v">${nfmt(b0)}<span class="small mute"> ${unit}</span></div><div class="l">на початку</div></div>
      <div class="tile ${d>0?'g':d<0?'r':''}"><span class="ti">📈</span><div class="v">${d>0?'+':''}${nfmt(d)}</div><div class="l">прогрес, ${unit}</div></div></div>`}
  h+=`<div class="card"><div class="small mute" style="margin-bottom:6px">${kg?'Максимальна вага в підході':'Максимум повторень у підході'}</div>${chart(hs.map(x=>({v:best(x),l:fmtS(x.date)})),color,unit)}</div>`;
  if(hs.length){h+='<div class="h2">Історія</div><div class="card">';
    hs.slice().reverse().forEach(x=>{h+=`<div class="hist"><div class="row"><b class="grow">${DS[dow(x.date)]}, ${fmt(x.date)}</b><span class="small mute">${x.sets.length} ${plural(x.sets.length,['підхід','підходи','підходів'])}</span></div>
      <div class="pills">${x.sets.map((t,i)=>`<span class="pill"><i>${i+1}</i>${setStr(t,x.kg)}</span>`).join('')}</div></div>`});h+='</div>'}
  return {title:'Вправа',sub:info?esc(info.g.name):'',html:h};
};

/* ---------- ПРОГРЕС ---------- */
function monthData(ym){
  const[y,m]=ym.split('-').map(Number),first=iso(new Date(y,m-1,1)),last=iso(new Date(y,m,0));
  const map={},c={done:0,missed:0,left:0};let wk=weekOf(first);const sw=weekOf(S.start);
  while(wk<=last){if(wk>=sw){const st=getWeek(wk);for(const wid in st){const d=st[wid];if(d<first||d>last||d<S.start)continue;
    const s=status(wk,wid,d);map[d]=s;if(s==='done')c.done++;else if(s==='missed')c.missed++;else c.left++}}wk=addDays(wk,7)}
  return {map,c,first,last};
}
function weekStreak(){
  const t=today(),cw=weekOf(t),sw=weekOf(S.start);let wk=cw,n=0;
  while(wk>=sw){const st=getWeek(wk),ss=Object.keys(st).map(wid=>status(wk,wid,st[wid]));
    if(ss.includes('missed'))break;if(ss.every(x=>x==='done'))n++;else if(wk!==cw)break;wk=addDays(wk,-7)}
  return n;
}
function weeklyStats(n){
  const cw=weekOf(today()),out=[];
  for(let i=n-1;i>=0;i--){const wk=addDays(cw,-7*i);let c=0,v=0;
    for(const k in S.sessions){const s=S.sessions[k];if(!s.done)continue;if(weekOf(sDate(k))===wk){c++;v+=sessVolume(s)}}
    out.push({wk,c,v,l:fmtS(wk)})}
  return out;
}
function records(){
  const ax=allEx(),out=[];const ids=new Set();for(const k in S.sessions)for(const id in S.sessions[k].ex)ids.add(id);
  ids.forEach(id=>{const hs=history(id).filter(x=>x.kg);if(!hs.length)return;let bv=-1,bd='',bs=null;
    hs.forEach(x=>x.sets.forEach(t=>{const w=num(t.w)||0;if(w>bv){bv=w;bd=x.date;bs=t}}));
    if(bv>0)out.push({id,name:ax[id]?ax[id].e.name:hs[hs.length-1].name,g:ax[id]&&ax[id].g,w:bv,r:bs.r,date:bd})});
  return out.sort((a,b)=>a.date<b.date?1:-1);
}
VIEWS.progress=function(o){
  const t=today();if(!o.m)o.m=(t<S.start?S.start:t).slice(0,7);
  const{map,c,first,last}=monthData(o.m);const[y,m]=o.m.split('-').map(Number);
  const pct=c.done+c.missed?Math.round(c.done/(c.done+c.missed)*100):0;
  const all=Object.keys(S.sessions).filter(k=>S.sessions[k].done),total=all.length,vol=all.reduce((a,k)=>a+sessVolume(S.sessions[k]),0);
  const ws=weekStreak(),wk8=weeklyStats(8),recs=records();
  let h=`<div class="tiles"><div class="tile"><span class="ti">🏋️</span><div class="v">${total}</div><div class="l">тренувань за весь час</div></div>
   <div class="tile"><span class="ti">⚡</span><div class="v">${tons(vol)}</div><div class="l">загальний обʼєм</div></div>
   <div class="tile"><span class="ti">🔥</span><div class="v">${ws}</div><div class="l">${plural(ws,['тиждень','тижні','тижнів'])} без пропусків</div></div>
   <div class="tile y"><span class="ti">🏆</span><div class="v">${recs.length}</div><div class="l">особистих рекордів</div></div></div>
   <div class="card"><div class="cardtitle"><b>Тренувань на тиждень</b></div>${barChart(wk8.map(x=>({v:x.c,l:x.l})),'#8b7bff',v=>v,3)}</div>
   <div class="card"><div class="cardtitle"><b>Обʼєм за тиждень</b><span class="small mute">кг × повторення</span></div>${barChart(wk8.map(x=>({v:Math.round(x.v),l:x.l})),'#ff4d5e',v=>v>=1000?nfmt(Math.round(v/100)/10)+'т':v)}</div>
   <div class="weeknav"><button class="arr press" data-a="mon" data-d="-1" aria-label="Попередній місяць">‹</button><div class="mid"><b>${MN[m-1]} ${y}</b><span class="small mute">Календар місяця</span></div><button class="arr press" data-a="mon" data-d="1" aria-label="Наступний місяць">›</button></div>
   <div class="tiles"><div class="tile g"><div class="v">${c.done}</div><div class="l">виконано</div></div>
   <div class="tile r"><div class="v">${c.missed}</div><div class="l">пропущено</div></div>
   <div class="tile b"><div class="v">${c.left}</div><div class="l">ще попереду</div></div>
   <div class="tile y"><div class="v">${c.done+c.missed?pct+'%':'—'}</div><div class="l">дисципліна</div></div></div>
   <div class="card"><div class="cal">${DS.map(d=>`<div class="hd">${d}</div>`).join('')}`;
  for(let i=0;i<dow(first);i++)h+='<div></div>';
  for(let d=first;d<=last;d=addDays(d,1))h+=`<div class="c ${map[d]||''} ${d===t?'now':''}">${parse(d).getDate()}</div>`;
  h+=`</div><div class="legend"><span><i style="background:var(--green)"></i>виконано</span><span><i style="background:var(--red)"></i>пропуск</span><span><i style="box-shadow:inset 0 0 0 1.5px #8b7bff"></i>план</span></div></div>`;
  h+='<div class="h2">🏆 Особисті рекорди</div>';
  if(recs.length){h+='<div class="card">';recs.slice(0,10).forEach(r=>{
    h+=`<button class="exrow" data-a="ex" data-e="${r.id}">${r.g?thumbE(allEx()[r.id].e,r.g,'xs'):''}<span class="grow">${esc(r.name)}<br><span class="small mute">${fmt(r.date)}</span></span><span class="prv"><b>${nfmt(r.w)}</b> кг × ${esc(r.r)}</span><span class="chev">›</span></button>`});h+='</div>'}
  else h+='<div class="card empty">Рекорди зʼявляться, коли запишеш перші тренування</div>';
  h+='<div class="h2">Прогрес у вправах</div>';
  const known=new Set();
  S.plan.forEach(w=>w.groups.forEach(g=>{
    h+=`<div class="card"><div class="cardtitle">${thumbG(g,'sm')}<div class="grow"><b>${esc(g.name)}</b><div class="small mute">${DF[w.day]}</div></div></div>`;
    g.ex.forEach(e=>{known.add(e.id);const hs=history(e.id);let r='<span class="small" style="color:var(--dim)">—</span>';
      if(hs.length){const b=best(hs[hs.length-1]),d=b-best(hs[0]);r=`<b>${nfmt(b)}</b> <span class="small mute">${e.kg?'кг':'повт'}</span>${hs.length>1&&d?` <span class="small ${d>0?'up':'down'}">${d>0?'+':''}${nfmt(d)}</span>`:''}`}
      h+=`<button class="exrow" data-a="ex" data-e="${e.id}"><span class="grow small" style="font-size:14.5px">${esc(e.name)}</span><span style="white-space:nowrap">${r}</span><span class="chev">›</span></button>`});
    h+='</div>'}));
  const old={};for(const k in S.sessions)for(const id in S.sessions[k].ex)if(!known.has(id)&&filled(S.sessions[k].ex[id]))old[id]=S.sessions[k].ex[id].name;
  if(Object.keys(old).length){h+='<div class="card"><div class="small mute" style="margin-bottom:4px">Видалені з плану</div>';
    for(const id in old)h+=`<button class="exrow" data-a="ex" data-e="${id}"><span class="grow">${esc(old[id])}</span><span class="chev">›</span></button>`;h+='</div>'}
  return {title:'Прогрес',sub:'Статистика і рекорди',html:h};
};

/* ---------- ЗДОРОВʼЯ ---------- */
VIEWS.health=function(){
  const t=today(),m=S.meals[t]||[],n=m.filter(Boolean).length;
  let h=`<div class="card"><div class="row" style="margin-bottom:14px">${ring(n,3,'#34d399')}<div class="grow"><b style="font-size:18px">Їжа сьогодні</b><div class="small mute">${n===3?'Всі 3 прийоми — супер! ✅':'Відмічай кожен прийом їжі'}</div></div></div>
   <div class="meals">${MEALS.map((x,i)=>`<button class="meal press ${m[i]?'on':''}" data-a="meal" data-d="${t}" data-i="${i}"><div class="e">${x[0]}</div><div class="t">${x[1]}</div></button>`).join('')}</div></div>`;
  let d=t;if((S.meals[t]||[]).filter(Boolean).length<3)d=addDays(t,-1);let sk=0;
  while(((S.meals[d]||[]).filter(Boolean).length===3)){sk++;d=addDays(d,-1)}
  let full=0;for(let i=0;i<7;i++){if((S.meals[addDays(t,-i)]||[]).filter(Boolean).length===3)full++}
  h+=`<div class="tiles"><div class="tile g"><span class="ti">🔥</span><div class="v">${sk}</div><div class="l">${plural(sk,['день','дні','днів'])} поспіль усі 3 прийоми</div></div>
   <div class="tile b"><span class="ti">📅</span><div class="v">${full}/7</div><div class="l">повних днів за тиждень</div></div></div>`;
  h+='<div class="h2">Останні дні</div><div class="card">';
  for(let i=1;i<=6;i++){const dd=addDays(t,-i);h+=`<div class="mrow"><span>${DS[dow(dd)]}, ${fmt(dd)}</span>${mealDots(dd)}</div>`}
  h+='</div>';
  const cw=weekOf(t),cr=S.body[cw];
  h+=`<div class="h2">Вага тіла</div><div class="card"><div class="small mute" style="margin-bottom:10px">⚖️ Тиждень ${fmt(cw)} – ${fmt(addDays(cw,6))}${cr?' · записано ✓':''}</div>
   <div class="wform"><input class="in" id="bw" type="text" inputmode="decimal" placeholder="напр. 75.5" value="${cr?esc(cr.kg):''}" aria-label="Вага тіла, кг"><span class="x">кг</span><button class="btn pri press" data-a="saveWeight">${cr?'Оновити':'Зберегти'}</button></div></div>`;
  const ks=Object.keys(S.body).sort(),pts=ks.map(k=>({v:num(S.body[k].kg),l:fmtS(k)})).filter(p=>p.v!=null);
  h+=`<div class="card">${chart(pts,'#34d399','кг')}</div>`;
  if(ks.length){h+='<div class="card">';ks.slice().reverse().forEach((k,i,a)=>{const v=num(S.body[k].kg),pv=a[i+1]?num(S.body[a[i+1]].kg):null,df=pv!=null&&v!=null?v-pv:null;
    h+=`<div class="mrow"><span>Тиждень ${fmt(k)}</span><span><b>${nfmt(v)}</b> кг ${df?`<span class="small mute">${df>0?'+':''}${nfmt(df)}</span>`:''}</span></div>`});h+='</div>'}
  return {title:'Здоровʼя',sub:'Їжа та вага',html:h};
};

/* ---------- ПЛАН ---------- */
VIEWS.plan=function(){
  let h=`<div class="small mute" style="margin:0 4px 14px">Тут можна змінити день тренування (назавжди) і вправи. Історія не зникає.</div>`;
  S.plan.forEach(w=>{
    h+=`<div class="card" style="position:relative;overflow:hidden"><div style="position:absolute;left:0;top:0;bottom:0;width:4px;background:${grad(w)}"></div>
      <div class="row" style="margin-bottom:10px"><b class="grow" style="font-size:17px">${esc(wName(w))}</b>
      <select class="sel" data-a="planDay" data-w="${w.id}" aria-label="День тренування">${DF.map((d,i)=>{const used=S.plan.some(x=>x.id!==w.id&&x.day===i);return `<option value="${i}" ${w.day===i?'selected':''} ${used?'disabled':''}>${d}${used?' (зайнято)':''}</option>`}).join('')}</select></div>`;
    w.groups.forEach(g=>{h+=`<button class="exrow press" data-a="pgroup" data-w="${w.id}" data-g="${g.id}">${thumbG(g,'sm')}<span class="grow"><b>${esc(g.name)}</b><br><span class="small mute">${g.ex.length} ${plural(g.ex.length,['вправа','вправи','вправ'])}</span></span><span class="small" style="color:var(--accent);font-weight:650">Змінити</span><span class="chev">›</span></button>`});
    h+='</div>'});
  h+=`<div class="h2">Інфо</div><div class="card small"><div class="mrow"><span>Старт тренувань</span><b>${fmt(S.start)} ${S.start.slice(0,4)}</b></div>
    <div class="mrow"><span>Де зберігаються дані</span><span class="mute">тільки на цьому телефоні</span></div></div>`;
  return {title:'План тренувань',html:h};
};
VIEWS.pgroup=function(o){
  const w=W(o.wid),g=w.groups.find(x=>x.id===o.gid);
  let h=`<div class="ghead" style="--c:${g.color}">${thumbG(g)}<div class="grow"><div class="small mute" style="margin-bottom:6px">Назва групи</div>
    <input class="in tin" style="--c:${g.color};width:100%" data-a="gName" value="${esc(g.name)}" aria-label="Назва групи"></div></div>
    <div class="h2">Вправи (по порядку)</div><div class="card">`;
  g.ex.forEach((e,i)=>{h+=`<div class="pex"><input class="in tin" style="--c:${g.color}" data-a="exName" data-e="${e.id}" value="${esc(e.name)}" aria-label="Назва вправи">
    <button class="ib ${e.kg?'on':''}" data-a="exKg" data-e="${e.id}" aria-label="З вагою">🏋️</button>
    <button class="ib" data-a="exMv" data-e="${e.id}" data-d="-1" ${i?'':'disabled'} aria-label="Вище">↑</button>
    <button class="ib" data-a="exMv" data-e="${e.id}" data-d="1" ${i<g.ex.length-1?'':'disabled'} aria-label="Нижче">↓</button>
    <button class="ib" data-a="exDel" data-e="${e.id}" aria-label="Видалити">🗑</button></div>`});
  if(!g.ex.length)h+='<div class="empty">Немає вправ</div>';
  h+=`</div><div class="small mute" style="margin:0 4px">🏋️ жовта = вправа з вагою (кг × повторення). Сіра = тільки повторення (як прес).</div>
    <button class="btn pri press" data-a="exAdd">+ Додати вправу</button>`;
  return {title:esc(g.name),sub:'Редагування · '+DF[w.day],html:h};
};
function setPlanDay(wid,day){
  if(S.plan.some(x=>x.id!==wid&&x.day===day)){toast('Цей день уже зайнятий');return}
  const w=W(wid);w.day=day;const t=today(),cw=weekOf(t);
  for(const wk in S.weeks){if(wk<cw)continue;const st=S.weeks[wk],s=S.sessions[sKey(wk,wid)];if(s&&s.done)continue;
    const nd=addDays(wk,day);if(nd<t)continue;if(Object.keys(st).some(k=>k!==wid&&st[k]===nd))continue;st[wid]=nd;if(s)delete s.date}
  save();toast('Тепер '+wName(w)+' — '+DF[day].toLowerCase());render();
}

/* ---------- шторка, тост, конфеті ---------- */
let sheetCtx=null;
function openMove(wk,wid){
  const st=getWeek(wk),t=today();sheetCtx={wk,wid};
  let h=`<div class="grab"></div><b style="font-size:19px">Перенести тренування</b><div class="small mute" style="margin:4px 0 14px">${esc(wName(W(wid)))} — вибери вільний день цього тижня</div>`;
  for(let i=0;i<7;i++){const d=addDays(wk,i),cr=st[wid]===d,used=Object.keys(st).some(k=>k!==wid&&st[k]===d);
    const ok=!cr&&!used&&d>=t&&d>=S.start,why=cr?'зараз тут':used?'інше тренування':d<t?'вже минув':d<S.start?'до старту':'вільний ✓';
    h+=`<button class="mday press" data-a="moveTo" data-d="${d}" ${ok?'':'disabled'}><span><b>${DF[i]}</b> <span class="mute">${fmt(d)}</span></span><span class="small" style="${ok?'color:var(--green);font-weight:700':'color:var(--mute)'}">${why}</span></button>`}
  h+=`<button class="btn ghost" data-a="closeSheet">Скасувати</button>`;
  document.getElementById('sheetpn').innerHTML=h;document.getElementById('sheet').classList.add('open');
}
function closeSheet(){document.getElementById('sheet').classList.remove('open')}
let tt;function toast(m){const e=document.getElementById('toast');e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2200)}
function confetti(){
  const cols=['#8b7bff','#34d399','#ffd23f','#ff5c7a','#4da3ff','#ff8a3d'];
  for(let i=0;i<90;i++){const p=document.createElement('div');p.className='cf';
    p.style.left=Math.random()*100+'vw';p.style.background=cols[i%cols.length];
    p.style.setProperty('--dx',(Math.random()*160-80)+'px');p.style.setProperty('--rot',(Math.random()*900-450)+'deg');
    p.style.animationDuration=(1.6+Math.random()*1.4)+'s';p.style.animationDelay=(Math.random()*.4)+'s';
    document.body.appendChild(p);setTimeout(()=>p.remove(),3600)}
}

/* ---------- події ---------- */
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-a]');if(!b||b.disabled||b.tagName==='SELECT'||b.tagName==='INPUT')return;
  const a=b.dataset.a,o=cur();
  const keep=()=>{const y=window.scrollY;render();window.scrollTo(0,y)};
  if(a==='tab'){if(tab===b.dataset.t&&stacks[tab].length>1)stacks[tab].length=1;tab=b.dataset.t;render(true);window.scrollTo(0,0)}
  else if(a==='back')back();
  else if(a==='wk'){o.wk=addDays(o.wk,+b.dataset.d);keep()}
  else if(a==='wkNow'){o.wk=null;keep()}
  else if(a==='open')go({v:'workout',wk:b.dataset.wk,wid:b.dataset.w});
  else if(a==='group')go({v:'group',wk:o.wk,wid:o.wid,gid:b.dataset.g});
  else if(a==='nextGroup'){o.gid=b.dataset.g;render(true);window.scrollTo(0,0)}
  else if(a==='finish'){const s=sess(o.wk,o.wid,true),w=W(o.wid);
    const any=w.groups.some(g=>g.ex.some(e=>filled(s.ex[e.id])));
    if(!any&&!confirm('Ти ще не записав жодної вправи. Все одно відмітити тренування виконаним?'))return;
    s.done=true;s.doneAt=new Date().toISOString();s.date=getWeek(o.wk)[o.wid];save();render();window.scrollTo(0,0);confetti();toast('Тренування зараховано 💪')}
  else if(a==='undo'){if(!confirm('Зняти відмітку «виконано»?'))return;const s=sess(o.wk,o.wid);s.done=false;delete s.doneAt;save();keep()}
  else if(a==='move')openMove(o.wk,o.wid);
  else if(a==='moveTo'){const{wk,wid}=sheetCtx;const st=getWeek(wk);S.weeks[wk]=Object.assign({},st,{[wid]:b.dataset.d});
    const s=S.sessions[sKey(wk,wid)];if(s)delete s.date;save();closeSheet();keep();toast('Перенесено на '+DACC[dow(b.dataset.d)])}
  else if(a==='closeSheet')closeSheet();
  else if(a==='setDone'){const key=sKey(o.wk,o.wid),s=sess(o.wk,o.wid,true),x=s.ex[b.dataset.e],i=+b.dataset.i,t=x.sets[i];
    if(setDone(t)){t.d=false}
    else{if(!hasR(t)){const p=prevOf(b.dataset.e,key,getWeek(o.wk)[o.wid]),pt=p&&p.sets[i];
        if(pt){t.r=pt.r;if(x.kg&&t.w==='')t.w=pt.w}else{toast('Спершу впиши повторення');return}}
      t.d=true}
    save();keep()}
  else if(a==='tech'){const id=b.dataset.e;openTech.has(id)?openTech.delete(id):openTech.add(id);keep()}
  else if(a==='addSet'||a==='delSet'||a==='copyPrev'){const key=sKey(o.wk,o.wid),s=sess(o.wk,o.wid,true),x=s.ex[b.dataset.e];
    if(a==='addSet'){const l=x.sets[x.sets.length-1];x.sets.push({w:l?l.w:'',r:''})}
    else if(a==='delSet'){if(x.sets.length>1)x.sets.pop()}
    else{const p=prevOf(b.dataset.e,key,getWeek(o.wk)[o.wid]);if(p)x.sets=p.sets.map(t=>({w:t.w,r:t.r}))}
    save();keep()}
  else if(a==='meal'){const d=b.dataset.d,i=+b.dataset.i,m=S.meals[d]||[false,false,false];m[i]=!m[i];S.meals[d]=m;save();keep();
    if(m.filter(Boolean).length===3&&m[i])toast('Всі 3 прийоми їжі ✅')}
  else if(a==='toHealth'){tab='health';stacks.health.length=1;render(true);window.scrollTo(0,0)}
  else if(a==='saveWeight'){const v=num(document.getElementById('bw').value);if(v==null||v<20||v>350){toast('Введи вагу в кг');return}
    S.body[weekOf(today())]={kg:nfmt(v),date:today()};save();keep();toast('Вагу збережено ⚖️')}
  else if(a==='mon'){const[y,m]=o.m.split('-').map(Number);const d=new Date(y,m-1+(+b.dataset.d),1);o.m=d.getFullYear()+'-'+pad(d.getMonth()+1);keep()}
  else if(a==='ex')go({v:'exercise',id:b.dataset.e});
  else if(a==='fmg'){o.mg=b.dataset.v;keep()}
  else if(a==='feq'){o.eq=b.dataset.v;keep()}
  else if(a==='pgroup')go({v:'pgroup',wid:b.dataset.w,gid:b.dataset.g});
  else if(a==='exKg'||a==='exMv'||a==='exDel'||a==='exAdd'){
    const g=W(o.wid).groups.find(x=>x.id===o.gid),i=g.ex.findIndex(e=>e.id===b.dataset.e);
    if(a==='exKg')g.ex[i].kg=!g.ex[i].kg;
    else if(a==='exMv'){const j=i+(+b.dataset.d);[g.ex[i],g.ex[j]]=[g.ex[j],g.ex[i]]}
    else if(a==='exDel'){if(!confirm('Видалити «'+g.ex[i].name+'»? Історія цієї вправи залишиться в «Прогресі».'))return;g.ex.splice(i,1)}
    else{const n=prompt('Назва нової вправи:');if(!n||!n.trim())return;g.ex.push({id:'x'+Date.now().toString(36),name:n.trim(),en:'',kg:true})}
    save();keep()}
});
document.addEventListener('input',ev=>{const t=ev.target;
  if(t.id==='q'){const o=cur();o.q=t.value;document.getElementById('libList').innerHTML=libList(o);return}
  if(!t.dataset.f)return;
  const s=S.sessions[t.dataset.k];if(!s)return;const x=s.ex[t.dataset.e],i=+t.dataset.i,st=x.sets[i];
  st[t.dataset.f]=t.value.trim().replace(',','.');if(t.dataset.f==='r'&&st.d===false&&hasR(st))delete st.d;save();
  const row=t.closest('.set');if(row){const dn=setDone(st);row.classList.toggle('f',dn);row.querySelector('.sn').textContent=dn?'✓':i+1;
    if(x.kg){const pm=prevMax(t.dataset.e,t.dataset.k);row.classList.toggle('pr',isPR(st,pm))}}});
document.addEventListener('change',ev=>{const t=ev.target,a=t.dataset.a,o=cur();if(!a)return;
  if(a==='planDay')setPlanDay(t.dataset.w,+t.value);
  else if(a==='gName'){const g=W(o.wid).groups.find(x=>x.id===o.gid);if(t.value.trim()){g.name=t.value.trim();save();render()}}
  else if(a==='exName'){const g=W(o.wid).groups.find(x=>x.id===o.gid),e=g.ex.find(x=>x.id===t.dataset.e);if(t.value.trim()){e.name=t.value.trim();save()}}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!document.activeElement.matches('input'))render()});

render(true);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
