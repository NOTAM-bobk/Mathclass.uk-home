import{$o as e,Co as t,Di as n,Eo as r,Fa as i,Go as a,Ia as o,Jo as s,Jr as c,Ka as l,Ki as u,Kn as d,Lu as f,Na as p,Oo as m,Pi as h,Po as g,Qc as _,Ra as v,Ri as ee,Sr as y,Tr as b,Uo as x,Us as S,Va as C,Xn as w,Yl as T,Yn as te,Zn as ne,Zr as re,_c as ie,_n as E,_o as D,ac as ae,bo as O,ci as oe,ei as k,el as A,en as j,fs as M,go as N,hs as se,hu as P,lc as ce,mo as F,mu as I,ni as L,os as R,pc as z,qo as B,rc as V,ri as H,tc as U,ts as W,vn as G,vo as K,wi as q,xo as le,xr as J,yn as ue,yo as de,za as fe}from"./index-Dqhk25Ub.js";import"./CopyButton-C0si7air.js";import"./PlutoniumIcon-kQ3nVbqj.js";import{c as pe,i as me}from"./CosmeticPreview-DSzivRto.js";import{n as he}from"./PurchaseButton-C51b-ZJ9.js";import"./CosmeticCard-Ba5-LMaT.js";import"./InsufficientCurrencyDialog-BSLdzD0i.js";import{t as ge}from"./LobbyScenario-B-4zWyvu.js";import{a as _e,d as ve,p as ye}from"./GameConfigHelpers-B9XElRXA.js";import{t as be}from"./LobbyScenarioCard-Da1UoFDi.js";import"./CosmeticPreviewModal-BKmmkS4d.js";import"./InventoryBuyDialog-XFBuYkNd.js";import{t as xe}from"./GameStartAlertController-Bvxn8TlQ.js";import{t as Se}from"./FeaturedPicks-DGDifgvl.js";function Ce(e,t,n){let r=e.findIndex(e=>e.gameID===t),i=e[(r<0?e.length:r)-1];return i!==void 0&&i.startsAt===void 0&&!n(i)}var Y={kind:`join_lobby`},X=5,we=83,Te=8,Ee=72,De=new Set([`pattern`,`skin`,`flag`,`crown`,`effect`]);function Oe(e){let t=e.filter(e=>e.relationship===`purchasable`&&De.has(e.type)),{deal:r,new:i,sale:a}=Se(t,1/0),o=[...r?[r]:[],...i,...a],s=new Set(o.flatMap(e=>e.map(e=>e.key))),c=e=>e.type===`pattern`||e.type===`skin`,l=[...n(t.filter(c)),...t.filter(e=>!c(e)).map(e=>[e])].filter(e=>!e.some(e=>s.has(e.key)));return[...o,...l].map(e=>e[0])}var Z=class extends le{constructor(...e){super(...e),this.picks=[],this.perRow=X,this.start=0,this.viewing=null,this.previewing=null,this.openedAs=null,this.tracker=null,this.loadSeq=0,this.resize=null,this.measured=null,this.onChanged=()=>{this.load()}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),this.tracker=new C,document.addEventListener(i,this.onChanged),document.addEventListener(`userMeResponse`,this.onChanged),this.load()}disconnectedCallback(){document.removeEventListener(i,this.onChanged),document.removeEventListener(`userMeResponse`,this.onChanged),this.tracker?.flush(),this.tracker?.dispose(),this.tracker=null,this.resize?.disconnect(),this.resize=null,this.measured=null,super.disconnectedCallback()}async load(){let e=++this.loadSeq;try{let[t,n]=await Promise.all([q(),S()]);if(e!==this.loadSeq)return;this.picks=Oe(ee(t,n,null)),this.start>=this.picks.length&&(this.start=0)}catch{e===this.loadSeq&&(this.picks=[])}}updated(){this.watchWidth();let e=this.tracker;if(!(e===null||typeof IntersectionObserver>`u`)){e.releaseDetached();for(let t of this.querySelectorAll(`[data-lobby-store-item][data-cosmetic-key]`))e.observe(t,t.dataset.cosmeticKey,Y)}}trackClick(e){try{this.tracker?.click(e.key,Y)}catch{}}watchWidth(){let e=this.querySelector(`[data-lobby-store]`);e===this.measured||typeof ResizeObserver>`u`||(this.resize??=new ResizeObserver(([e])=>this.fit(e.contentRect.width)),this.resize.disconnect(),this.measured=e,e&&this.resize.observe(e))}fit(e){let t=Math.floor((e-Ee+Te)/91);this.perRow=Math.max(1,Math.min(X,t))}visible(){let e=this.picks.length;return Array.from({length:Math.min(this.perRow,e)},(t,n)=>this.picks[(this.start+n)%e])}step(e){let t=this.picks.length;this.start=((this.start+e)%t+t)%t}renderArrow(e){if(this.picks.length<=this.perRow)return t;let n=e>0;return r`<button
      type="button"
      ?data-lobby-store-next=${n}
      ?data-lobby-store-previous=${!n}
      aria-label=${M(n?`public_lobby.store_row_next`:`public_lobby.store_row_previous`)}
      class="flex h-11 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-2xl font-bold text-white/60 hover:bg-white/10 hover:text-white"
      @click=${()=>this.step(e)}
    >
      ${n?`›`:`‹`}
    </button>`}open(e){this.trackClick(e),this.openedAs=l(),he(e)?this.previewing=e:this.viewing=e}async buy(e,t,n){let r=await h(e,t,Y,void 0,this.openedAs,n);switch(r.kind){case`owned`:this.viewing=null,this.previewing=null,r.notice&&await F(r.notice);return;case`insufficient`:return r.info;case`unreachable`:await F(M(`win_modal.server_unreachable`));return;case`unconfirmed`:await F(M(`win_modal.purchase_unconfirmed`));return;case`signed_out`:case`failed`:await F(M(`win_modal.purchase_failed_not_charged`));return;default:return}}renderDialog(){let e=this.viewing;return e===null?t:r`<inventory-buy-dialog
      .resolved=${e}
      .onPurchase=${(t,n)=>this.buy(e,t,n)}
      .onClose=${()=>this.viewing=null}
    ></inventory-buy-dialog>`}renderPreview(){let e=this.previewing;return e===null?t:r`<cosmetic-preview-modal
      .resolved=${e}
      .action=${this.renderBuy(e)}
      @close-preview=${()=>this.previewing=null}
    ></cosmetic-preview-modal>`}renderBuy(e){let t=e.cosmetic;if(t===null)return;let n=u(t,`hard`),i=u(t,`soft`);return r`<purchase-button
      .priceHard=${n?.price??null}
      .priceSoft=${i?.price??null}
      .listPriceHard=${n?.listPrice??null}
      .listPriceSoft=${i?.listPrice??null}
      .promotion=${t.promotion??null}
      .rarity=${e.cosmetic?.rarity??`common`}
      .itemName=${pe(e)}
      .busyKey=${e.key}
      .onPurchaseHard=${n?t=>this.buy(e,`hard`,t):void 0}
      .onPurchaseSoft=${i?t=>this.buy(e,`soft`,t):void 0}
    ></purchase-button>`}render(){if(this.picks.length===0)return t;let e=this.visible();return r`
      <section data-lobby-store class="mt-6 pb-6">
        <h3
          class="mb-3 text-center text-[10px] font-bold uppercase tracking-widest text-white/40"
        >
          ${M(`public_lobby.store_row_title`)}
        </h3>
        <div class="flex items-center justify-center gap-1">
          ${this.renderArrow(-this.perRow)}
          <div
            class="grid gap-2"
            style="grid-template-columns: repeat(${e.length}, ${we}px)"
          >
            ${e.map(e=>r`
                <button
                  type="button"
                  data-lobby-store-item
                  data-cosmetic-key=${e.key}
                  aria-label=${me(e)}
                  class="block h-full min-w-0 cursor-pointer rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  @click=${()=>this.open(e)}
                >
                  <cosmetic-card
                    class="block h-full"
                    showNewBadge
                    compact
                    .showName=${!1}
                    .showSwatches=${!1}
                    .interactive=${!1}
                    .resolved=${e}
                  ></cosmetic-card>
                </button>
              `)}
          </div>
          ${this.renderArrow(this.perRow)}
        </div>
        ${this.renderDialog()} ${this.renderPreview()}
      </section>
    `}};N([K()],Z.prototype,`picks`,void 0),N([K()],Z.prototype,`perRow`,void 0),N([K()],Z.prototype,`start`,void 0),N([K()],Z.prototype,`viewing`,void 0),N([K()],Z.prototype,`previewing`,void 0),Z=N([O(`lobby-store-row`)],Z);var Q=`lobby_store`,$=class extends ne{constructor(...e){super(...e),this.eventBus=null,this.players=[],this.playerCount=0,this.gameConfig=null,this.currentLobbyId=``,this.currentClientID=``,this.myFriends=[],this.clanOverflowBlocked=!1,this.nationCount=0,this.scenario=null,this.lobbyStartAt=null,this.serverTimeOffset=0,this.isConnecting=!0,this.lobbyCreatorClientID=null,this.hostedLobbies=[],this.hostedLobbiesLoaded=!1,this.scheduledQueue=null,this.boosted=null,this.publicQueues={},this.boostPriceHard=null,this.boostRequestInFlight=!1,this.boostRetryHeld=!1,this.showBoostConfirm=!1,this.insufficientInfo=null,this.showStoreRow=!1,this.storeArmDecidedFor=``,this.storeArmAwaitsAccount=!1,this.hardBalance=0,this.hostedServerTimeOffset=0,this.gameStartAlert=new xe(this,()=>this.currentLobbyId!==``),this.leaveLobbyOnClose=!0,this.countdownTimerId=null,this.handledJoinTimeout=!1,this.pendingPlayAttempt=!1,this.hostedLobbySocket=new b(e=>{this.hostedServerTimeOffset=g(e.serverTime),this.hostedLobbies=e.games?.hosted??[],this.publicQueues=e.games??{},this.hostedLobbiesLoaded=!0}),this.handleLobbyInfo=e=>{let t=e.lobby,n=this.clanOverflowBlocked;this.currentClientID=e.myClientID,this.myFriends=e.myFriends??[],this.clanOverflowBlocked=e.clanOverflowBlocked,this.isConnecting&&t.clients&&(this.isConnecting=!1),this.updateFromLobby({...t,startsAt:t.startsAt??void 0}),this.isSpectating&&this.clanOverflowBlocked?(!n||this.pendingPlayAttempt)&&this.showMessage(M(`private_lobby.clan_team_full`),`red`):n&&!this.clanOverflowBlocked&&!this.isSpectating&&this.showMessage(M(`private_lobby.clan_team_promoted`),`green`),this.pendingPlayAttempt=!1},this.onSessionReauth=()=>{this.storeArmDecidedFor=``,this.showStoreRow=!1,this.storeArmAwaitsAccount=!0},this.onExperimentsChanged=()=>{this.storeArmAwaitsAccount&&(this.storeArmAwaitsAccount=!1,this.requestUpdate())}}isPrivateLobby(){return this.gameConfig?.gameType===P.Private}get isSpectating(){return this.players.find(e=>e.clientID===this.currentClientID)?.spectator===!0}setSpectating(e){this.pendingPlayAttempt=!e,this.eventBus?.emit(new d(e))}renderHeaderSlot(){if(!this.currentLobbyId)return w({title:M(`private_lobby.title`),onBack:()=>this.closeAndLeave(),ariaLabel:M(`common.close`)});let e=this.gameConfig?.gameType===P.Public&&this.gameConfig.gameMode!==I.Team,t=this.gameConfig!==null&&!e,n=t?r`<copy-button .lobbyId=${this.currentLobbyId}></copy-button>`:void 0,i=t?be():void 0;return w({titleContent:r`<span class="${te}"
          >${M(`public_lobby.title`)}</span
        >
        <div class="ml-auto flex items-center gap-2">
          ${this.renderQueuePosition()}${this.renderBoost()}${this.gameStartAlert.renderBell()}
        </div>`,onBack:()=>this.closeAndLeave(),ariaLabel:M(`common.close`),rightContent:i?r`<div class="flex items-center gap-2">${n}${i}</div>`:n})}renderSpectateToggle(){if(this.isConnecting)return r``;let e=this.isSpectating,n=this.clanOverflowBlocked,i=e=>`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-widest transition ${e?`bg-white text-black`:`text-white/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-white/60`}`;return r`
      <div class="flex items-center gap-1 rounded-xl bg-white/5 p-1">
        <button
          class=${i(!e)}
          ?disabled=${!e||n}
          title=${n?M(`private_lobby.clan_team_full`):t}
          @click=${()=>this.setSpectating(!1)}
        >
          ${M(`private_lobby.play`)}
        </button>
        <button
          class=${i(e&&!n)}
          ?disabled=${e&&!n}
          @click=${()=>this.setSpectating(!0)}
        >
          ${M(`private_lobby.spectate`)}
        </button>
      </div>
    `}queuePosition(){if(this.scheduledQueue===null||this.isConnecting)return null;let e=(this.publicQueues[this.scheduledQueue]??[]).findIndex(e=>e.gameID===this.currentLobbyId);return e<0?null:e+1}renderQueuePosition(){let e=this.queuePosition();return e===null?t:r`<span
      class="text-[10px] font-bold uppercase tracking-widest text-white/60 shrink-0 tabular-nums"
      >${M(`public_lobby.queue_position`,{position:e})}</span
    >`}renderBoost(){return this.scheduledQueue===null||this.isConnecting?t:this.boosted?r`<span
        class="px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full bg-green-500/15 text-green-400 border border-green-500/30 shrink-0"
        title=${M(`public_lobby.boosted_tooltip`)}
        >${M(`public_lobby.boosted`)}</span
      >`:this.boosted===null||this.boostPriceHard===null||!this.boostRetryHeld&&(this.lobbyStartAt!==null||!Ce(this.publicQueues[this.scheduledQueue]??[],this.currentLobbyId,e=>e.boosted===!0||e.custom===!0))?t:r`<button
      class="flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full bg-green-500/15 text-green-400 border border-green-500/30 hover:bg-green-500/25 transition-all shrink-0 disabled:opacity-50"
      title=${M(`public_lobby.boost_tooltip`)}
      ?disabled=${this.boostRequestInFlight}
      @click=${()=>this.showBoostConfirm=!0}
    >
      ${M(`public_lobby.boost`)}
      <plutonium-icon .size=${12}></plutonium-icon>
      <span class="tabular-nums">${this.boostPriceHard}</span>
    </button>`}async handleBoost(){let e=this.boostPriceHard,t=this.currentLobbyId;if(this.boostRequestInFlight||e===null||!t)return;this.boostRequestInFlight=!0;let n=await se(t);if(!(n.ok||this.currentLobbyId!==t)){if(this.boostRequestInFlight=!1,n.status===402){this.insufficientInfo={currency:M(`cosmetics.hard`),shortfall:Math.max(1,e-this.hardBalance),item:M(`public_lobby.boost_item`),canTopUp:!0};return}this.boostRetryHeld=n.status!==409&&n.status!==403,R(M(n.status===409?`public_lobby.boost_unavailable`:`public_lobby.boost_failed`),`red`,3e3)}}willUpdate(e){super.willUpdate(e),this.decideStoreArm()}decideStoreArm(){if(!this.isModalOpen||!this.currentLobbyId||this.isConnecting||this.storeArmAwaitsAccount||this.storeArmDecidedFor===this.currentLobbyId)return;this.storeArmDecidedFor=this.currentLobbyId;let e=fe(Q);this.showStoreRow=e!==null&&e.variant!==`control`,e!==null&&v(Q,`ui`)}renderBody(){if(!this.currentLobbyId)return this.renderJoinForm();let e=this.lobbyStartAt===null?null:B(this.lobbyStartAt,this.serverTimeOffset),n=e===null?this.isPrivateLobby()?M(`private_lobby.joined_waiting`):M(`public_lobby.waiting_for_players`):e>0?M(`public_lobby.starting_in`,{time:W(e)}):M(`public_lobby.started`),i=this.gameConfig?.maxPlayers??0,a=this.players?.filter(e=>!e.spectator).length??0,o=this.isPrivateLobby()?this.lobbyCreatorClientID??``:``;return r`
      <div class="flex flex-col h-full">
        <div class="flex-1 custom-scrollbar p-6 space-y-4 mr-1">
          <jj-tracker></jj-tracker>
          ${this.isConnecting?r`
                  <div
                    class="min-h-[240px] flex flex-col items-center justify-center gap-4"
                  >
                    <div
                      class="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"
                    ></div>
                    <p class="text-center text-white/80 text-sm">
                      ${M(`public_lobby.connecting`)}
                    </p>
                  </div>
                `:r`
                  ${this.gameConfig?this.renderGameConfig():r``}
                  ${this.showStoreRow?r`<lobby-store-row></lobby-store-row>`:t}
                  ${this.players.length>0?r`
                          <lobby-player-view
                            class="mt-6"
                            .gameMode=${this.gameConfig?.gameMode??I.FFA}
                            .clients=${this.players}
                            .lobbyCreatorClientID=${o}
                            .currentClientID=${this.currentClientID}
                            .myFriends=${this.myFriends}
                            .anonymizeNames=${this.gameConfig?.anonymizeNames??!1}
                            .teamCount=${this.gameConfig?.playerTeams??2}
                            .isPublicGame=${this.gameConfig?.gameType===P.Public}
                            .nationCount=${this.scenario===null?_e(this.gameConfig?.nations??`default`,this.nationCount):0}
                          ></lobby-player-view>
                        `:``}
                `}
        </div>

        ${r`
          <div
            class="p-6 lg:p-6 border-t border-white/10 bg-black/60 backdrop-blur-md shrink-0 sticky bottom-0 z-10"
          >
            <div
              class="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 flex items-center justify-between gap-3"
            >
              <div class="flex flex-col">
                <span
                  class="text-[10px] font-bold uppercase tracking-widest text-white/40"
                  >${M(`public_lobby.status`)}</span
                >
                <span class="text-sm font-bold text-white">${n}</span>
              </div>
              ${this.renderSpectateToggle()}
              ${i>0?r`
                      <div
                        class="flex items-center gap-2 text-white/80 text-xs font-bold uppercase tracking-widest"
                      >
                        <span>${a}/${i}</span>
                        <svg
                          class="w-4 h-4 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.972 0 004 15v3H1v-3a3 3 0 013.75-2.906z"
                          ></path>
                        </svg>
                      </div>
                    `:r``}
            </div>
          </div>
        `}
        ${this.showBoostConfirm&&this.boostPriceHard!==null?r`<confirm-dialog
                .heading=${M(`public_lobby.boost_confirm_title`)}
                .message=${M(`public_lobby.boost_confirm_body`,{price:this.boostPriceHard})}
                variant="warning"
                .confirmText=${M(`public_lobby.boost_confirm`)}
                @cancel=${()=>this.showBoostConfirm=!1}
                @confirm=${()=>{this.showBoostConfirm=!1,this.handleBoost()}}
              ></confirm-dialog>`:``}
        <insufficient-currency-dialog
          .info=${this.insufficientInfo}
          @close=${()=>this.insufficientInfo=null}
        ></insufficient-currency-dialog>
      </div>
    `}renderJoinForm(){return r`
      <div class="custom-scrollbar p-6 space-y-4 mr-1">
        <form @submit=${this.joinLobbyFromInput}>
          <div class="flex flex-col gap-3">
            <div class="flex gap-2">
              <input
                type="text"
                id="lobbyIdInput"
                placeholder=${M(`private_lobby.enter_id`)}
                @keyup=${this.handleChange}
                class="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-mono text-sm tracking-wider"
              />
              <o-button
                variant="ghost"
                size="md"
                iconPosition="only"
                .title=${M(`common.paste`)}
                .icon=${r`<svg
                  stroke="currentColor"
                  fill="currentColor"
                  stroke-width="0"
                  viewBox="0 0 32 32"
                  height="18px"
                  width="18px"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M 15 3 C 13.742188 3 12.847656 3.890625 12.40625 5 L 5 5 L 5 28 L 13 28 L 13 30 L 27 30 L 27 14 L 25 14 L 25 5 L 17.59375 5 C 17.152344 3.890625 16.257813 3 15 3 Z M 15 5 C 15.554688 5 16 5.445313 16 6 L 16 7 L 19 7 L 19 9 L 11 9 L 11 7 L 14 7 L 14 6 C 14 5.445313 14.445313 5 15 5 Z M 7 7 L 9 7 L 9 11 L 21 11 L 21 7 L 23 7 L 23 14 L 13 14 L 13 26 L 7 26 Z M 15 16 L 25 16 L 25 28 L 15 28 Z"
                  ></path>
                </svg>`}
                @click=${this.pasteFromClipboard}
              ></o-button>
            </div>
            <div class="flex gap-2">
              <div class="flex-[2]">
                <o-button
                  title=${M(`private_lobby.join_lobby`)}
                  width="block"
                  submit
                ></o-button>
              </div>
              <div class="flex-1">
                <o-button
                  variant="ghost"
                  title=${M(`private_lobby.spectate`)}
                  width="block"
                  @click=${this.spectateLobbyFromInput}
                ></o-button>
              </div>
            </div>
          </div>
        </form>
        ${this.renderHostedLobbies()}
      </div>
    `}renderHostedLobbies(){let e;return e=this.hostedLobbiesLoaded?this.hostedLobbies.length===0?r`<p class="text-sm text-white/50">
        ${M(`private_lobby.no_open_lobbies`)}
      </p>`:r`<div class="flex flex-col gap-2">
        ${this.hostedLobbies.map(e=>this.renderHostedLobbyRow(e))}
      </div>`:r`<div class="flex justify-center py-3">
        <div
          class="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"
        ></div>
      </div>`,r`
      <div class="pt-2">
        <div
          class="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2"
        >
          ${M(`private_lobby.open_lobbies`)}
        </div>
        ${e}
      </div>
    `}renderHostedLobbyRow(t){let n=t.gameConfig,i=t.scenario,o=n?.customMap,s=i?J(i.id,()=>this.requestUpdate())??M(`scenario_picker.lobby_label`):o?J(o.id,()=>this.requestUpdate())??M(`custom_maps.lobby_label`):n?a(n.gameMap)??n.gameMap:``,c=i?y(i.id,i.version):o?y(o.id,o.version):n?p(`maps/${encodeURIComponent(e(n.gameMap))}/thumbnail.webp`):``,l=n&&!i?H(n,null):[],u=i?0:n?.disabledUnits?.length??0,d=t.featured?t.label:void 0,f=d===void 0?`text-white`:{gold:`text-amber-300`,blue:`text-sky-300`,green:`text-emerald-300`,red:`text-rose-300`}[t.accent??`gold`],m=n?x(n):``,h=d?[s,m].filter(Boolean).join(` · `):m,g=t.startsAt??t.autoStartAt,_=g===void 0?void 0:B(g,this.hostedServerTimeOffset);return r`
      <button
        type="button"
        @click=${()=>this.joinHostedLobby(t)}
        class="w-full px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 active:bg-white/15 transition-all flex items-center gap-3 text-left"
      >
        <img
          src=${c}
          alt=${s}
          class="w-12 h-12 rounded-lg object-cover border border-white/10 shrink-0"
          @error=${e=>{e.target.style.display=`none`}}
        />
        <div class="flex flex-col flex-1 min-w-0">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-sm font-bold truncate ${f}"
              >${d??s}</span
            >
            ${t.custom?r`<span
                    class="px-1.5 py-0.5 bg-orange-500 text-white text-[10px] rounded font-bold uppercase tracking-wider shrink-0"
                    >${M(`public_lobby.custom`)}</span
                  >`:``}
          </div>
          <span class="text-xs text-white/60">${h}</span>
          ${l.length>0||u>0?r`<div class="flex flex-wrap gap-1 mt-1">
                  ${l.map(e=>r`<span
                      class="px-1.5 py-0.5 bg-white/10 text-white/70 text-[10px] rounded font-bold"
                      >${L(e)}</span
                    >`)}
                  ${u>0?r`<span
                          class="px-1.5 py-0.5 bg-red-500/20 text-red-200 text-[10px] rounded font-bold border border-red-500/30"
                          >${M(`private_lobby.disabled_units`)}:
                          ${u}</span
                        >`:``}
                </div>`:``}
        </div>
        <div class="flex flex-col items-end gap-1 shrink-0">
          <div class="flex items-center gap-1 text-white/80 text-xs font-bold">
            ${t.numClients}${n?.maxPlayers?`/${n.maxPlayers}`:``}
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.972 0 004 15v3H1v-3a3 3 0 013.75-2.906z"
              ></path>
            </svg>
          </div>
          ${_===void 0?``:r`<span
                  class="text-amber-300 text-xs font-bold tabular-nums"
                  title=${M(`host_modal.auto_start_timer`)}
                  >${_>0?W(_):M(`public_lobby.starting_game`)}</span
                >`}
        </div>
      </button>
    `}async joinHostedLobby(e){let t=e.gameID;this.startTrackingLobby(t,e);try{await this.checkActiveLobby(t)||(this.resetTrackingState(),this.showMessage(M(`private_lobby.not_found`),`red`))}catch(e){console.error(`Error joining hosted lobby:`,e),this.resetTrackingState(),this.showMessage(M(`private_lobby.error`),`red`)}}onOpen(e){this.leaveLobbyOnClose=!0,this.hostedLobbiesLoaded=!1,this.hostedLobbySocket.start(),S().then(e=>{this.hardBalance=e===!1?0:e.player.currency?.hard??0}),q().then(e=>{this.boostPriceHard=e?.mapBoost?.priceHard??null});let t=typeof e?.lobbyId==`string`?e.lobbyId:``,n=e?.lobbyInfo;t&&(this.startTrackingLobby(t,n),n||this.handleUrlJoin(t,e?.spectate===!0))}async handleUrlJoin(e,t=!1){try{if(await this.checkActiveLobby(e,t))return;switch(await this.checkArchivedGame(e)){case`success`:return;case`redirected`:return;case`not_found`:this.resetTrackingState(),this.showMessage(M(`private_lobby.not_found`),`red`);return;case`version_mismatch`:this.resetTrackingState(),this.showMessage(M(`private_lobby.version_mismatch`),`red`);return;case`error`:this.resetTrackingState(),this.showMessage(M(`private_lobby.error`),`red`);return}}catch(e){console.warn(`Error checking lobby from URL:`,e),this.resetTrackingState(),this.showMessage(M(`private_lobby.error`),`red`)}}startTrackingLobby(e,t){this.currentLobbyId=e,this.currentClientID=``,this.myFriends=[],this.clanOverflowBlocked=!1,this.pendingPlayAttempt=!1,this.gameConfig=null,this.players=[],this.nationCount=0,this.scenario=null,this.lobbyStartAt=null,this.serverTimeOffset=0,this.lobbyCreatorClientID=null,this.resetBoost(),this.gameStartAlert.reset(),this.isConnecting=!0,this.handledJoinTimeout=!1,this.startLobbyUpdates(),t&&(this.updateFromLobby(t),`clients`in t&&t.clients&&(this.isConnecting=!1))}resetTrackingState(){this.stopLobbyUpdates(),this.currentLobbyId=``,this.currentClientID=``,this.myFriends=[],this.clanOverflowBlocked=!1,this.pendingPlayAttempt=!1,this.isConnecting=!1}leaveLobby(){this.currentLobbyId&&this.dispatchEvent(new CustomEvent(`leave-lobby`,{detail:{lobby:this.currentLobbyId},bubbles:!0,composed:!0}))}confirmBeforeClose(){return this.currentLobbyId?this.confirmClose(M(`host_modal.leave_confirmation`)):!0}onClose(){this.hostedLobbySocket.stop(),this.hostedLobbies=[],this.hostedLobbiesLoaded=!1,this.clearCountdownTimer(),this.stopLobbyUpdates(),this.leaveLobbyOnClose&&(this.leaveLobby(),this.updateHistory(`/`)),this.lobbyIdInput&&(this.lobbyIdInput.value=``),this.gameConfig=null,this.players=[],this.currentLobbyId=``,this.currentClientID=``,this.myFriends=[],this.clanOverflowBlocked=!1,this.pendingPlayAttempt=!1,this.nationCount=0,this.scenario=null,this.lobbyStartAt=null,this.serverTimeOffset=0,this.lobbyCreatorClientID=null,this.resetBoost(),this.publicQueues={},this.gameStartAlert.reset(),this.isConnecting=!0,this.storeArmDecidedFor=``,this.showStoreRow=!1}resetBoost(){this.scheduledQueue=null,this.boosted=null,this.boostRequestInFlight=!1,this.boostRetryHeld=!1,this.showBoostConfirm=!1,this.insufficientInfo=null}connectedCallback(){super.connectedCallback(),document.addEventListener(`session-reauth`,this.onSessionReauth),document.addEventListener(o,this.onExperimentsChanged)}disconnectedCallback(){document.removeEventListener(`session-reauth`,this.onSessionReauth),document.removeEventListener(o,this.onExperimentsChanged),this.hostedLobbySocket.stop(),this.clearCountdownTimer(),this.stopLobbyUpdates(),super.disconnectedCallback()}closeAndLeave(){this.leaveLobby();try{this.updateHistory(`/`)}catch(e){console.warn(`Failed to restore URL on leave:`,e)}this.leaveLobbyOnClose=!1,this.close()}disarmLeaveOnClose(){this.leaveLobbyOnClose=!1}closeWithoutLeaving(){this.disarmLeaveOnClose(),this.close()}updateHistory(e){m.isOnGamePortal()||history.replaceState(null,``,e)}renderGameConfig(){if(!this.gameConfig)return r``;if(this.scenario!==null)return r`<lobby-scenario-card
        class="block mb-6"
        .scenario=${this.scenario}
      ></lobby-scenario-card>`;let t=this.gameConfig,n=t.customMap,i=n?J(n.id,()=>this.requestUpdate())??M(`custom_maps.lobby_label`):a(t.gameMap),o=n?y(n.id,n.version):p(`maps/${encodeURIComponent(e(t.gameMap))}/thumbnail.webp`),s=x(t),l=H(t,this.nationCount).map(e=>r`<span class="${c}"
          >${L(e)}</span
        >`),u=f.find(e=>e.type===t.gameMap),d=ve(u);return r`
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3">
        <span class="text-lg font-bold text-white">${i}</span>
        <span class="text-sm text-white/60">${s}</span>
      </div>
      <div class="flex flex-col sm:flex-row gap-4 mb-6">
        <div
          data-test-map-preview
          class="flex items-center justify-center w-full ${l.length>0||d?`sm:w-3/5`:``} shrink-0 rounded-lg border border-white/10 bg-black/20 overflow-hidden"
        >
          <img
            src=${o}
            alt=${i??t.gameMap}
            class="block w-full max-h-60 object-contain"
            @error=${e=>{let t=e.target.parentElement;t&&(t.style.display=`none`)}}
          />
        </div>
        ${l.length>0||d?r`<div class="flex flex-col gap-3 min-w-0 flex-1">
                ${l.length>0?r`<div
                        data-test-lobby-settings
                        class="flex flex-wrap content-start gap-1 uppercase"
                      >
                        ${l}
                      </div>`:r``}
                ${d?r`<div
                        data-test-map-details
                        class="flex flex-col gap-1 text-xs text-white/80"
                      >
                        ${ye(u)}
                      </div>`:r``}
              </div>`:r``}
      </div>
      ${re(t,`mt-4 mb-6`)} ${k(t,`mt-4 mb-6`)}
    `}updateFromLobby(e){if(this.players=`clients`in e?e.clients??[]:[],`serverTime`in e&&typeof e.serverTime==`number`&&(this.serverTimeOffset=g(e.serverTime)),this.lobbyStartAt=e.startsAt??null,this.syncCountdownTimer(),this.scenario=(`scenario`in e?e.scenario:void 0)??null,e.gameConfig){let t=this.gameConfig?.gameMap!==e.gameConfig.gameMap||this.gameConfig?.customMap?.hash!==e.gameConfig.customMap?.hash;this.gameConfig=e.gameConfig,t&&this.loadNationCount()}this.lobbyCreatorClientID=`lobbyCreatorClientID`in e?e.lobbyCreatorClientID??null:null;let t=ie.safeParse(e.publicGameType);this.scheduledQueue=t.success&&e.gameConfig?.gameType===P.Public?t.data:null;let n=`boostedBy`in e?e.boostedBy:void 0,r=n!==void 0||`boosted`in e&&e.boosted===!0,i=this.players.find(e=>e.clientID===n);r&&this.boosted===!1&&i!==void 0&&R(M(`public_lobby.boosted_by`,{name:i.username}),`green`),this.boosted=r}startLobbyUpdates(){if(this.stopLobbyUpdates(),!this.eventBus){console.warn(`JoinLobbyModal: eventBus not set, cannot subscribe to lobby updates`);return}this.eventBus.on(z,this.handleLobbyInfo)}stopLobbyUpdates(){this.eventBus?.off(z,this.handleLobbyInfo)}syncCountdownTimer(){if(this.lobbyStartAt===null){this.clearCountdownTimer();return}this.countdownTimerId===null&&(this.countdownTimerId=window.setInterval(()=>{this.checkForJoinTimeout(),this.requestUpdate()},1e3))}clearCountdownTimer(){this.countdownTimerId!==null&&(clearInterval(this.countdownTimerId),this.countdownTimerId=null)}checkForJoinTimeout(){this.handledJoinTimeout||!this.isConnecting||this.lobbyStartAt===null||!this.isModalOpen||s(this.serverTimeOffset)<this.lobbyStartAt||(this.handledJoinTimeout=!0,window.dispatchEvent(new CustomEvent(`show-message`,{detail:{message:M(`public_lobby.join_timeout`),color:`red`,duration:3500}})),this.closeAndLeave())}async loadNationCount(){let e=this.gameConfig?.customMap;if(e!==void 0){try{let t=await ge(e);this.gameConfig?.customMap?.hash===e.hash&&(this.nationCount=t.files.manifest.nations.length)}catch{this.gameConfig?.customMap?.hash===e.hash&&(this.nationCount=0)}return}if(!this.gameConfig||this.gameConfig.gameMap===`Custom`){this.nationCount=0;return}let t=this.gameConfig.gameMap;try{let e=await oe.getMapData(t).manifest();this.gameConfig?.gameMap===t&&(this.nationCount=e.nations.length)}catch(e){console.warn(`Failed to load nation count`,e),this.gameConfig?.gameMap===t&&(this.nationCount=0)}}isValidLobbyId(e){return T.test(e)}normalizeLobbyId(e){let t=e.trim();if(!t)return null;let n=this.extractLobbyIdFromUrl(t).trim();return this.isValidLobbyId(n)?n:null}sanitizeForLog(e){return e.replace(/[\r\n]/g,``)}extractLobbyIdFromUrl(e){if(!e.startsWith(`http`))return e;try{let t=new URL(e);for(let e of[`gdgameId`,`gameId`]){let n=t.searchParams.get(e);if(n&&T.test(n))return n}let n=t.pathname.match(/game\/([^/]+)/)?.[1];return n&&T.test(n)?n:e}catch(t){return console.warn(`Failed to parse lobby URL`,t),e}}setLobbyId(e){this.lobbyIdInput&&(this.lobbyIdInput.value=this.extractLobbyIdFromUrl(e))}handleChange(e){let t=e.target.value.trim();this.setLobbyId(t)}async pasteFromClipboard(){try{let e=await navigator.clipboard.readText();this.setLobbyId(e)}catch(e){console.warn(`Failed to read clipboard contents: `,e)}}joinLobbyFromInput(e){return e.preventDefault(),this.enterLobbyFromInput(!1)}spectateLobbyFromInput(){return this.enterLobbyFromInput(!0)}async enterLobbyFromInput(e){let t=this.normalizeLobbyId(this.lobbyIdInput.value);if(!t){this.showMessage(M(`private_lobby.not_found`),`red`);return}this.lobbyIdInput.value=t,console.log(`Joining lobby with ID: ${this.sanitizeForLog(t)}`),this.startTrackingLobby(t);try{if(await this.checkActiveLobby(t,e))return;switch(await this.checkArchivedGame(t)){case`success`:return;case`redirected`:return;case`not_found`:this.resetTrackingState(),this.showMessage(M(`private_lobby.not_found`),`red`);return;case`version_mismatch`:this.resetTrackingState(),this.showMessage(M(`private_lobby.version_mismatch`),`red`);return;case`error`:this.resetTrackingState(),this.showMessage(M(`private_lobby.error`),`red`);return}}catch(e){console.warn(`Error checking lobby existence:`,e),this.resetTrackingState(),this.showMessage(M(`private_lobby.error`),`red`)}}showMessage(e,t=`green`){window.dispatchEvent(new CustomEvent(`show-message`,{detail:{message:e,duration:3e3,color:t}}))}async checkActiveLobby(e,t=!1){if(await U(),V(e,t))return!0;let n;try{let t=`${A.gameHttpBase(e)}/${A.gameWorkerPath(e)}/api/game/${e}/exists`;n=await fetch(t,{method:`GET`,headers:{"Content-Type":`application/json`}})}catch{return!1}if(!n.ok||!(n.headers.get(`content-type`)??``).includes(`application/json`))return!1;let r;try{r=await n.json()}catch(e){return console.warn(`Failed to parse active lobby response`,e),!1}return r.exists?(this.showMessage(M(t?`private_lobby.spectating`:`private_lobby.joined_waiting`)),this.dispatchEvent(new CustomEvent(`join-lobby`,{detail:{gameID:e,source:`private`,spectator:t},bubbles:!0,composed:!0,cancelable:!0})),!0):!1}async checkArchivedGame(e){let t=await fetch(`${_()}/game/${e}`,{method:`GET`,headers:{"Content-Type":`application/json`}});if(t.status===404)return`not_found`;if(t.status!==200)return`error`;let n=await t.json(),r=ce.safeParse(n);if(!r.success)return`version_mismatch`;let i=A.gitCommit();if(i!==`DEV`&&r.data.gitCommit!==i){let t=this.sanitizeForLog(e);return console.warn(`Git commit hash mismatch for game ${t}`,n.details),await this.redirectToVersionedShell(e)?`redirected`:`version_mismatch`}this.leaveLobbyOnClose=!1;let a=E(n,G(window.location.search));return j(e,r.data,a)?(this.close(),`success`):(this.dispatchEvent(new CustomEvent(`join-lobby`,{detail:{gameID:e,gameRecord:r.data,source:`private`},bubbles:!0,composed:!0,cancelable:!0})),`success`)}async redirectToVersionedShell(e){let t=await ae(A.jwtAudience(),e,window.location.hostname);return t===null?!1:(window.location.href=ue(t,window.location.search),!0)}};N([D(`#lobbyIdInput`)],$.prototype,`lobbyIdInput`,void 0),N([de({attribute:!1})],$.prototype,`eventBus`,void 0),N([K()],$.prototype,`players`,void 0),N([K()],$.prototype,`playerCount`,void 0),N([K()],$.prototype,`gameConfig`,void 0),N([K()],$.prototype,`currentLobbyId`,void 0),N([K()],$.prototype,`currentClientID`,void 0),N([K()],$.prototype,`myFriends`,void 0),N([K()],$.prototype,`clanOverflowBlocked`,void 0),N([K()],$.prototype,`nationCount`,void 0),N([K()],$.prototype,`scenario`,void 0),N([K()],$.prototype,`lobbyStartAt`,void 0),N([K()],$.prototype,`serverTimeOffset`,void 0),N([K()],$.prototype,`isConnecting`,void 0),N([K()],$.prototype,`lobbyCreatorClientID`,void 0),N([K()],$.prototype,`hostedLobbies`,void 0),N([K()],$.prototype,`hostedLobbiesLoaded`,void 0),N([K()],$.prototype,`scheduledQueue`,void 0),N([K()],$.prototype,`boosted`,void 0),N([K()],$.prototype,`publicQueues`,void 0),N([K()],$.prototype,`boostPriceHard`,void 0),N([K()],$.prototype,`boostRequestInFlight`,void 0),N([K()],$.prototype,`boostRetryHeld`,void 0),N([K()],$.prototype,`showBoostConfirm`,void 0),N([K()],$.prototype,`insufficientInfo`,void 0),N([K()],$.prototype,`showStoreRow`,void 0),$=N([O(`join-lobby-modal`)],$);export{$ as JoinLobbyModal};