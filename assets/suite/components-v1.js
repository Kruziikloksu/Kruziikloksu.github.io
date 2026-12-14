/* Staadnauvaal navigation primitives v1. No app auth, mutation, or routing replacement. */
const indexUrl='https://portal.staadnauvaal.top:15244/';
const registered=new WeakSet();
function node(tag,{cls='',text='',attrs={}}={}){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text)el.textContent=text;
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
export function rootedHome(value,origin){
 if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||value.includes('\\')||/[\u0000-\u0020]/.test(value))throw TypeError('Expected an application-local path');
 const u=new URL(value,origin);
 if(u.origin!==origin||u.username||u.password||u.search||u.hash)throw TypeError('Expected an application-local path');
 return u.pathname;
}
export class StaadBrand extends HTMLElement {
 connectedCallback(){
  if(registered.has(this))return;
  let home;
  try{home=rootedHome(this.getAttribute('home')||'/',location.origin)}catch{return}
  const name=this.getAttribute('service')?.trim();
  if(!name||name.length>48)return;
  registered.add(this);
  const brand=node('span',{cls:'sc-brand'});
  const wolf=node('a',{cls:'sc-hit sc-mark',attrs:{href:indexUrl,target:'_blank',rel:'noopener noreferrer','aria-label':'在新标签页打开 Index'}});
  wolf.append(node('img',{attrs:{src:'/favicon-32.png',alt:'',width:'24',height:'24',decoding:'async'}}));
  const own=node('a',{cls:'sc-hit sc-service',attrs:{href:home,'aria-label':name+' 首页'}});
  own.append(node('span',{cls:'sc-wordmark',text:'STAADNAUVAAL'}),node('span',{cls:'sc-service-label',text:name}));
  this.replaceChildren(brand);
  brand.append(wolf,own);
 }
}
export class StaadPath extends HTMLElement {
 connectedCallback(){
  if(registered.has(this))return;
  const raw=this.querySelector(':scope > ol');
  if(!raw)return;
  if(!raw.children.length)return;
  registered.add(this);
  this.classList.add('sc-path');
  this.setAttribute('role','navigation');
  this.setAttribute('aria-label',this.getAttribute('label')||'当前位置');
  raw.classList.add('sc-path-list');
  for(const item of raw.children)item.classList.add('sc-path-item');
 }
}
const liveDisclosures=new Set();
let outsideListener=false;
export function adoptDisclosure(details){
 if(!(details instanceof HTMLDetailsElement)||registered.has(details))return false;
 const trigger=details.querySelector(':scope > summary');
 const panel=details.querySelector(':scope > [data-staad-panel]');
 if(!trigger||!panel)return false;
 details.classList.add('sc-disclosure');
 trigger.classList.add('sc-hit','sc-account');
 panel.classList.add('sc-popover');
 registered.add(details);liveDisclosures.add(details);
 const choices=()=>[...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled])')].filter(n=>n.getClientRects().length);
 details.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&details.open){details.open=false;trigger.focus();ev.preventDefault();return}
  if((ev.key==='ArrowDown'||ev.key==='ArrowUp')&&ev.target===trigger){
   details.open=true; const a=choices(); (ev.key==='ArrowDown'?a.at(0):a.at(-1))?.focus(); ev.preventDefault();
  }
 });
 if(!outsideListener){outsideListener=true;document.addEventListener('pointerdown',ev=>{
   for(const d of liveDisclosures){
    if(!d.isConnected){liveDisclosures.delete(d);continue}
    if(d.open&&!ev.composedPath().includes(d))d.open=false;
   }
 },{passive:true});}
 return true;
}
if(!customElements.get('staad-brand'))customElements.define('staad-brand',StaadBrand);
if(!customElements.get('staad-path'))customElements.define('staad-path',StaadPath);
for(const d of document.querySelectorAll('details[data-staad-account]'))adoptDisclosure(d);

;
/* No internal APIs, no sessions, no new click handlers, no outside resources. */
(() => {
  const cardSelector='.suite-portal #visible-services .tile[href], [data-staad-surface="link-card"][href]';
  const entrySelector='.suite-portal main > .hero, [data-staad-entry]';
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let active=null, pending=null, frame=0;
  function node(kind,cls){
    const n=document.createElement(kind);n.className=cls;n.setAttribute('aria-hidden','true');return n;
  }
  function light(card){
    let layer=card.querySelector(':scope > .staad-card-light');
    if(!layer){
      layer=node('span','staad-card-light');
      card.setAttribute('data-staad-light-host','');
      card.append(layer);
    }
    return layer;
  }
  function point(card,x,y){
    const r=card.getBoundingClientRect();
    const localX=Math.max(0,Math.min(r.width,x-r.left)), localY=Math.max(0,Math.min(r.height,y-r.top));
    const cx=r.width/2, cy=r.height/2;
    const extent=Math.max(Math.abs(localX-cx)/Math.max(1,cx),Math.abs(localY-cy)/Math.max(1,cy));
    const scale=extent < .16 ? 0 : 1/extent;
    const values={'spot-x':localX,'spot-y':localY,'rim-x':scale ? cx+(localX-cx)*scale : cx,'rim-y':scale ? cy+(localY-cy)*scale : 0};
    for(const [key,v] of Object.entries(values)) card.style.setProperty('--staad-'+key,v.toFixed(1)+'px');
  }
  document.addEventListener('pointermove',e=>{
    if (!fine.matches) return;
    const card=e.target instanceof Element ? e.target.closest(cardSelector) : null;
    if (!card) {active=null;return;}
    if(active!==card){active=card;light(card);}
    pending=[card,e.clientX,e.clientY];
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;
      if(pending?.[0]===active && active?.isConnected)point(...pending);
    });
  },{passive:true});
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    const card=e.target instanceof Element ? e.target.closest(cardSelector) : null;
    if(card)light(card);
  },{passive:true});
  function arrive(){
    const target=document.querySelector(entrySelector);
    if(!target || reduced.matches || !CSS.supports('mask-composite','exclude'))return;
    /* One first entry per tab and site origin. Returning from bfcache and account polls do not replay. */
    try{
      if(sessionStorage.getItem('staad-frost-arrival'))return;
      sessionStorage.setItem('staad-frost-arrival','1');
    }catch{return;}
    const line=node('span','staad-arrival-trace');
    line.addEventListener('animationend',()=>line.remove(),{once:true});
    target.setAttribute('data-staad-light-host','');
    target.append(line);
    setTimeout(()=>line.remove(),740);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrive,{once:true});
  else arrive();
})();

