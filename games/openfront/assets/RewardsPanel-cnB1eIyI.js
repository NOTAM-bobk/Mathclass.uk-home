import{Eo as e,Oo as t,Us as n,Ws as r,X as i,bo as a,fs as o,go as s,mo as c,vl as l,vo as u,vs as d,xo as f,yo as p,ys as m}from"./index-Dqhk25Ub.js";import"./CapIcon-CBf7EWG_.js";import"./PlutoniumIcon-kQ3nVbqj.js";var h=class extends f{constructor(...e){super(...e),this.rewards=[],this.signedIn=!1,this.claiming=!1}createRenderRoot(){return this}emitChanged(e){this.dispatchEvent(new CustomEvent(`rewards-changed`,{detail:e,bubbles:!0,composed:!0}))}async handleClaim(e){if(!this.claiming){this.claiming=!0;try{let t=await m(e.id);if(t===!1){await c(o(`account_modal.claim_failed`));return}if(r(),t!==`not_found`&&`held`in t){let r=await n(),i=r===!1?this.rewards:r.player.rewards??[];this.emitChanged({currency:r===!1?null:r.player.currency??null,rewards:i.map(n=>n.id===e.id&&l(n)?{...n,held:t.held}:n)});return}if(t===`not_found`){let t=await n();this.emitChanged({currency:t===!1?null:t.player.currency??null,rewards:t===!1?this.rewards.filter(t=>t.id!==e.id):t.player.rewards??[]});return}this.emitChanged({currency:t.currency,rewards:this.rewards.filter(t=>t.id!==e.id)})}finally{this.claiming=!1}}}async handleClaimAll(){if(!this.claiming){this.claiming=!0;try{let e=await d();if(e===!1){await c(o(`account_modal.claim_failed`));return}r(),this.emitChanged({currency:e.currency,rewards:e.held})}finally{this.claiming=!1}}}formatAmount(e){try{return BigInt(e).toLocaleString()}catch{return e}}rewardLabel(e){let t=i(e.reason);return t===void 0?e.note?e.note:e.reason===`subscription_signup_bonus`?o(`account_modal.reward_signup_bonus`):e.reason===`subscription_monthly_bonus`?o(`account_modal.reward_monthly_bonus`):e.reason===`subscription_daily`?o(`account_modal.reward_daily`):e.reason:o(t)}renderReward(t){let n=t.currencyType===`hard`;return e`
      <div
        class="flex items-center justify-between gap-4 p-3 rounded-lg bg-white/5 border border-white/10"
      >
        <div class="flex items-center gap-3 min-w-0">
          ${n?e`<plutonium-icon .size=${20}></plutonium-icon>`:e`<cap-icon .size=${20}></cap-icon>`}
          <div class="flex flex-col min-w-0">
            <span
              class="text-sm font-bold ${n?`text-green-400`:`text-amber-700`}"
              >+${this.formatAmount(t.amount)}</span
            >
            <span class="text-xs text-white/60 truncate"
              >${this.rewardLabel(t)}</span
            >
          </div>
        </div>
        ${l(t)?e`<o-button
                variant="primary"
                size="xs"
                translationKey="account_modal.claim"
                .disable=${this.claiming}
                @click=${()=>this.handleClaim(t)}
              ></o-button>`:e`<span
                data-reward-held
                class="shrink-0 text-xs font-bold text-white/60 text-right"
                >${t.held===`trust`?o(`account_modal.reward_held_trust`):``}</span
              >`}
      </div>
    `}trustNoteKey(){let e=t.isOnGamePortal();return this.signedIn?e?`account_modal.reward_held_trust_info_crazygames`:`account_modal.reward_held_trust_info`:e?`account_modal.reward_held_trust_info_signed_out_crazygames`:`account_modal.reward_held_trust_info_signed_out`}otherHoldNoteKey(){return`account_modal.reward_held_other_info`}renderHeldNotes(){let t=this.rewards.filter(e=>!l(e)),n=new Set;return t.some(e=>e.held===`trust`)&&n.add(this.trustNoteKey()),t.some(e=>e.held!==`trust`)&&n.add(this.otherHoldNoteKey()),[...n].map(t=>e`<p data-reward-held-note class="mt-3 text-xs text-white/60">
          ${o(t)}
        </p>`)}render(){if(this.rewards.length===0)return e``;let t=this.rewards.filter(l);return e`
      <div class="bg-white/5 rounded-xl border border-white/10 p-6">
        <div class="flex items-center justify-between gap-4 mb-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2">
            <span>🎁</span>
            ${o(`account_modal.unclaimed_rewards`)}
          </h3>
          ${t.length>1?e`<o-button
                  variant="primary"
                  size="xs"
                  translationKey="account_modal.claim_all"
                  .disable=${this.claiming}
                  @click=${this.handleClaimAll}
                ></o-button>`:``}
        </div>
        <div class="flex flex-col gap-2">
          ${this.rewards.map(e=>this.renderReward(e))}
        </div>
        ${this.renderHeldNotes()}
      </div>
    `}};s([p({type:Array})],h.prototype,`rewards`,void 0),s([p({type:Boolean})],h.prototype,`signedIn`,void 0),s([u()],h.prototype,`claiming`,void 0),h=s([a(`rewards-panel`)],h);