const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./CosmeticRenderCanvas-LXelTssN.js","./index-Dqhk25Ub.js","./rolldown-runtime-BpQH8Ho1.js","./vendor-D71FA9ib.js","./index-DJxlAq9H.css","./PlayerPalette-CwgTdJS7.js","./RenderSettings---WCNnLV.js","./render-settings-CDcqzXsq.js","./WebGLFrameBuilder-D_qOlvbS.js"])))=>i.map(i=>d[i]);
import{Co as e,Eo as t,Hi as n,Ui as r,bo as i,fs as a,go as o,ta as s,vo as c,w as l,xo as u,yo as d}from"./index-Dqhk25Ub.js";import{i as f,o as p,r as m,s as h}from"./CosmeticPreview-DSzivRto.js";var g=[{name:`Red`,hex:`#eb3333`},{name:`Blue`,hex:`#2962ff`},{name:`Teal`,hex:`#06b6d4`},{name:`Purple`,hex:`#9234ea`},{name:`Yellow`,hex:`#e7b008`},{name:`Orange`,hex:`#ff7f0e`},{name:`Green`,hex:`#41be52`}],_=`default`,v=class extends u{constructor(...e){super(...e),this.resolved=null,this.selectedPrimary=_,this.selectedSecondary=_,this.paletteSecondary=null,this.onKeyDown=e=>{e.key===`Escape`&&this.resolved&&(e.stopImmediatePropagation(),e.preventDefault(),this.close())}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),r(()=>import(`./CosmeticRenderCanvas-LXelTssN.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url).catch(e=>console.warn(`Failed to load the cosmetic preview:`,e)),window.addEventListener(`keydown`,this.onKeyDown,{capture:!0})}disconnectedCallback(){window.removeEventListener(`keydown`,this.onKeyDown,{capture:!0}),super.disconnectedCallback()}skinPalettes(){if(!this.resolved)return[];if(this.resolved.type===`skin`)return[{name:_,label:a(`territory_patterns.pattern.default`),primaryColor:_,secondaryColor:_}];if(this.resolved.type!==`pattern`)return[];let e=this.resolved.cosmetic,t=s(),r=[],i=new Set;if(this.resolved.colorPalette&&(r.push(this.resolved.colorPalette),i.add(this.resolved.colorPalette.name)),e?.colorPalettes&&t?.colorPalettes)for(let n of e.colorPalettes){if(n.isArchived||i.has(n.name))continue;let e=t.colorPalettes[n.name];e&&(r.push(e),i.add(n.name))}return r.map(e=>({name:e.name,label:n(`territory_patterns.color_palette`,e.name),primaryColor:e.primaryColor,secondaryColor:e.secondaryColor}))}teamPalettes(){if(!this.resolved)return[];let e=this.resolved.type===`pattern`;return!e&&this.resolved.type!==`skin`?[]:g.map(t=>({name:t.name,label:a(`team_colors.${t.name.toLowerCase()}`),primaryColor:t.hex,secondaryColor:e?this.paletteSecondary??l(t.hex).darken(.125).toHex():t.hex}))}updated(e){if(super.updated(e),e.has(`resolved`)&&this.resolved){let e=this.skinPalettes()[0];this.selectedPrimary=e?.primaryColor??_,this.selectedSecondary=e?.secondaryColor??_,this.paletteSecondary=this.resolved.type===`pattern`?e?.secondaryColor??null:null}}selectPalette(e,t){this.selectedPrimary=e.primaryColor,this.selectedSecondary=e.secondaryColor,t&&this.resolved?.type===`pattern`&&(this.paletteSecondary=e.secondaryColor)}get canvasEl(){return this.querySelector(`cosmetic-render-canvas`)}close(){this.resolved=null,this.dispatchEvent(new CustomEvent(`close-preview`,{bubbles:!0}))}customColors(){return this.resolved?this.resolved.type===`skin`?this.selectedPrimary===_?null:[this.selectedPrimary]:this.resolved.type===`pattern`?this.selectedPrimary===_||this.selectedSecondary===_?null:[this.selectedPrimary,this.selectedSecondary]:null:null}renderSwatch(e,n){let r=this.selectedPrimary===e.primaryColor&&this.selectedSecondary===e.secondaryColor,i=r?`ring-2 ring-cyan-400 ring-offset-2 ring-offset-zinc-900 border-white`:``;if(e.primaryColor===_)return t`<button
        type="button"
        title=${e.label}
        aria-label=${e.label}
        aria-pressed=${r?`true`:`false`}
        class="group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer ${r?`${i} bg-white/25 text-white shadow-sm`:`border-white/30 bg-white/10 text-white/70 hover:bg-white/20 hover:text-white`}"
        @click=${()=>this.selectPalette(e,n)}
      >
        <svg
          class="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      </button>`;let a=e.primaryColor!==e.secondaryColor;return t`<button
      type="button"
      title=${e.label}
      aria-label=${e.label}
      aria-pressed=${r?`true`:`false`}
      class="group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/40 overflow-hidden transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer ${i}"
      @click=${()=>this.selectPalette(e,n)}
    >
      <div
        class="w-full h-full"
        style=${a?`background-image: linear-gradient(135deg, ${e.primaryColor} 0 calc(50% - 0.5px), rgba(255,255,255,0.55) calc(50% - 0.5px) calc(50% + 0.5px), ${e.secondaryColor} calc(50% + 0.5px) 100%);`:`background-color: ${e.primaryColor};`}
      ></div>
    </button>`}renderPaletteGroup(n,r,i){return r.length===0?e:t`<div class="flex items-center gap-2.5">
      <span class="font-bold text-white/70 whitespace-nowrap"
        >${a(n)}</span
      >
      <div class="flex items-center gap-2.5 p-1.5">
        ${r.map(e=>this.renderSwatch(e,i))}
      </div>
    </div>`}render(){if(!this.resolved)return e;let n=f(this.resolved),r=h(this.resolved),i=this.skinPalettes(),o=this.teamPalettes(),s=i.length+o.length>1,c=this.resolved.cosmetic,l=c?.artist,u=m(c?.aiDisclosed,l);return t`<div
      data-cosmetic-preview-modal
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      @click=${e=>{e.target===e.currentTarget&&this.close()}}
    >
      <div
        class="relative flex flex-col w-full max-w-3xl h-[600px] max-h-[85vh] rounded-2xl bg-zinc-900 border border-white/15 shadow-2xl overflow-hidden"
      >
        <!-- Header -->
        <div
          class="flex items-center justify-between gap-4 px-6 py-3 border-b border-white/10 bg-zinc-900/90"
        >
          <div class="flex items-center gap-3 min-w-0">
            <h2 class="text-lg font-bold text-white tracking-wide truncate">
              ${n}
            </h2>
            <span
              class="rounded-full px-2.5 py-0.5 text-xs font-black uppercase tracking-wider border ${p(this.resolved)}"
            >
              ${r}
            </span>
            ${l||u?t`<div class="flex min-w-0 flex-col items-start gap-y-0.5">
                    ${l?t`<span
                            class="truncate text-xs text-white/60 max-w-full"
                          >
                            ${a(`cosmetics.artist_label`)}
                            <span class="text-white/90 font-medium"
                              >${l}</span
                            >
                          </span>`:e}
                    ${u?t`<span
                            class="truncate text-xs text-white/60 max-w-full"
                          >
                            ${a(u)}
                          </span>`:e}
                  </div>`:e}
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <div
              class="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10"
            >
              <button
                type="button"
                aria-label=${a(`user_setting.zoom_out`)}
                title=${a(`user_setting.zoom_out`)}
                class="flex h-7 w-7 items-center justify-center rounded-md text-white/80 hover:bg-white/15 hover:text-white transition active:scale-90 cursor-pointer text-sm font-bold"
                @click=${()=>this.canvasEl?.zoomOut()}
              >
                −
              </button>
              <button
                type="button"
                aria-label=${a(`user_setting.zoom_in`)}
                title=${a(`user_setting.zoom_in`)}
                class="flex h-7 w-7 items-center justify-center rounded-md text-white/80 hover:bg-white/15 hover:text-white transition active:scale-90 cursor-pointer text-sm font-bold"
                @click=${()=>this.canvasEl?.zoomIn()}
              >
                +
              </button>
            </div>
            <button
              type="button"
              aria-label=${a(`common.close`)}
              title=${a(`common.close`)}
              class="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/70 hover:bg-white/15 hover:text-white transition-colors"
              @click=${()=>this.close()}
            >
              ✕
            </button>
          </div>
        </div>

        <!-- WebGL Canvas Viewport -->
        <div class="flex-1 p-3 bg-zinc-950/60 min-h-0">
          <cosmetic-render-canvas
            .resolved=${this.resolved}
            .customColors=${this.customColors()}
            class="block h-full w-full"
          ></cosmetic-render-canvas>
        </div>

        <!-- Skin colors (catalog palettes), team colors (team-game look) and
             the buy action -->
        ${s||this.action!==void 0?t`
                <div
                  class="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-2 border-t border-white/10 bg-zinc-900/80"
                >
                  ${s?t`<div
                          class="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1 text-xs text-white/80 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                          ${this.renderPaletteGroup(`store.preview_skin_colors`,i,!0)}
                          ${this.renderPaletteGroup(`store.preview_team_colors`,o,!1)}
                        </div>`:e}
                  ${this.action===void 0?e:t`<div data-preview-action class="ml-auto w-48">
                          ${this.action}
                        </div>`}
                </div>
              `:e}
      </div>
    </div>`}};o([d({attribute:!1})],v.prototype,`resolved`,void 0),o([d({attribute:!1})],v.prototype,`action`,void 0),o([c()],v.prototype,`selectedPrimary`,void 0),o([c()],v.prototype,`selectedSecondary`,void 0),o([c()],v.prototype,`paletteSecondary`,void 0),v=o([i(`cosmetic-preview-modal`)],v);