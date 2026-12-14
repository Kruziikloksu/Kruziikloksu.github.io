const css=new URL('./actions-v1.css',import.meta.url);
const person='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><circle cx="12" cy="8" r="3.25"/><path d="M5.5 20v-1.25a6.5 6.5 0 0 1 13 0V20" stroke-linecap="round"/></svg>';
const chevron='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const more='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="19" cy="12" r="1.65"/></svg>';
export class StaadActions extends HTMLElement{
 static observedAttributes=['username','label'];
 connectedCallback(){
  if(!this.shadowRoot){
   const root=this.attachShadow({mode:'open'});
   root.innerHTML='<link rel="stylesheet"><button class="trigger" type="button" aria-controls="actions" aria-expanded="false"><span class="glyph"></span><span class="name"></span><span class="chevron">'+chevron+'</span></button><div id="actions" class="panel" popover="auto" aria-label="菜单" role="group"><div class="identity" hidden></div><slot></slot></div>';
   root.querySelector('link').href=css.href;
   this.trigger=root.querySelector('button');this.panel=root.querySelector('#actions');this.itemsSlot=root.querySelector('slot');
  }
  this.events?.abort();const ac=this.events=new AbortController(),opts={signal:ac.signal};
  this.native=typeof this.panel.showPopover==='function';
  this.trigger.addEventListener('click',e=>{
   if(this.isOpen())this.close();
   else this.open(e.detail===0);
  },opts);
  this.panel.addEventListener('toggle',()=>{
   this.trigger.setAttribute('aria-expanded',String(this.isOpen()));
   if(this.isOpen())this.place();
  },opts);
  this.panel.addEventListener('click',e=>{
   const target=e.composedPath().find(x=>x instanceof HTMLElement&&x.matches('[data-staad-item]')&&x.parentElement===this);
   if(target&&!target.matches(':disabled,[aria-disabled="true"],[data-staad-keep-open]'))queueMicrotask(()=>this.close());
  },opts);
  this.addEventListener('keydown',e=>{
   if(!this.isOpen()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();this.close(true);return;}
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
   const entry=e.composedPath().find(x=>x instanceof HTMLElement&&x.matches('button,a'));
   if(entry!==this.trigger&&!(entry?.hasAttribute('data-staad-item')))return;
   const items=this.items();if(!items.length)return;
   const current=items.indexOf(entry);
   const next=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowDown'?(current+1)%items.length:(current<=0?items.length-1:current-1);
   e.preventDefault();items[next].focus();
  },opts);
  this.itemsSlot.addEventListener('slotchange',()=>{if(this.isOpen())this.place();},opts);
  window.addEventListener('resize',()=>{if(this.isOpen())this.place();},opts);
  window.addEventListener('scroll',()=>{if(this.isOpen())this.place();},{...opts,capture:true,passive:true});
  if(!this.native)document.addEventListener('pointerdown',e=>{if(this.isOpen()&&!e.composedPath().includes(this))this.close();},opts);
  this.render();
 }
 disconnectedCallback(){this.close();this.events?.abort();}
 attributeChangedCallback(){if(this.trigger){this.render();if(this.isOpen())this.place();}}
 items(){return this.itemsSlot.assignedElements().filter(x=>x.matches('a[href][data-staad-item],button[data-staad-item]')&&!x.matches(':disabled,[aria-disabled="true"],[hidden],[tabindex="-1"]')&&x.getClientRects().length);}
 render(){
  const username=(this.getAttribute('username')||'').trim().slice(0,256);
  const label=(this.getAttribute('label')||'菜单').trim().slice(0,72)||'菜单';
  const visible=username||label;
  const identity=this.shadowRoot.querySelector('.identity');
  this.trigger.querySelector('.name').textContent=visible;
  this.trigger.querySelector('.glyph').innerHTML=username?person:more;
  this.trigger.setAttribute('aria-label',username?label+'：'+username:label);
  this.trigger.title=visible;this.panel.setAttribute('aria-label',label);
  identity.textContent=username;identity.hidden=!username;
 }
 isOpen(){return this.native?this.panel.matches(':popover-open'):this.panel.hasAttribute('data-open');}
 place(){
  const r=this.trigger.getBoundingClientRect(),p=this.panel;
  const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight,margin=9,gap=7;
  const panelWidth=Math.min(322,Math.max(1,w-2*margin));
  const left=Math.max(margin,Math.min(r.right-panelWidth,w-margin-panelWidth));
  const above=r.top-gap-margin,below=h-r.bottom-gap-margin;
  const useAbove=below<190&&above>below;
  const max=Math.max(1,Math.min(useAbove?above:below,480));
  p.style.inlineSize=panelWidth+'px';p.style.left=left+'px';p.style.maxBlockSize=max+'px';
  p.style.top=useAbove?'auto':Math.max(0,r.bottom+gap)+'px';
  p.style.bottom=useAbove?Math.max(0,h-r.top+gap)+'px':'auto';
 }
 open(focusFirst=false){
  this.place();
  if(this.native)this.panel.showPopover();
  else this.panel.setAttribute('data-open','');
  this.trigger.setAttribute('aria-expanded','true');
  if(focusFirst)this.items()[0]?.focus();
 }
 close(focusTrigger=false){
  if(!this.panel||!this.isOpen())return;
  if(this.native)this.panel.hidePopover();
  else this.panel.removeAttribute('data-open');
  this.trigger.setAttribute('aria-expanded','false');
  if(focusTrigger)this.trigger.focus();
 }
}
if(!customElements.get('staad-actions'))customElements.define('staad-actions',StaadActions);
