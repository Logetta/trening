'use strict';
/* =========================================================
   Анатомічна карта мʼязів (спереду і ззаду), SVG 100×180.
   Малюється ліва половина тіла, права — дзеркальна копія.
   Тіло — темно-синє, основні мʼязи — яскраво-червоні,
   допоміжні — світло-червоні.
   ========================================================= */
const MNAME={
  pecUpper:'Верх грудей',pecMid:'Середина грудей',pecLow:'Низ грудей',
  deltFront:'Передня дельта',deltSide:'Середня дельта',deltRear:'Задня дельта',
  biceps:'Біцепс',triceps:'Трицепс',forearms:'Передпліччя',
  trapsUp:'Верх трапеції',trapsMid:'Середина трапеції',trapsLow:'Низ трапеції',rhomboids:'Ромбоподібні',
  lats:'Найширші',lowerback:'Поперек (розгиначі спини)',abs:'Прямий мʼяз живота',obliques:'Косі мʼязи живота',
  quads:'Квадрицепс',adductors:'Привідні мʼязи стегна',glutes:'Сідниці',hams:'Задня поверхня стегна',calves:'Литки'
};
// [мʼяз | null, svg-фігура]
const A_ARM=[
  [null,'<ellipse cx="24" cy="74" rx="3.9" ry="10.2" transform="rotate(9 24 74)"/>','forearms'],
  [null,'<ellipse cx="21.4" cy="88.8" rx="3.2" ry="4.4" transform="rotate(9 21.4 88.8)"/>']];
const A_FRONT_SIDE=[
  ['trapsUp','<path d="M45.4 26.4C42.8 28.6 40 30.2 37.6 31l4.2 1.2 4-.8z"/>'],
  ['deltFront','<path d="M37.8 31.4C36.2 30.6 34 30.4 32 30.8l-2.8 15.4c2.2-2.8 4.4-5.6 6.4-7.6 1.4-2 2.2-4.6 2.2-7.2z"/>'],
  ['deltSide','<path d="M31 31.1c-2.7 1.1-4.5 3.7-4.9 7.1-.3 2.8.2 5.4 1.6 7.6l.6-.1z"/>'],
  ['pecUpper','<path d="M49.3 33.4c-3.7-1.2-7.9-1-10.4.7-1.1.9-1.8 2.2-2 3.8l12.4.3z"/>'],
  ['pecMid','<path d="M36.8 38.9l12.5.4v5.3l-11.9-.2c-.5-1.8-.7-3.8-.6-5.5z"/>'],
  ['pecLow','<path d="M37.8 45.4l11.5.3v2.5c-.4 1.1-1.7 2.4-3.5 2.5-4 .3-6.8-2.1-8-5.3z"/>'],
  ['biceps','<path d="M28.4 47.2c-2.4 2.2-3.8 5.6-3.8 9.2.1 2.4.7 4.2 1.8 5.4 2.4-1 4.2-3.4 5-6.4.7-3 .2-6-1.2-8.2z"/>'],
  ['forearms',A_ARM[0][1]],A_ARM[1],
  ['obliques','<path d="M36.4 52c-.8 8.4.4 17.4 3.5 25.8H43V53.4c-2.4-.1-4.6-.6-6.6-1.4z"/>'],
  ['quads','<path d="M39 86.4c-4.4 10.4-5.3 31.3-2.2 45.3 2.6 3 7.5 3 9.4.1.7-7.8.8-17.8.4-26.8-.4-6-1.2-11-2.2-15-2-.8-3.8-2-5.4-3.6z"/>'],
  ['adductors','<path d="M45.6 90.6c2 2.2 3.3 5.8 3.7 10.2.3 4.6-.3 9-1.4 12.8-.3-7-.7-13.8-2.3-23z"/>'],
  [null,'<ellipse cx="41.6" cy="136.6" rx="4.1" ry="3.4"/>'],
  [null,'<path d="M37.2 141.8c-1.7 8.2-.7 18.6 2.1 27.3h4.3c2.2-8.3 2.7-18.8 1-27.2-2.4.9-5 .9-7.4-.1z"/>'],
  [null,'<ellipse cx="41" cy="173.5" rx="4.9" ry="2.7"/>']];
const A_FRONT_CENTER=[
  [null,'<ellipse cx="50" cy="12.5" rx="7.6" ry="9.6"/>'],
  [null,'<path d="M45.6 20.8h8.8l.9 8.6c-3.6 1.4-7 1.4-10.6 0z"/>'],
  ['abs','<rect x="43.6" y="52.4" width="6" height="7" rx="2.2"/><rect x="50.4" y="52.4" width="6" height="7" rx="2.2"/><rect x="43.6" y="60.6" width="6" height="7" rx="2.2"/><rect x="50.4" y="60.6" width="6" height="7" rx="2.2"/><rect x="43.6" y="68.8" width="6" height="7.4" rx="2.2"/><rect x="50.4" y="68.8" width="6" height="7.4" rx="2.2"/><path d="M43.6 77.4h12.8v3.2c-2 2.6-4.2 4.4-6.4 4.4s-4.4-1.8-6.4-4.4z"/>'],
  [null,'<path d="M40 79.5c2.8 5.3 6.4 8.5 10 8.5s7.2-3.2 10-8.5l.6 5.2c-2.4 5-6.3 8.3-10.6 8.3s-8.2-3.3-10.6-8.3z"/>']];
const A_BACK_SIDE=[
  ['deltRear','<path d="M37.8 31.4C36.2 30.6 34 30.4 32 30.8l-2.8 15.4c2.2-2.8 4.4-5.6 6.4-7.6 1.4-2 2.2-4.6 2.2-7.2z"/>'],
  ['deltSide','<path d="M31 31.1c-2.7 1.1-4.5 3.7-4.9 7.1-.3 2.8.2 5.4 1.6 7.6l.6-.1z"/>'],
  ['rhomboids','<path d="M43.6 38.6l3.2 4.4 1.8 7c-1.7 0-3-.9-3.8-2.5-1.1-2.6-1.5-5.8-1.2-8.9z"/>'],
  ['lats','<path d="M40.6 37.2c-2.4.8-4.2 3.2-4.4 6.8 0 7 3.8 14.8 9.4 21.4l1.2-1.2c-1.4-4.2-2-8.6-2.4-12.8-2.2-4.6-3.6-9.4-3.8-14.2z"/>'],
  ['triceps','<path d="M28.2 46.8c-2.8 2.4-4.2 6-3.9 10 .2 2.4.9 4.2 2.2 5.4 2.5-1 4.3-3.6 5-6.8.7-3.4 0-6.4-1.6-8.6z"/>'],
  ['forearms',A_ARM[0][1]],A_ARM[1],
  ['lowerback','<path d="M47.4 52.6l1.9.4v26.2c-1.7.2-3.2-.4-4.2-1.6.2-9 .9-17.4 2.3-25z"/>'],
  ['glutes','<path d="M49.3 80.6c-3.8-.6-8.6-.1-10.6 3.6-1.6 3-1.2 7.2 1.2 9.8 2.4 2.6 6.4 3 9.4 1.4z"/>'],
  ['hams','<path d="M38.4 97.8c-2.2 10.8-1.9 23.6.7 34.4 2.4 1.6 4.8 1.6 7 0 1.6-11 1.9-23.4.8-34.1-2.8.6-5.8.6-8.5-.3z"/>'],
  [null,'<ellipse cx="41.6" cy="136.6" rx="4.1" ry="3.4"/>'],
  ['calves','<path d="M37.4 141.2c-2.2 4.4-2.4 11.2-.4 16.6 1.2 3.4 3.4 5.2 5.4 5 2.2-.4 3.5-3 3.6-6.6.2-5.4-1.4-11.4-4-15.4-1.4.6-3 .7-4.6.4z"/>'],
  [null,'<path d="M39 164h4.4l.3 5.4h-4.8z"/>'],
  [null,'<ellipse cx="41" cy="173.5" rx="4.9" ry="2.7"/>']];
const A_BACK_CENTER=[
  [null,'<ellipse cx="50" cy="12.5" rx="7.6" ry="9.6"/>'],
  [null,'<path d="M45.6 20.8h8.8l.9 6.6h-10.6z"/>'],
  ['trapsUp','<path d="M50 22.6c2.2 3.2 5.8 6 11 8.6l-3.2 3c-2.4 0-4.8-.8-7.8-2.4-3 1.6-5.4 2.4-7.8 2.4l-3.2-3c5.2-2.6 8.8-5.4 11-8.6z"/>'],
  ['trapsMid','<path d="M50 32.9c2.8 1.7 5.4 2.4 7.4 2.3l-2.8 6.4-4.6 1.6-4.6-1.6-2.8-6.4c2 .1 4.6-.6 7.4-2.3z"/>'],
  ['trapsLow','<path d="M46.6 43.4l3.4 1.2 3.4-1.2-2.2 7.2-1.2 3-1.2-3z"/>']];
const A_FRONT=new Set(['pecUpper','pecMid','pecLow','deltFront','deltSide','biceps','forearms','trapsUp','abs','obliques','quads','adductors']);
const A_BACK=new Set(['deltRear','deltSide','triceps','forearms','trapsUp','trapsMid','trapsLow','rhomboids','lats','lowerback','glutes','hams','calves']);
// межі мʼязів (ліва половина) для автоматичного кадрування мініатюр
const A_BOX={trapsUp:[38,22,50,34],trapsMid:[42,33,50,44],trapsLow:[46,42,50,54],rhomboids:[43,38,49,50],
  deltFront:[30,30,38,46],deltSide:[26,31,32,46],deltRear:[30,30,38,46],
  pecUpper:[36,32,50,38],pecMid:[36,38,50,45],pecLow:[37,45,50,51],
  biceps:[24,47,32,62],triceps:[24,47,32,62],forearms:[19,63,29,85],
  abs:[43,52,50,85],obliques:[36,52,43,78],lats:[36,37,47,66],lowerback:[45,52,50,80],
  quads:[34,86,47,135],adductors:[45,90,50,114],glutes:[37,80,50,97],hams:[36,97,48,134],calves:[35,140,47,163]};

const A_COL={p:'#ff2d46',s:'#ff8a95'};
// hi: {мʼяз:'p'|'s'}
function bodySVG(view,hi,vb){
  const side=view==='front'?A_FRONT_SIDE:A_BACK_SIDE,center=view==='front'?A_FRONT_CENTER:A_BACK_CENTER;
  const el=([m,s])=>{const k=m&&hi[m];
    if(k==='p')return `<g fill="${A_COL.p}" filter="url(#glow)">${s}</g><g fill="url(#shine)">${s}</g>`;
    if(k==='s')return `<g fill="${A_COL.s}" fill-opacity=".78">${s}</g>`;
    return `<g fill="url(#bodyg)" stroke="#3b5487" stroke-opacity=".55" stroke-width=".35">${s}</g>`};
  const sd=side.map(el).join('');
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img">${sd}<g transform="matrix(-1 0 0 1 100 0)">${sd}</g>${center.map(el).join('')}</svg>`;
}
function hiMap(p,s){const h={};(s||[]).forEach(m=>h[m]='s');(p||[]).forEach(m=>h[m]='p');return h}
// який ракурс краще показує ці мʼязи
function bestView(p){let f=0,b=0;p.forEach(m=>{if(A_FRONT.has(m)&&!A_BACK.has(m))f++;if(A_BACK.has(m)&&!A_FRONT.has(m))b++});return b>f?'back':'front'}
// квадратний кадр навколо основних мʼязів
function cropFor(p){
  let x0=99,y0=999,x1=0,y1=0;
  p.forEach(m=>{const b=A_BOX[m];if(!b)return;x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])});
  if(x1===0)return '10 0 80 180';
  if(x1>38){x1=100-x0}           // мʼязи корпусу — кадр симетричний
  const w=x1-x0,h=y1-y0,sz=Math.max(w,h)+12,cx=(x0+x1)/2,cy=(y0+y1)/2;
  return `${(cx-sz/2).toFixed(1)} ${(cy-sz/2).toFixed(1)} ${sz.toFixed(1)} ${sz.toFixed(1)}`;
}
// мініатюра: кадр на основні мʼязи
function anatThumb(p,s,cls){
  const v=bestView(p);
  return `<div class="thumb ${cls||''}">${bodySVG(v,hiMap(p,s),cropFor(p))}</div>`;
}
// повна фігура спереду + ззаду
function anatFull(p,s,labels){
  const h=hiMap(p,s);
  return `<div class="figs">${bodySVG('front',h,'12 0 76 180')}${bodySVG('back',h,'12 0 76 180')}</div>`+
    (labels?'<div class="figlab"><span>спереду</span><span>ззаду</span></div>':'');
}
function anatLegend(){return `<div class="alegend"><span><i style="background:${A_COL.p}"></i>основні</span><span><i style="background:${A_COL.s}"></i>допоміжні</span></div>`}
