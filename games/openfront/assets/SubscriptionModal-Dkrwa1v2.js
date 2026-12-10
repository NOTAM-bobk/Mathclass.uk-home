import{$i as e,Cl as t,Co as n,Eo as r,Gs as i,Hi as a,Rc as o,Sl as s,Vi as c,Ws as l,_l as u,_s as d,bo as f,fs as p,gl as m,go as h,ho as g,mo as _,vo as v,wi as y,xo as b,yl as x,yo as S,zc as C}from"./index-Dqhk25Ub.js";import"./PlutoniumIcon-kQ3nVbqj.js";import{t as w}from"./ProfileMenuModal-B0S7kHCb.js";var T=[`free_play.full_game`,`free_play.ranked`,`free_play.custom_lobbies`,`free_play.account`];function E(e,t=!1){let n=[...T,...t?[`free_play.licence_public_lobbies`,`free_play.licence_verified_name`]:[],...C()?[`free_play.ad_free_steam`]:[]];return r`
    <div class="flex flex-col gap-1.5">
      <div class="text-[10px] uppercase tracking-wider text-white/50">
        ${p(e)}
      </div>
      <ul class="flex flex-col gap-1 text-sm text-white/70">
        ${n.map(e=>r`
            <li class="flex gap-2 leading-snug">
              <span class="text-emerald-400 shrink-0" aria-hidden="true"
                >✓</span
              >
              <span>${p(e)}</span>
            </li>
          `)}
      </ul>
    </div>
  `}var D=new Set([`canceled`,`expired`,`incomplete`,`incomplete_expired`,`past_due`,`paused`,`unpaid`]),O=class extends b{constructor(...e){super(...e),this.cosmetic=null,this.steamLicence=!1,this.stacked=null,this.handleManage=async()=>{let e=await i();if(e===!1){await _(p(`account_modal.subscription_portal_failed`));return}window.open(e,`_blank`,`noopener,noreferrer`)},this.handleChangeTier=()=>{this.dispatchEvent(new CustomEvent(`request-close`,{bubbles:!0,composed:!0})),window.location.hash=`modal=store&tab=subscriptions&from=subscription`},this.handleCancel=async()=>{if(await g(this.isSteam()?this.steamText(`account_modal.cancel_subscription_confirm_steam`,`account_modal.cancel_subscription_confirm_steam_no_date`):p(`account_modal.cancel_subscription_confirm`),{heading:p(`account_modal.cancel_subscription`)})){if(!await d()){await _(p(`account_modal.cancel_subscription_failed`));return}await _(this.isSteam()?this.steamText(`account_modal.cancel_subscription_success_steam`,`account_modal.cancel_subscription_success_steam_no_date`):p(`account_modal.cancel_subscription_success`)),l(),this.reloadPage()}},this.reloadPage=()=>{window.location.reload()}}createRenderRoot(){return this}steamText(e,t){let n=this.periodEnd();return n?p(e,{date:n}):p(t)}periodEnd(){return this.sub.currentPeriodEnd?this.sub.currentPeriodEnd.toLocaleDateString(void 0,{year:`numeric`,month:`short`,day:`numeric`}):null}isGranted(){return u(this.sub)}isSteam(){return this.sub.provider===`steam`}renderStatusPill(){let e=`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider border`;if(this.sub.cancelAtPeriodEnd)return r`<span
        class="${e} bg-amber-500/10 border-amber-500/30 text-amber-300"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
        ${p(`account_modal.sub_status_canceling`)}
      </span>`;let t=!D.has(this.sub.status),n=p(`account_modal.sub_status_${this.sub.status}`),i=n.startsWith(`account_modal.sub_status_`)?this.sub.status:n;return r`<span
      class="${e} ${t?`bg-green-500/10 border-green-500/30 text-green-300`:`bg-white/5 border-white/15 text-white/60`}"
    >
      <span
        class="w-1.5 h-1.5 rounded-full ${t?`bg-green-400`:`bg-white/40`}"
      ></span>
      ${i}
    </span>`}renderPeriodLine(e){let t=this.periodEnd();if(!t)return n;if(this.isGranted())return this.renderDateLine(p(`account_modal.sub_granted_perks_end_on`,{tier:e,date:t}),!1);if(!this.sub.cancelAtPeriodEnd){let e=this.pushedLine(t);if(e!==null)return this.renderDateLine(e,!1)}let r=this.sub.cancelAtPeriodEnd?`account_modal.sub_status_canceling_on`:`account_modal.sub_renews_on`;return this.renderDateLine(p(r,{date:t}),this.sub.cancelAtPeriodEnd)}pushedLine(e){switch(t(this.sub)){case`dlc`:return p(`account_modal.sub_next_payment_pushed_dlc`,{date:e});case`base`:return p(`account_modal.sub_next_payment_pushed_base`,{date:e});case`gift`:return p(`account_modal.sub_next_payment_pushed_gift`,{date:e});case null:return null}}renderDateLine(e,t){return r`<div
      class="flex items-center gap-2 text-sm ${t?`text-amber-200/80`:`text-white/50`}"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <line x1="8" y1="3" x2="8" y2="7" />
        <line x1="16" y1="3" x2="16" y2="7" />
      </svg>
      <span>${e}</span>
    </div>`}renderPerk(e,t){return r`
      <div
        class="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 px-3 py-2.5"
      >
        <plutonium-icon .size=${24}></plutonium-icon>
        <div class="flex flex-col min-w-0">
          <span class="text-sm font-bold text-white leading-tight"
            >${e.toLocaleString()}</span
          >
          <span
            class="text-[10px] uppercase tracking-wider text-white/50 leading-tight"
            >${p(t)}</span
          >
        </div>
      </div>
    `}renderManageOnWeb(){return r`
      <p class="text-[11px] text-center text-white/40 leading-snug">
        ${p(`account_modal.manage_subscription_on_web`)}
      </p>
    `}renderGrantedNote(e){return x(this.sub)?r`
      <div class="flex flex-col gap-3">
        <p class="text-[11px] text-center text-white/40 leading-snug">
          ${p(`account_modal.sub_granted_from_purchase`,{tier:e})}
        </p>
        ${E(`free_play.after_grant_heading`,this.steamLicence)}
      </div>
    `:r`
        <p class="text-[11px] text-center text-white/40 leading-snug">
          ${p(`account_modal.sub_granted_indefinite`)}
        </p>
      `}renderSteamActions(){let e=r`<o-button
      class="flex-1 min-w-[8rem]"
      variant="secondary"
      width="block"
      size="md"
      translationKey="account_modal.manage_subscription"
      @click=${this.handleManage}
    ></o-button>`;return this.sub.cancelAtPeriodEnd?r`<div class="flex flex-col gap-2">
        ${e}
        <p class="text-[11px] text-center text-white/40 leading-snug">
          ${this.steamText(`account_modal.manage_subscription_on_steam_ending`,`account_modal.manage_subscription_on_steam_ending_no_date`)}
        </p>
      </div>`:r`
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap gap-2">
          ${n}
          ${e}
        </div>
        ${r`<p
      class="text-[11px] text-center text-white/40 leading-snug"
    >
      ${p(`account_modal.manage_subscription_on_steam_no_tier_change`)}
    </p>`}
        <button
          @click=${this.handleCancel}
          class="self-center text-[11px] font-bold uppercase tracking-widest text-white/30 hover:text-red-400 transition-colors py-1 cursor-pointer"
        >
          ${p(`account_modal.cancel_subscription`)}
        </button>
      </div>
    `}billingHidden(){return!this.isGranted()&&e()}renderActions(e){if(this.isGranted())return this.renderGrantedNote(e);if(this.isSteam())return this.renderSteamActions();let t=o();return this.sub.status===`past_due`?r`
        <div class="flex flex-col gap-2">
          <p class="text-sm text-amber-200/80 leading-snug">
            ${p(`account_modal.sub_past_due_note`,{tier:e})}
          </p>
          ${t?this.renderManageOnWeb():r`<o-button
                  variant="primary"
                  width="block"
                  size="md"
                  translationKey="store.manage_billing"
                  @click=${this.handleManage}
                ></o-button>`}
        </div>
      `:this.sub.cancelAtPeriodEnd?t?this.renderManageOnWeb():r`
        <o-button
          variant="primary"
          width="block"
          size="md"
          translationKey="account_modal.reactivate_subscription"
          @click=${this.handleManage}
        ></o-button>
      `:r`
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap gap-2">
          <o-button
            class="flex-1 min-w-[8rem]"
            variant="primary"
            width="block"
            size="md"
            translationKey="account_modal.change_tier"
            @click=${this.handleChangeTier}
          ></o-button>
          ${t?n:r`<o-button
                  class="flex-1 min-w-[8rem]"
                  variant="secondary"
                  width="block"
                  size="md"
                  translationKey="account_modal.manage_subscription"
                  @click=${this.handleManage}
                ></o-button>`}
        </div>
        ${t?this.renderManageOnWeb():n}
        <button
          @click=${this.handleCancel}
          class="self-center text-[11px] font-bold uppercase tracking-widest text-white/30 hover:text-red-400 transition-colors py-1 cursor-pointer"
        >
          ${p(`account_modal.cancel_subscription`)}
        </button>
      </div>
    `}paidSummary(n){let r=this.periodEnd();if(r===null||this.sub.cancelAtPeriodEnd||D.has(this.sub.status)||t(this.sub)!==null)return null;let i=e()?void 0:this.cosmetic?.product?.price;return[n,p(`account_modal.sub_next_payment`,{date:r}),...i?[p(`account_modal.sub_price_monthly`,{price:i})]:[]].join(` · `)}giftSummary(e){let t=this.periodEnd(),n=this.cosmetic?.dailyHardCurrency??0;return[x(this.sub)?p(`account_modal.sub_gift_from_steam`,{tier:e}):p(`account_modal.sub_gift_free`,{tier:e}),...t?[p(`account_modal.sub_gift_ends`,{date:t})]:[],...n>0?[p(`account_modal.sub_gift_daily`,{amount:n.toLocaleString()})]:[]].join(` · `)}renderStacked(e){let t=this.stacked===`paid`?this.paidSummary(e):this.giftSummary(e);return r`
      <div
        class="rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-5 flex flex-col gap-4"
      >
        <div class="flex items-start justify-between gap-3 flex-wrap">
          <div class="text-base font-bold text-white leading-snug min-w-0">
            ${t??e}
          </div>
          ${this.renderStatusPill()}
        </div>
        ${t===null?this.renderPeriodLine(e):n}
        ${this.stacked===`paid`&&!this.billingHidden()?r`<div class="border-t border-white/10 pt-4">
                ${this.renderActions(e)}
              </div>`:n}
      </div>
    `}render(){let{sub:t,cosmetic:i}=this,o=a(`subscriptions`,i?.name??t.tier);return this.stacked===null?r`
      <div class="flex flex-col gap-4">
        <div
          class="rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-5 flex flex-col gap-4"
        >
          <div class="flex items-start justify-between gap-3 flex-wrap">
            <div class="flex flex-col gap-1 min-w-0">
              <div class="text-xl font-bold text-white leading-tight">
                ${o}
              </div>
              ${i?.product?.price&&!e()?r`<div class="text-sm text-white/50">
                      ${p(`account_modal.sub_price_monthly`,{price:i.product.price})}
                    </div>`:``}
            </div>
            ${this.renderStatusPill()}
          </div>

          ${i?.description?r`<p class="text-sm text-white/70 leading-relaxed">
                  ${i.description}
                </p>`:``}
          ${i?r`<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  ${this.renderPerk(i.hardCurrencySignupBonus,`cosmetics.per_month`)}
                  ${this.renderPerk(i.dailyHardCurrency,`cosmetics.per_day`)}
                </div>`:``}
          ${this.renderPeriodLine(o)}
          ${this.billingHidden()?n:r`<div class="border-t border-white/10 pt-4">
                  ${this.renderActions(o)}
                </div>`}
        </div>
      </div>
    `:this.renderStacked(o)}};h([S({type:Object})],O.prototype,`sub`,void 0),h([S({type:Object})],O.prototype,`cosmetic`,void 0),h([S({type:Boolean})],O.prototype,`steamLicence`,void 0),h([S({type:String})],O.prototype,`stacked`,void 0),O=h([f(`subscription-panel`)],O);var k=class extends w{constructor(...e){super(...e),this.routerName=`subscription`,this.titleKey=`subscription_modal.title`,this.cosmetics=null}renderSignedIn(t){let i=t.player.pastDueSubscription,a=s(t.player)??(i?{tier:i.tier,status:`past_due`,currentPeriodEnd:null,cancelAtPeriodEnd:!1,provider:`stripe`}:null),o=m(t.player);if(!a&&!o)return r`
        <div class="p-6">
          <div
            class="bg-white/5 rounded-xl border border-white/10 p-8 text-center flex flex-col items-center gap-4"
          >
            <p class="text-white/60 text-sm">
              ${p(`subscription_modal.none`)}
            </p>
            <div class="w-full text-left rounded-lg bg-white/5 px-4 py-3">
              ${t.steamLicence?E(`free_play.licence_heading`,!0):E(`free_play.free_heading`)}
            </div>
            ${e()?n:r`<o-button
                    variant="primary"
                    size="md"
                    translationKey="subscription_modal.browse"
                    @click=${()=>{this.close(),window.location.hash=`modal=store&tab=subscriptions&from=subscription`}}
                  ></o-button>`}
          </div>
        </div>
      `;let l=a!==null&&o!==null,u=(e,n)=>r`
      <subscription-panel
        .sub=${e}
        .cosmetic=${c(this.cosmetics,e.tier)}
        .steamLicence=${t.steamLicence}
        .stacked=${l?n:null}
        @request-close=${()=>this.close()}
      ></subscription-panel>
    `;return r`
      <div class="custom-scrollbar mr-1">
        <div class="p-6 flex flex-col gap-4">
          ${a?u(a,`paid`):``} ${o?u(o,`gift`):``}
        </div>
      </div>
    `}onOpenExtra(){y().then(e=>{this.cosmetics=e})}};h([v()],k.prototype,`cosmetics`,void 0),k=h([f(`subscription-modal`)],k);export{k as SubscriptionModal};