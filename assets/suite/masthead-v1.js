import './components-v1.js';
const css=new URL('./masthead-v1.css',import.meta.url);
const common=new URL('./components-v1.css',import.meta.url);
function box(tag,name){const e=document.createElement(tag);if(name)e.className=name;return e;}
function slot(name){const s=document.createElement('slot');s.name=name;return s;}
function stylesheet(href){const a=document.createElement('link');a.rel='stylesheet';a.href=href.href;return a;}
/** The one shared masthead. Apps provide existing native nodes as slots, not DOM copies. */
export class StaadChrome extends HTMLElement{
 static observedAttributes=['service','home'];
 connectedCallback(){
  if(this.shadowRoot)return;
  const shadow=this.attachShadow({mode:'open'});
  const toolbar=box('header','sc-frame');
  const local=box('div','sc-brand-position');
  const tools=box('div','sc-tools');tools.append(slot('tools'));
  toolbar.append(local,tools);
  const trail=box('div','sc-trail-position');const t=slot('trail');trail.append(t);
  t.addEventListener('slotchange',()=>{trail.hidden=t.assignedElements().length===0;});trail.hidden=true;
  shadow.append(stylesheet(common),stylesheet(css),toolbar,trail);
  this.renderAttrs();
 }
 attributeChangedCallback(){if(this.shadowRoot)this.renderAttrs();}
 renderAttrs(){
  const place=this.shadowRoot?.querySelector('.sc-brand-position');if(!place)return;
  const title=(this.getAttribute('service')||'').trim().slice(0,48);
  const home=this.getAttribute('home')||'/';
  const x=box('staad-brand');x.setAttribute('service',title);x.setAttribute('home',home);
  place.replaceChildren(x);
  place.closest('header').setAttribute('aria-label',title||'Staadnauvaal');
 }
}
if(!customElements.get('staad-chrome'))customElements.define('staad-chrome',StaadChrome);
