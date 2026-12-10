const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ColourSetOfferDialog-HZ-yhbZD.js","./index-Dqhk25Ub.js","./rolldown-runtime-BpQH8Ho1.js","./vendor-D71FA9ib.js","./index-DJxlAq9H.css","./CapIcon-CBf7EWG_.js","./PlutoniumIcon-kQ3nVbqj.js"])))=>i.map(i=>d[i]);
import{Co as e,Eo as t,Ui as n,Ws as r,bo as i,fs as a,go as o,la as s,ma as c,pa as l,vo as u,xo as d,yo as f}from"./index-Dqhk25Ub.js";import"./PlayerCard-B7rZuOK1.js";import{n as p,t as m}from"./CosmeticPreview-DSzivRto.js";var h=36e5,g=class extends d{constructor(...e){super(...e),this.palettes={},this.loaded=null,this.tick=null,this.generation=0,this.reload=()=>{let e=++this.generation;l().then(t=>{e===this.generation&&(this.loaded=t)})}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this.reload),this.reload(),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`userMeResponse`,this.reload),this.clearTick()}clearTick(){this.tick!==null&&clearTimeout(this.tick),this.tick=null}offer(){return!this.pattern||this.loaded===null?null:c(this.loaded.offers,this.pattern.name,this.loaded.flares)}async open(e){e.stopPropagation();let t=this.offer(),i=this.loaded?.publicId??null;if(t===null||i===null){this.requestUpdate();return}let{showColourSetOffer:a}=await n(async()=>{let{showColourSetOffer:e}=await import(`./ColourSetOfferDialog-HZ-yhbZD.js`);return{showColourSetOffer:e}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await a(t,this.pattern,this.palettes,i)===`bought`&&(r(),window.location.reload())}updated(){if(this.clearTick(),!this.isConnected)return;let e=this.offer();if(e===null)return;let t=e.expiresAt-Date.now();this.tick=setTimeout(()=>this.requestUpdate(),t%h||h)}render(){let n=this.offer();return n===null?e:t`<button
      type="button"
      data-colour-set-badge
      class="mt-2 flex min-h-9 w-full items-center justify-center rounded-lg border border-amber-400/60 bg-amber-400/15 px-2 py-1 text-center text-xs font-bold text-amber-200 hover:bg-amber-400/25"
      @click=${e=>void this.open(e)}
    >
      ${a(`store.colour_set.badge`,{hours:Math.max(1,Math.ceil((n.expiresAt-Date.now())/h))})}
    </button>`}};o([f({attribute:!1})],g.prototype,`pattern`,void 0),o([f({attribute:!1})],g.prototype,`palettes`,void 0),o([u()],g.prototype,`loaded`,void 0),g=o([i(`colour-set-offer-badge`)],g);var _={common:`text-white/60`,uncommon:`text-green-300`,rare:`text-sky-300`,epic:`text-purple-300`,legendary:`text-orange-300`},v=class extends d{constructor(...e){super(...e),this.entry=null,this.view=null,this.note=``,this.returnFocusTo=null,this.onKeyDown=e=>{if(e.key===`Tab`){let t=[...this.querySelectorAll(`[role='dialog'] button:not([disabled])`)];if(t.length===0)return;let n=t[0],r=t[t.length-1],i=document.activeElement,a=i instanceof HTMLElement&&this.contains(i);e.shiftKey&&(i===n||!a)?(e.preventDefault(),r.focus()):!e.shiftKey&&(i===r||!a)&&(e.preventDefault(),n.focus());return}e.key===`Escape`&&(e.stopPropagation(),e.preventDefault(),this.onClose?.())}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback();let e=document.activeElement;this.returnFocusTo=e instanceof HTMLElement&&e!==document.body?e:null,window.addEventListener(`keydown`,this.onKeyDown,{capture:!0})}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown,{capture:!0}),super.disconnectedCallback(),this.returnFocusTo?.isConnected&&this.returnFocusTo.focus(),this.returnFocusTo=null}firstUpdated(e){super.firstUpdated(e),this.querySelector(`[data-card-preview-close]`)?.focus()}render(){let n=this.entry;if(n===null||this.view===null)return e;let r=s(n.type,n.item),i=String(n.item.rarity);return t`<div
      class="fixed inset-0 z-[10000] flex items-center justify-center p-4"
    >
      <div
        data-card-preview-backdrop
        class="absolute inset-0 bg-black/80"
        @click=${()=>this.onClose?.()}
      ></div>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-item-preview-title"
        class="relative flex w-full max-w-4xl flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900 p-4 text-white shadow-2xl sm:p-6"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 flex-col">
            <span
              class="text-[11px] font-black uppercase tracking-wider ${_[i]??_.common}"
              >${a(`cosmetics.${i}`)} ·
              ${a(`win_modal.loadout_type_${n.type}`)}</span
            >
            <h2
              id="card-item-preview-title"
              class="truncate text-xl font-black text-white"
            >
              ${r}
            </h2>
          </div>
          <button
            type="button"
            data-card-preview-close
            aria-label=${a(`inventory_card.preview_close`)}
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-lg font-bold text-white hover:bg-white/10"
            @click=${()=>this.onClose?.()}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <player-card
          size="account"
          animated
          class="block w-full"
          .view=${this.view}
        ></player-card>
        ${this.note?t`<p class="text-xs text-white/60">${this.note}</p>`:e}
      </div>
    </div>`}};o([f({attribute:!1})],v.prototype,`entry`,void 0),o([f({attribute:!1})],v.prototype,`view`,void 0),o([f({type:String})],v.prototype,`note`,void 0),o([f({attribute:!1})],v.prototype,`onClose`,void 0),v=o([i(`card-item-preview`)],v);var y=24,b=class{constructor(e,t=y){this.host=e,this.pageSize=t,this.lists=new Map,this.watched=new Map,e.addController(this)}page(n,r,i){if(!m())return{items:i,more:e};let a=this.lists.get(n);return(a===void 0||a.key!==r)&&(a={key:r,limit:this.pageSize},this.lists.set(n,a)),i.length<=a.limit?{items:i,more:e}:{items:i.slice(0,a.limit),more:t`<div
        aria-hidden="true"
        data-progressive-sentinel=${n}
        class="col-span-full h-px"
      ></div>`}}hostUpdated(){for(let e of this.lists.keys()){let t=this.host.renderRoot.querySelector(`[data-progressive-sentinel="${e}"]`),n=this.lists.get(e),r=this.watched.get(e);if(r?.element===t&&r.state===n&&r.limit===n.limit||(r?.stop(),this.watched.delete(e),t===null))continue;let i=n.limit;this.watched.set(e,{element:t,state:n,limit:i,stop:p(t,t=>{!t||n!==this.lists.get(e)||n.limit!==i||(n.limit+=this.pageSize,this.host.requestUpdate())})})}}reset(){this.lists.clear(),this.stopWatching()}hostDisconnected(){this.stopWatching()}stopWatching(){for(let e of this.watched.values())e.stop();this.watched.clear()}};export{b as t};