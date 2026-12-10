import{B as e,Co as t,Eo as n,J as r,Q as i,R as a,To as o,W as s,Z as c,bo as l,et as u,fs as d,go as f,it as p,nt as m,q as h,xo as g,yo as _,z as v}from"./index-Dqhk25Ub.js";var y=[`#bef264`,`#bef264`],b=30,x=class extends g{constructor(...e){super(...e),this.view={kind:`hidden`},this.gameType=null}createRenderRoot(){return this}frame(e,t){return n`<section
      data-past-xp
      data-past-xp-state=${t}
      class="mt-4 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] px-4 py-3.5 text-left text-white sm:px-[18px]"
      aria-live="polite"
    >
      ${e}
    </section>`}heading(e=``){return n`<div
      class="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-200/55 ${e}"
    >
      ${d(`progression.xp_heading`)}
    </div>`}renderNote(e,t,r,i){return this.frame(n`<div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        ${this.heading(`flex-none`)}
        <div
          class="flex min-w-0 flex-[1_1_240px] items-center gap-2 text-sm ${i}"
        >
          ${e}
          <span data-past-xp-note>${t}</span>
        </div>
      </div>`,r)}renderCalculating(){return this.renderNote(n`<span
        class="size-4 flex-none animate-spin rounded-full border-2 border-white/30 border-t-white/85"
        aria-hidden="true"
      ></span>`,d(`progression.calculating`),`calculating`,`text-white/70`)}circledIcon(e){return n`<svg
      viewBox="0 0 18 18"
      class="size-[18px] flex-none ${e===`info`?`text-white/40`:`text-white/30`}"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="8" stroke-width="1.5" />
      ${e===`info`?o`<path d="M9 8v5" stroke-width="1.8" stroke-linecap="round" />
            <circle
              cx="9"
              cy="5.3"
              r="1.05"
              fill="currentColor"
              stroke="none"
            />`:o`<path d="M5.5 9h7" stroke-width="1.8" stroke-linecap="round" />`}
    </svg>`}signed(e){return d(e<0?`progression.xp_minus`:`progression.xp_plus`,{xp:a(Math.abs(e))})}badge(e,t,r=!1){return n`<level-badge
      class="inline-block align-middle"
      .level=${e}
      .prestige=${t}
      .legend=${r}
      .size=${b}
    ></level-badge>`}renderLevel(i){let{before:a,after:o}=i,s=c(i);if(s.length===0)return n`<div
        data-past-xp-level=${o.level}
        class="flex flex-none items-center gap-2"
      >
        ${this.badge(o.level,o.prestige,o.legend)}
        <div class="leading-tight">
          <div class="text-[15px] font-extrabold">
            ${o.legend?d(`progression.legend`):d(`progression.level`,{level:o.level})}
          </div>
          <div class="text-xs tabular-nums text-white/55">
            ${e(o.xpInLevel,o.xpForNext)}
          </div>
        </div>
      </div>`;let l=s[s.length-1],f=u(i),p=s.some(e=>r(e.level));return n`<div
      data-past-xp-levelup=${l.level}
      class="flex flex-none flex-wrap items-center gap-2"
    >
      ${this.badge(a.level,a.prestige)}
      <span class="text-base font-bold text-white/45" aria-hidden="true"
        >→</span
      >
      <span
        data-past-xp-new-badge
        class="inline-grid place-items-center rounded-full ${p?`shadow-[0_0_14px_rgba(250,204,21,0.55)]`:``}"
      >
        ${this.badge(l.level,l.prestige,f&&l.level>=100)}
      </span>
      <span class="ml-1 text-[15px] font-extrabold tabular-nums">
        ${d(`progression.level_change`,{from:a.level,to:l.level})}
      </span>
      ${p?n`<span
              data-past-xp-milestone
              class="ml-1 rounded-full border border-yellow-400/45 bg-yellow-400/10 px-2 py-[3px] text-[10px] font-extrabold uppercase tracking-[0.14em] text-yellow-300"
            >
              ${d(`progression.milestone_chip`)}
            </span>`:t}
    </div>`}renderMultipliers(e){return n`${i(e.breakdown).map(e=>{let r=e.permille<1e3,i=e.key===`subscriber`?m(e.permille)?.colors??y:y;return n`<div
        data-past-xp-multiplier=${e.key}
        data-xp-tier=${e.key===`subscriber`?m(e.permille)?.tier??t:t}
        class="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[13px] leading-relaxed"
      >
        <span
          class="font-extrabold uppercase italic tracking-[0.04em] ${r?`text-sky-300`:`bg-clip-text text-transparent`}"
          style=${r?t:`background-image: linear-gradient(90deg, ${i[0]}, ${i[1]})`}
          >${v(e.key,e.permille)}</span
        >
        ${e.amount===null?t:n`<span
                data-past-xp-multiplier-amount
                class="font-extrabold tabular-nums ${r?`text-sky-300`:``}"
                style=${r?t:`color: ${i[1]}`}
                >${this.signed(e.amount)}</span
              >`}
      </div>`})}`}renderResult(e){let r=p(e.breakdown);return this.frame(n`
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2.5">
          <div class="min-w-0 flex-auto">
            ${this.heading()}
            <div
              data-past-xp-total
              class="mt-0.5 text-2xl font-black leading-tight tabular-nums text-yellow-300 [text-shadow:0_0_10px_rgba(250,204,21,0.35)]"
            >
              ${d(`progression.xp_total`,{xp:a(e.breakdown.total)})}
            </div>
          </div>
          ${this.renderLevel(e)}
        </div>
        ${r.length>0?n`<div
                data-past-xp-lines
                class="mt-3 grid grid-cols-1 gap-x-7 gap-y-1 border-t border-white/[0.08] pt-2.5 sm:grid-cols-3"
              >
                ${r.map(e=>n`<div
                      data-past-xp-line=${e.key}
                      class="flex justify-between gap-3 text-[13px] leading-relaxed"
                    >
                      <span class="min-w-0 text-white/70"
                        >${d(s[e.key])}</span
                      >
                      <span class="font-bold tabular-nums text-yellow-300"
                        >${this.signed(e.amount)}</span
                      >
                    </div>`)}
              </div>`:t}
        ${this.renderMultipliers(e)}
        ${e.breakdown.leftEarly?n`<p
                data-past-xp-left-early
                class="m-0 mt-2 text-xs text-amber-300"
              >
                ${d(`progression.left_early`)}
              </p>`:t}
      `,`result`)}render(){let e=this.view;switch(e.kind){case`hidden`:return t;case`calculating`:return this.renderCalculating();case`result`:return e.data.eligible?this.renderResult(e.data):e.data.reason===`before_progression`?this.renderNote(this.circledIcon(`dash`),d(h(e.data.reason)),`before_levels`,`text-white/55`):this.renderNote(this.circledIcon(`info`),d(h(e.data.reason,this.gameType)),`ineligible`,`text-white/70`)}}};f([_({attribute:!1})],x.prototype,`view`,void 0),f([_({attribute:!1})],x.prototype,`gameType`,void 0),x=f([l(`past-game-xp-card`)],x);export{x as PastGameXpCard};