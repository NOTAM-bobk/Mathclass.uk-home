import{Bn as e,Co as t,Eo as n,Qc as r,Rn as i,Ya as a,bo as o,cl as s,fs as c,go as l,xo as u,yo as d}from"./index-Dqhk25Ub.js";import{a as f,c as p,i as m,r as h,s as g}from"./OfstatsCredit-BZxusZWW.js";async function _(t,n){try{let i=await a();if(i===``)return{status:`unavailable`};let o=await fetch(`${r()}/users/@me/ffa_rating/${encodeURIComponent(t)}`,{headers:{Accept:`application/json`,Authorization:i},signal:e(n)});if(o.status===404)return{status:`pending`,notFound:!0};if(o.status===429)return{status:`pending`,rateLimited:!0};if(o.status===401||o.status===403)return{status:`unavailable`};if(!o.ok)return console.warn(`fetchMyFfaGameRating: unexpected status`,o.status),{status:`pending`};let c=s.safeParse(await o.json());return c.success?{status:`ok`,data:c.data}:(console.warn(`fetchMyFfaGameRating: Zod validation failed`,c.error),{status:`unavailable`})}catch(e){return n?.aborted||console.warn(`fetchMyFfaGameRating: request failed`,e),{status:`pending`}}}function v(e,t={}){return i(n=>(t.fetcher??_)(e,n),t)}var y=10;function b(e){if(e===null)return{kind:`hidden`};if(e.calibrating)return{kind:`calibrating`,calibrationGames:e.calibrationGames};let{ratingBefore:t,ratingAfter:n,uncertaintyAfter:r,tierBefore:i,tierAfter:a,expected:o,deltaResult:s,deltaPlace:c}=e;return e.revealed===!0&&n!==void 0&&r!==void 0&&a!==void 0?{kind:`revealed`,ratingAfter:n,uncertaintyAfter:r,tierAfter:a}:t===void 0||n===void 0||r===void 0||i===void 0||a===void 0||o===void 0||s===void 0||c===void 0?{kind:`hidden`}:{kind:`result`,result:{gameId:e.gameId,calibrating:e.calibrating,calibrationGames:e.calibrationGames,ratingBefore:t,ratingAfter:n,uncertaintyAfter:r,tierBefore:i,tierAfter:a,expected:o,deltaResult:s,deltaPlace:c}}}var x=`ffa-rating-panel-styles`,S=`
@keyframes ffa-tier-up-in {
  from { opacity: 0; transform: scale(0.6); }
  to { opacity: 1; transform: scale(1); }
}

:where(:root:not(.reduce-motion)) .ffa-tier-up {
  animation: ffa-tier-up-in 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) 1 both;
}
`;function C(){if(document.getElementById(x))return;let e=document.createElement(`style`);e.id=x,e.textContent=S,document.head.appendChild(e)}function w(e){let t=Math.round(e);return t>0?`text-green-400`:t<0?`text-red-400`:`text-white/50`}var T=class extends u{constructor(...e){super(...e),this.gameId=``,this.lobbyHumans=0,this.poll=(e,t)=>v(e,{signal:t}),this.view={kind:`hidden`},this.polledGameId=null,this.abort=null}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.abort?.abort(),this.abort=null,this.polledGameId=null}updated(){if(!this.isConnected||this.gameId===``||this.lobbyHumans<10||this.polledGameId===this.gameId)return;C(),this.abort?.abort();let e=new AbortController;this.abort=e,this.polledGameId=this.gameId,this.view={kind:`pending`},this.requestUpdate(),this.poll(this.gameId,e.signal).then(t=>this.settle(e,b(t)),()=>this.settle(e,{kind:`hidden`}))}settle(e,t){e.signal.aborted||(this.view=t,this.requestUpdate())}render(){let e=this.view;switch(e.kind){case`hidden`:return t;case`pending`:return this.section(`pending`,n`<p class="text-sm text-white/70">
            ${c(`ffa_rating.pending`)}
          </p>`);case`calibrating`:return this.section(`calibrating`,n`<ffa-tier-badge
              size="md"
              .calibrationGames=${e.calibrationGames}
            ></ffa-tier-badge>
            <ofstats-credit></ofstats-credit>`);case`revealed`:return this.section(`revealed`,n`<p data-ffa-calibration-complete class="text-sm text-white/70">
              ${c(`ffa_rating.calibration_complete`)}
            </p>
            <div class="flex items-center gap-2">
              <ffa-tier-badge
                size="md"
                .tier=${e.tierAfter}
              ></ffa-tier-badge>
              <span
                data-ffa-rating-after
                class="text-lg font-bold tabular-nums text-white"
                >${p(e.ratingAfter,e.uncertaintyAfter)}</span
              >
            </div>
            <ofstats-credit></ofstats-credit>`);case`result`:return this.section(`result`,this.renderResult(e.result))}}section(e,t){return n`<section
      data-ffa-rating-panel=${e}
      class="flex flex-col gap-1.5 mb-3 text-center items-center"
    >
      <h3 class="text-xs font-bold uppercase tracking-wide text-white/70">
        ${c(`ffa_rating.title`)}
      </h3>
      ${t}
    </section>`}renderResult(e){let r=e.ratingAfter-e.ratingBefore,i=m(e.tierBefore),a=m(e.tierAfter),o=i!==null&&a!==null&&a>i;return n`<div class="flex items-center gap-2">
        <ffa-tier-badge size="md" .tier=${e.tierAfter}></ffa-tier-badge>
        <span
          data-ffa-rating-after
          class="text-lg font-bold tabular-nums text-white"
          >${p(e.ratingAfter,e.uncertaintyAfter)}</span
        >
        <span
          data-ffa-rating-change
          class="text-sm font-bold tabular-nums ${w(r)}"
          >${g(r)}</span
        >
      </div>
      <span data-ffa-rating-expected class="text-xs text-white/70"
        >${c(`ffa_rating.expected`,{pct:f(e.expected)})}</span
      >
      <div class="flex gap-4 text-xs text-white/70">
        <div data-ffa-rating-result>
          ${c(`ffa_rating.result`)}
          <span class="font-bold tabular-nums ${w(e.deltaResult)}"
            >${g(e.deltaResult)}</span
          >
        </div>
        <div data-ffa-rating-placement>
          ${c(`ffa_rating.placement`)}
          <span class="font-bold tabular-nums ${w(e.deltaPlace)}"
            >${g(e.deltaPlace)}</span
          >
        </div>
      </div>
      ${o?n`<p
              data-ffa-tier-up
              class="ffa-tier-up text-sm font-bold text-yellow-400"
            >
              ${c(`ffa_rating.tier_up`,{tier:h(e.tierAfter)})}
            </p>`:t}
      <ofstats-credit></ofstats-credit>`}};l([d({type:String})],T.prototype,`gameId`,void 0),l([d({type:Number})],T.prototype,`lobbyHumans`,void 0),l([d({attribute:!1})],T.prototype,`poll`,void 0),T=l([o(`ffa-rating-panel`)],T);export{y as FFA_RATING_MIN_HUMANS,T as FfaRatingPanel,b as ffaRatingPanelView};