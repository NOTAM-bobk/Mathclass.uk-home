import{$i as e,Co as t,Eo as n,Hi as r,Rc as i,bo as a,fs as o,go as s,ki as c,vi as l,xo as u,yo as d}from"./index-Dqhk25Ub.js";import{a as f,c as p,i as m}from"./CosmeticPreview-DSzivRto.js";import"./PurchaseButton-C51b-ZJ9.js";var h,g=`cosmetic-card-styles`;if(!document.getElementById(g)){let e=document.createElement(`style`);e.id=g,e.textContent=`
    @keyframes cosmetic-card-legendary-pulse {
      0%, 100% { box-shadow: 0 0 15px rgba(251,146,60,0.8), 0 0 30px rgba(251,146,60,0.4); }
      50% { box-shadow: 0 0 25px rgba(251,146,60,0.9), 0 0 45px rgba(251,146,60,0.5); }
    }
    @keyframes cosmetic-card-shimmer {
      0% { left: -60%; }
      100% { left: 160%; }
    }
    @keyframes cosmetic-card-border-sweep {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes cosmetic-card-sparkle-0 {
      0%, 100% { opacity: 0; transform: scale(0.5) rotate(0deg); }
      40%, 60% { opacity: 1; transform: scale(1.2) rotate(20deg); }
    }
    @keyframes cosmetic-card-sparkle-1 {
      0%, 100% { opacity: 0; transform: scale(0.5) rotate(0deg); }
      30%, 55% { opacity: 1; transform: scale(1.1) rotate(-15deg); }
    }
    @keyframes cosmetic-card-sparkle-2 {
      0%, 100% { opacity: 0; transform: scale(0.5) rotate(0deg); }
      45%, 65% { opacity: 1; transform: scale(1.3) rotate(10deg); }
    }
    @keyframes cosmetic-card-sparkle-3 {
      0%, 100% { opacity: 0; transform: scale(0.5) rotate(0deg); }
      35%, 58% { opacity: 1; transform: scale(1) rotate(-20deg); }
    }

    [data-cosmetic-shell][data-cosmetic-rarity="common"] {
      background: linear-gradient(to top, rgba(80,80,80,0.55) 0%, rgba(15,15,20,0.85) 100%);
      border-color: rgba(255,255,255,0.15);
    }
    [data-cosmetic-shell][data-cosmetic-rarity="uncommon"] {
      background: linear-gradient(to top, rgba(30,100,30,0.65) 0%, rgba(15,15,20,0.85) 100%);
      border-color: rgba(74,222,128,0.45);
    }
    [data-cosmetic-shell][data-cosmetic-rarity="rare"] {
      background: linear-gradient(to top, rgba(20,60,160,0.7) 0%, rgba(15,15,20,0.85) 100%);
      border-color: rgba(96,165,250,0.5);
    }
    [data-cosmetic-shell][data-cosmetic-rarity="epic"] {
      background: linear-gradient(to top, rgba(90,20,160,0.75) 0%, rgba(15,15,20,0.85) 100%);
      border-color: rgba(192,132,252,0.6);
    }
    [data-cosmetic-shell][data-cosmetic-rarity="legendary"] {
      background: linear-gradient(to top, rgba(180,80,0,0.75) 0%, rgba(15,15,20,0.85) 100%);
      border-color: rgba(251,146,60,0.65);
    }

    cosmetic-card:hover { position: relative; z-index: 10; }
    cosmetic-card:hover [data-cosmetic-shell][data-cosmetic-rarity="common"] {
      transform: translateY(-4px);
      box-shadow: 0 0 10px rgba(255,255,255,0.5);
    }
    cosmetic-card:hover [data-cosmetic-shell][data-cosmetic-rarity="uncommon"] {
      transform: translateY(-4px);
      box-shadow: 0 0 12px rgba(74,222,128,0.6);
    }
    cosmetic-card:hover [data-cosmetic-shell][data-cosmetic-rarity="rare"] {
      transform: translateY(-4px);
      box-shadow: 0 0 14px rgba(96,165,250,0.7);
    }
    cosmetic-card:hover [data-cosmetic-shell][data-cosmetic-rarity="epic"] {
      transform: translateY(-4px);
      box-shadow: 0 0 14px rgba(192,132,252,0.85);
    }
    cosmetic-card:hover [data-cosmetic-shell][data-cosmetic-rarity="legendary"] {
      transform: translateY(-6px) scale(1.12);
      animation: cosmetic-card-legendary-pulse 1.4s ease-in-out infinite;
    }

    [data-cosmetic-main], [data-cosmetic-action] {
      position: relative;
      z-index: 3;
    }
    [data-cosmetic-shimmer] {
      pointer-events: none;
      position: absolute;
      inset: 0;
      z-index: 2;
      overflow: hidden;
      border-radius: 0.75rem;
      opacity: 0;
    }
    [data-cosmetic-shimmer]::after {
      content: "";
      pointer-events: none;
      position: absolute;
      top: 0;
      left: -60%;
      width: 40%;
      height: 100%;
      background: linear-gradient(90deg, transparent 0%, rgba(192,132,252,0.45) 50%, transparent 100%);
      transform: skewX(-15deg);
    }
    [data-cosmetic-rarity="legendary"] [data-cosmetic-shimmer]::after {
      background: linear-gradient(90deg, transparent 0%, rgba(255,200,80,0.5) 50%, transparent 100%);
    }
    cosmetic-card:hover [data-cosmetic-shimmer] { opacity: 1; }
    cosmetic-card:hover [data-cosmetic-shimmer]::after {
      animation: cosmetic-card-shimmer 0.8s ease-in-out;
    }

    /* A gold conic gradient spinning about the card's centre, clipped to the
       card's rounded box. z-index:-1 puts it above the shell's own background
       but below the card content, so it reads as a full-card overlay sweeping
       around behind the preview and name. */
    [data-cosmetic-border-sweep] {
      pointer-events: none;
      position: absolute;
      inset: -2px;
      z-index: -1;
      display: block;
      border-radius: 0.85rem;
      overflow: hidden;
      opacity: 0;
    }
    [data-cosmetic-border-sweep]::after {
      content: "";
      position: absolute;
      inset: -100%;
      transform-origin: center;
      will-change: transform;
      background: conic-gradient(
        from 0deg,
        transparent 0deg,
        rgba(255,200,80,0) 60deg,
        rgba(255,200,80,0.9) 120deg,
        rgba(255,200,80,1) 180deg,
        rgba(255,200,80,0.9) 240deg,
        rgba(255,200,80,0) 300deg,
        transparent 360deg
      );
    }
    cosmetic-card:hover [data-cosmetic-border-sweep] {
      opacity: 1;
    }
    cosmetic-card:hover [data-cosmetic-border-sweep]::after {
      animation: cosmetic-card-border-sweep 8s linear infinite;
    }

    [data-cosmetic-sparkle] {
      pointer-events: none;
      position: absolute;
      z-index: 11;
      display: block;
      color: rgba(255,220,100,0.9);
      font-size: 10px;
      line-height: 1;
      opacity: 0;
      text-shadow: 0 0 6px rgba(255,200,60,1);
    }
    cosmetic-card:hover [data-cosmetic-sparkle="0"] { animation: cosmetic-card-sparkle-0 1.6s ease-in-out infinite; }
    cosmetic-card:hover [data-cosmetic-sparkle="1"] { animation: cosmetic-card-sparkle-1 1.9s ease-in-out infinite 0.3s; }
    cosmetic-card:hover [data-cosmetic-sparkle="2"] { animation: cosmetic-card-sparkle-2 1.7s ease-in-out infinite 0.7s; }
    cosmetic-card:hover [data-cosmetic-sparkle="3"] { animation: cosmetic-card-sparkle-3 2s ease-in-out infinite 0.1s; }

    /* No prefers-reduced-motion opt-out: these animations are the legendary
       treatment, and suppressing them left the card with a frozen gold wash
       and invisible (opacity: 0) sparkles rather than a calmer effect. */

    /* A flash sale's item: the theme's accent (blue; orange under the
       Halloween theme, which overrides --color-aquarius), pulsing all the
       time (not only on hover), with a light running round the edge. Listed
       after the rarity rules so it wins over a legendary card's hover pulse. */
    @keyframes cosmetic-card-flash-pulse {
      0%, 100% { box-shadow: 0 0 0 2px var(--color-aquarius), 0 0 8px color-mix(in srgb, var(--color-aquarius) 40%, transparent); }
      50% { box-shadow: 0 0 0 2px var(--color-aquarius), 0 0 30px color-mix(in srgb, var(--color-aquarius) 90%, transparent); }
    }
    @keyframes cosmetic-card-flash-spin {
      to { transform: translate(-50%, -50%) rotate(360deg); }
    }
    cosmetic-card [data-cosmetic-shell][data-cosmetic-flash],
    cosmetic-card:hover [data-cosmetic-shell][data-cosmetic-flash] {
      border-color: var(--color-aquarius);
      animation: cosmetic-card-flash-pulse 1.8s ease-in-out infinite;
    }
    [data-cosmetic-flash-ring] {
      pointer-events: none;
      position: absolute;
      inset: -4px;
      z-index: 8;
      border-radius: 15px;
      padding: 3px;
      overflow: hidden;
      -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
    }
    [data-cosmetic-flash-ring]::after {
      content: "";
      position: absolute;
      left: 50%;
      top: 50%;
      width: 250%;
      aspect-ratio: 1;
      background: conic-gradient(from 0deg, transparent 0 55%, var(--color-aquarius) 72%, #fff 80%, var(--color-aquarius) 88%, transparent 100%);
      transform: translate(-50%, -50%);
      animation: cosmetic-card-flash-spin 2.6s linear infinite;
    }
    /* Unlike the legendary hover, a flash item glows all the time, so it
       calms to a steady outline rather than pulsing and spinning. */
    :where(:root.reduce-motion) cosmetic-card [data-cosmetic-shell][data-cosmetic-flash],
    :where(:root.reduce-motion) cosmetic-card:hover [data-cosmetic-shell][data-cosmetic-flash] {
      animation: none;
      box-shadow: 0 0 0 2px var(--color-aquarius), 0 0 14px color-mix(in srgb, var(--color-aquarius) 60%, transparent);
    }
    :where(:root.reduce-motion) [data-cosmetic-flash-ring] {
      display: none;
    }
  `,document.head.appendChild(e)}var _=class extends u{static{h=this}constructor(...e){super(...e),this.variants=[],this.activeVariantKey=null,this.state=`idle`,this.showSwatches=!0,this.interactive=!0,this.showName=!0,this.showNewBadge=!1,this.previewSize=`card`,this.compact=!1,this.tile=!1,this.actionContent=t,this.onHoverStart=()=>{f(this.activeResolved)===`legendary`&&(h.ensureBackdrop().style.background=`rgba(0,0,0,0.6)`)},this.onHoverEnd=()=>{h.backdrop!==null&&(h.backdrop.style.background=`rgba(0,0,0,0)`)}}get activeResolved(){return this.variants.find(e=>e.key===this.activeVariantKey)??this.resolved}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.addEventListener(`mouseenter`,this.onHoverStart),this.addEventListener(`mouseleave`,this.onHoverEnd)}disconnectedCallback(){this.removeEventListener(`mouseenter`,this.onHoverStart),this.removeEventListener(`mouseleave`,this.onHoverEnd),this.onHoverEnd(),super.disconnectedCallback()}static{this.backdrop=null}static ensureBackdrop(){return h.backdrop??=(()=>{let e=document.createElement(`div`);return e.dataset.cosmeticBackdrop=``,e.style.cssText=`
        pointer-events: none;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0);
        z-index: 9;
        transition: background 0.3s ease;
      `,document.body.appendChild(e),e})(),h.backdrop}updated(){this.dataset.cosmeticState=this.state}rarityClass(e){switch(e){case`uncommon`:return`border-zinc-300/70`;case`rare`:return`border-violet-300/70`;case`epic`:return`border-fuchsia-300/70`;case`legendary`:return`border-amber-400/70`;default:return`border-white/20`}}rarityHoverClass(e){switch(e){case`uncommon`:return`hover:shadow-[0_14px_30px_rgba(74,222,128,0.22)]`;case`rare`:return`hover:shadow-[0_14px_30px_rgba(96,165,250,0.28)]`;case`epic`:return`hover:shadow-[0_14px_34px_rgba(232,121,249,0.32)]`;case`legendary`:return`hover:shadow-[0_16px_38px_rgba(251,191,36,0.38)]`;default:return`hover:shadow-[0_12px_26px_rgba(255,255,255,0.14)]`}}renderSwatches(){let e=this.variants.filter(e=>e.colorPalette!==null||e.type===`pattern`&&e.cosmetic!==null);if(!this.interactive||!this.showSwatches||e.length===0)return t;let i=this.activeResolved.key;return n`<div
      data-cosmetic-swatches
      class="flex flex-wrap items-center justify-center gap-1 w-full pt-2"
    >
      ${e.map(e=>{let t=e.colorPalette,a=t?.primaryColor??`#ffffff`,s=t?.secondaryColor??`#000000`,c=e.key===i,l=t?r(`territory_patterns.color_palette`,t.name):o(`territory_patterns.pattern.default`);return n`<button
          type="button"
          data-variant-key=${e.key}
          title=${l}
          aria-label=${l}
          aria-pressed=${c?`true`:`false`}
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full p-0 m-0 appearance-none cursor-pointer outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-1 transition-transform duration-150 hover:scale-110"
          @click=${t=>{t.stopPropagation(),this.onVariantActivate?.(e)}}
        >
          <span
            data-cosmetic-swatch-dot
            aria-hidden="true"
            class="h-5 w-5 rounded-full ${c?`scale-110 ring-2 ring-white`:``}"
            style="background-image: linear-gradient(135deg, ${a} 0 calc(50% - 0.5px), rgba(255,255,255,0.55) calc(50% - 0.5px) calc(50% + 0.5px), ${s} calc(50% + 0.5px) 100%);"
          ></span>
        </button>`})}
    </div>`}subscriptionPerks(){if(this.activeResolved.type!==`subscription`)return[];let e=this.activeResolved.cosmetic;if(e.requiresSteamLicence)return[];let t=[{label:o(`cosmetics.verified_name`),info:o(`cosmetics.verified_name_info`)}];return e.canCreatePublicLobbies&&t.push({label:o(`cosmetics.public_lobbies`),info:o(`cosmetics.public_lobbies_info`)}),t}renderSaleRibbon(e){if(e.relationship!==`purchasable`)return t;let r=l(e.cosmetic);if(r===null)return t;let i=this.showsNew(e),a=this.compact?i?`-right-[27px] top-[4px]`:`-right-[20px] top-[9px]`:i?`-right-[26px] top-2 sm:-right-[34px] sm:top-3`:`-right-[26px] top-3.5 sm:-right-[34px] sm:top-5`;return n`<span
      data-cosmetic-sale=${r.kind===`flash`?`flash`:`sale`}
      class="pointer-events-none absolute right-0 top-0 z-[5] overflow-hidden rounded-tr-lg ${this.size(`h-12 w-12`,`h-16 w-16 sm:h-[88px] sm:w-[88px]`)}"
    >
      <span
        class="absolute ${a} rotate-45 bg-aquarius text-center font-black tabular-nums text-deep-navy shadow-[0_2px_6px_rgba(0,0,0,0.5)] ${this.size(`w-20 py-px text-[10px]`,`w-24 py-0.5 text-xs sm:w-[130px] sm:py-[3px] sm:text-[15px]`)}"
        >${o(`store.sale_percent_off`,{percent:r.percentOff})}</span
      >
    </span>`}showsNew(e){return this.showNewBadge&&e.relationship===`purchasable`&&c(e.cosmetic)}renderNewBadge(e){if(!this.showsNew(e))return t;let r=`absolute rotate-45 border-y border-deep-navy/60 bg-cyber-yellow text-center font-black uppercase tracking-wide text-deep-navy shadow-[0_2px_6px_rgba(0,0,0,0.5)]`;return l(e.cosmetic)===null?n`<span
        data-cosmetic-new="outer"
        class="pointer-events-none absolute right-0 top-0 z-[5] overflow-hidden rounded-tr-lg ${this.size(`h-12 w-12`,`h-16 w-16 sm:h-[88px] sm:w-[88px]`)}"
      >
        <span
          class="${r} ${this.size(`-right-[20px] top-[9px] w-20 py-px text-[10px]`,`-right-[26px] top-3.5 w-24 py-0.5 text-xs sm:-right-[34px] sm:top-5 sm:w-[130px] sm:py-[3px] sm:text-[15px]`)}"
          >${o(`store.new_badge`)}</span
        >
      </span>`:n`<span
      data-cosmetic-new="inner"
      class="pointer-events-none absolute right-0 top-0 z-[4] overflow-hidden rounded-tr-lg ${this.size(`h-[66px] w-[66px]`,`h-[88px] w-[88px] sm:h-[120px] sm:w-[120px]`)}"
    >
      <span
        class="${r} ${this.size(`-right-[21px] top-[16px] w-[92px] py-px text-[9px]`,`-right-[21px] top-[19px] w-[120px] py-px text-[10px] sm:-right-[24px] sm:top-[30px] sm:w-[150px] sm:py-0.5 sm:text-xs`)}"
        >${o(`store.new_badge`)}</span
      >
    </span>`}size(e,t){return this.compact?e:t}renderFlashTimer(e){let r=this.flashSale(e);return r===null?t:n`<div
      data-cosmetic-flash-timer
      class="pointer-events-none absolute inset-x-0 bottom-0 z-[3] rounded-b-lg bg-gradient-to-t from-deep-navy via-deep-navy/90 via-70% to-transparent pb-1.5 pt-6 text-center leading-none"
    >
      <div
        class="mb-0.5 text-[9px] font-black uppercase tracking-[0.14em] text-aquarius [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]"
      >
        ${o(`store.flash_ends_in`)}
      </div>
      <sale-countdown
        class="text-base font-black tabular-nums text-white"
        format="clock"
        .endsAt=${r.endsAt}
      ></sale-countdown>
    </div>`}flashSale(e){if(e.relationship!==`purchasable`)return null;let t=l(e.cosmetic);return t?.kind===`flash`?t:null}renderTileSwatches(){let e=this.variants.filter(e=>e.colorPalette!==null||e.type===`pattern`&&e.cosmetic!==null);if(!this.interactive||!this.showSwatches||e.length<2)return t;let i=this.activeResolved.key,a=e.slice(0,5);return n`${n`<span
      data-cosmetic-swatch-count
      class="text-[11px] font-bold text-white/80 sm:hidden"
      >${o(`store.featured_colors`,{count:e.length})}</span
    >`}
      <div data-cosmetic-swatches class="hidden items-center gap-1 sm:flex">
        ${a.map(e=>{let t=e.colorPalette,a=t?.primaryColor??`#ffffff`,s=t?.secondaryColor??`#000000`,c=e.key===i,l=t?r(`territory_patterns.color_palette`,t.name):o(`territory_patterns.pattern.default`);return n`<button
            type="button"
            data-variant-key=${e.key}
            title=${l}
            aria-label=${l}
            aria-pressed=${c?`true`:`false`}
            class="pointer-events-auto h-4 w-4 shrink-0 cursor-pointer rounded-full p-0 ring-1 transition-transform hover:scale-125 ${c?`scale-110 ring-2 ring-white`:`ring-black/60`}"
            style="background-image: linear-gradient(135deg, ${a} 0 50%, ${s} 50% 100%);"
            @click=${t=>{t.stopPropagation(),this.onVariantActivate?.(e)}}
          ></button>`})}
        ${e.length>a.length?n`<span class="text-[10px] font-black text-white/80"
                >+${e.length-a.length}</span
              >`:t}
      </div>`}renderShellEffects(e,r){return n`${r?n`<span data-cosmetic-flash-ring aria-hidden="true"></span>`:t}${e===`epic`||e===`legendary`?n`<span data-cosmetic-shimmer aria-hidden="true"></span>`:t}${e===`legendary`?n`<span data-cosmetic-border-sweep aria-hidden="true"></span>`:t}`}renderTile(){let r=this.activeResolved,a=f(r),s=m(r),c=this.state===`equipped`,l=this.flashSale(r)!==null,u=r.cosmetic,d=u?.priceHard!==void 0&&!e()?u.priceHard/20:void 0,h=n`<div
      class="absolute inset-0 flex items-center justify-center [&_[data-cosmetic-preview]]:!aspect-auto [&_[data-cosmetic-preview]]:h-full [&_canvas]:!object-cover [&_[data-pack-price]]:hidden"
    >
      <cosmetic-preview .resolved=${r} size="card"></cosmetic-preview>
    </div>`;return n`<div
      data-cosmetic-shell
      data-cosmetic-tile
      data-cosmetic-state=${this.state}
      data-cosmetic-rarity=${a}
      ?data-cosmetic-flash=${l}
      class="relative flex h-full flex-col overflow-visible rounded-xl border transition-all duration-200 ease-out hover:-translate-y-1 ${this.rarityClass(a)} ${this.rarityHoverClass(a)} ${c?`ring-2 ring-emerald-400/70 shadow-[0_0_24px_rgba(52,211,153,0.45)]`:``}"
    >
      ${this.renderShellEffects(a,l)}
      <div
        data-cosmetic-tile-art
        class="relative aspect-square w-full shrink-0 overflow-visible"
      >
        <button
          type="button"
          data-cosmetic-main
          aria-label=${s}
          class="!absolute inset-0 !z-[1] block overflow-hidden rounded-t-[11px] bg-black/35 p-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          @click=${()=>this.interactive&&this.onActivate?.(r)}
        >
          ${h}
        </button>
        ${this.renderSaleRibbon(r)} ${this.renderNewBadge(r)}
        ${r.type===`pack`?t:n`<div
                data-cosmetic-tile-label
                class="pointer-events-none absolute inset-x-0 bottom-0 z-[3] flex flex-col gap-1 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-2 pb-1.5 pt-8"
              >
                ${this.renderTileSwatches()}
                ${this.showName?n`<span
                        data-cosmetic-name
                        class="line-clamp-2 break-words text-left text-sm font-black capitalize leading-tight text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.9)]"
                        >${s}</span
                      >`:t}
              </div>`}
        ${this.renderFlashTimer(r)}
        ${c?n`<span
                data-cosmetic-equipped="true"
                class="absolute left-1 top-9 z-[4] rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white"
                >✓ ${o(`inventory.equipped`)}</span
              >`:t}
        ${this.interactive&&r.cosmetic!==null?n`<cosmetic-info
                  .artist=${u?.artist}
                  .aiDisclosed=${u?.aiDisclosed}
                  .rarity=${a}
                  .colorPalette=${r.colorPalette?.name}
                  .showAdFree=${r.relationship===`purchasable`&&!i()}
                  .usdValue=${d}
                  .perks=${this.subscriptionPerks()}
                  .items=${(r.packItems??[]).map(p)}
                ></cosmetic-info>
                <cosmetic-preview-bubble
                  .resolved=${r}
                ></cosmetic-preview-bubble>`:t}
      </div>
      ${this.actionContent===t?t:n`<div
              data-cosmetic-action
              class="relative z-[3] mt-auto w-full rounded-b-[11px] bg-black/45 p-1.5 [&_.purchase-btn-wrap]:mt-0 [&_button]:min-h-9 [&_button]:px-1 [&_button]:py-1 [&_button]:text-sm [&_span.invisible]:min-h-9 [&_span.invisible]:py-1 [&_[data-store-status]]:mt-0 [&_[data-store-status]]:min-h-9"
            >
              ${this.actionContent}
            </div>`}
    </div>`}render(){if(this.tile)return this.renderTile();let r=this.activeResolved,a=f(r),s=m(r),c=this.state===`focused`,l=this.state===`equipped`,u=this.flashSale(r)!==null,d=`${this.rarityClass(a)} ${l?`ring-2 ring-emerald-400/70 shadow-[0_0_24px_rgba(52,211,153,0.45)]`:``} ${this.rarityHoverClass(a)}`,h=r.cosmetic,g=h?.priceHard!==void 0&&!e()?h.priceHard/20:void 0,_=n`
      <div class="relative w-full flex-1 ${r.type===`subscription`?`h-auto`:`aspect-square`}">
        <div
          class="flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-white/5 p-2"
        >
          <cosmetic-preview
            .resolved=${r}
            size=${this.previewSize}
          ></cosmetic-preview>
        </div>
        ${this.renderSaleRibbon(r)} ${this.renderFlashTimer(r)}
        ${this.renderNewBadge(r)}
        ${l?n`<span
                data-cosmetic-equipped="true"
                class="absolute bottom-1 left-1 z-[4] rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-white shadow-lg shadow-emerald-950/60 ring-1 ring-emerald-200/70"
                >✓ ${o(`inventory.equipped`)}</span
              >`:t}
      </div>
    `,v=n`<span
      data-cosmetic-name
      class="w-full capitalize  whitespace-normal break-words ${this.compact?`px-2 pt-2 text-xs`:`px-3 pt-3 text-sm`} text-center font-bold leading-tight text-white ${this.interactive?`cursor-pointer`:``}"
      @click=${()=>this.interactive&&this.onActivate?.(r)}
      >${s}</span
    >`,y=this.compact?`px-2 pb-1 pt-1`:`px-3 pb-3 pt-2`;return n`<div
      data-cosmetic-shell
      data-cosmetic-state=${this.state}
      data-cosmetic-rarity=${a}
      ?data-cosmetic-flash=${u}
      class="relative flex h-full flex-col items-center overflow-visible rounded-xl border transition-all duration-200 ease-out hover:-translate-y-1 ${d}"
    >
      ${u?n`<span data-cosmetic-flash-ring aria-hidden="true"></span>`:t}
      ${a===`epic`||a===`legendary`?n`<span data-cosmetic-shimmer aria-hidden="true"></span>`:t}
      ${a===`legendary`?n`<span data-cosmetic-border-sweep aria-hidden="true"></span>
              <span
                data-cosmetic-sparkle="0"
                aria-hidden="true"
                style="top: 4px; left: 4px"
                >✦</span
              >
              <span
                data-cosmetic-sparkle="1"
                aria-hidden="true"
                style="top: 4px; right: 4px"
                >✦</span
              >
              <span
                data-cosmetic-sparkle="2"
                aria-hidden="true"
                style="bottom: 4px; left: 4px"
                >✦</span
              >
              <span
                data-cosmetic-sparkle="3"
                aria-hidden="true"
                style="bottom: 4px; right: 4px"
                >✦</span
              >`:t}
      ${this.showName?v:t}
      <!-- The info bubble anchors to this wrapper, not the whole card, so it
           lands on the artwork's corner instead of over the name — and stays
           outside the card's own button, which may not nest a control.
           flex-1 down this chain hands any row-stretch slack (a taller
           sibling card, e.g. the custom-amount slider) to the artwork box,
           instead of pooling it as a void between artwork and buttons. -->
      <div class="relative w-full flex-1 flex flex-col">
        ${this.interactive?n`<button
                type="button"
                data-cosmetic-main
                aria-label=${s}
                aria-pressed=${l?`true`:t}
                aria-current=${c?`true`:t}
                class="group relative flex flex-1 flex-col items-center gap-2 w-full rounded-xl ${y} cursor-pointer outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-1"
                @click=${()=>this.onActivate?.(r)}
              >
                ${_}
              </button>`:n`<div
                data-cosmetic-main
                class="group relative flex flex-1 w-full flex-col items-center gap-2 rounded-xl ${y}"
              >
                ${_}
              </div>`}
        ${this.interactive&&r.cosmetic!==null?n`<cosmetic-info
                  .artist=${h?.artist}
                  .aiDisclosed=${h?.aiDisclosed}
                  .rarity=${a}
                  .colorPalette=${r.colorPalette?.name}
                  .showAdFree=${r.relationship===`purchasable`&&!i()}
                  .usdValue=${g}
                  .perks=${this.subscriptionPerks()}
                  .items=${(r.packItems??[]).map(p)}
                ></cosmetic-info>
                <cosmetic-preview-bubble
                  .resolved=${r}
                ></cosmetic-preview-bubble>`:t}
      </div>
      ${this.renderSwatches()}
      ${this.actionContent===t?t:n`<div
              data-cosmetic-action
              class="mt-auto w-full ${this.compact?`px-2 pb-2 pt-1`:`px-3 pb-3 pt-2`}"
            >
              ${this.actionContent}
            </div>`}
    </div>`}};s([d({attribute:!1})],_.prototype,`resolved`,void 0),s([d({attribute:!1})],_.prototype,`variants`,void 0),s([d({type:String})],_.prototype,`activeVariantKey`,void 0),s([d({type:String})],_.prototype,`state`,void 0),s([d({type:Boolean})],_.prototype,`showSwatches`,void 0),s([d({type:Boolean})],_.prototype,`interactive`,void 0),s([d({type:Boolean})],_.prototype,`showName`,void 0),s([d({type:Boolean})],_.prototype,`showNewBadge`,void 0),s([d({type:String})],_.prototype,`previewSize`,void 0),s([d({type:Boolean})],_.prototype,`compact`,void 0),s([d({type:Boolean})],_.prototype,`tile`,void 0),s([d({attribute:!1})],_.prototype,`onActivate`,void 0),s([d({attribute:!1})],_.prototype,`onVariantActivate`,void 0),s([d({attribute:!1})],_.prototype,`actionContent`,void 0),_=h=s([a(`cosmetic-card`)],_);