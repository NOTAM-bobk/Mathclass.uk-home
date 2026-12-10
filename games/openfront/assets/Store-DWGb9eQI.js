import{$i as e,Ai as t,Ba as n,Ci as r,Co as i,Di as a,Eo as o,Fa as s,Hi as c,Hs as l,Ii as u,Il as d,Ji as f,Ki as p,La as m,Ni as h,Oc as g,Oi as _,Pl as v,Qi as y,Qn as b,Ra as ee,Ri as x,Sl as te,So as ne,Ti as re,Tl as ie,Ua as ae,Us as oe,Va as se,Ws as ce,Xi as le,Xn as ue,Zi as de,Zn as fe,_o as pe,a as me,ba as he,bc as ge,bo as S,c as _e,ca as ve,da as ye,ea as be,fs as C,go as w,gs as xe,hl as Se,ho as Ce,i as we,ji as Te,kc as Ee,l as De,la as T,ml as Oe,mo as ke,n as Ae,nr as je,o as Me,qs as Ne,r as Pe,s as Fe,sa as Ie,t as Le,ta as E,ua as Re,vi as ze,vo as D,wi as Be,wl as O,xo as k,yo as A,yr as j,za as Ve,zs as He}from"./index-Dqhk25Ub.js";import{a as Ue}from"./PlayerCard-B7rZuOK1.js";import"./PlutoniumIcon-kQ3nVbqj.js";import"./CurrencyDisplay-DT8DpZsK.js";import{t as We}from"./LeaderboardTribeTable-Dp_VFlEO.js";import{a as Ge,c as M,l as Ke}from"./CosmeticPreview-DSzivRto.js";import{n as qe}from"./EquippedCosmetics-CaBmI-AZ.js";import{n as Je,t as N}from"./PurchaseButton-C51b-ZJ9.js";import"./CosmeticCard-Ba5-LMaT.js";import"./InsufficientCurrencyDialog-BSLdzD0i.js";import{t as Ye}from"./ProgressiveList-a028Ed2l.js";import"./CosmeticPreviewModal-BKmmkS4d.js";import{a as Xe,i as P,n as Ze,r as F,t as Qe}from"./FeaturedPicks-DGDifgvl.js";var I={kind:`tab`,tab:`cosmetics`,subTab:`card`},$e=ve.map(e=>[Ie[e],e]),et=1904;function tt(e){return`unlockSource`in e&&e.unlockSource?!1:(e.priceHard??0)>0||(e.priceSoft??0)>0}function nt(e){let t=[];for(let[n,r]of $e){let i=e?.[n]??{};for(let e of Object.values(i))tt(e)&&ye(r,e)&&t.push({type:r,item:e})}return t}var L=class extends k{constructor(...e){super(...e),this.cosmetics=null,this.flares=[],this.tracker=null,this.requestedItem=null,this.username=``,this.badge=null,this.selected=null,this.previewing=null}createRenderRoot(){return this}willUpdate(e){e.has(`requestedItem`)&&this.requestedItem===null&&(this.selected=null)}updated(){this.showRequested();let e=this.tracker;if(e!==null){for(let t of this.querySelectorAll(`[data-card-store-item]`))e.observe(t,t.dataset.cardStoreItem,I);e.releaseDetached()}}showRequested(){let e=this.requestedItem;if(e===null||e===this.selected)return;let t=[...this.querySelectorAll(`[data-card-store-item]`)].find(t=>t.dataset.cardStoreItem===e);t!==void 0&&(this.selected=e,t.scrollIntoView({block:`center`}),this.updateComplete.then(async()=>{await t.querySelector(`purchase-button`)?.updateComplete,t.scrollIntoView({block:`center`}),t.querySelector(`purchase-button button:not([disabled])`)?.focus({preventScroll:!0})}),this.dispatchEvent(new CustomEvent(`requested-item-shown`,{bubbles:!0,composed:!0})))}buy(e,t,n,r){return this.tracker?.click(`${e}:${t.name}`,I),h({type:e,cosmetic:t,colorPalette:null,relationship:`purchasable`,key:`${e}:${t.name}`},n,I,r)}preview(e,t){return e===`cardBackground`||e===`cardTitle`?o`<player-card
        size="thumb"
        .view=${Ue({username:``,clanTag:null,badge:null,card:{background:e===`cardBackground`?t.name:void 0,title:e===`cardTitle`?t.name:void 0,trackers:[]}},this.cosmetics)}
      ></player-card>`:o`<div
      class="grid h-16 w-40 place-items-center rounded-lg bg-black/30 px-2 text-center text-sm font-bold"
    >
      ${T(e,t)}
    </div>`}previewView(e,t){return Ue({username:this.username,clanTag:null,badge:this.badge,card:{background:e===`cardBackground`?t.name:void 0,title:e===`cardTitle`?t.name:void 0,trackers:e===`cardTracker`?[{stat:t.stat,value:et}]:[]}},this.cosmetics)}closePreview(){this.previewing=null}renderPreview(){let e=this.previewing;return e===null?i:o`<card-item-preview
      .entry=${e}
      .view=${this.previewView(e.type,e.item)}
      .note=${e.type===`cardTracker`?C(`inventory_card.preview_sample`):``}
      .onClose=${()=>this.previewing=null}
    ></card-item-preview>`}render(){let e=nt(this.cosmetics);if(e.length===0)return o`<p class="p-6 text-center text-white/60">
        ${C(`store.no_card_items`)}
      </p>`;let t=new Set(this.flares),n=d(this.flares);return o`<div class="flex flex-wrap justify-center gap-3 p-3">
      ${e.map(({type:e,item:r})=>{let a=`${e}:${r.name}`,s=this.selected===a;return o`<div
          data-card-store-item=${a}
          data-cosmetic-shell
          data-cosmetic-rarity=${String(r.rarity)}
          ?data-card-store-selected=${s}
          class="flex w-44 flex-col gap-1.5 rounded-xl border-2 p-2 text-white ${s?`ring-4 ring-sky-400 ring-offset-2 ring-offset-black`:``}"
        >
          <button
            type="button"
            data-card-store-preview
            aria-label=${C(`inventory_card.preview`,{name:T(e,r)})}
            class="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            @click=${()=>this.previewing={type:e,item:r}}
          >
            ${this.preview(e,r)}
          </button>
          <span
            class="text-[10px] font-bold uppercase tracking-wider text-white/50"
            >${C(`win_modal.loadout_type_${e}`)}</span
          >
          <span class="truncate text-sm font-bold"
            >${T(e,r)}</span
          >
          ${!n&&(e===`cardTitle`||e===`cardTracker`)?o`<span
                  data-card-store-needs-card
                  class="text-[11px] font-bold text-amber-300"
                  >${C(`store.card_item_needs_background`)}</span
                >`:i}
          ${t.has(a)?o`<span
                  class="rounded-md bg-white/10 py-1 text-center text-xs font-bold"
                  >${C(`my_card.owned`)}</span
                >`:o`<purchase-button
                  .priceHard=${r.priceHard??null}
                  .priceSoft=${r.priceSoft??null}
                  .listPriceHard=${r.listPriceHard??null}
                  .listPriceSoft=${r.listPriceSoft??null}
                  .promotion=${r.promotion??null}
                  .rarity=${String(r.rarity)}
                  .itemName=${T(e,r)}
                  .onPurchaseHard=${t=>this.buy(e,r,`hard`,t)}
                  .onPurchaseSoft=${t=>this.buy(e,r,`soft`,t)}
                ></purchase-button>`}
        </div>`})}
      ${this.renderPreview()}
    </div>`}};w([A({attribute:!1})],L.prototype,`cosmetics`,void 0),w([A({attribute:!1})],L.prototype,`flares`,void 0),w([A({attribute:!1})],L.prototype,`tracker`,void 0),w([A({attribute:!1})],L.prototype,`requestedItem`,void 0),w([A({attribute:!1})],L.prototype,`username`,void 0),w([A({attribute:!1})],L.prototype,`badge`,void 0),w([D()],L.prototype,`selected`,void 0),w([D()],L.prototype,`previewing`,void 0),L=w([S(`card-store-grid`)],L);var R=20,z=2e3,B=class extends k{constructor(...e){super(...e),this.amount=100,this.currentPlacement=()=>{try{return this.placement?.()}catch{return}},this.buy=async()=>{let e=this.currentPlacement(),t=de(await be({kind:`custom_currency`,hardAmount:this.amount,...e?{placement:e}:{}}),`store.custom_currency_purchase_success`);t!==null&&await ke(t)},this.activateListener={capture:!0,handleEvent:e=>{try{let t=e.target;if(!(t instanceof Element)||t.closest(`purchase-button`)===null)return;this.onActivate?.()}catch{}}}}createRenderRoot(){return this}clamp(e){return Number.isFinite(e)?Math.min(z,Math.max(R,Math.floor(e))):R}get priceDollars(){return(this.amount/20).toFixed(2)}onSlider(e){this.amount=this.clamp(Number(e.target.value))}onInputChange(e){this.amount=this.clamp(Number(e.target.value))}render(){let e=`$${this.priceDollars}`;return o`
      <article
        data-custom-currency-card
        data-cosmetic-shell
        data-cosmetic-rarity="common"
        style="background:linear-gradient(to top, rgba(80,80,80,0.55) 0%, rgba(15,15,20,0.85) 100%);border-color:rgba(255,255,255,0.15)"
        class="relative flex h-full w-full flex-col items-center overflow-visible rounded-xl border border-white/20 transition-all duration-200 ease-out hover:-translate-y-1 hover:z-10 hover:shadow-[0_0_10px_rgba(255,255,255,0.5)]"
      >
        <span
          data-custom-currency-name
          class="w-full whitespace-normal break-words px-3 pt-3 text-center text-sm font-bold leading-tight text-white"
          >${C(`store.custom_amount`)}</span
        >

        <div
          data-cosmetic-main
          class="group relative flex w-full flex-col items-center gap-2 rounded-xl px-3 pb-3 pt-2"
        >
          <div
            data-custom-currency-preview
            class="relative flex w-full aspect-square flex-col items-center justify-center gap-1 overflow-hidden rounded-lg bg-white/5 p-2"
          >
            <plutonium-icon class="block shrink-0" .size=${64}></plutonium-icon>
            <label for="custom-plutonium-amount" class="sr-only"
              >${C(`store.plutonium_amount`)}</label
            >
            <input
              id="custom-plutonium-amount"
              type="number"
              class="custom-plutonium-input w-full min-w-0 max-w-24 text-center bg-black/30 border border-green-500/30 rounded px-1 py-0.5 text-lg font-black leading-none text-green-400 outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400/40"
              aria-label=${C(`store.plutonium_amount`)}
              min=${R}
              max=${z}
              step="1"
              .value=${String(this.amount)}
              @change=${this.onInputChange}
            />
            <span
              class="text-[10px] font-bold leading-none text-white/50 uppercase"
              >${C(`cosmetics.hard`)}</span
            >
            <span
              data-custom-currency-price
              class="pt-0.5 text-sm font-bold leading-none text-blue-300"
              >${e}</span
            >
          </div>

          <input
            type="range"
            class="w-full accent-green-500 cursor-pointer"
            aria-label=${C(`store.plutonium_amount`)}
            min=${R}
            max=${z}
            step="1"
            .value=${String(this.amount)}
            @input=${this.onSlider}
          />
        </div>

        <div
          data-cosmetic-action
          class="mt-auto w-full px-3 pb-3 pt-2"
          @click=${this.activateListener}
        >
          <purchase-button
            class="block w-full"
            .dollarPrice=${e}
            .onPurchaseDollar=${this.buy}
            .inlineCheckout=${{request:{kind:`custom_currency`,hardAmount:this.amount},amountCents:this.amount*5,successMessageKey:`store.custom_currency_purchase_success`,placement:this.currentPlacement}}
          ></purchase-button>
        </div>
      </article>
    `}};w([D()],B.prototype,`amount`,void 0),w([A({attribute:!1})],B.prototype,`placement`,void 0),w([A({attribute:!1})],B.prototype,`onActivate`,void 0),B=w([S(`custom-currency-card`)],B);var V=class extends k{constructor(...e){super(...e),this.cosmetics=null,this.userMeResponse=!1,this.mode=`select`,this.affiliateCode=null,this.search=``,this.effectType=null,this.tabbed=!1,this.focusedKey=null,this.activeType=O[0],this.activeNukeType=ie[0],this.userSettings=new Ee,this.renderedItems=[],this.pages=new Ye(this),this._onChange=()=>this.requestUpdate()}connectedCallback(){super.connectedCallback(),window.addEventListener(`${g}:${ge}`,this._onChange)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`${g}:${ge}`,this._onChange)}createRenderRoot(){return this}select(e,t,n){this.userSettings.setSelectedEffectName(e,t??void 0),n!==void 0&&window.dispatchEvent(new CustomEvent(`show-message`,{detail:{message:C(`inventory.selected_cosmetic`,{name:M(n)}),duration:2e3}})),this.requestUpdate()}effectiveEffectType(){return this.tabbed?this.activeType:this.effectType??this.activeType}activeSlot(){let e=this.effectiveEffectType();return e===`nukeExplosion`?this.activeNukeType:e}resolvedItems(){let e=this.resolvedCache;if(e?.cosmetics===this.cosmetics&&e.userMeResponse===this.userMeResponse&&e.affiliateCode===this.affiliateCode)return e.items;let t=x(this.cosmetics,this.userMeResponse,this.affiliateCode);return this.resolvedCache={cosmetics:this.cosmetics,userMeResponse:this.userMeResponse,affiliateCode:this.affiliateCode,items:t},t}emitActiveSlot(e=this.resolvedItems()){let t=this.effectiveEffectType(),n=this.activeSlot(),r=this.userSettings.getSelectedEffectName(n),i=r?e.find(e=>e.type===`effect`&&e.effectType===t&&e.cosmetic?.name===r&&this.slotForTile(t,e)===n)??null:null;this.onActiveSlotChange?.({effectType:t,slot:n,resolved:i})}selectEffectType(e){this.activeType=e;let t=this.resolvedItems();this.emitActiveSlot(t),this.emitVisiblePurchaseItems(t)}selectNukeType(e){this.activeNukeType=e;let t=this.resolvedItems();this.emitActiveSlot(t),this.emitVisiblePurchaseItems(t)}slotForTile(e,t){return e===`nukeExplosion`?this.nukeTypeOf(t)??this.activeNukeType:e}matchesSearch(e){let t=this.search.trim().toLowerCase();if(!t)return!0;let n=e.cosmetic?.name;return n?n.toLowerCase().includes(t)||c(`effects`,n).toLowerCase().includes(t):!1}itemsForType(e,t){let n=e.filter(e=>e.type===`effect`&&e.cosmetic!==null&&e.effectType===t&&this.matchesSearch(e));return this.mode===`purchase`?n.filter(e=>e.relationship===`purchasable`):n.filter(e=>e.relationship===`owned`)}visiblePurchaseItems(e){let t=this.tabbed?this.activeType:this.effectType;return(t?[t]:O).flatMap(t=>{let n=this.itemsForType(e,t);return t===`nukeExplosion`?n.filter(e=>this.nukeTypeOf(e)===this.activeNukeType):n})}emitVisiblePurchaseItems(e){this.mode===`purchase`&&this.onVisiblePurchaseItemsChange?.(this.visiblePurchaseItems(e??this.resolvedItems()))}updated(e){(e.has(`cosmetics`)||e.has(`userMeResponse`)||e.has(`affiliateCode`)||e.has(`mode`)||e.has(`search`)||e.has(`effectType`)||e.has(`tabbed`))&&this.emitVisiblePurchaseItems(this.renderedItems)}renderTile(e,t){if(this.mode===`purchase`)return o`<cosmetic-card
        data-store-product
        data-cosmetic-key=${t.key}
        class="block h-full min-w-0"
        showNewBadge
        .resolved=${t}
        state=${t.key===this.focusedKey?`focused`:`idle`}
        .onActivate=${()=>this.onPurchaseFocus?.(t)}
        .actionContent=${this.renderPurchaseAction?.(t)??i}
      ></cosmetic-card>`;let n=t.cosmetic?.name??null,r=this.userSettings.getSelectedEffectName(e);return o`<cosmetic-card
      .resolved=${t}
      state=${n===null&&r===null||n!==null&&r===n?`equipped`:`idle`}
      .onActivate=${()=>this.select(e,n,t)}
    ></cosmetic-card>`}nukeTypeOf(e){let t=e.cosmetic;return t&&v(t)?t.attributes.nukeType:null}renderNukeTypeTabBar(){return o`
      <div class="flex items-center justify-center gap-2 px-4 pt-3">
        ${ie.map(e=>o`<button
            class="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition-colors ${this.activeNukeType===e?`bg-blue-600 text-white`:`bg-white/5 text-white/50 hover:text-white/80 hover:bg-white/10`}"
            @click=${()=>this.selectNukeType(e)}
          >
            ${C(`effects.nukeType.${e}`)}
          </button>`)}
      </div>
    `}renderTabBar(){return o`
      <div
        class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-b border-white/10 px-4"
      >
        ${O.map(e=>o`<button
            class="-mb-px max-w-full shrink-0 whitespace-normal border-b-2 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${this.activeType===e?`border-malibu-blue text-aquarius`:`border-transparent text-white/40 hover:text-white/70`}"
            @click=${()=>this.selectEffectType(e)}
          >
            ${C(`effects.type.${e}`)}
          </button>`)}
      </div>
    `}renderUnequip(){if(this.mode!==`select`||!this.tabbed&&this.effectType===null)return i;let e=this.activeSlot();return o`<div class="flex justify-end px-4 pt-3">
      <button
        type="button"
        data-effects-unequip
        ?disabled=${this.userSettings.getSelectedEffectName(e)===null}
        class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        @click=${()=>this.select(e,null)}
      >
        ${C(`inventory.unequip`)}
      </button>
    </div>`}render(){let e=this.resolvedItems();this.renderedItems=e;let t=this.tabbed?this.activeType:this.effectType,n=t?[t]:O,r=t===`nukeExplosion`,a=n.map(t=>{let n=this.itemsForType(e,t);return t===`nukeExplosion`&&(n=n.filter(e=>this.nukeTypeOf(e)===this.activeNukeType)),{type:t,items:n}}).filter(e=>e.items.length>0),s;s=a.length===0?t&&this.mode===`select`?o`<p
              data-effects-empty=${t}
              class="px-4 pt-4 pb-8 text-center text-sm font-medium text-white/60"
            >
              ${C(`inventory.no_owned_effects_of_type`,{type:C(`effects.type.${t}`)})}
            </p>`:t?o`<div class="p-4"></div>`:o`<div
                class="text-white/40 text-sm font-bold uppercase tracking-wider text-center py-8"
              >
                ${C(`store.no_effects`)}
              </div>`:o`
        <div class="flex flex-col gap-4 p-4">
          ${a.map(e=>{let n=this.pages.page(`effects-${e.type}`,`${this.mode}:${this.activeNukeType}:${this.search}`,e.items);return o`
              <div class="flex flex-col">
                ${t?i:o`<h3
                        class="text-white/70 text-sm font-black uppercase tracking-wider px-2 pb-2 mb-2 border-b border-white/10"
                      >
                        ${C(`effects.type.${e.type}`)}
                      </h3>`}
                ${!t&&e.type===`nukeExplosion`?this.renderNukeTypeTabBar():i}
                <div
                  data-effects-items
                  class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                >
                  ${n.items.map(t=>this.renderTile(this.slotForTile(e.type,t),t))}
                  ${n.more}
                </div>
              </div>
            `})}
        </div>
      `;let c=r?this.renderNukeTypeTabBar():i,l=this.renderUnequip();return this.tabbed?o`${this.renderTabBar()}${c}${l}${s}`:o`${c}${l}${s}`}};w([A({attribute:!1})],V.prototype,`cosmetics`,void 0),w([A({attribute:!1})],V.prototype,`userMeResponse`,void 0),w([A({type:String})],V.prototype,`mode`,void 0),w([A({attribute:!1})],V.prototype,`affiliateCode`,void 0),w([A({type:String})],V.prototype,`search`,void 0),w([A({type:String})],V.prototype,`effectType`,void 0),w([A({type:Boolean})],V.prototype,`tabbed`,void 0),w([A({attribute:!1})],V.prototype,`onActiveSlotChange`,void 0),w([A({attribute:!1})],V.prototype,`onPurchaseFocus`,void 0),w([A({attribute:!1})],V.prototype,`onVisiblePurchaseItemsChange`,void 0),w([A({attribute:!1})],V.prototype,`renderPurchaseAction`,void 0),w([A({type:String})],V.prototype,`focusedKey`,void 0),w([D()],V.prototype,`activeType`,void 0),w([D()],V.prototype,`activeNukeType`,void 0),V=w([S(`effects-grid`)],V);var H=class extends k{constructor(...e){super(...e),this.linked=null,this._onUserMe=e=>{this.linked=he(e.detail)}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this._onUserMe);let e=j();e!==null&&(this.linked=he(e.response))}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`userMeResponse`,this._onUserMe)}render(){return this.linked===!1?o`<div class="no-game-portal flex items-center">
      <button
        class="px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-200 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30 cursor-pointer hover:bg-red-500/30"
        data-i18n="common.not_logged_in"
        @click=${()=>{window.showPage?.(`page-account`)}}
      >
        ${C(`common.not_logged_in`)}
      </button>
    </div>`:o``}};w([D()],H.prototype,`linked`,void 0),H=w([S(`not-logged-in-warning`)],H);var U=class extends k{constructor(...e){super(...e),this.pack=null,this.actionContent=i,this.portal=null,this.onKeyDown=e=>{e.key===`Escape`&&this.close()},this.relayPreview=e=>{e.stopPropagation(),this.openPreview(e.detail)}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.portal=document.createElement(`div`),document.body.appendChild(this.portal),window.addEventListener(`keydown`,this.onKeyDown)}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown),this.portal&&=(ne(o``,this.portal),this.portal.remove(),null),super.disconnectedCallback()}close(){this.dispatchEvent(new CustomEvent(`close`))}openPreview(e){Je(e)&&this.dispatchEvent(new CustomEvent(`open-cosmetic-preview`,{bubbles:!0,composed:!0,detail:e}))}render(){return this.portal&&ne(this.pack?this.renderOverlay(this.pack):o``,this.portal),o``}renderOverlay(e){let t=e.cosmetic,n=e.packItems??[];return o`<div
      class="fixed inset-0 z-[10020] flex items-center justify-center bg-black/80"
      @click=${e=>{e.target===e.currentTarget&&this.close()}}
      @open-cosmetic-preview=${this.relayPreview}
    >
      <div
        data-pack-contents
        role="dialog"
        aria-label=${t.displayName}
        class="relative mx-4 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-surface p-6 shadow-2xl"
      >
        <button
          type="button"
          aria-label=${C(`common.close`)}
          @click=${()=>this.close()}
          class="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-xl leading-none text-white/50 transition-all hover:bg-white/10 hover:text-white"
        >
          ×
        </button>
        <h2 class="mb-1 pr-8 text-lg font-bold text-white">
          ${t.displayName}
        </h2>
        ${t.description?o`<p class="mb-4 text-sm text-white/60">
                ${t.description}
              </p>`:o`<div class="mb-4"></div>`}
        ${n.length===0?o`<p class="py-6 text-center text-sm text-white/50">
                ${C(`store.pack_no_items`)}
              </p>`:o`<div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                ${n.map(e=>o`<div
                      data-pack-contents-item=${e.key}
                      class="flex min-w-0 flex-col items-center gap-1"
                    >
                      <cosmetic-card
                        class="block w-full"
                        .resolved=${e}
                        .onActivate=${e=>this.openPreview(e)}
                      ></cosmetic-card>
                      <span
                        data-pack-contents-type
                        class="text-[10px] font-bold uppercase tracking-wider text-white/50"
                        >${Ke(e)}</span
                      >
                    </div>`)}
              </div>`}
        ${this.actionContent===i?i:o`<div data-pack-contents-action class="mx-auto mt-4 max-w-xs">
                ${this.actionContent}
              </div>`}
      </div>
    </div>`}};w([A({attribute:!1})],U.prototype,`pack`,void 0),w([A({attribute:!1})],U.prototype,`actionContent`,void 0),U=w([S(`pack-contents-dialog`)],U);var W=class extends k{constructor(...e){super(...e),this.tribeName=``,this.stats=null,this.loadSeq=0}createRenderRoot(){return this}updated(e){e.has(`tribeName`)&&this.tribeName!==``&&this.load(this.tribeName)}async load(e){let t=++this.loadSeq;this.stats=null;let n=await He(e);t===this.loadSeq&&(this.stats=n)}renderFigures(e){return o`<div class="grid grid-cols-2 gap-2">
      <div
        class="bg-surface rounded-lg border border-white/10 px-3 py-2 flex flex-col"
      >
        <span
          class="text-[11px] font-bold uppercase tracking-wider text-white/40"
        >
          ${C(`store.tribe_stats_games`)}
        </span>
        <span class="font-mono text-lg text-white">
          ${e.gamesAppeared.toLocaleString()}
        </span>
      </div>
      <div
        class="bg-surface rounded-lg border border-white/10 px-3 py-2 flex flex-col"
        title=${C(`leaderboard_modal.tribes_reach_value_tooltip`,{count:e.playerReach.toLocaleString()})}
      >
        <span
          class="text-[11px] font-bold uppercase tracking-wider text-white/40"
        >
          ${C(`leaderboard_modal.tribes_reach`)}
        </span>
        <span class="font-mono text-lg text-white">
          ${e.playerReach.toLocaleString()}
        </span>
      </div>
    </div>`}renderStats(e){let t=We(e.window.start),n=We(e.window.end),r=t!==null&&n!==null?C(`store.tribe_stats_window`,{days:e.window.days,start:t,end:n}):C(`store.tribe_stats_window_short`,{days:e.window.days});return o`<div class="flex flex-col gap-4">
      <div class="flex items-center gap-2 text-sm">
        <span class="text-white/40 font-medium">
          ${C(`store.tribe_stats_owner`)}
        </span>
        <player-name
          class="min-w-0"
          .username=${e.ownerUsername}
          .publicId=${e.ownerPublicId}
        ></player-name>
      </div>
      <section class="flex flex-col gap-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-white/60">
          ${r}
        </h3>
        ${this.renderFigures(e.window)}
      </section>
      <section class="flex flex-col gap-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-white/60">
          ${C(`store.tribe_stats_lifetime`)}
        </h3>
        ${this.renderFigures(e.lifetime)}
      </section>
    </div>`}renderBody(){return this.stats===null?b():this.stats===!1?o`<p class="text-sm font-medium text-red-400">
        ${C(`store.tribe_stats_failed`)}
      </p>`:this.renderStats(this.stats)}renderBoostedBadge(){if(this.stats===null||this.stats===!1)return i;let e=this.stats.activeBoosts;return e===0?i:o`<span
      class="shrink-0 text-xs font-bold text-amber-300 bg-amber-400/10 border border-amber-400/20 rounded px-2 py-0.5"
    >
      ${C(`store.tribe_stats_boosted`,{multiplier:e+1})}
    </span>`}render(){return o`<div class="flex flex-col gap-4">
      ${ue({titleContent:o`<span
          class="text-white text-xl font-bold tracking-wide break-words hyphens-auto min-w-0 inline-flex items-center gap-2"
        >
          ${this.stats!==null&&this.stats!==!1?this.stats.name:this.tribeName} ${this.renderBoostedBadge()}
        </span>`,onBack:()=>this.dispatchEvent(new CustomEvent(`back`)),ariaLabel:C(`common.back`),padded:!1,showDivider:!1})}
      ${this.renderBody()}
    </div>`}};w([A({attribute:!1})],W.prototype,`tribeName`,void 0),w([D()],W.prototype,`stats`,void 0),W=w([S(`tribe-stats-view`)],W);var G,rt=100,K={pending:`active`,live:`active`,rejected:`rejected`,revoked:`rejected`},it={active:{labelKey:`store.tribe_status_active`,classes:`bg-green-500/20 text-green-300 border-green-500/30`},rejected:{labelKey:`store.tribe_status_rejected`,classes:`bg-red-500/20 text-red-300 border-red-500/30`}},q=G=class extends k{constructor(...e){super(...e),this.userMeResponse=!1,this.data=null,this.purchasing=!1,this.notice=null,this.tribeNamesConfig=null,this.boostingId=null,this.boostNotice=null,this.insufficientInfo=null,this.statsName=null,this.loadStarted=!1,this.submit=async e=>{if(e.preventDefault(),this.purchasing)return;let t=this.input?.value.trim()??``;if(t.length===0){this.notice={kind:`error`,text:C(`store.tribe_name_required`)};return}if(this.hardBalance<0){this.notice={kind:`error`,text:this.debtText(-this.hardBalance)};return}this.purchasing=!0,this.notice=null;let n=await Ne(t);if(this.purchasing=!1,n.ok){this.input&&(this.input.value=``),this.notice={kind:`success`,text:C(`store.tribe_purchase_live`,{name:n.data.displayName})},await this.refreshAfterPurchase();return}if(n.code===`debt`){this.notice={kind:`error`,text:C(`store.pack_debt`,{debt:n.debt})},await this.refreshAfterPurchase();return}if(n.code===`insufficient_balance`){let e=await this.refreshAfterPurchase(),n=this.price;if(n===null||e===!1){this.notice={kind:`error`,text:C(`store.purchase_failed`)};return}let r=G.hardBalanceOf(e),i=G.balanceOutcome(r,n);if(i!==`shortfall`){this.notice={kind:`error`,text:i===`debt`?this.debtText(-r):C(`store.purchase_failed`)};return}this.showInsufficient(t,n,r);return}if(n.code===`duplicate`){this.notice={kind:`error`,text:C(`store.tribe_duplicate`)};return}if(n.code===`rate_limited`){let e=n.retryAfterSeconds;this.notice={kind:`error`,text:e&&e>0?C(`store.tribe_rate_limited`,{seconds:e}):C(`store.purchase_failed`)};return}this.notice={kind:`error`,text:G.refusalText(n)}},this.boost=async e=>{let t=this.tribeNamesConfig;if(t===null||this.boostingId!==null)return;let n=t.boostPriceHard;if(this.hardBalance<0){this.boostNotice={kind:`error`,text:this.debtText(-this.hardBalance)};return}if(this.hardBalance<n){this.showInsufficient(e.displayName,n,this.hardBalance);return}if(!await Ce(C(`store.tribe_boost_confirm`,{name:e.displayName,price:n,days:t.boostDurationDays}),{heading:C(`store.tribe_boost_heading`),variant:`warning`}))return;this.boostingId=e.id,this.boostNotice=null;let r=await xe(e.id,crypto.randomUUID());if(this.boostingId=null,r.ok){this.boostNotice={kind:`success`,text:C(`store.tribe_boost_success`,{name:e.displayName})},await this.refreshAfterPurchase();return}if(r.code===`debt`){this.boostNotice={kind:`error`,text:C(`store.pack_debt`,{debt:r.debt})},await this.refreshAfterPurchase();return}if(r.code===`insufficient_balance`){let t=await this.refreshAfterPurchase();if(t===!1){this.boostNotice={kind:`error`,text:C(`store.tribe_boost_failed`)};return}let r=G.hardBalanceOf(t),i=G.balanceOutcome(r,n);if(i!==`shortfall`){this.boostNotice={kind:`error`,text:i===`debt`?this.debtText(-r):C(`store.tribe_boost_failed`)};return}this.showInsufficient(e.displayName,n,r);return}if(r.code===`not_found`){this.boostNotice={kind:`error`,text:C(`store.tribe_boost_gone`)},await this.load();return}this.boostNotice={kind:`error`,text:C(`store.tribe_boost_failed`)}}}createRenderRoot(){return this}updated(){!this.loadStarted&&this.userMeResponse!==!1&&(this.loadStarted=!0,this.load())}async load(){let[e,t]=await Promise.all([l(),Be()]);this.data=e,this.tribeNamesConfig=t?.tribeNames??null}get price(){return this.tribeNamesConfig?.priceHard??null}get hardBalance(){return this.userMeResponse===!1?0:this.userMeResponse.player.currency?.hard??0}async refreshAfterPurchase(){await this.load(),ce();let e=await oe();return e===!1?!1:(document.dispatchEvent(new CustomEvent(`userMeResponse`,{detail:e,bubbles:!0,cancelable:!0})),e)}static hardBalanceOf(e){return e===!1?0:e.player.currency?.hard??0}static balanceOutcome(e,t){return e<0?`debt`:t-e<=0?`unexplained`:`shortfall`}static refusalText(e){switch(e.code){case`length`:return C(`store.tribe_name_length`,{min:e.min,max:e.max});case`invalid_charset`:return C(`store.tribe_name_charset`);case`invalid_no_letter`:return C(`store.tribe_name_no_letter`);case`not_allowed`:return C(`store.tribe_name_not_allowed`);default:return C(`store.purchase_failed`)}}debtText(e){return C(`store.pack_debt`,{debt:String(e)})}showInsufficient(e,t,n){this.insufficientInfo={currency:C(`cosmetics.hard`),shortfall:Math.max(1,t-n),item:e,canTopUp:!0}}renderLoginPrompt(){return o`<div
      class="flex flex-col items-center justify-center gap-4 py-16 text-center"
    >
      <p class="text-white/60 font-medium">
        ${C(`store.tribes_login_required`)}
      </p>
      <button
        class="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase tracking-wider text-sm transition-colors cursor-pointer"
        @click=${()=>window.showPage?.(`page-account`)}
      >
        ${C(`main.sign_in`)}
      </button>
    </div>`}renderPurchaseCard(){let e=this.price;return o`<section
      class="bg-surface rounded-xl border border-white/10 p-6 flex flex-col gap-3"
    >
      <h3 class="text-lg font-bold text-white">
        ${C(`store.tribes_purchase_heading`)}
      </h3>
      <p class="text-white/60 text-sm leading-relaxed">
        ${C(`store.tribes_purchase_description`)}
      </p>
      <form class="flex flex-col sm:flex-row gap-2" @submit=${this.submit}>
        <label for="tribe-name-input" class="sr-only"
          >${C(`store.tribe_name_placeholder`)}</label
        >
        <input
          id="tribe-name-input"
          type="text"
          maxlength=${rt}
          placeholder=${C(`store.tribe_name_placeholder`)}
          class="flex-1 min-w-0 bg-black/30 border border-white/10 rounded px-3 py-2 text-white outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/40"
          ?disabled=${this.purchasing}
        />
        <button
          type="submit"
          class="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded px-4 py-2 whitespace-nowrap transition-colors cursor-pointer"
          ?disabled=${this.purchasing||e===null}
        >
          ${C(`store.purchase_tribe_button`)}
          ${e===null?``:o`<span class="flex items-center gap-1">
                  <plutonium-icon .size=${18}></plutonium-icon>${e}
                </span>`}
        </button>
      </form>
      ${this.notice?o`<p
              class="text-sm font-medium ${this.notice.kind===`success`?`text-green-400`:`text-red-400`}"
            >
              ${this.notice.text}
            </p>`:``}
    </section>`}renderBoostStatus(e){let t=e.activeBoosts??0;if(t===0)return i;let n=t===1?C(`store.tribe_boost_count`):C(`store.tribe_boost_count_plural`,{count:t}),r=e.boostExpiresAt?new Date(e.boostExpiresAt):null,a=r!==null&&!Number.isNaN(r.getTime())?r.toLocaleDateString(void 0,{month:`short`,day:`numeric`}):null;return o`<span class="text-xs text-amber-300 mt-0.5">
      ${n}${a?o` ·
            ${C(`store.tribe_boost_next_expiry`,{date:a})}`:``}
    </span>`}renderBoostButton(e){let t=this.tribeNamesConfig;return t===null||K[e.status]!==`active`?i:o`<button
      class="shrink-0 flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold uppercase tracking-wider rounded px-2.5 py-1.5 transition-colors cursor-pointer"
      ?disabled=${this.boostingId!==null}
      @click=${()=>this.boost(e)}
    >
      ${C(`store.tribe_boost_button`)}
      <span class="flex items-center gap-0.5 normal-case">
        <plutonium-icon .size=${14}></plutonium-icon>${t.boostPriceHard}
      </span>
    </button>`}renderStatsButton(e){return K[e.status]===`active`?o`<button
      class="shrink-0 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-bold uppercase tracking-wider rounded px-2.5 py-1.5 transition-colors cursor-pointer"
      @click=${()=>this.statsName=e.displayName}
    >
      ${C(`store.tribe_stats_button`)}
    </button>`:i}renderTribeRow(e){let t=it[K[e.status]];return o`<div
      class="flex items-center justify-between gap-3 bg-surface rounded-lg border border-white/10 px-4 py-3"
    >
      <div class="flex flex-col min-w-0">
        <span class="font-bold text-white truncate">${e.displayName}</span>
        ${this.renderBoostStatus(e)}
        ${e.reviewReason?o`<span class="text-xs text-white/50 mt-0.5"
                >${e.reviewReason}</span
              >`:``}
      </div>
      <div class="shrink-0 flex items-center gap-2">
        ${this.renderStatsButton(e)} ${this.renderBoostButton(e)}
        <span
          class="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded border ${t.classes}"
        >
          ${C(t.labelKey)}
        </span>
      </div>
    </div>`}renderList(){if(this.data===null)return b();if(this.data===!1)return o`<p
        class="text-white/40 text-sm font-bold uppercase tracking-wider text-center py-8"
      >
        ${C(`store.tribes_load_failed`)}
      </p>`;let e=[...this.data.names].sort((e,t)=>(t.activeBoosts??0)-(e.activeBoosts??0));return e.length===0?o`<p
        class="text-white/40 text-sm font-bold uppercase tracking-wider text-center py-8"
      >
        ${C(`store.no_tribes`)}
      </p>`:o`<div class="flex flex-col gap-2">
      ${e.map(e=>this.renderTribeRow(e))}
    </div>`}render(){return this.userMeResponse===!1?this.renderLoginPrompt():this.statsName===null?o`<div
      class="p-6 lg:p-8 flex flex-col gap-6 max-w-2xl mx-auto w-full"
    >
      ${this.renderPurchaseCard()}
      <section class="flex flex-col gap-3">
        <h3
          class="text-sm font-bold uppercase tracking-wider text-white/60 px-1"
        >
          ${C(`store.your_tribes_heading`)}
        </h3>
        ${this.boostNotice?o`<p
                class="text-sm font-medium px-1 ${this.boostNotice.kind===`success`?`text-green-400`:`text-red-400`}"
              >
                ${this.boostNotice.text}
              </p>`:``}
        ${this.renderList()}
      </section>
      <insufficient-currency-dialog
        .info=${this.insufficientInfo}
        @close=${()=>this.insufficientInfo=null}
      ></insufficient-currency-dialog>
    </div>`:o`<div
        class="p-6 lg:p-8 flex flex-col gap-6 max-w-2xl mx-auto w-full"
      >
        <tribe-stats-view
          .tribeName=${this.statsName}
          @back=${()=>this.statsName=null}
        ></tribe-stats-view>
      </div>`}};w([A({attribute:!1})],q.prototype,`userMeResponse`,void 0),w([D()],q.prototype,`data`,void 0),w([D()],q.prototype,`purchasing`,void 0),w([D()],q.prototype,`notice`,void 0),w([D()],q.prototype,`tribeNamesConfig`,void 0),w([D()],q.prototype,`boostingId`,void 0),w([D()],q.prototype,`boostNotice`,void 0),w([D()],q.prototype,`insufficientInfo`,void 0),w([D()],q.prototype,`statsName`,void 0),w([pe(`#tribe-name-input`)],q.prototype,`input`,void 0),q=G=w([S(`tribes-panel`)],q);var at=new Intl.NumberFormat(`en-US`,{style:`currency`,currency:`USD`});function ot(e){return at.format(e/100)}var J=`store_featured_layout`,st=4,ct=3,lt=4;function Y(e){return new Set(e.flatMap(e=>e.map(e=>e.key)))}function ut(){let e=new Date;return new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth(),e.getUTCDate()+1)).toISOString()}function X(e,t){let n=2166136261;for(let r of`${e}:${t}`)n=Math.imul(n^r.charCodeAt(0),16777619);return n>>>0}function dt(e){return Se.options.includes(e)}function ft(e){return e!==void 0&&Oe.options.includes(e)}var pt=`[data-store-flash], [data-featured-deal-hero]`,mt=`block w-full max-w-xs empty:hidden`,ht=`(min-width: 40rem)`,gt=`(min-width: 80rem)`;function _t(){return typeof window.matchMedia!=`function`||window.matchMedia(gt).matches?4:window.matchMedia(ht).matches?3:2}function vt(e){return new Date(e).toLocaleTimeString(void 0,{hour:`2-digit`,minute:`2-digit`})}var yt=[`new`,`sale`,`patterns`,`flags`,`crowns`,`card`];function Z(e){if(e.startsWith(`crown:`))return`crowns`;if(e.startsWith(`flag:`))return`flags`;let t=e.split(`:`)[0];return Re(t)?`card`:`patterns`}var bt=15e3,xt=8;function Q(e){let t=Date.now();return(e?.promotions??[]).some(e=>new Date(e.endsAt).getTime()<=t)}var $=class extends fe{constructor(...e){super(...e),this.routerName=`store`,this.cosmetics=null,this.playPrices=null,this.affiliateCode=null,this.userMeResponse=!1,this.authSettled=!1,this.cosmeticsSubTab=`patterns`,this.requestedItem=null,this.inspected=null,this.previewingCosmetic=null,this.visibleGroups=[],this.openedPack=null,this.pages=new Ye(this),this.featuredVisible=!1,this.featuredRowLength=4,this.rowQueries=[],this.firstOnOpen=!1,this.dealRollover=null,this.shownFlashPromotionId=null,this.featuredNewGroups=[],this.featuredLayoutArm=null,this.featuredLayoutExposed=!1,this.featuredLayoutExposing=!1,this.dailyPicksTimer=null,this.onRowLengthChange=()=>{let e=_t();e!==this.featuredRowLength&&(this.featuredRowLength=e,this.isModalOpen&&this.activeTab===`featured`&&(this.selectVisible(this.groupsForTab(this.activeTab)),this.requestUpdate()))},this.onCosmeticsChanged=()=>{this.loadCatalog().then(()=>{this.selectVisible(this.groupsForTab(this.activeTab)),this.refreshOpenedPack(),this.requestUpdate()})},this.onUserMeEvent=e=>{let t=e;this.onUserMe(t.detail)},this.onOpenCosmeticPreview=e=>{let t=e,n=e.target;n?.closest?.(`pack-contents-dialog`)||this.trackClick(t.detail,n),this.previewingCosmetic=t.detail,this.requestUpdate()},this.rowObserver=null,this.saleEndTimer=null,this.saleEndAt=0,this.newEndTimer=null,this.newEndAt=0,this.saleRetryTimer=null,this.saleRefetchGeneration=0,this.catalogRequest=0,this.settledCatalogRequest=0,this.alignFrame=null,this.purchasablesCache=null,this.tracker=null,this.openSource=null,this.openCounted=!1,this.customAmountPlacement=()=>this.placementFor(this.querySelector(`custom-currency-card`)??this),this.trackCustomAmountClick=()=>{try{let e=this.customAmountPlacement();e&&this.tracker?.click(n,e)}catch{}}}cardBadge(){let e=this.userMeResponse===!1?null:this.userMeResponse.player.progress;return e?{level:e.level,prestige:e.prestige,legend:e.legend}:null}modalConfig(){return this.affiliateCode?{showScrollToTop:!0}:{showScrollToTop:!0,tabs:[...this.featuredVisible?[{key:`featured`,label:C(`store.featured`)}]:[],{key:`packs`,label:C(`store.packs`)},{key:`subscriptions`,label:C(`store.subscriptions`)},{key:`bundles`,label:C(`store.bundles`)},{key:`cosmetics`,label:C(`store.cosmetics`)},{key:`effects`,label:C(`store.effects`)},{key:`tribes`,label:C(`store.tribes`)}]}}open(e){this.isModalOpen||(this.cosmetics=E()??this.cosmetics,this.featuredRowLength=_t(),this.featuredVisible=this.cosmetics===null||r()||Q(this.cosmetics)||this.featuredHasContent(),this.firstOnOpen=!0,this.featuredLayoutArm=Ve(J),this.featuredLayoutExposed=!1),super.open(e)}connectedCallback(){super.connectedCallback(),document.addEventListener(`userMeResponse`,this.onUserMeEvent),document.addEventListener(s,this.onCosmeticsChanged);let e=j();if(e!==null&&this.onUserMe(e.response),this.addEventListener(`open-cosmetic-preview`,this.onOpenCosmeticPreview),typeof ResizeObserver<`u`&&(this.rowObserver??=new ResizeObserver(()=>N(this)),this.rowObserver.observe(this)),typeof window.matchMedia==`function`){this.rowQueries=[ht,gt].map(e=>window.matchMedia(e));for(let e of this.rowQueries)e.addEventListener(`change`,this.onRowLengthChange)}}disconnectedCallback(){document.removeEventListener(`userMeResponse`,this.onUserMeEvent),document.removeEventListener(s,this.onCosmeticsChanged),this.removeEventListener(`open-cosmetic-preview`,this.onOpenCosmeticPreview),this.rowObserver?.disconnect();for(let e of this.rowQueries)e.removeEventListener(`change`,this.onRowLengthChange);this.rowQueries=[],this.tracker?.dispose(),this.tracker=null,this.alignFrame!==null&&cancelAnimationFrame(this.alignFrame),this.alignFrame=null,this.clearNewEnd(),this.clearDailyPicksRollover(),this.saleEndTimer!==null&&clearTimeout(this.saleEndTimer),this.saleEndTimer=null,this.saleRetryTimer!==null&&clearTimeout(this.saleRetryTimer),this.saleRetryTimer=null,this.saleRefetchGeneration++,this.dealRollover=null,this.shownFlashPromotionId=null,this.requestUpdate(),super.disconnectedCallback()}updated(e){super.updated(e),this.observeProducts(),this.observeFlashExposure(),this.recordFeaturedLayoutExposure(),this.scheduleDailyPicksRollover(),N(this),!(typeof requestAnimationFrame>`u`)&&(this.alignFrame??=requestAnimationFrame(()=>{this.alignFrame=null,N(this)}))}showsTiledFeatured(){return this.featuredLayoutArm!==null&&this.featuredLayoutArm.variant!==`control`}recordFeaturedLayoutExposure(){let e=this.featuredLayoutArm;e===null||this.featuredLayoutExposed||this.featuredLayoutExposing||!this.isModalOpen||this.activeTab!==`featured`||this.querySelector(`[data-featured]`)!==null&&Ve(J)?.variant===e.variant&&(this.featuredLayoutExposing=!0,ee(J,`ui`).then(t=>{this.featuredLayoutExposing=!1,t&&e===this.featuredLayoutArm&&(this.featuredLayoutExposed=!0)}))}scheduleDailyPicksRollover(){if(this.dailyPicksTimer!==null||!this.isModalOpen||!this.showsTiledFeatured())return;let e=Date.parse(ut())-Date.now()+1e3;this.dailyPicksTimer=setTimeout(()=>{this.dailyPicksTimer=null,this.requestUpdate()},e)}clearDailyPicksRollover(){this.dailyPicksTimer!==null&&clearTimeout(this.dailyPicksTimer),this.dailyPicksTimer=null}refreshOpenedPack(){let e=this.openedPack;if(e===null)return;let t=x(this.cosmetics,this.userMeResponse,this.affiliateCode).find(t=>t.type===`cosmeticPack`&&t.key===e.key);t===void 0?this.closePack():this.openedPack=t}async onUserMe(e){this.userMeResponse=e,this.authSettled=!0,this.requestUpdate(),await this.loadCatalog(),this.selectVisible(this.groupsForTab(this.activeTab)),await this.refresh()}renderHeader(){let e=this.userMeResponse===!1?void 0:this.userMeResponse.player.currency;return ue({title:C(`store.title`),onBack:()=>this.close(),ariaLabel:C(`common.back`),rightContent:o`<div class="flex items-center gap-4">
        ${e?o`<currency-display
                .hard=${e.hard}
                .soft=${e.soft}
              ></currency-display>`:``}
        <not-logged-in-warning></not-logged-in-warning>
      </div>`})}resolvedPurchasables(){let e=[this.cosmetics,this.userMeResponse,this.affiliateCode,this.playPrices],t=this.purchasablesCache;if(t&&t.inputs.every((t,n)=>t===e[n]))return t.items;let n=this.resolvePurchasables();return this.purchasablesCache={inputs:e,items:n},n}resolvePurchasables(){return De(this.cosmetics,this.userMeResponse,this.affiliateCode,this.playPrices)}sellable(e){return _e(e,this.playPrices)}playPrice(e){return Me(e,this.playPrices)}cosmeticsGroups(e){let t=this.resolvedPurchasables();if(e===`sale`||e===`new`)return P(t,e);let n=a(t.filter(e=>e.type===`pattern`||e.type===`skin`)),r=t.filter(e=>e.type===`flag`).map(e=>[e]),i=t.filter(e=>e.type===`crown`).map(e=>[e]);return e===`card`?[]:Xe(e===`flags`?r:e===`crowns`?i:n)}featuredSections(){return Qe(this.resolvedPurchasables(),this.featuredRowLength)}featuredHasContent(){let e=this.featuredSections();return e.deal!==void 0||e.new.length>0||e.sale.length>0}ownedFlashDeal(){if(this.userMeResponse===!1)return null;for(let e of x(this.cosmetics,this.userMeResponse,null)){if(e.relationship!==`owned`)continue;let t=ze(e.cosmetic);if(t?.kind!==`flash`)continue;let n=e.cosmetic.promotion?.id;if(n===void 0)continue;let r=Le(this.cosmetics,n);if(r!==null)return{name:r,endsAt:t.endsAt,promotionId:n}}return null}groupsForTab(e){if(this.affiliateCode)return a(this.resolvedPurchasables().filter(e=>{let t=e.cosmetic;return t!==null&&`affiliateCode`in t&&t.affiliateCode===this.affiliateCode}));if(e===`cosmetics`){let e=this.cosmeticsGroups(this.cosmeticsSubTab);return e.length===0&&(this.cosmeticsSubTab===`sale`||this.cosmeticsSubTab===`new`)&&this.cosmetics!==null&&this.settledCatalogRequest===this.catalogRequest?(this.cosmeticsSubTab=`patterns`,this.cosmeticsGroups(`patterns`)):e}if(e===`featured`){let e=this.featuredSections();return this.featuredNewGroups=e.new,[...e.deal?[e.deal]:[],...e.new,...e.sale]}return e===`effects`?this.resolvedPurchasables().filter(e=>e.type===`effect`).map(e=>[e]):e===`packs`?this.resolvedPurchasables().filter(e=>e.type===`pack`).map(e=>[e]):e===`bundles`?x(this.cosmetics,this.userMeResponse,this.affiliateCode).filter(e=>e.type===`cosmeticPack`&&(e.relationship!==`blocked`||this.ownedPackItemNames(e).length>0)).map(e=>[e]):e===`subscriptions`?x(this.cosmetics,this.userMeResponse,this.affiliateCode).filter(e=>e.type===`subscription`&&(e.relationship===`purchasable`&&this.sellable(e)||e.relationship===`owned`)).map(e=>[e]):[]}inspect(e){this.inspected=e,this.requestUpdate()}activate(e){this.trackClick(e,this.productFor(e)),e.type===`cosmeticPack`&&(this.openedPack=e),Je(e)&&(this.previewingCosmetic=e),this.inspect(e)}placementFor(e){let t=e.closest(`[data-featured-section]`)?.dataset.featuredSection;if(ft(t))return{kind:`featured`,section:t};if(e.closest(`[data-store-flash]`))return{kind:`flash`};if(this.affiliateCode)return{kind:`affiliate`};let n=this.activeTab;if(dt(n))return n===`cosmetics`?{kind:`tab`,tab:n,subTab:this.cosmeticsSubTab}:{kind:`tab`,tab:n}}observeProducts(){if(!(this.tracker===null||typeof IntersectionObserver>`u`)){this.tracker.releaseDetached();for(let e of this.querySelectorAll(`[data-store-product][data-cosmetic-key]`)){let t=e.dataset.cosmeticKey,n=this.placementFor(e);t&&n&&this.tracker.observe(e,t,n)}}}observeFlashExposure(){let e=this.querySelector(pt);e!==null&&this.isModalOpen&&m.observe(e,`store_flash`,()=>this.cosmetics!==null&&this.cosmetics===E())}productFor(e){let t=null;for(let n of this.querySelectorAll(`[data-store-product][data-cosmetic-key]`)){let r=n;if(n.dataset.cosmeticKey===e.key||r.resolved?.key===e.key||r.variants?.some(t=>t.key===e.key)){if(n.getClientRects().length>0)return n;t??=n}}return t}trackClick(e,t){try{let n=this.placementFor(t??this);n&&this.tracker?.click(e.key,n)}catch{}}closePack(){this.openedPack=null,this.requestUpdate()}reconcileInspection(e){let t=e.flat(),n=this.requestedItem;if(n!==null){let e=t.find(e=>qe(e.key,n));if(e!==void 0){this.requestedItem=null,this.inspected=e;return}}let r=t.find(e=>e.key===this.inspected?.key);this.inspected=r??e[0]?.[0]??null}selectVisible(e){this.visibleGroups=e,this.reconcileInspection(e)}onTabEnter(e){this.selectVisible(this.groupsForTab(e)),this.requestUpdate()}visibleCosmeticsSubTabs(){let e=this.cosmeticsGroups(`new`).length>0,t=this.cosmeticsGroups(`sale`).length>0,n=nt(this.cosmetics).length>0;return yt.filter(r=>r===this.cosmeticsSubTab||(r!==`new`||e)&&(r!==`sale`||t)&&(r!==`card`||n))}setCosmeticsSubTab(e){this.cosmeticsSubTab=e,this.selectVisible(this.cosmeticsGroups(e)),this.requestUpdate()}ownedPackItemNames(e){return Te(e.cosmetic,this.userMeResponse).map(t=>{let n=re(t,e.packItems??[]);return n?M(n):t.name})}renderStatus(e,t=!1){return o`<span
      data-store-status
      class="mt-2 flex min-h-11 w-full items-center justify-center rounded-lg border px-2 py-1.5 text-center font-bold ${t?`border-white/15 bg-white/5 text-xs text-white/60`:`border-emerald-500/40 bg-emerald-500/15 text-base text-emerald-300`}"
      >${e}</span
    >`}renderCardAction(e,t){if(e.type===`subscription`&&e.relationship===`owned`)return this.renderStatus(C(`store.subscribed`));if(e.type===`cosmeticPack`){if(e.relationship===`owned`)return this.renderStatus(C(`store.pack_owned`));if(e.relationship===`blocked`)return this.renderStatus(C(`store.pack_partially_owned`,{items:this.ownedPackItemNames(e).join(`, `)}),!0)}return this.renderPurchaseAction(e,t)}renderColourSetBadge(e,t=``){return e.type!==`pattern`||e.cosmetic===null?i:o`<colour-set-offer-badge
      class=${t}
      .pattern=${e.cosmetic}
      .palettes=${this.cosmetics?.colorPalettes??{}}
    ></colour-set-offer-badge>`}renderCosmeticCards(e=this.visibleGroups,t=!1,n=`block h-full min-w-0`,r=`card`,a=!0,s=!1){return o`${e.map(e=>{let c=e.find(e=>e.key===this.inspected?.key),l=c??e[0],u=a?o`${this.renderCardAction(l,t)}${this.renderColourSetBadge(l)}`:i;return o`<cosmetic-card
        data-store-product
        data-cosmetic-key=${e[0].key}
        class=${n}
        previewSize=${r}
        showNewBadge
        ?tile=${s}
        .resolved=${e[0]}
        .variants=${e.length>1||e[0].type===`pattern`||e[0].type===`skin`?e:[]}
        .activeVariantKey=${l.key}
        .actionContent=${u}
        state=${c?`focused`:`idle`}
        .onActivate=${e=>this.activate(e)}
        .onVariantActivate=${e=>this.inspect(e)}
      ></cosmetic-card>`})}`}renderPurchaseAction(t,n){let r=t.cosmetic,i=t.relationship===`purchasable`,a=e(),s=i?this.playPrice(t):null,c=i&&!a&&(t.type===`pack`||t.type===`subscription`)?r?.product??null:null,l=i&&!a&&t.type===`subscription`&&c===null?ot(t.cosmetic.priceMonthly):``,u=s??l,d=i&&r?p(r,`hard`):null,f=i&&r?p(r,`soft`):null,m=()=>{try{return this.placementFor(this.productFor(t)??this)}catch{return}},g=(e,n)=>h(t,e,m(),e===`hard`?n??d?.price:e===`soft`?n??f?.price:void 0),_=t.type===`pack`&&c!==null&&r?.name!==void 0?le(c.price):null;return o`<purchase-button
      .product=${c}
      .dollarPrice=${u}
      .inlineCheckout=${_===null?null:{request:{kind:`currency_pack`,packName:r.name},amountCents:_,successMessageKey:`store.currency_pack_purchase_success`,placement:m}}
      .priceHard=${d?.price??null}
      .priceSoft=${f?.price??null}
      .listPriceHard=${d?.listPrice??null}
      .listPriceSoft=${f?.listPrice??null}
      .promotion=${r?.promotion??null}
      .rarity=${r?.rarity??`common`}
      .itemName=${M(t)}
      .dollarLabelKey=${t.type===`subscription`&&n?`store.switch_button`:``}
      .priceSuffix=${t.type===`subscription`?C(`store.price_per_month`):``}
      .onPurchaseDollar=${c||u?()=>g(`dollar`):void 0}
      .onPurchaseHard=${d===null?void 0:e=>g(`hard`,e)}
      .onPurchaseSoft=${f===null?void 0:e=>g(`soft`,e)}
    ></purchase-button>`}renderBrowserLayout(e,t=`grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4`){return o`<div data-store-browser class="grid grid-cols-1 gap-4 p-3">
      <div data-store-grid class=${t}>${e}</div>
    </div>`}renderBrowser(e,t){let n=this.pages.page(`store-grid`,`${this.affiliateCode??``}:${this.activeTab}:${this.cosmeticsSubTab}`,e),r=e.length===0?t.trailingContent?o``:o`<div
              class=${`${t.emptyClass??`col-span-full`} py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40`}
            >
              ${C(t.emptyTranslationKey)}
            </div>`:this.renderCosmeticCards(n.items,t.userHasSubscription,t.cardClass,t.previewSize);return this.renderBrowserLayout(o`${r}${n.more}${t.trailingContent??``}`,t.gridClass)}renderCosmeticsPanel(){let e=this.visibleCosmeticsSubTabs(),t=this.cosmeticsSubTab===`sale`?Ze(this.visibleGroups):void 0,n=this.cosmeticsSubTab===`flags`?`store.no_flags`:this.cosmeticsSubTab===`crowns`?`store.no_crowns`:this.cosmeticsSubTab===`new`?`store.no_new_items`:this.cosmeticsSubTab===`sale`?`store.no_sale_items`:`store.no_skins`;return o`
      <div
        class="flex flex-nowrap items-center gap-6 overflow-x-auto border-b border-white/10 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>button:first-of-type]:ms-auto [&>button:last-of-type]:me-auto"
      >
        ${e.map(e=>o`<button
            data-store-subtab=${e}
            class="-mb-px flex items-center gap-1.5 shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${this.cosmeticsSubTab===e?`border-malibu-blue text-aquarius`:`border-transparent text-white/40 hover:text-white/70`}"
            @click=${()=>this.setCosmeticsSubTab(e)}
          >
            ${e===`sale`?o`<span
                    class="h-2 w-2 rounded-full bg-aquarius shadow-[0_0_6px_var(--color-aquarius)]"
                    aria-hidden="true"
                  ></span>`:i}${C(e===`sale`?`store.on_sale`:e===`new`?`store.new_tab`:`store.${e}`)}
          </button>`)}
      </div>
      ${this.cosmeticsSubTab===`card`?o`<card-store-grid
              .cosmetics=${this.cosmetics}
              .flares=${this.userMeResponse===!1?[]:this.userMeResponse.player.flares??[]}
              .tracker=${this.tracker??null}
              .requestedItem=${this.requestedItem}
              .username=${this.userMeResponse===!1?``:this.userMeResponse.player.username??``}
              .badge=${this.cardBadge()}
              @requested-item-shown=${()=>this.requestedItem=null}
            ></card-store-grid>`:t?o`${this.renderFlashHero(t)}
              ${(()=>{let e=this.visibleGroups.filter(e=>e!==t);return e.length>0?this.renderBrowser(e,{emptyTranslationKey:n}):i})()}`:this.renderBrowser(this.visibleGroups,{emptyTranslationKey:n})}
      ${this.renderPackDialog()}
    `}renderFlashHero(e,t=!1){let n=e.map(e=>ze(e.cosmetic)).find(e=>e!==null);if(!n)return o``;let r=e.find(e=>e.key===this.inspected?.key)??e[0],i=C(`store.flash_sale_hero_title`,{name:M(e[0]),percent:n.percentOff}),a=this.renderCosmeticCards([e],!1,void 0,`card`,!1),s=e=>o`<span
        class="flex items-baseline gap-2 rounded-lg bg-black/30 px-3 py-2 text-xs font-bold uppercase tracking-wider text-dawn-blue"
      >
        ${C(`store.flash_ends_in`)}
        <sale-countdown
          class="${e} font-black normal-case tracking-normal tabular-nums text-white"
          format="clock"
          .endsAt=${n.endsAt}
        ></sale-countdown>
      </span>`;return t?o`<section
        data-featured-section="deal"
        data-featured-deal-hero
        class="mx-3 mt-3 flex min-h-56 flex-row items-center gap-4 rounded-xl border border-aquarius/50 bg-gradient-to-br from-deep-navy via-deep-navy to-malibu-blue/50 p-4 shadow-[0_0_28px_rgba(63,169,245,0.25)] sm:min-h-72 sm:items-stretch"
      >
        <div class="w-32 shrink-0 sm:w-52">${a}</div>
        <div
          class="flex min-w-0 flex-1 flex-col items-start justify-center gap-2 sm:gap-3"
        >
          <span
            class="text-xs font-black uppercase tracking-widest text-aquarius sm:text-sm"
          >
            ${C(`store.flash_sale`)}
          </span>
          <span class="text-lg font-black leading-tight text-white sm:text-2xl"
            >${i}</span
          >
          <span class="hidden max-w-sm text-sm text-dawn-blue sm:block"
            >${C(`store.flash_sale_hero_body`)}</span
          >
          <div
            data-store-flash-buy
            class="w-full max-w-xs [&_button]:min-h-11 [&_button]:text-lg sm:[&_button]:min-h-14 sm:[&_button]:text-2xl [&_s]:text-sm [&_s]:text-white/75 sm:[&_s]:text-base"
          >
            ${this.renderCardAction(r,!1)}
          </div>
          ${this.renderColourSetBadge(r,mt)}
          ${s(`text-xl sm:text-2xl`)}
          <span data-featured-deal-at class="text-xs text-dawn-blue"
            >${C(`store.featured_next_deal_at`,{time:vt(n.endsAt)})}</span
          >
        </div>
      </section>`:o`<section
      data-store-flash
      class="mx-3 mt-3 flex flex-col items-center gap-4 rounded-xl border border-aquarius/50 bg-gradient-to-br from-deep-navy via-deep-navy to-malibu-blue/50 p-4 shadow-[0_0_28px_rgba(63,169,245,0.25)] sm:flex-row sm:items-stretch"
    >
      <div class="w-44 shrink-0 sm:w-52">${a}</div>
      <div
        class="flex flex-1 flex-col items-center justify-center gap-3 text-center sm:items-start sm:text-left"
      >
        <span
          class="flex items-center gap-1.5 text-sm font-black uppercase tracking-widest text-aquarius"
        >
          ${C(`store.flash_sale`)}
        </span>
        <span class="text-2xl font-black leading-tight text-white"
          >${i}</span
        >
        <span class="max-w-sm text-sm text-dawn-blue"
          >${C(`store.flash_sale_hero_body`)}</span
        >
        <!-- The price, and the way to pay it, beside the offer at full size
             rather than small on the card: the card above carries none. -->
        <div
          data-store-flash-buy
          class="w-full max-w-xs [&_button]:min-h-14 [&_button]:text-2xl [&_s]:text-base [&_s]:text-white/75"
        >
          ${this.renderCardAction(r,!1)}
        </div>
        <!-- Beside the buy button, not on the card, which has no action. -->
        ${this.renderColourSetBadge(r,mt)}
        ${s(`text-2xl`)}
      </div>
    </section>`}renderFeatured(){if(this.cosmetics===null)return this.catalogRequest>0&&this.settledCatalogRequest===this.catalogRequest?this.renderFeaturedError():this.renderFeaturedLoading();let e=this.featuredSections(),t=this.renderFeaturedDeal(e.deal);return t===i&&e.new.length===0&&e.sale.length===0?this.catalogRequest!==this.settledCatalogRequest||this.saleRetryTimer!==null?this.renderFeaturedLoading():o`<div
        data-featured-empty
        class="py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40"
      >
        ${C(`store.featured_empty`)}
      </div>`:this.showsTiledFeatured()?this.renderTiledFeatured(e):o`<div data-featured class="pb-3">
        ${t} ${this.renderFeaturedRow(`new`,e.new)}
        ${this.renderFeaturedRow(`sale`,e.sale)}
      </div>
      ${this.renderPackDialog()}`}renderFeaturedDeal(e){let t=e===void 0?this.ownedFlashDeal():null;if(e===void 0&&t===null&&this.dealRollover!==null){let e=this.dealRollover.height;return o`<div
        data-featured-section="deal"
        data-featured-rollover
        style=${e===null?i:`height: ${e}px`}
        class="mx-3 mt-3 flex flex-col items-center justify-center rounded-xl bg-white/5 ${e===null?`min-h-56 sm:min-h-72`:``}"
      >
        <div
          class="h-28 w-full max-w-md animate-pulse rounded-lg bg-white/5"
        ></div>
        <p
          class="mt-3 text-sm font-bold uppercase tracking-wider text-white/40"
        >
          ${C(`store.featured_next_deal_loading`)}
        </p>
      </div>`}return e===void 0?t===null?i:(this.shownFlashPromotionId=t.promotionId,o`<div
        data-featured-section="deal"
        data-featured-deal-owned
        class="mx-3 mt-3 flex flex-col gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm sm:flex-row sm:items-center sm:gap-3"
      >
        <span class="min-w-0 font-semibold text-dawn-blue sm:flex-1"
          >${C(`store.featured_deal_owned`,{name:t.name})}</span
        >
        <span
          class="flex flex-wrap items-baseline gap-x-2 text-xs font-bold uppercase tracking-wider text-dawn-blue"
        >
          ${C(`store.featured_next_deal_in`)}
          <sale-countdown
            class="text-base font-black normal-case tracking-normal tabular-nums text-white"
            format="clock"
            .endsAt=${t.endsAt}
          ></sale-countdown>
          <span data-featured-deal-at class="font-semibold normal-case"
            >${C(`store.featured_next_deal_at`,{time:vt(t.endsAt)})}</span
          >
        </span>
      </div>`):(this.shownFlashPromotionId=e.map(e=>e.cosmetic?.promotion?.id).find(e=>e!==void 0)??null,this.renderFlashHero(e,!0))}renderFeaturedRow(e,t){if(t.length===0)return i;let n=`store-featured-${e}-heading`;return o`<div data-featured-section=${e}>
      <div
        class="mx-3 mt-4 flex items-center justify-between gap-3 border-b border-white/10 pb-2"
      >
        <h3
          id=${n}
          class="text-sm font-black uppercase tracking-wider text-white/70"
        >
          ${C(e===`new`?`store.new_tab`:`store.on_sale`)}
        </h3>
        <button
          data-featured-see-all=${e}
          aria-describedby=${n}
          class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white/10"
          @click=${()=>this.openCosmeticsSubTab(e)}
        >
          ${C(`store.see_all`)}
        </button>
      </div>
      <div
        data-featured-grid
        class="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 xl:grid-cols-4"
      >
        ${t.map(e=>this.renderCosmeticCards([e],!1,`block h-full min-w-0`))}
      </div>
    </div>`}dailyPicks(e,t){let n=[...this.cosmeticsGroups(`patterns`),...this.cosmeticsGroups(`flags`)].filter(t=>t[0].relationship===`purchasable`&&!F(t)&&!t.some(t=>e.has(t.key))),r=new Date().toISOString().slice(0,10),i=[...n].sort((e,t)=>X(r,e[0].key)-X(r,t[0].key)),a=i.slice(0,t),o=e=>e[0].cosmetic!==null&&p(e[0].cosmetic,`soft`)!==null;if(a.length===t&&!a.some(o)){let e=i.slice(t).find(o);e!==void 0&&(a[t-1]=e)}return a}plutoniumPacks(){let e=e=>{let t=e[0].cosmetic?.product?.price;return t?le(t)??0:0};return[...this.groupsForTab(`packs`)].filter(e=>e[0].relationship===`purchasable`).sort((t,n)=>e(t)-e(n))}renderTiledHeading(e,t,n){return o`<div
      class="mx-3 mt-5 flex items-center justify-between gap-3 border-b border-white/10 pb-2"
    >
      <h3
        class="flex items-center gap-3 text-base font-black uppercase tracking-wider text-white"
      >
        ${e}
        ${t?o`<sale-countdown
                data-featured-picks-countdown
                class="rounded-full border border-malibu-blue/50 bg-deep-navy px-2.5 py-0.5 text-xs font-bold normal-case tracking-normal text-dawn-blue"
                format="ends-in"
                .endsAt=${t}
              ></sale-countdown>`:i}
      </h3>
      ${n?o`<button
              data-featured-see-all=${n}
              class="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-white/10"
              @click=${()=>this.openCosmeticsSubTab(n)}
            >
              ${C(`store.see_all`)}
            </button>`:i}
    </div>`}renderJustAddedHero(e){let t=e.find(e=>e.key===this.inspected?.key)??e[0],n=Ge(t),r=t.cosmetic?.artist;return o`<section
      data-featured-section="new"
      data-featured-just-added
      class="mx-3 mt-3 flex flex-col gap-4 rounded-xl border border-cyber-yellow/40 bg-gradient-to-br from-deep-navy via-deep-navy to-amber-500/25 p-4 sm:flex-row sm:items-center"
    >
      <div class="mx-auto w-48 shrink-0 sm:mx-0 sm:w-60">${this.renderCosmeticCards([e],!1,`block h-full min-w-0 [&_[data-cosmetic-tile-label]]:hidden`,`card`,!1,!0)}</div>
      <div class="flex min-w-0 flex-1 flex-col items-start gap-2 sm:gap-3">
        <span
          class="text-xs font-black uppercase tracking-widest text-cyber-yellow sm:text-sm"
          >${C(`store.featured_just_added`)}</span
        >
        <span class="text-2xl font-black leading-tight text-white sm:text-4xl"
          >${M(e[0])}</span
        >
        <span class="text-sm text-dawn-blue"
          >${C(`cosmetics.${n}`)}${r?o` · ${C(`cosmetics.artist_label`)} ${r}`:i}</span
        >
        <div
          class="w-full max-w-xs [&_button]:min-h-12 [&_button]:text-xl sm:[&_button]:min-h-14 sm:[&_button]:text-2xl"
        >
          ${this.renderCardAction(t,!1)}
        </div>
      </div>
    </section>`}renderTiledFeatured(e){let t=Y(e.deal?[e.deal]:[]),n=P(this.resolvedPurchasables(),`new`).filter(e=>!e.some(e=>t.has(e.key))),r=e.deal===void 0&&this.dealRollover!==null,a=r?void 0:e.deal??n.find(e=>e[0].type===`pattern`)??n[0],s=n.filter(e=>e!==a).slice(0,6);this.featuredNewGroups=s;let c=e.deal!==void 0||r||a===void 0?this.renderFeaturedDeal(e.deal):this.renderJustAddedHero(a),l=[],u=0;for(let e of s){if(u+=e[0].type===`cosmeticPack`?2:1,u>ct)break;l.push(e)}let d=Y([...a?[a]:[],...s]),f=Y([...a?[a]:[],...l]),p=(e,t)=>e.some(e=>t.has(e.key)),m=P(this.resolvedPurchasables(),`sale`).filter(e=>!p(e,t)),h=m.filter(e=>!p(e,d)).slice(0,lt),g=m.filter(e=>p(e,d)&&!p(e,f)),_=this.dailyPicks(new Set([...d,...Y(h)]),st),v=this.plutoniumPacks(),y=e=>`flex snap-x scroll-px-3 gap-2 overflow-x-auto p-3 [scrollbar-width:none] lg:grid ${e} lg:overflow-visible`,b=e=>e.map(e=>this.renderCosmeticCards([e],!1,e[0].type===`cosmeticPack`?`block h-full min-w-0 w-[84%] shrink-0 snap-start sm:w-[56%] lg:col-span-2 lg:w-auto [&_[data-cosmetic-tile-art]]:aspect-[2/1]`:`block h-full min-w-0 w-[42%] shrink-0 snap-start sm:w-[28%] lg:w-auto`,`card`,!0,!0));return o`<div data-featured data-featured-layout="tiles" class="pb-3">
        ${c}
        ${_.length>0?o`<div data-featured-section="picks">
                ${this.renderTiledHeading(C(`store.featured_daily_picks`),ut())}
                <div class=${y(`lg:grid-cols-4`)}>${b(_)}</div>
              </div>`:i}
        ${s.length>0?o`<div data-featured-section="new">
                ${this.renderTiledHeading(C(`store.new_tab`),null,`new`)}
                <div class=${y(`lg:grid-cols-3`)}>
                  ${b(l)}
                  ${s.slice(l.length).map(e=>o`<div class="contents lg:hidden">
                          ${b([e])}
                        </div>`)}
                </div>
              </div>`:i}
        ${h.length+g.length>0?o`<div
                data-featured-section="sale"
                class=${h.length===0?`hidden lg:block`:``}
              >
                ${this.renderTiledHeading(C(`store.on_sale`),null,`sale`)}
                <div class=${y(`lg:grid-cols-4`)}>
                  ${b(h)}
                  ${g.map(e=>o`<div
                        data-featured-desktop-only
                        class="hidden lg:contents"
                      >
                        ${b([e])}
                      </div>`)}
                </div>
              </div>`:i}
        ${v.length>0?o`<div data-featured-section="packs">
                ${this.renderTiledHeading(C(`store.featured_plutonium`),null)}
                <div
                  class="flex snap-x scroll-px-3 gap-2 overflow-x-auto p-3 [scrollbar-width:thin]"
                >
                  ${v.map(e=>this.renderCosmeticCards([e],!1,`block h-full w-32 min-w-0 shrink-0 snap-start sm:w-36`,`card`,!0,!0))}
                </div>
              </div>`:i}
      </div>
      ${this.renderPackDialog()}`}renderFeaturedLoading(){let e=e=>e===2?`hidden sm:block`:e===3?`hidden xl:block`:``;return o`<div data-featured-loading aria-busy="true">
      <span class="sr-only">${C(`common.loading`)}</span>
      <div
        class="mx-3 mt-3 min-h-56 animate-pulse rounded-xl bg-white/5 sm:min-h-72"
      ></div>
      <div class="mx-3 mt-4 h-6 w-32 animate-pulse rounded bg-white/5"></div>
      <div class="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 xl:grid-cols-4">
        ${[0,1,2,3].map(t=>o`<div
              class="${e(t)} aspect-square animate-pulse rounded-xl bg-white/5"
            ></div>`)}
      </div>
    </div>`}renderFeaturedError(){return o`<div
      data-featured-error
      class="flex flex-col items-center gap-4 p-8 text-center text-red-300"
    >
      <p>${C(`store.load_failed`)}</p>
      <button
        data-featured-retry
        class="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white"
        @click=${()=>void this.retryCatalog()}
      >
        ${C(`store.retry`)}
      </button>
    </div>`}async retryCatalog(){let e=this.loadCatalog();this.requestUpdate(),await e,this.selectVisible(this.groupsForTab(this.activeTab)),this.requestUpdate()}renderEffectGrid(){return o`<effects-grid
      mode="purchase"
      tabbed
      .cosmetics=${this.cosmetics}
      .userMeResponse=${this.userMeResponse}
      .affiliateCode=${this.affiliateCode}
      .focusedKey=${this.inspected?.key??null}
      .onPurchaseFocus=${e=>this.activate(e)}
      .renderPurchaseAction=${e=>this.renderPurchaseAction(e,!1)}
      .onVisiblePurchaseItemsChange=${e=>{this.selectVisible(e.map(e=>[e])),this.requestUpdate()}}
    ></effects-grid>`}renderPackGrid(){let t=e();return this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_packs`,trailingContent:t?this.cosmetics!==null&&this.playPrices===null?o`<div
              data-store-play-unavailable
              class="w-full py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40"
            >
              ${C(`store.play_unavailable`)}
            </div>`:void 0:o`<custom-currency-card
            data-store-product
            data-cosmetic-key=${n}
            class="block w-[calc(50%-0.5rem)] max-w-48 shrink-0 sm:w-48"
            .placement=${this.customAmountPlacement}
            .onActivate=${this.trackCustomAmountClick}
          ></custom-currency-card>`,gridClass:`flex flex-wrap items-stretch justify-center content-start gap-4 p-4 sm:p-8`,cardClass:`block w-[calc(50%-0.5rem)] max-w-48 shrink-0 sm:w-48`,emptyClass:`w-full py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40`})}renderBundleGrid(){return o`${this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_bundles`})}${this.renderPackDialog()}`}renderPackDialog(){return!this.openedPack||this.previewingCosmetic?``:o`<pack-contents-dialog
      .pack=${this.openedPack}
      .actionContent=${this.renderCardAction(this.openedPack,!1)}
      @close=${()=>this.closePack()}
    ></pack-contents-dialog>`}renderSubscriptionGrid(){let e=this.userMeResponse!==!1&&te(this.userMeResponse.player)!==null,t=this.visibleGroups.length===1;return this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_subscriptions`,userHasSubscription:e,gridClass:`flex flex-wrap items-stretch justify-center content-start gap-4 p-4 sm:p-8`,cardClass:t?`block w-full max-w-xs shrink-0`:`block w-[calc(50%-0.5rem)] max-w-48 shrink-0 sm:w-48`,previewSize:t?`detail`:`card`,emptyClass:`w-full py-8 text-center text-sm font-bold uppercase tracking-wider text-white/40`})}renderSaleBanner(){let e=Ae(this.cosmetics);this.scheduleSaleEnd(e),this.scheduleNewEnd();let t=me(we(e,this.cosmetics,this.resolvedPurchasables()));return t.length===0?``:o`<sale-banner
      class="block px-3 pt-2"
      .sales=${t}
      .cosmetics=${this.cosmetics}
      @open-sale=${()=>this.openCosmeticsSubTab(`sale`)}
    ></sale-banner>`}openCosmeticsSubTab(e){this.cosmeticsSubTab=e,this.activeTab===`cosmetics`?this.setCosmeticsSubTab(e):this.setActiveTab(`cosmetics`)}scheduleSaleEnd(e){let t=Date.now(),n=this.saleEndTimer!==null&&this.saleEndAt<=t;if(this.saleEndTimer!==null&&clearTimeout(this.saleEndTimer),this.saleEndTimer=null,!this.isModalOpen||!n&&e.length===0)return;let r=n?t:Math.min(...e.map(e=>new Date(e.endsAt).getTime()));this.saleEndAt=r;let i=Math.min(Math.max(r-t,0),2**31-1);this.saleEndTimer=setTimeout(()=>{this.saleEndTimer=null,this.beginDealRollover(),this.refetchAfterSaleEnd(0)},i)}beginDealRollover(){if(!this.isModalOpen||this.affiliateCode!==null)return;let e=Date.now();if(!(this.cosmetics?.promotions??[]).some(t=>t.kind===`flash`&&new Date(t.endsAt).getTime()<=e&&t.id===this.shownFlashPromotionId))return;let t=this.querySelector(`[data-featured-section="deal"]`);this.dealRollover={height:t?t.getBoundingClientRect().height:null},this.requestUpdate()}endDealRollover(){this.dealRollover!==null&&(this.dealRollover=null,this.shownFlashPromotionId=null,this.requestUpdate())}scheduleNewEnd(){let e=Date.now(),n=this.newEndTimer!==null&&this.newEndAt<=e||this.activeTab===`cosmetics`&&this.cosmeticsSubTab===`new`&&this.affiliateCode===null&&this.visibleGroups.some(e=>!F(e))||this.activeTab===`featured`&&this.affiliateCode===null&&this.featuredNewGroups.some(e=>!F(e));if(!this.isModalOpen){this.clearNewEnd();return}let r=this.resolvedPurchasables().flatMap(n=>{let r=t(n.cosmetic);return r!==null&&r>e?[r]:[]});if(!n&&r.length===0){this.clearNewEnd();return}let i=n?0:Math.min(Math.min(...r)-e,2**31-1);!n&&this.newEndTimer!==null&&this.newEndAt===e+i||(this.clearNewEnd(),this.newEndAt=e+i,this.newEndTimer=setTimeout(()=>{this.newEndTimer=null,(this.activeTab===`cosmetics`||this.activeTab===`featured`)&&this.affiliateCode===null&&this.selectVisible(this.groupsForTab(this.activeTab));for(let e of this.querySelectorAll(`cosmetic-card`))e.requestUpdate();this.requestUpdate()},i))}clearNewEnd(){this.newEndTimer!==null&&clearTimeout(this.newEndTimer),this.newEndTimer=null}async loadCatalog(){let e=++this.catalogRequest;try{return await this.fetchCatalog(e)}finally{e===this.catalogRequest&&(this.settledCatalogRequest=e)}}async fetchCatalog(t){let n=await Be(),r=e()?await f(Fe(n??this.cosmetics)):null;return t===this.catalogRequest&&(this.cosmetics=n??this.cosmetics,this.playPrices=r,this.dealRollover!==null&&(this.featuredSections().deal!==void 0||this.ownedFlashDeal()!==null)&&this.endDealRollover()),n}async refetchAfterSaleEnd(e){let t=this.saleRefetchGeneration;_();let n=await this.loadCatalog();!this.isModalOpen||t!==this.saleRefetchGeneration||(this.selectVisible(this.groupsForTab(this.activeTab)),this.requestUpdate(),(n===null||Q(this.cosmetics))&&e<xt?(this.saleRetryTimer!==null&&clearTimeout(this.saleRetryTimer),this.saleRetryTimer=setTimeout(()=>{this.saleRetryTimer=null,this.refetchAfterSaleEnd(e+1)},bt)):this.endDealRollover())}renderPreviewAction(e){let t=this.resolvedPurchasables(),n=t.find(t=>t.key===e)??t.flatMap(e=>e.packItems??[]).find(t=>t.key===e&&t.relationship===`purchasable`);return n?this.renderPurchaseAction(n,!1):void 0}renderHeaderSlot(){return o`${this.renderHeader()} ${this.renderSaleBanner()}
    ${this.previewingCosmetic?o`<cosmetic-preview-modal
            .resolved=${this.previewingCosmetic}
            .action=${this.renderPreviewAction(this.previewingCosmetic.key)}
            @close-preview=${()=>{this.previewingCosmetic=null,this.requestUpdate()}}
            @top-up=${()=>{this.previewingCosmetic=null,this.requestUpdate()}}
          ></cosmetic-preview-modal>`:``}`}renderBody(e){if(this.affiliateCode)return this.renderAffiliateGrid();switch(e){case`featured`:return this.featuredVisible?this.renderFeatured():this.renderPackGrid();case`cosmetics`:return this.renderCosmeticsPanel();case`bundles`:return this.renderBundleGrid();case`effects`:return this.renderEffectGrid();case`subscriptions`:return this.renderSubscriptionGrid();case`tribes`:return this.renderTribeGrid();default:return this.renderPackGrid()}}renderTribeGrid(){return this.authSettled?o`<tribes-panel
      .userMeResponse=${this.userMeResponse}
    ></tribes-panel>`:o``}renderAffiliateGrid(){return this.renderBrowser(this.visibleGroups,{emptyTranslationKey:`store.no_affiliate_items`})}async onOpen(t){this.tracker??=new se,this.tracker.beginPageView(),this.noteOpenSource(t),y();let n=typeof t?.affiliateCode==`string`?t.affiliateCode:null;this.affiliateCode=n,this.requestedItem=typeof t?.item==`string`?t.item:null,this.requestedItem!==null&&(this.cosmeticsSubTab=Z(this.requestedItem)),(t?.sub===`sale`||t?.sub===`new`)&&(this.cosmeticsSubTab=t.sub),t?.sub===`card`&&(this.cosmeticsSubTab=`card`),this.chooseOpeningTab(t,n),(u()||this.cosmetics===null||e()&&this.playPrices===null)&&await this.loadCatalog(),Q(this.cosmetics)&&this.refetchAfterSaleEnd(0),this.selectVisible(this.groupsForTab(this.activeTab)),await this.refresh()}chooseOpeningTab(e,t){let n=this.firstOnOpen;if(this.firstOnOpen=!1,t===null){let t=this.modalConfig().tabs??[],r=typeof e?.tab==`string`&&t.some(t=>t.key===e.tab),i=typeof e?.sub==`string`||typeof e?.item==`string`;!r&&i?n?this.activeTab=`cosmetics`:this.setActiveTab(`cosmetics`):!r&&n&&(this.activeTab=this.featuredVisible?`featured`:`packs`)}this.activeTab===`featured`&&!this.featuredVisible&&(this.activeTab=`packs`)}noteOpenSource(e){if(this.openCounted){e?.from!==void 0&&queueMicrotask(()=>this.dropFromParam());return}try{let t=this.openSource!==null;if((!t||e!==void 0)&&(this.openSource=ae(e)),t)return;queueMicrotask(()=>{this.openSource===null||this.openCounted||(this.openCounted=!0,this.tracker?.open(this.openSource),this.dropFromParam())})}catch{}}dropFromParam(){try{je.syncArgs(this.routerName,{from:``})}catch{}}onClose(){this.openSource=null,this.openCounted=!1,this.tracker?.flush();let e=this.querySelector(pt);e!==null&&m.unobserve(e),this.dealRollover=null,this.shownFlashPromotionId=null,this.saleEndTimer!==null&&clearTimeout(this.saleEndTimer),this.saleEndTimer=null,this.clearNewEnd(),this.clearDailyPicksRollover(),this.saleRetryTimer!==null&&clearTimeout(this.saleRetryTimer),this.saleRetryTimer=null,this.saleRefetchGeneration++;for(let e of this.querySelectorAll(`inline-checkout`))e.closeCardModal();this.querySelector(`card-store-grid`)?.closePreview(),this.affiliateCode=null,this.openedPack=null,this.previewingCosmetic=null,this.pages.reset(),this.requestedItem=null,this.selectVisible(this.groupsForTab(this.activeTab))}async refresh(){this.requestUpdate()}};w([D()],$.prototype,`authSettled`,void 0),$=w([S(`store-modal`)],$);export{$ as StoreModal,X as dailyRank,Pe as saleCoversEverything,Z as subTabForItem};