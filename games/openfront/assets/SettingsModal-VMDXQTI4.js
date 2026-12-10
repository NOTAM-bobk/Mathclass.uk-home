import{$r as e,Co as t,Eo as n,Go as r,Jt as i,Ko as a,Kt as o,Oo as s,Qr as c,So as l,Xr as u,Yr as d,Zr as f,_o as p,_u as m,as as h,au as g,ba as ee,bo as _,cs as te,ei as ne,el as re,fs as v,go as y,hu as ie,kc as ae,ku as b,lr as oe,ls as se,ni as ce,pu as le,qr as ue,qt as de,ri as fe,ti as pe,tr as x,ts as me,ut as he,vo as S,xo as C,xu as ge,yo as w,yr as _e,zo as ve}from"./index-Dqhk25Ub.js";import{n as T,t as E}from"./Format-Dhp90E0J.js";import{yt as D}from"./PlayerPalette-CwgTdJS7.js";import{C as ye,J as be,S as xe,X as Se,b as Ce,ct as we,it as Te,jt as O,on as Ee,rn as De,x as k}from"./gl-Cm8KhZAK.js";import{r as Oe}from"./UserSettingModal-BedYHFD_.js";import{t as A}from"./Sounds-CRvB10Wh.js";import{t as j}from"./repeat-BfE6JbYk.js";import{t as ke}from"./purify.es-DNu1N-WI.js";import{o as Ae}from"./SavedGamesApi-DfiMmYV0.js";var je=class{constructor(e,t,n,r,i,a,o){this.view=e,this.gameMap=t,this.userSettings=n,this.gameMapType=r,this.gameMapSize=i,this.mapLoader=a,this.abortSignal=o}init(){this.gameMap.layers?.length&&Me(this.gameMapType,this.gameMapSize,this.mapLoader,this.gameMap.layers).then(e=>{this.abortSignal.aborted||(this.view.setMapLayers(this.gameMap.layers,e),Oe(this.userSettings,this.gameMap.layers,(e,t)=>this.view.setLayerVisible(e,t),(e,t)=>this.view.setLayerAlpha(e,t)))}).catch(e=>console.warn(`[MapLayerController] Failed to load layer images:`,e))}};async function Me(e,t,n,r){let i=n.getMapData(e),a=t===le.Compact,o=new Map;return await Promise.all(r.map(async t=>{try{o.set(t.id,await i.layerImage(t.id,a))}catch(n){console.warn(`[MapLoader] Failed to load layer "${t.id}" for map ${e}: ${n}`)}})),o}var Ne=class{constructor(e,t){this.eventBus=e,this.view=t}init(){this.eventBus.on(O,e=>this.view.setAltView(e.alternateView)),this.eventBus.on(De,e=>this.view.setGridView(e.enabled))}};function M(e){return e/10}function Pe(e,t,n){return n-(t-1-e)}var N=null;function P(e){let t=e.code===`Space`||e.key===` `;if(!t&&e.key!==`Enter`)return;let n=e.currentTarget;if(t&&e.type===`keyup`){let e=N!==null&&N===n;if(N=null,!e)return}else t&&!e.repeat&&(N=n,n?.addEventListener(`focusout`,()=>{N===n&&(N=null)},{once:!0}));e.stopPropagation()}function Fe(e){e.preventDefault(),document.activeElement instanceof HTMLElement&&document.activeElement.blur()}var Ie=`pointer-events-none absolute bottom-0 start-0 h-0.5 w-(--time-left) motion-reduce:hidden`,Le=`bg-yellow-400 transition-[width] duration-100 ease-linear`;function Re(e,t=Le){let r=Math.min(Math.max(e,0),1);return n`<span
    aria-hidden="true"
    data-time-left=${r}
    class="${Ie} ${t}"
    style=${`--time-left: ${r*100}%`}
  ></span>`}var ze=`pointer-events-none absolute inset-0 bg-linear-to-l from-current/40 via-current/10 via-55% to-transparent opacity-50 animate-event-arrive motion-reduce:animate-none`;function Be(e){return ke.sanitize(e,{ALLOWED_TAGS:[`span`,`img`],ALLOWED_ATTR:[`src`,`alt`,`class`,`style`],ALLOWED_URI_REGEXP:/^https:\/\/cdn\.jsdelivr\.net\/gh\/twitter\/twemoji/,ADD_ATTR:[`style`]})}var Ve=de(class extends i{constructor(){super(...arguments),this.key=t}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(he(e),this.key=t),n}}),He=``,Ue=``,We=``,Ge=/[-]/g,Ke=/([][^-]*)/;function qe(e,t){let n=se(t)?te():`en`;try{return new Intl.ListFormat(n,{type:`conjunction`}).format(e)}catch{return e.join(`, `)}}function Je(e,t,n,r){let i=(e,t)=>t+e.replace(Ge,``)+Ue,a={};for(let[o,s]of Object.entries(t)){let t=o===r?We:n.includes(o)?He:void 0;if(typeof s==`number`)a[o]=s;else if(typeof s==`string`)a[o]=t?i(s,t):s;else{let n=s.values.map(e=>t?i(e,t):e);a[o]=qe(s.rest===void 0?n:[...n,s.rest],e)}}return v(e,a).split(Ke).map((e,t)=>{if(t%2==0)return{text:e,strong:!1};let n=e.slice(1);return e[0]===We?{text:n,strong:!1,emoji:!0}:{text:n,strong:!0}}).filter(e=>e.text!==``)}var Ye=3,Xe={"events_display.atom_bomb_inbound":`events_display.atom_bomb_inbound_count`,"events_display.hydrogen_bomb_inbound":`events_display.hydrogen_bomb_inbound_count`,"events_display.mirv_inbound_alarm":`events_display.mirv_inbound_alarm_count`},Ze=new Set([m.NUKE_INBOUND,m.HYDROGEN_BOMB_INBOUND,m.MIRV_INBOUND,m.NUKE_DETONATED,m.NAVAL_INVASION_INBOUND,m.ATTACK_REQUEST,m.ALLIANCE_ACCEPTED,m.ALLIANCE_REJECTED,m.ALLIANCE_BROKEN,m.RENEW_ALLIANCE,m.CONQUERED_PLAYER,m.CHAT,m.DONATION_RECEIVED]),F=e=>Ze.has(e.type)&&!e.minor,I=(e,t)=>e.createdAt-t.createdAt,Qe=e=>e.filter(e=>!F(e)).sort(I).slice(-4);function L(e,t,n,r){let i=Je(e,t,n,r);return{description:i.map(e=>e.text).join(``),parts:i}}var $e={[m.ATTACK_FAILED]:`sword`,[m.ATTACK_CANCELLED]:`sword`,[m.ATTACK_REQUEST]:`target`,[m.CONQUERED_PLAYER]:`sword`,[m.MIRV_INBOUND]:`mirv`,[m.NUKE_INBOUND]:`atom-bomb`,[m.NUKE_DETONATED]:`atom-bomb`,[m.HYDROGEN_BOMB_INBOUND]:`hydrogen-bomb`,[m.NAVAL_INVASION_INBOUND]:`boat`,[m.SAM_MISS]:`sam-launcher`,[m.SAM_HIT]:`sam-launcher`,[m.CAPTURED_ENEMY_UNIT]:`sword`,[m.UNIT_DESTROYED]:`explosion`,[m.ALLIANCE_ACCEPTED]:`alliance`,[m.ALLIANCE_REJECTED]:`alliance`,[m.ALLIANCE_REQUEST]:`alliance-request`,[m.ALLIANCE_BROKEN]:`break-alliance`,[m.ALLIANCE_EXPIRED]:`alliance`,[m.DONATION_SENT]:`donate-gold`,[m.DONATION_RECEIVED]:`donate-gold`,[m.CHAT]:`chat`,[m.RENEW_ALLIANCE]:`alliance`},et=new Set([m.CONQUERED_PLAYER,m.DONATION_RECEIVED]),tt=`hud-panel rounded-lg sm:max-lg:landscape:rounded-l-none overflow-x-hidden overflow-y-auto [scrollbar-width:thin] [scrollbar-color:rgb(255_255_255_/_0.35)_transparent]`,nt=`grid grid-rows-[minmax(0,1fr)] gap-1 min-h-0`,rt=`max-h-[calc(12vh/var(--hud-zoom,1))] lg:max-h-[calc(22vh/var(--hud-zoom,1))]`,it=`max-h-[calc(30vh/var(--hud-zoom,1))] lg:max-h-[calc(40vh/var(--hud-zoom,1))]`,at=`relative overflow-clip not-first:shadow-[inset_0_1px_var(--color-hud-line)]`,ot=`grid animate-event-out`,R=`relative grid w-full grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 ps-2 pe-2.5 text-start animate-hud-rise motion-reduce:animate-none`,st=`pointer-fine:hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-aquarius`,ct=`flex items-center justify-center`,lt=`min-w-0 wrap-anywhere`,ut={important:{body:`py-1.5`,icon:`h-5 lg:h-6`,iconSize:16,text:`text-[15px]/5 lg:text-base/6 text-white/80`,strong:`font-bold text-white`},routine:{body:`py-1`,icon:`h-4 lg:h-5`,iconSize:14,text:`text-[13px]/4 lg:text-sm/5 text-white/70`,strong:`font-semibold text-white`}},dt=`text-[13px]/5 lg:text-sm/6 text-white/80`,ft=`inline-block text-[1.33em] leading-[0] translate-y-[0.1em] text-white`,pt=`text-yellow-400`,mt=`col-start-3 row-start-1 min-w-[3ch] text-end font-semibold tabular-nums`,ht={[m.NUKE_INBOUND]:`text-yellow-300`,[m.HYDROGEN_BOMB_INBOUND]:`text-yellow-300`,[m.NUKE_DETONATED]:`text-red-500`},gt=`pointer-events-none absolute inset-0 border-s-3 border-current bg-linear-to-r rtl:bg-linear-to-l from-current/30 via-current/10 via-70% to-current/6`,_t=`text-[15px]/5 lg:text-base/6 text-white`,vt=`pointer-events-none absolute inset-0 bg-hud-alarm bg-linear-to-l from-red-600/55 via-red-700/28 via-60% to-red-700/18 shadow-hud-alarm animate-event-alarm motion-reduce:animate-none`,yt=`text-[15px]/5 lg:text-base/6 font-bold text-white`,bt=`text-yellow-300`,xt=`items-center gap-1 text-yellow-300`,St=`hud-sheet:not-first:hidden animate-event-alarm-sign motion-reduce:animate-none`,z=e=>e.type===m.MIRV_INBOUND,B=class extends C{updated(e){super.updated(e),this.keepBlocksAtBottom();let t=[this._eventsContainer,this._importantEventsContainer].filter(e=>!!e);if(typeof ResizeObserver<`u`&&(t.length!==this.resizedBlocks.length||t.some((e,t)=>e!==this.resizedBlocks[t]))){this.blockResize??=new ResizeObserver(()=>this.keepBlocksAtBottom()),this.blockResize.disconnect();for(let e of t)this.blockResize.observe(e);this.resizedBlocks=t}}disconnectedCallback(){super.disconnectedCallback(),this.blockResize?.disconnect(),this.resizedBlocks=[]}keepBlocksAtBottom(){this._eventsContainer&&this._shouldScrollToBottom&&this.pinToBottom(this._eventsContainer),this._importantEventsContainer&&this._shouldScrollImportantToBottom&&this.pinToBottom(this._importantEventsContainer)}pinToBottom(e){e.scrollTop=e.scrollHeight,this.pinnedAt.set(e,e.scrollTop)}constructor(){super(),this.active=!1,this.events=[],this.leaving=[],this.drawn=new Set,this.nextEventID=0,this.userSettings=new ae,this._isVisible=!1,this._shouldScrollToBottom=!0,this._shouldScrollImportantToBottom=!0,this.blockResize=null,this.resizedBlocks=[],this.pinnedAt=new WeakMap,this.onBlockScroll=e=>{let t=e.currentTarget;if(this.pinnedAt.get(t)===t.scrollTop)return;this.pinnedAt.delete(t);let n=t.scrollHeight-t.scrollTop-t.clientHeight<5;t===this._eventsContainer?this._shouldScrollToBottom=n:t===this._importantEventsContainer&&(this._shouldScrollImportantToBottom=n)},this.updateMap=[[D.DisplayEvent,this.onDisplayMessageEvent.bind(this)],[D.DisplayChatEvent,this.onDisplayChatEvent.bind(this)],[D.AllianceRequest,this.onAllianceRequestEvent.bind(this)],[D.AllianceRequestReply,this.onAllianceRequestReplyEvent.bind(this)],[D.BrokeAlliance,this.onBrokeAllianceEvent.bind(this)],[D.TargetPlayer,this.onTargetPlayerEvent.bind(this)],[D.Emoji,this.onEmojiMessageEvent.bind(this)],[D.UnitIncoming,this.onUnitIncomingEvent.bind(this)],[D.AllianceExpired,this.onAllianceExpiredEvent.bind(this)],[D.DonateEvent,this.onDonateEvent.bind(this)]],this.initGeneration=0,this.allianceConfirmationUnsub=null,this.onAllianceRequestSentConfirmationBound=this.onAllianceRequestSentConfirmation.bind(this),this.events=[]}unsubscribeBus(){this.allianceConfirmationUnsub?.(),this.allianceConfirmationUnsub=null}init(){this.unsubscribeBus();let e=++this.initGeneration,t=this.eventBus;return t&&(t.on(we,this.onAllianceRequestSentConfirmationBound),this.allianceConfirmationUnsub=()=>t.off?.(we,this.onAllianceRequestSentConfirmationBound)),()=>{e===this.initGeneration&&this.dispose()}}dispose(){this.initGeneration++,this.unsubscribeBus(),this.events=[],this.leaving=[],this.drawn.clear(),this.active=!1,this._isVisible=!1,this.requestUpdate()}onAllianceRequestSentConfirmation(e){let t=this.game.myPlayer();!t||e.requestor.id()!==t.id()||e.recipient.isRequestingAllianceWith(e.requestor)||this.addEvent({...L(`events_display.alliance_request_sent`,{name:e.recipient.displayName()},[`name`]),type:m.ALLIANCE_REQUEST,createdAt:this.game.ticks(),focusID:e.recipient.smallID()})}tick(){if(this.active=!0,this._eventsContainer){let e=this._eventsContainer;this._shouldScrollToBottom=e.scrollHeight-e.scrollTop-e.clientHeight<5}else this._shouldScrollToBottom=!0;if(this._importantEventsContainer){let e=this._importantEventsContainer;this._shouldScrollImportantToBottom=e.scrollHeight-e.scrollTop-e.clientHeight<5}else this._shouldScrollImportantToBottom=!0;!this._isVisible&&!this.game.inSpawnPhase()&&(this._isVisible=!0,this.requestUpdate());let e=this.game.myPlayer();if(!e||!e.isAlive()){this._isVisible&&(this._isVisible=!1,this.leaving=[],this.requestUpdate());return}let t=this.nextEventID,n=this.game.updatesSinceLastTick();if(n)for(let[e,t]of this.updateMap)n[e]?.forEach(t);let r=this._isVisible&&!this.game.config().isReplay()&&!this.game.isCatchingUp();for(let e of this.events)r&&(e.id>=t||e.joined)&&F(e)&&(e.spoken=e.description,e.spokenAt=this.game.ticks()),e.joined=!1;let i=this.events.filter(e=>{let t=this.game.ticks()-e.createdAt,n=t>=80||t<0;if(e.missileGroup)return this.keepMissileGroup(e,n);if(e.requestedAt!==void 0)return t>=0&&this.isRequestOpen(e);let r=(e.type===m.NUKE_INBOUND||e.type===m.HYDROGEN_BOMB_INBOUND||e.type===m.MIRV_INBOUND||e.type===m.NAVAL_INVASION_INBOUND)&&e.unitView!==void 0&&!e.unitView.isActive(),i=!n&&!r;return!i&&e.onDelete&&e.onDelete(),i}),a=i.filter(e=>e.requestedAt===void 0).sort(I);if(a.length>30){let e=new Set(a.slice(0,-30));i=i.filter(t=>!e.has(t))}this.events.length!==i.length&&(this.foldAway(this.events.filter(e=>!i.includes(e))),this.events=i,this.requestUpdate());let o=this.game.ticks();this.leaving=this.leaving.filter(e=>e.createdAt<=o),this.requestUpdate()}foldAway(e){if(!this._isVisible||document.hidden||x())return;let t=Qe(this.events),n=this.game.ticks();this.leaving=[...this.leaving,...e.filter(e=>e.createdAt<=n&&this.drawn.has(e)&&(F(e)||t.includes(e)))]}endLeaving(e,t){e.target===e.currentTarget&&(this.leaving=this.leaving.filter(e=>e!==t),this.requestUpdate())}addEvent(e){this.events=[...this.events,{...e,id:this.nextEventID++}],this.requestUpdate()}keepMissileGroup(e,t){let n=e.missileGroup,r=n.units.length;return n.units=n.units.filter(e=>e.isActive()),!t&&n.units.length>0?(n.units.length!==r&&(e.unitView=n.units[0],Object.assign(e,this.missileGroupSentence(n))),!0):(e.onDelete?.(),!1)}isRequestOpen(e){let t=this.game.playerBySmallID(e.focusID);return this.requestTicksLeft(e.requestedAt)>=0&&t.isAlive()&&this.game.myPlayer()?.isRequestingAllianceWith(t)===!0}requestTicksLeft(e){return Pe(e,this.game.ticks(),this.game.config().allianceRequestDuration())}missileGroupSentence(e){return e.units.length===1?L(e.messageKey,{name:e.senderName},[`name`]):L(e.countKey,{name:e.senderName,count:e.units.length},[`name`])}addInboundMissile(e,t,n,r){let i=e.owner(),a=i.smallID(),o=this.events.find(e=>e.type===r&&e.missileGroup?.senderID===a);if(o){let t=o.missileGroup;t.units.some(t=>t.id()===e.id())||(t.units.push(e),o.joined=z(o)),Object.assign(o,this.missileGroupSentence(t)),o.createdAt=this.game.ticks(),this.events=[...this.events],this.requestUpdate();return}let s={senderID:a,senderName:i.displayName(),messageKey:t,countKey:n,units:[e]};this.addEvent({...this.missileGroupSentence(s),type:r,unsafeDescription:!1,highlight:!0,createdAt:this.game.ticks(),unitView:e,missileGroup:s})}addCapturedShip(e,t){let n=this.game.ticks(),r=this.events.find(e=>{let t=n-e.createdAt;return e.captureGroup!==void 0&&t>=0&&t<80}),i=r?.captureGroup??{count:0,capturers:new Map};i.count++,i.capturers.set(e,(i.capturers.get(e)??0)+1);let a={...this.capturedShipsSentence(i),createdAt:n,focusID:e,unitView:t};if(r){Object.assign(r,a),this.events=[...this.events],this.requestUpdate();return}this.addEvent({...a,type:m.UNIT_DESTROYED,highlight:!0,captureGroup:i})}capturedShipsSentence(e){let t=[...e.capturers.entries()].sort((e,t)=>t[1]-e[1]).map(([e])=>this.game.playerBySmallID(e).displayName());if(e.count===1)return L(`events_display.trade_ship_captured`,{name:t[0]},[`name`]);let n=t.length<=Ye?t:t.slice(0,Ye-1),r=n.length<t.length?v(`events_display.other_players_count`,{count:t.length-n.length}).replace(/ /g,`\xA0`):void 0;return L(`events_display.trade_ships_captured`,{count:e.count,names:{values:n,rest:r}},[`names`])}resolveParams(e){let t=e.params??{};if((e.message===`events_display.missile_intercepted`||e.message===`events_display.unit_destroyed`)&&typeof t.unit==`string`&&t.unit.startsWith(`unit_type.`)&&(t={...t,unit:v(t.unit)}),t.name===void 0||e.focusPlayerID===void 0)return t;let n=this.game.playerBySmallID(e.focusPlayerID);return n.isPlayer()?{...t,name:n.displayName()}:t}onDisplayMessageEvent(e){let t=this.game.myPlayer();if(e.playerID!==null&&(!t||t.smallID()!==e.playerID)||e.message===`events_display.received_gold_from_captured_ship`)return;if(e.message===`events_display.trade_ship_captured`&&e.focusPlayerID!==void 0){this.addCapturedShip(e.focusPlayerID,e.unitID===void 0?void 0:this.game.unit(e.unitID));return}let n={description:e.message};if(e.message.startsWith(`events_display.`)){let t=this.resolveParams(e),r=Object.keys(t).filter(e=>typeof t[e]==`string`);n=L(e.message,t,r)}let r=e.unitID===void 0?void 0:this.game.unit(e.unitID);this.addEvent({...n,createdAt:this.game.ticks(),highlight:!0,type:e.messageType,unsafeDescription:!0,unitView:r,focusID:e.focusPlayerID})}onDisplayChatEvent(e){let t=this.game.myPlayer();if(e.playerID===null||!t||t.smallID()!==e.playerID)return;let n=v(`chat.${e.category}.${e.key}`),r=n;if(e.target)try{let t=this.game.player(e.target)?.displayName()??e.target;r=n.replace(`[P1]`,t)}catch(t){console.warn(`Failed to resolve player for target ID '${e.target}'`,t);return}let i=``,a;if(e.recipient!==null){let t=this.game.player(e.recipient);i=t?t.displayName():``,a=t?.smallID()}let o=!e.isFrom;this.addEvent({...L(o?`chat.to`:`chat.from`,{user:i,msg:r},[`user`]),createdAt:this.game.ticks(),highlight:!o,minor:o,type:m.CHAT,unsafeDescription:!1,focusID:a}),o||this.eventBus.emit(new A(`message`))}onAllianceRequestEvent(e){let t=this.game.myPlayer();if(!t||e.requestorID!==t.smallID())return;let n=this.events.find(t=>t.type===m.ALLIANCE_REQUEST&&t.focusID===e.recipientID&&t.requestedAt===void 0);if(n){n.requestedAt=e.createdAt,this.requestUpdate();return}let r=this.game.playerBySmallID(e.recipientID);this.addEvent({...L(`events_display.alliance_request_sent`,{name:r.displayName()},[`name`]),type:m.ALLIANCE_REQUEST,createdAt:this.game.ticks(),focusID:e.recipientID,requestedAt:e.createdAt})}onAllianceRequestReplyEvent(e){let t=this.game.myPlayer();if(!t||e.request.requestorID!==t.smallID())return;this.events=this.events.filter(t=>t.requestedAt===void 0||t.focusID!==e.request.recipientID);let n=this.game.playerBySmallID(e.request.recipientID);this.addEvent({...L(`events_display.alliance_request_status`,{name:n.displayName(),status:e.accepted?v(`events_display.alliance_accepted`):v(`events_display.alliance_rejected`)},[`name`]),type:e.accepted?m.ALLIANCE_ACCEPTED:m.ALLIANCE_REJECTED,highlight:!0,createdAt:this.game.ticks(),focusID:e.request.recipientID}),this.eventBus.emit(new A(e.accepted?`alliance-accepted`:`alliance-declined`))}onBrokeAllianceEvent(e){let t=this.game.myPlayer();if(!t)return;let n=this.game.playerBySmallID(e.betrayedID),r=this.game.playerBySmallID(e.traitorID);if(!n.isDisconnected())if(!n.isTraitor()&&r===t){this.eventBus.emit(new A(`alliance-broken`));let t=Math.round((1-this.game.config().traitorDefenseDebuff())*100),r=Math.floor(M(this.game.config().traitorDuration())),i=r===1?v(`events_display.duration_second`):v(`events_display.duration_seconds_plural`,{seconds:r});this.addEvent({...L(`events_display.betrayal_description`,{name:n.displayName(),malusPercent:t,durationText:i},[`name`]),type:m.ALLIANCE_BROKEN,highlight:!0,createdAt:this.game.ticks(),focusID:e.betrayedID})}else n===t&&(this.eventBus.emit(new A(`alliance-broken`)),this.addEvent({...L(`events_display.betrayed_you`,{name:r.displayName()},[`name`]),type:m.ALLIANCE_BROKEN,highlight:!0,createdAt:this.game.ticks(),focusID:e.traitorID}))}onAllianceExpiredEvent(e){let t=this.game.myPlayer();if(!t)return;let n=e.player1ID===t.smallID()?e.player2ID:e.player2ID===t.smallID()?e.player1ID:null;if(n===null)return;let r=this.game.playerBySmallID(n);!r||!t.isAlive()||!r.isAlive()||this.addEvent({...L(`events_display.alliance_expired`,{name:r.displayName()},[`name`]),type:m.ALLIANCE_EXPIRED,highlight:!0,createdAt:this.game.ticks(),focusID:n})}onDonateEvent(e){let t=this.game.myPlayer();if(!t)return;let n=e.recipientId===t.id(),r=e.senderId===t.id();if(!n&&!r)return;let i=n?this.game.player(e.senderId):this.game.player(e.recipientId),a=e.donationType===`gold`,o=n?a?`events_display.received_gold_from_player`:`events_display.received_troops_from_player`:a?`events_display.sent_gold_to_player`:`events_display.sent_troops_to_player`,s={name:i.displayName(),[a?`gold`:`troops`]:a?E(e.amount):T(Number(e.amount))};this.addEvent({...L(o,s,[`name`,`gold`,`troops`]),type:n?m.DONATION_RECEIVED:m.DONATION_SENT,icon:a?`donate-gold`:`donate-troops`,highlight:!0,createdAt:this.game.ticks(),focusID:i.smallID()})}onTargetPlayerEvent(e){let t=this.game.playerBySmallID(e.playerID),n=this.game.myPlayer();if(!n||!n.isFriendly(t))return;let r=this.game.playerBySmallID(e.targetID);this.addEvent({...L(`events_display.attack_request`,{name:t.displayName(),target:r.displayName()},[`name`,`target`]),type:m.ATTACK_REQUEST,highlight:!0,createdAt:this.game.ticks(),focusID:e.targetID})}emitGoToPlayerEvent(e){let t=this.game.playerBySmallID(e);t&&this.eventBus.emit(new be(t))}emitGoToUnitEvent(e){this.eventBus.emit(new Se(e))}onEmojiMessageEvent(e){let t=this.game.myPlayer();if(!t)return;let n=e.emoji.recipientID===`AllPlayers`?g:this.game.playerBySmallID(e.emoji.recipientID),r=this.game.playerBySmallID(e.emoji.senderID);if(n===t){if(!this.userSettings.emojis())return;let t=r.displayName();this.addEvent({description:`${t}: ${e.emoji.message}`,parts:[{text:t,strong:!0},{text:`: `,strong:!1},{text:e.emoji.message,strong:!1,emoji:!0}],type:m.CHAT,icon:`emoji`,highlight:!0,createdAt:this.game.ticks(),focusID:e.emoji.senderID})}else r===t&&n!==`AllPlayers`?this.addEvent({...L(`events_display.sent_emoji`,{name:n.displayName(),emoji:e.emoji.message},[`name`],`emoji`),type:m.CHAT,icon:`emoji`,minor:!0,createdAt:this.game.ticks(),focusID:n.smallID()}):r===t&&this.addEvent({...L(`events_display.sent_emoji_all`,{emoji:e.emoji.message},[],`emoji`),type:m.CHAT,icon:`emoji`,minor:!0,createdAt:this.game.ticks()})}onUnitIncomingEvent(e){let t=this.game.myPlayer();if(!t||t.smallID()!==e.playerID)return;let n=this.game.unit(e.unitID),r=Xe[e.message];if(n&&r){this.addInboundMissile(n,e.message,r,e.messageType);return}let i={description:e.message};if(e.message.startsWith(`events_display.`)&&n){let t={name:n.owner().displayName()};e.messageType===m.NAVAL_INVASION_INBOUND&&(t.troops=T(n.troops())),i=L(e.message,t,[`name`,`troops`])}this.addEvent({...i,type:e.messageType,unsafeDescription:!1,highlight:!0,createdAt:this.game.ticks(),unitView:n})}getEventDescription(e){return e.unsafeDescription?o(Be(e.description)):e.description}renderBetrayalDebuffTimer(){let e=this.game.myPlayer();if(!e||!e.isTraitor())return n``;let t=e.getTraitorRemainingTicks(),r=Math.ceil(M(t));if(r<=0)return n``;let i=ut.important;return n`
      <li data-betrayal-debuff class=${at}>
        <div class="${R} ${i.body}">
          <span class="${ct} ${i.icon} ${pt}">
            <of-icon name="traitor" size=${i.iconSize}></of-icon>
          </span>
          <span class="${lt} ${i.text}">
            ${v(`events_display.betrayal_debuff_ends`,{time:r})}
          </span>
        </div>
        ${Re(t/this.game.config().traitorDuration())}
      </li>
    `}renderEventRow(e,t){let r=ut[t],i=this.leaving.includes(e),o=t===`important`&&et.has(e.type),s=a(e.type),c=Object.keys(h).find(e=>h[e]===s),l=z(e),u=t===`important`?ht[e.type]:void 0,d=t===`important`&&c!==`info`&&!l&&!u,f=l?bt:u??s,p=l?yt:u?_t:o?dt:r.text,m=t=>Ve(e.createdAt,n`<span class="${t} ${xt} ${r.icon}">
          <of-icon
            name="warning"
            size=${r.iconSize}
            class=${St}
          ></of-icon>
          <of-icon
            name="warning"
            size=${r.iconSize}
            class=${St}
          ></of-icon>
        </span>`),g=n`
      <span class="${ct} ${r.icon} ${f}">
        <of-icon
          name=${e.icon??$e[e.type]}
          size=${r.iconSize}
        ></of-icon>
      </span>
      <span class="${lt} ${p}">
        ${l?n`${m(`float-end ms-2 flex`)}${m(`me-1 inline-flex align-top`)}`:``}
        ${e.parts?e.parts.map(e=>e.strong?n`<strong dir="auto" class=${r.strong}
                      >${e.text}</strong
                    >`:e.emoji?n`<span data-emoji class=${ft}>${e.text}</span>`:e.text):this.getEventDescription(e)}
      </span>
      ${e.requestedAt===void 0?``:n`<span
              data-row-seconds
              aria-hidden="true"
              class="${mt} ${r.text}"
              >${me(Math.ceil(M(this.requestTicksLeft(e.requestedAt))))}</span
            >`}
    `,{focusID:ee,unitView:_}=e,te=ee?()=>this.emitGoToPlayerEvent(ee):_?()=>this.emitGoToUnitEvent(_):void 0;return n`
      <li
        data-event-row
        data-tier=${t}
        data-tone=${c}
        ?data-quiet=${o}
        ?data-request-pending=${e.requestedAt!==void 0}
        ?data-alarm=${l}
        ?data-threat=${u!==void 0}
        ?data-leaving=${i}
        ?inert=${i}
        class="${at} ${i?ot:``}"
        @animationend=${t=>this.endLeaving(t,e)}
        @animationcancel=${t=>this.endLeaving(t,e)}
      >
        ${d?n`<span data-tint class="${ze} ${s}"></span>`:``}
        ${u?n`<span
                data-threat-mark
                class="${gt} ${u}"
              ></span>`:``}
        ${l?Ve(e.createdAt,n`<span data-alarm-fill class=${vt}></span>`):``}
        ${te?n`<button
                type="button"
                class="${R} ${r.body} ${st}"
                @mousedown=${Fe}
                @click=${te}
              >
                ${g}
              </button>`:n`<div class="${R} ${r.body}">${g}</div>`}
      </li>
    `}render(){if(!this.active||!this._isVisible)return this.drawn.clear(),n``;let e=this.game.myPlayer(),t=!!(e&&e.isTraitor()&&e.getTraitorRemainingTicks()>0),r=[...this.events,...this.leaving].filter(F).sort(I),i=[...Qe(this.events),...this.leaving.filter(e=>!F(e))].sort(I);this.drawn=new Set([...r,...i]);let a=this.events.filter(e=>e.spoken!==void 0);return n`
      <div
        class="${nt} w-full min-[1200px]:w-96 max-w-full"
        @keydown=${P}
        @keyup=${P}
      >
        <div
          role="log"
          aria-relevant="additions"
          aria-label=${v(`events_display.log_label`)}
          class="sr-only"
        >
          ${j(a.filter(e=>!z(e)),e=>e.id,e=>n`<p>${e.spoken}</p>`)}
        </div>
        <div aria-live="assertive" class="sr-only">
          ${j(a.filter(z),e=>`${e.id}-${e.spokenAt}`,e=>n`<p>${e.spoken}</p>`)}
        </div>
        ${i.length>0?n`
                <div
                  class="${tt} ${rt} events-container"
                  @scroll=${this.onBlockScroll}
                >
                  <ul role="list" class="pointer-events-auto">
                    ${j(i,e=>e.id,e=>this.renderEventRow(e,`routine`))}
                  </ul>
                </div>
              `:``}
        ${r.length>0||t?n`
                <div
                  class="${tt} ${it} important-events-container"
                  @scroll=${this.onBlockScroll}
                >
                  <ul role="list" class="pointer-events-auto">
                    ${j(r,e=>e.id,e=>this.renderEventRow(e,`important`))}
                    ${t?this.renderBetrayalDebuffTimer():``}
                  </ul>
                </div>
              `:``}
      </div>
    `}createRenderRoot(){return this}};y([S()],B.prototype,`_isVisible`,void 0),y([p(`.events-container`)],B.prototype,`_eventsContainer`,void 0),y([p(`.important-events-container`)],B.prototype,`_importantEventsContainer`,void 0),B=y([_(`events-display`)],B);var Ct={playerType:`leaderboard.desc_playerType`,tiles:`leaderboard.desc_owned`,goldIncomePerMin:`leaderboard.desc_goldIncomePerMin`,shipTradeGoldPerMin:`leaderboard.desc_shipTradeGoldPerMin`,piracyGoldPerMin:`leaderboard.desc_piracyGoldPerMin`,trainTradeGoldPerMin:`leaderboard.desc_trainTradeGoldPerMin`,maxtroops:`leaderboard.desc_maxtroops`},wt=`fixed z-9400 hud-modal rounded-lg max-w-62 px-2.5 py-1.5 pointer-events-none text-white`,Tt=`text-[13px] font-bold`,Et=`text-xs text-white/70`,Dt=`mt-1 border-t border-white/12 pt-1 text-[11px] text-white/55`,Ot=6,kt=8,V=class extends C{constructor(...e){super(...e),this.column=null,this.anchor=null,this.hint=!1,this.tooltipId=``,this.portal=null}createRenderRoot(){return this}disconnectedCallback(){this.removePortal(),super.disconnectedCallback()}updated(){let e=this.column,r=this.anchor;if(e===null||r===null||!r.isConnected){this.removePortal();return}this.portal===null&&(this.portal=document.createElement(`div`),document.body.appendChild(this.portal));let i=Ct[e.id];l(n`<div
        id=${this.tooltipId}
        class=${wt}
        role="tooltip"
        data-column-tooltip
      >
        <div class=${Tt}>${v(e.labelKey)}</div>
        ${i===void 0?t:n`<div class=${Et}>${v(i)}</div>`}
        ${this.hint?n`<div class=${Dt}>
                ${v(`leaderboard.columns_hint`)}
              </div>`:t}
      </div>`,this.portal);let a=oe(this.portal,r),o=this.portal.firstElementChild,s=r.getBoundingClientRect(),c=o.offsetWidth*a,u=o.offsetHeight*a,d=Math.max(kt,Math.min(s.left+(s.width-c)/2,window.innerWidth-kt-c)),f=s.bottom+Ot,p=f+u+kt<=window.innerHeight?f:s.top-Ot-u;o.style.left=`${d/a}px`,o.style.top=`${p/a}px`}removePortal(){this.portal?.remove(),this.portal=null}};y([w({attribute:!1})],V.prototype,`column`,void 0),y([w({attribute:!1})],V.prototype,`anchor`,void 0),y([w({type:Boolean})],V.prototype,`hint`,void 0),y([w({attribute:!1})],V.prototype,`tooltipId`,void 0),V=y([_(`column-tooltip`)],V);var At=600,jt=2*At,Mt=240,H=new class{constructor(){this.history=new Map}record(e,t,n){let r=this.history.get(e);(!r||r.length>0&&r[r.length-1].tick>n)&&(r=[],this.history.set(e,r)),r.push({...t,tick:n});let i=n-jt;for(;r.length>0&&r[0].tick<i;)r.shift();r.length>Mt&&r.splice(0,r.length-Mt)}forget(e){this.history.delete(e)}resetAll(){this.history.clear()}goldIncomePerMin(e){return this.rate(e,e=>e.income)}shipTradeGoldPerMin(e){return this.rate(e,e=>e.trade)}trainTradeGoldPerMin(e){return this.rate(e,e=>e.train)}piracyGoldPerMin(e){return this.rate(e,e=>e.piracy)}rate(e,t){let n=this.history.get(e);if(!n||n.length<2)return 0;let r=n[0],i=n[n.length-1],a=(i.tick-r.tick)/At;return a<=0?0:(t(i)-t(r))/a}};function U(e){return{width:`auto`,widest:()=>[`88.8M`],align:`end`,kinds:[`player`,`team`],isHideable:!0,...e,isOrderable:e.value!==void 0}}function W(e,t,n,r){return U({id:e,labelKey:t,headerVisual:{kind:`icon`,icon:r},widest:()=>[`888`],align:`center`,value:e=>e.totalUnitLevels(n),cell:e=>E(e.value)})}var Nt={kind:`icon`,icon:`troops`},Pt=[U({id:`rank`,labelKey:`leaderboard.rank`,headerVisual:{kind:`text`,text:`#`},width:`30px`,widest:()=>[],align:`center`,isHideable:!1,cell:e=>String(e.position)}),U({id:`clan`,labelKey:`leaderboard.clan`,headerVisual:{kind:`icon`,icon:`clan`},width:`66px`,widest:()=>[],align:`center`,kinds:[`player`],cell:e=>e.clanTag??``}),U({id:`player`,labelKey:`leaderboard.player`,headerVisual:{kind:`icon`,icon:`player`},width:`calc(var(--stats-name, 100px) + var(--stats-chip, 0.75rem) - var(--stats-end-track, 0px))`,widest:()=>[],align:`start`,headerAlign:`center`,kinds:[`player`],isHideable:!1,cell:e=>e.name}),U({id:`playerType`,labelKey:`leaderboard.playerType`,headerVisual:{kind:`text`,text:`leaderboard.type`},menuIcon:`player-type`,kinds:[`player`],widest:()=>[v(`player_type.player`),v(`player_type.nation`),v(`player_type.bot`)],align:`center`,value:e=>{switch(e.type()){case ge.Human:return 0;case ge.Nation:return 1;case ge.Bot:return 2;default:return 3}},cell:e=>{switch(e.value){case 0:return v(`player_type.player`);case 1:return v(`player_type.nation`);case 2:return v(`player_type.bot`);default:return`?`}}}),U({id:`team`,labelKey:`leaderboard.team`,headerVisual:{kind:`icon`,icon:`team`},width:`calc(var(--stats-name, 100px) + var(--stats-chip, 0.75rem) - var(--stats-end-track, 0px))`,widest:()=>[],align:`start`,headerAlign:`center`,kinds:[`team`],isHideable:!1,cell:e=>e.name}),U({id:`tiles`,labelKey:`leaderboard.owned`,headerVisual:{kind:`icon`,icon:`land`},widest:()=>[`99.9%`],value:e=>e.numTilesOwned(),cell:(e,t)=>{let n=t.numLandTiles()-t.numTilesWithFallout(),r=n>0?e.value/n*100:0;return`${r.toFixed(r<9.995?2:1)}%`}}),U({id:`gold`,labelKey:`leaderboard.gold`,headerVisual:{kind:`icon`,icon:`gold`},headerAlign:`center`,widest:()=>[`888.8M`],value:e=>Number(e.gold()),cell:e=>E(e.value)}),U({id:`goldIncomePerMin`,labelKey:`leaderboard.goldIncomePerMin`,headerVisual:{kind:`icon`,icon:`gold`,superscript:{text:`/m`}},value:e=>H.goldIncomePerMin(e.smallID()),cell:e=>E(e.value)}),U({id:`shipTradeGoldPerMin`,labelKey:`leaderboard.shipTradeGoldPerMin`,headerVisual:{kind:`icon`,icon:`port`,superscript:{text:`/m`}},value:e=>H.shipTradeGoldPerMin(e.smallID()),cell:e=>E(e.value)}),U({id:`piracyGoldPerMin`,labelKey:`leaderboard.piracyGoldPerMin`,headerVisual:{kind:`icon`,icon:`warship`,superscript:{text:`/m`}},value:e=>H.piracyGoldPerMin(e.smallID()),cell:e=>E(e.value)}),U({id:`trainTradeGoldPerMin`,labelKey:`leaderboard.trainTradeGoldPerMin`,headerVisual:{kind:`icon`,icon:`factory`,superscript:{text:`/m`}},value:e=>H.trainTradeGoldPerMin(e.smallID()),cell:e=>E(e.value)}),U({id:`troops`,labelKey:`leaderboard.troops`,headerVisual:Nt,value:e=>e.troops(),cell:e=>T(e.value)}),U({id:`maxtroops`,labelKey:`leaderboard.maxtroops`,headerVisual:{...Nt,superscript:{icon:`max`}},headerAlign:`center`,value:(e,t)=>t.config().maxTroops(e),cell:e=>T(e.value)}),W(`cities`,`leaderboard.cities`,b.City,`city`),W(`ports`,`leaderboard.ports`,b.Port,`port`),W(`factories`,`leaderboard.factories`,b.Factory,`factory`),W(`silos`,`leaderboard.launchers`,b.MissileSilo,`missile-silo`),W(`sams`,`leaderboard.sams`,b.SAMLauncher,`sam-launcher`),W(`warships`,`leaderboard.warships`,b.Warship,`warship`),U({id:`allies`,labelKey:`leaderboard.allies`,headerVisual:{kind:`icon`,icon:`alliance`,color:`text-green-400`},widest:()=>[`88`],align:`center`,value:e=>e.allies().length,cell:e=>E(e.value)}),U({id:`betrayals`,labelKey:`leaderboard.betrayals`,headerVisual:{kind:`icon`,icon:`traitor`,color:`text-red-400`},widest:()=>[`88`],align:`center`,value:e=>e.betrayals(),cell:e=>E(e.value)})];function Ft(e){return Pt.filter(t=>t.kinds.includes(e))}function It(e){for(let t of e.playerViews()){if(!t.isAlive()){H.forget(t.smallID());continue}H.record(t.smallID(),{income:t.goldEarned(),trade:t.tradeGold(),train:t.trainGold(),piracy:t.piracyGold()},e.ticks())}}function Lt(e,t,n){let r=new Map;for(let i of n)i.value!==void 0&&r.set(i.id,i.value(e,t));return r}new Map(Pt.map(e=>[e.id,e]));function Rt(e,t){if(e.length===0)return null;let n=Math.min(e.length-1,Math.max(0,Math.ceil(t.share*e.length)-1));return Math.max(t.min,Math.min(t.max,e[n]))}var zt=.5,G;function Bt(e,t,n){return G===void 0&&(G=typeof OffscreenCanvas>`u`?null:new OffscreenCanvas(1,1).getContext(`2d`)),G===null?[...e].length*zt*n:(G.font=t,G.measureText(e).width)}var Vt=300,Ht=50,Ut=600,Wt=class{constructor(e){this.last=null,this.jumpTicks=e}next(e,t,n){let r=this.last;return this.last={sort:e,tick:t,speed:n},r!==null&&r.sort===e&&t>=r.tick&&t-r.tick<=this.jumpTicks*Math.max(n,r.speed)}forget(){this.last=null}},Gt=class{constructor(){this.index=new Map,this.moves=new Map}note(e){let t=new Map;this.moves=new Map,e.forEach((e,n)=>{t.set(e,n);let r=this.index.get(e);r!==void 0&&r!==n&&this.moves.set(e,{from:r,to:n})}),this.index=t}take(){let e=this.moves;return this.moves=new Map,e}drop(){this.moves=new Map}forget(){this.index=new Map,this.moves=new Map}},Kt=class{constructor(){this.history=[],this.trends=new Map}note(e,t){let n=t.ticks();if(this.history[this.history.length-1]?.tick===n)return;for(this.history.push({tick:n,ranks:e});this.history.length>1&&this.history[1].tick<=n-Vt;)this.history.shift();this.trends=new Map;let[r]=this.history,i=this.history.filter(e=>e.tick>n-Ht);if(!(r.tick>n-Vt||t.ticksSinceStart()<Ut))for(let[e,t]of r.ranks){let n=i.map(t=>t.ranks.get(e));n.every(e=>e!==void 0&&e<t)?this.trends.set(e,`up`):n.every(e=>e!==void 0&&e>t)&&this.trends.set(e,`down`)}}shown(e){return e.filter(e=>this.trends.has(e)).length*2>e.length?new Map:this.trends}forget(){this.history=[],this.trends=new Map}},qt=24,Jt=180,Yt=4,Xt=4,Zt=7,Qt=`[--stats-room:50dvh] [--stats-floor:1] max-lg:landscape:[--stats-room:calc(100dvh-(4.625rem+var(--game-health-offset,0px))*var(--hud-zoom,1))]`,$t=4,en=3,tn={duration:160,easing:`cubic-bezier(0.22, 1, 0.36, 1)`},nn=3e3,rn=300,an={up:`leaderboard.trend_up`,down:`leaderboard.trend_down`},on={player:`leaderboard.players_table`,team:`leaderboard.teams_table`},sn=.8,cn=.95,ln=`relative mt-1 text-xs md:text-[13px] text-white max-[360px]:[--stats-chip:0px] [--stats-name:min(var(--stats-name-fit,100px),100px)] 2xl:[--stats-name:var(--stats-name-fit,10rem)]`,un=5,dn={few:{share:.99,min:72,max:153},many:{share:.9,min:72,max:120}},fn=14,pn=500,mn=7,hn=15,gn=11,_n=4,vn=`[scrollbar-width:thin] [scrollbar-color:rgb(255_255_255_/_0.35)_transparent]`,yn=`h-5.5 md:h-6 lg:h-6.5 border-b border-white/15 font-bold`,bn=`min-w-0 whitespace-nowrap`,xn=`flex h-full w-full items-center gap-0.5`,Sn=`px-0.75`,Cn=`group cursor-pointer pointer-fine:hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-aquarius`,wn={sorted:`text-white`,other:`text-white/85`},Tn=15,En=`shrink-0 transition-transform duration-120 motion-reduce:transition-none`,Dn=9,On={start:{button:Sn,chevron:``},center:{button:`relative px-2.25`,chevron:`absolute end-0 top-1/2 -translate-y-1/2`},end:{button:Sn,chevron:`order-first`}},kn={none:`rotate-90 opacity-0 pointer-fine:group-hover:opacity-60`,desc:`rotate-90 text-aquarius`,asc:`-rotate-90 text-aquarius`},An=`h-6 md:h-7 pb-px not-last:border-b not-last:border-white/5`,jn={me:`bg-hud-held bg-linear-to-r from-malibu-blue/25 to-malibu-blue/25 hud-backdrop font-bold text-white`,mate:`font-bold text-white`,other:``},Mn=`data-climbing:z-1 data-climbing:bg-hud-panel`,Nn=`data-climbing:bg-hud-panel`,Pn={me:`pointer-fine:hover:from-malibu-blue/35 pointer-fine:hover:to-malibu-blue/35`,mate:`pointer-fine:hover:bg-white/6`,other:`pointer-fine:hover:bg-white/6`},Fn=`border-s-2 border-aquarius`,In=`sticky z-2`,Ln=[`top-0`,`top-(--stats-row)`,`top-[calc(2*var(--stats-row))]`],Rn=[`bottom-0`,`bottom-(--stats-row)`,`bottom-[calc(2*var(--stats-row))]`],zn=`bg-hud-held hud-backdrop`,Bn=`pointer-fine:hover:bg-linear-to-r pointer-fine:hover:from-white/6 pointer-fine:hover:to-white/6`,Vn={bottom:`before:absolute before:inset-x-1 before:top-0 before:border-t before:border-dashed before:border-white/30`,top:`after:absolute after:inset-x-1 after:bottom-0 after:border-b after:border-dashed after:border-white/30`},Hn=`flex min-w-0 items-center px-0.75 tabular-nums`,Un={start:`justify-start text-start`,center:`justify-center text-center`,end:`justify-end text-end`},Wn={rank:`text-[11px] md:text-xs`,clan:`text-[11px]`,player:`md:text-sm`,team:`md:text-sm`},Gn=`font-medium text-white`,Kn=`me-1 size-2 shrink-0 rounded-xs inset-ring inset-ring-black/40 max-[360px]:hidden`,qn=`relative ms-auto shrink-0 ps-1 text-[11px]`,Jn=`text-white/65`,Yn={rank:`text-white/65`,player:Gn,team:Gn},Xn=`font-medium text-white/85`,Zn=`text-white/45`,Qn={attack:{icon:`sword`,tone:`text-red-400`,label:`leaderboard.mark_attacking_you`},traitor:{icon:`traitor`,tone:`text-orange-400`,label:`leaderboard.mark_traitor`},ally:{icon:`alliance`,tone:`text-green-400`,label:`leaderboard.mark_ally`},embargo:{icon:`embargo`,tone:`text-amber-400`,label:`leaderboard.mark_embargo`},offline:{icon:`disconnected`,tone:`text-white/50`,label:`leaderboard.mark_disconnected`}},$n=`ms-1 flex shrink-0`,er=11,tr=`border-s border-white/8`,nr=`border-s border-white/12`,rr=`absolute inset-x-0.75 bottom-px md:bottom-0.5 h-[3px] overflow-hidden rounded-full bg-black/40 max-[360px]:hidden`,ir={ok:`bg-malibu-blue`,high:`bg-amber-400`,full:`bg-red-500`},ar=`grid col-span-full h-0 overflow-hidden invisible`,or=`flex flex-col px-0.75 font-bold tabular-nums whitespace-nowrap`,sr=`me-px h-1 w-1.25 shrink-0 [&+span]:shrink-0`,cr={up:`bg-green-400 [clip-path:polygon(50%_0,100%_100%,0_100%)]`,down:`bg-red-400 [clip-path:polygon(0_0,100%_0,50%_100%)]`},lr=`inline-flex items-baseline gap-px`,ur=`w-3 text-[10px] font-bold leading-0 text-white/75`,dr=`-ms-1 text-white/75`;function fr(e,r){let i=e.headerVisual;if(i===void 0)return n`<span>${v(e.labelKey)}</span>`;if(i.kind===`text`)return n`<span>${v(i.text)}</span>`;let a=i.superscript;return n`<span class=${lr}>
    <of-icon
      class=${i.color??t}
      name=${i.icon}
      size=${r}
    ></of-icon>
    ${a===void 0?t:`icon`in a?n`<of-icon
              class=${dr}
              name=${a.icon}
              size=${r-5}
            ></of-icon>`:n`<span class=${ur}>${v(a.text)}</span>`}
  </span>`}function pr(e){let t=e>=cn?`full`:e>=sn?`high`:`ok`;return n`<div
    class=${rr}
    aria-hidden="true"
    data-gauge
    data-gauge-level=${t}
  >
    <div
      class="h-full ${ir[t]}"
      style="width: ${e*100}%"
    ></div>
  </div>`}var K=class extends C{constructor(...e){super(...e),this.game=null,this.speed=1,this.visible=!1,this.short=!1,this.userSettings=new ae,this.rows=[],this.pointerMovedAt=null,this.sortKey=null,this.sortOrder=`desc`,this.scrollOffsetPx=0,this.tip=null,this.rowHeightPx=qt,this.viewportHeightPx=Jt,this.sizes=null,this.sizedScroller=null,this.sizedRow=null,this.clock=new Wt(rn),this.moves=new Gt,this.trends=new Kt,this.nameWidths=new Map,this.namesAscending=[],this.glides=new Set,this.latestGlide=new WeakMap,this.leaving=[],this.folding=new WeakSet}createRenderRoot(){return this}willUpdate(e){e.has(`visible`)&&!this.visible&&(this.tip=null,this.leaving=[]);let t=this.tip;t&&!this.visibleColumns().some(e=>e.id===t.column.id)&&(this.tip=null),e.has(`visible`)&&!this.visible&&this.clock.forget(),e.has(`visible`)&&!this.visible&&(this.pointerMovedAt=null),e.has(`visible`)&&this.visible&&(this.scrollOffsetPx=0,this.updateStats())}disconnectedCallback(){super.disconnectedCallback(),this.sizes?.disconnect(),this.sizes=null,this.sizedScroller=null,this.sizedRow=null}updated(){let e=this.querySelector(`.stats-table-scroll`);e instanceof HTMLElement&&(this.watchSizes(e),this.foldLeavingRows(e),this.glideMovedRows(e))}watchSizes(e){let t=e.querySelector(`.stats-table-row:not([data-leaving])`);if(typeof ResizeObserver>`u`){this.takeSizes(e,t);return}this.sizes??=new ResizeObserver(()=>{this.sizedScroller?.isConnected===!0&&this.takeSizes(this.sizedScroller,this.sizedRow?.isConnected===!0?this.sizedRow:null)}),e!==this.sizedScroller&&(this.sizedScroller!==null&&this.sizes.unobserve(this.sizedScroller),this.sizedScroller=e,this.sizes.observe(e)),t!==null&&this.sizedRow?.isConnected!==!0&&(this.sizedRow!==null&&this.sizes.unobserve(this.sizedRow),this.sizedRow=t,this.sizes.observe(t))}takeSizes(e,t){let n=t?.offsetHeight??0,r=e.clientHeight,i=!1;n>0&&n!==this.rowHeightPx&&(this.rowHeightPx=n,i=!0),r>0&&r!==this.viewportHeightPx&&(this.viewportHeightPx=r,i=!0),i&&this.requestUpdate()}glideMovedRows(e){let t=this.moves.take();if(t.size===0||!(`animate`in e)||x())return;let n=[...e.querySelectorAll(`.stats-table-row`)].flatMap(e=>{let n=t.get(e.dataset.key??``);return n===void 0?[]:[{row:e,...n}]}),r=this.scrollOffsetPx-this.rowHeightPx,i=this.scrollOffsetPx+this.viewportHeightPx;if(n.filter(({to:e})=>{let t=e*this.rowHeightPx;return t>=r&&t<i}).length>$t)return;let a=this.heldBlock(this.rows.findIndex(({row:e})=>e.pinned)).edge!==null;for(let{row:e,from:t,to:r}of n){if((e.hasAttribute(`data-me`)||e.hasAttribute(`data-near`))&&(a||this.outOfView(t)||this.outOfView(r)))continue;let n=Math.max(-3,Math.min(en,t-r)),i=e.animate([{transform:`translateY(${n*this.rowHeightPx}px)`},{transform:`none`}],tn);e.toggleAttribute(`data-climbing`,r<t),this.glides.add(i),this.latestGlide.set(e,i);let o=()=>{this.glides.delete(i),this.latestGlide.get(e)===i&&e.removeAttribute(`data-climbing`)};i.finished.then(o,o)}}stopGlides(){for(let e of this.glides)e.cancel();this.glides.clear()}outOfView(e){let t=e*this.rowHeightPx;return t<this.scrollOffsetPx||t+this.rowHeightPx>this.scrollOffsetPx+this.viewportHeightPx}onScroll(e){this.scrollOffsetPx=e.target.scrollTop}refresh(){this.visible&&this.updateStats()}seeked(){this.clock.forget()}visibleColumns(){let e=this.userSettings.statsColumns(this.tableKind);return Ft(this.tableKind).filter(t=>!t.isHideable||e.includes(t.id))}setSort(e){this.sortKey===e?this.sortOrder=this.sortOrder===`asc`?`desc`:`asc`:(this.sortKey=e,this.sortOrder=`desc`),this.updateStats(!1)}tooltipId(){return`${this.tableKind}-column-tooltip`}hideTip(e){this.tip?.column.id===e.id&&(this.tip=null)}hideMouseTip(e){if(this.tip?.column.id!==e.id)return;this.tip=null;let t=document.activeElement;if(!(t instanceof HTMLElement)||!this.contains(t)||!t.matches(`:focus-visible`))return;let n=t.closest(`[role="columnheader"]`)?.dataset.column,r=this.visibleColumns().find(e=>e.id===n);r&&(this.tip={column:r,anchor:t,hint:!1})}onContextMenu(e){e.preventDefault();let t=e.target;!(t instanceof Element)||!t.closest(`.stats-table-header`)||this.dispatchEvent(new CustomEvent(`columns-menu`,{detail:{x:e.clientX,y:e.clientY,header:t.closest(`[role="columnheader"]`)},bubbles:!0}))}onListPointerMove(e){e.pointerType===`mouse`&&(this.pointerMovedAt=performance.now())}onListPointerLeave(){this.pointerMovedAt!==null&&(this.pointerMovedAt=null,this.updateStats())}holdingOrder(){return this.pointerMovedAt!==null&&performance.now()-this.pointerMovedAt<nn}inDrawnOrder(e){let t=this.rows.length,n=new Map(this.rows.map(({row:e},t)=>[e.key,t]));return e.sort((e,r)=>(n.get(e.row.key)??t)-(n.get(r.row.key)??t))}updateStats(e=this.holdingOrder()){if(this.game===null)return;let t=this.visibleColumns(),n=t.filter(e=>e.isOrderable);n.length>0&&!n.some(e=>e.id===this.sortKey)&&(this.sortKey=(n.find(e=>e.id===`tiles`)??n.find(e=>e.id!==`playerType`)??n[0]).id,this.sortOrder=`desc`);let r=this.sortKey,i=this.buildRows(this.game,t),a=this.sortOrder===`asc`?1:-1,o=this.rows,s=(n.length===0||r===null?i:i.sort((e,t)=>a*((e.values.get(r)??0)-(t.values.get(r)??0)))).map((e,t)=>({row:e,position:t+1}));this.rows=e?this.inDrawnOrder(s):s,this.measureNames(i);let c=this.clock.next(`${r} ${this.sortOrder}`,this.game.ticks(),this.speed);c||(this.stopGlides(),this.moves.forget(),this.trends.forget()),this.moves.note(this.rows.map(({row:e})=>e.key)),this.noteTrends(this.game),this.leaving=this.findLeavingRows(o,c),this.leaving.length>0&&this.moves.drop(),this.requestUpdate()}measureNames(e){let t=e=>e.alive===void 0?e.name:`${e.name} ${e.alive.total}/${e.alive.total}`,n=e.filter(e=>this.nameWidths.get(e.key)?.label!==t(e));if(n.length===0)return;let r=getComputedStyle(this).fontFamily||`sans-serif`,i=e=>`${pn} ${e}px ${r}`;for(let e of n){let n=e.alive===void 0?hn:_n+Bt(`${e.alive.total}/${e.alive.total}`,i(gn),gn);this.nameWidths.set(e.key,{label:t(e),width:Bt(e.name,i(fn),fn)+n})}this.namesAscending=[...this.nameWidths.values()].map(({width:e})=>e).sort((e,t)=>e-t)}nameColumnWidth(e){let t=e.filter(e=>e.isHideable).length>=un,n=Rt(this.namesAscending,dn[t?`many`:`few`]);return n===null?null:Math.ceil(n)+mn}get rowsShown(){return Math.round(this.viewportHeightPx/this.rowHeightPx)}heldBlock(e){if(e<0)return{from:0,to:0,edge:null,apart:!1};let t=this.rowsShown,n=e>=t,r=n&&this.userSettings.leaderboardNeighbours(),i=r&&t>=Xt?e-1:e,a=r&&t>=Zt?Math.min(e+2,this.rows.length):e+1,o=i*this.rowHeightPx,s=a*this.rowHeightPx,c=null;return o<this.scrollOffsetPx?c=`top`:s>this.scrollOffsetPx+this.viewportHeightPx&&(c=`bottom`),{from:i,to:a,edge:c,apart:n}}noteTrends(e){this.trends.note(new Map(this.rows.map(({row:e,position:t})=>[e.key,t])),e)}shownTrends(e){return this.trends.shown(e.flatMap(e=>`placed`in e?[e.placed.row.key]:[]))}findLeavingRows(e,t){if(!t||x()||typeof Element.prototype.animate!=`function`)return[];let n=new Set(this.rows.map(({row:e})=>e.key)),r=Math.floor(this.scrollOffsetPx/this.rowHeightPx),i=(this.scrollOffsetPx+this.viewportHeightPx)/this.rowHeightPx,a=[],o=0;return e.forEach(({row:e,position:t},s)=>{n.has(e.key)||(s>=r&&s<i&&a.push({placed:{row:{...e,marks:void 0,troopFill:void 0,onClick:void 0},position:t,leaving:!0},at:s-o}),o++)}),o===0?this.leaving.filter(({placed:e})=>!n.has(e.row.key)):a}placeLeavingRows(e){let t=e=>`placed`in e&&!e.placed.leaving?e.index:-1;for(let{placed:n,at:r}of this.leaving){let i=e.findIndex(e=>t(e)===r),a=e.findIndex(e=>t(e)===r-1);if(i>=0)e.splice(i,0,{placed:n,index:r});else if(a>=0){let t=a+1;for(;t<e.length;t++){let n=e[t];if(!(`placed`in n)||!n.placed.leaving)break}e.splice(t,0,{placed:n,index:r})}}}foldLeavingRows(e){let t=new Set;for(let n of e.querySelectorAll(`[data-leaving]`)){let e=n.dataset.leaving;if(t.add(e),this.folding.has(n))continue;this.folding.add(n);let r=()=>{this.leaving=this.leaving.filter(({placed:t})=>t.row.key!==e),this.requestUpdate()};n.animate({height:`0px`,paddingBottom:`0px`,borderBottomWidth:`0px`,opacity:0},{duration:140,easing:`ease-in`,fill:`forwards`}).finished.then(r,r)}t.size<this.leaving.length&&(this.leaving=this.leaving.filter(({placed:e})=>t.has(e.row.key)))}renderHeaderCell(e,r){let i=v(e.labelKey),a=fr(e,Tn),o=this.sortKey===e.id,s=e.headerAlign??e.align,c=`${xn} ${Un[s]} ${wn[o?`sorted`:`other`]}`,l=On[s];return n`
      <div
        class="stats-table-header-cell ${bn} ${r>0?nr:``}"
        role="columnheader"
        aria-label=${e.isOrderable?t:i}
        data-column=${e.id}
        data-align=${s}
        ?data-rule=${r>0}
        aria-sort=${e.isOrderable?o?this.sortOrder===`asc`?`ascending`:`descending`:`none`:t}
        @pointerenter=${t=>{if(t.pointerType===`mouse`){let n=t.currentTarget;this.tip={column:e,anchor:n,hint:!0}}}}
        @pointerleave=${()=>this.hideMouseTip(e)}
        @contextmenu=${()=>this.hideMouseTip(e)}
      >
        ${e.isOrderable?n`<button
                type="button"
                class="${c} ${l.button} ${Cn}"
                aria-label=${i}
                aria-describedby=${this.tip?.column.id===e.id&&Ct[e.id]!==void 0?this.tooltipId():t}
                @mousedown=${e=>{e.preventDefault()}}
                @click=${()=>this.setSort(e.id)}
                @focus=${t=>{let n=t.currentTarget;n.matches(`:focus-visible`)&&(this.tip={column:e,anchor:n,hint:!1})}}
                @blur=${()=>this.hideTip(e)}
                @keydown=${P}
                @keyup=${P}
              >
                ${a}
                <of-icon
                  class="${En} ${l.chevron} ${kn[o?this.sortOrder:`none`]}"
                  name="chevron-right"
                  size=${Dn}
                ></of-icon>
              </button>`:n`<span class="${c} ${Sn}">${a}</span>`}
      </div>
    `}renderCell(e,r,i,a,o,s,c,l,u,d=[]){let f=e.id===`clan`&&i===``,p=f||e.value!==void 0&&e.id!==`playerType`&&a===0,m=o===`other`?Yn[e.id]??Xn:``;p&&(m=Zn);let h=e.id===`player`||e.id===`team`,g=l!==void 0;return n`
      <div
        class="stats-table-cell ${Hn} ${g?`relative`:``} ${Un[e.align]} ${Wn[e.id]??``} ${m} ${r>0?tr:``} ${r===0&&o===`me`?Fn:``}"
        role="cell"
        data-column=${e.id}
        data-align=${e.align}
        ?data-rule=${r>0}
        ?data-zero=${p}
      >
        ${h&&s!==void 0?n`<span
                class=${Kn}
                style="background: ${s}"
                aria-hidden="true"
                data-chip
              ></span>`:t}
        ${g?pr(l):t}
        ${e.id===`rank`?this.renderTrend(u):t}
        <span
          class="min-w-0 truncate"
          dir=${h?`auto`:t}
          title=${h?i:t}
          >${f?`–`:i}</span
        >${d.map(e=>this.renderMark(e))}
        ${h&&c!==void 0?this.renderAlive(c):t}
      </div>
    `}renderAlive({count:e,total:t}){let r=v(`leaderboard.players_alive`);return n`<span
      class="${qn} ${e===0?Zn:Jn}"
      title="${r} ${e}/${t}"
      data-alive
      ?data-zero=${e===0}
      ><span class="sr-only">${r} </span>${e}/${t}</span
    >`}renderMark(e){let{icon:t,tone:r,label:i}=Qn[e],a=v(i);return n`<span
      class="${$n} ${r}"
      role="img"
      aria-label=${a}
      title=${a}
      data-mark=${e}
      ><of-icon name=${t} size=${er}></of-icon
    ></span>`}renderTrend(e){if(e===void 0)return t;let r=v(an[e]);return n`<span
      class="${sr} ${cr[e]}"
      role="img"
      aria-label=${r}
      title=${r}
      data-trend=${e}
    ></span>`}renderRow(e,r,{row:i,position:a,leaving:o=!1},s,c,l){let u=i.pinned?`me`:i.emphasized?`mate`:`other`,d=r.some(e=>e.id===`troops`)?`troops`:`maxtroops`,f=!o&&s>=c.from&&s<c.to,p=f&&!i.pinned,m=p&&c.edge!==null,h=c.edge===`bottom`?c.from:c.to-1,g=f&&c.apart&&s===h?c.edge:null;return n`
      <div
        class="stats-table-row grid col-span-full ${An} ${f?Nn:Mn} ${jn[u]} ${f?`${In} ${Ln[s-c.from]} ${Rn[c.to-1-s]}`:``} ${m?zn:``} ${g===null?``:Vn[g]} ${i.onClick?`cursor-pointer ${m?Bn:Pn[u]}`:``} ${o?`overflow-hidden`:``}"
        style="grid-template-columns: subgrid; grid-column: 1 / -1;"
        role="row"
        aria-rowindex=${o?t:a+1}
        aria-hidden=${o?`true`:t}
        data-leaving=${o?i.key:t}
        translate="no"
        data-key=${i.key}
        ?data-me=${u===`me`}
        ?data-mate=${u===`mate`}
        ?data-near=${p}
        ?data-gap=${g!==null}
        @click=${i.onClick??t}
      >
        ${j(r,e=>e.id,(t,n)=>{let r=i.values.get(t.id)??0;return this.renderCell(t,n,o&&t.id===`rank`?``:t.cell({...i,position:a,value:r},e),r,u,i.color,i.alive,t.id===d?i.troopFill:void 0,l,t.id===`player`?i.marks:void 0)})}
        <div aria-hidden="true"></div>
      </div>
    `}render(){let e=this.game;if(!this.visible||e===null)return n``;let r=this.visibleColumns(),i=Math.max(0,Math.floor(this.scrollOffsetPx/this.rowHeightPx)-Yt),a=Math.min(this.rows.length,Math.ceil((this.scrollOffsetPx+this.viewportHeightPx)/this.rowHeightPx)+Yt),o=this.heldBlock(this.rows.findIndex(({row:e})=>e.pinned)),s=this.userSettings.leaderboardRows(),c=[],l=0,u=e=>{e>l&&c.push({spacer:(e-l)*this.rowHeightPx,from:l})},d=e=>{u(e),c.push({placed:this.rows[e],index:e}),l=e+1};for(let e=o.from;e<o.to;e++)e<i&&d(e);for(let e=i;e<a;e++)d(e);for(let e=o.from;e<o.to;e++)e>=a&&d(e);u(this.rows.length);let f=this.shownTrends(c);this.placeLeavingRows(c);let p=[...r.map(e=>e.width),`minmax(0px, max-content)`].join(` `),m=this.nameColumnWidth(r);return n`
      <div
        class="stats-table ${ln}"
        style=${m===null?t:`--stats-name-fit: ${m}px`}
        data-name-fit=${m??t}
      >
        <!-- The room a host leaves at the table's end for a button over the
             header row (--stats-end-track) is kept outside the sideways
             scroll: it stays at the visible end, over no column. -->
        <div
          class="overflow-x-auto me-(--stats-end-track) ${vn}"
          @contextmenu=${this.onContextMenu}
        >
          <div
            class="stats-table-content grid w-max min-w-full"
            style="grid-template-columns: ${p};"
            role="table"
            aria-label=${v(on[this.tableKind])}
            aria-rowcount=${this.rows.length+1}
          >
            <div
              class="stats-table-header grid col-span-full ${yn}"
              style="grid-template-columns: subgrid; grid-column: 1 / -1;"
              role="row"
              aria-rowindex="1"
            >
              ${j(r,e=>e.id,(e,t)=>this.renderHeaderCell(e,t))}
            </div>

            <div
              class=${ar}
              style="grid-template-columns: subgrid; grid-column: 1 / -1;"
              aria-hidden="true"
              data-sizer
            >
              ${r.map((e,t)=>n`<div
                    class="${or} ${t>0?tr:``}"
                  >
                    ${e.widest().map(e=>n`<span>${e}</span>`)}
                  </div>`)}
            </div>

            <div
              class="stats-table-scroll stats-rows grid col-span-full overflow-y-scroll overflow-x-hidden [overflow-anchor:none] ${vn} ${this.short?`[--stats-max-rows:5]`:``} ${s===null?``:Qt}"
              style="grid-template-columns: subgrid; grid-column: 1 / -1;${s===null?``:` --stats-rows: ${s};`}"
              data-rows=${s??t}
              role="rowgroup"
              @scroll=${this.onScroll}
              @pointerenter=${this.onListPointerMove}
              @pointermove=${this.onListPointerMove}
              @pointerleave=${this.onListPointerLeave}
            >
              ${j(c,e=>`spacer`in e?`spacer-${e.from}`:`${e.placed.leaving?`leaving`:`row`}-${e.placed.row.key}`,t=>`spacer`in t?n`<div
                        class="stats-table-spacer col-span-full"
                        style="height: ${t.spacer}px"
                        aria-hidden="true"
                      ></div>`:this.renderRow(e,r,t.placed,t.index,o,t.placed.leaving?void 0:f.get(t.placed.row.key)))}
            </div>
          </div>
        </div>
        <column-tooltip
          .column=${this.tip?.column??null}
          .anchor=${this.tip?.anchor??null}
          .hint=${this.tip?.hint??!1}
          .tooltipId=${this.tooltipId()}
        ></column-tooltip>
      </div>
    `}};y([w({type:Boolean})],K.prototype,`visible`,void 0),y([w({type:Boolean})],K.prototype,`short`,void 0),y([S()],K.prototype,`sortKey`,void 0),y([S()],K.prototype,`sortOrder`,void 0),y([S()],K.prototype,`scrollOffsetPx`,void 0),y([S()],K.prototype,`tip`,void 0);var mr=`group ms-auto grid h-6 shrink-0 self-start place-items-center rounded-md px-2 text-[11px] leading-4 tabular-nums text-white/70 cursor-copy select-all transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-aquarius`,hr=`col-start-1 row-start-1 transition-opacity duration-150 motion-reduce:transition-none group-data-copied:opacity-0`,gr=`col-start-1 row-start-1 inline-flex items-center gap-1 font-semibold text-aquarius opacity-0 group-data-copied:animate-hud-copied motion-reduce:group-data-copied:animate-hud-copied-swap`;function _r(e,t=``){return n`
    <button
      type="button"
      class="${mr} ${t}"
      data-game-id
      translate="no"
      title=${v(`common.click_to_copy`)}
      aria-label=${`${v(`help_modal.game_id_tooltip`)} ${e}`}
      @mousedown=${e=>{navigator.clipboard&&e.preventDefault()}}
      @click=${t=>{let n=t.currentTarget;navigator.clipboard?.writeText(e).then(()=>{n.toggleAttribute(`data-copied`,!0),n.nextElementSibling.textContent=v(`common.copied`)},()=>getSelection()?.selectAllChildren(n.firstElementChild))}}
      @animationend=${e=>{let t=e.currentTarget;t.removeAttribute(`data-copied`),t.nextElementSibling.textContent=``}}
      @keydown=${P}
      @keyup=${P}
    >
      <span class=${hr}>${e}</span>
      <span class=${gr}>
        <of-icon name="check" size="12"></of-icon>
        ${v(`common.copied`)}
      </span>
    </button>
    <span class="sr-only" role="status" data-game-id-status></span>
  `}var vr=`fixed left-(--menu-x) top-(--menu-y) z-9500 hud-modal rounded-xl p-1 flex flex-col w-max max-w-[calc(100vw/var(--hud-zoom,1)-1rem)] max-h-[calc(100dvh/var(--hud-zoom,1)-1rem)] text-white whitespace-nowrap animate-hud-rise motion-reduce:animate-none hud-sheet:inset-x-0 hud-sheet:top-auto hud-sheet:bottom-0 hud-sheet:w-auto hud-sheet:max-w-none hud-sheet:max-h-[calc(85dvh/var(--hud-zoom,1))] hud-sheet:rounded-b-none hud-sheet:pb-[calc(0.25rem+env(safe-area-inset-bottom))] hud-sheet:pl-[calc(0.25rem+env(safe-area-inset-left))] hud-sheet:pr-[calc(0.25rem+env(safe-area-inset-right))]`,yr=`fixed inset-0 z-9500 hidden bg-black/50 hud-sheet:block`,br=`flex shrink-0 items-center gap-2 ps-2`,xr=`min-h-0 overflow-y-auto overscroll-contain`,Sr=`not-first:mt-1 not-first:border-t not-first:border-white/12`,Cr=`px-2 pt-2 pb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-aquarius`,wr=`grid grid-cols-[repeat(2,minmax(0,auto))] gap-x-1 hud-sheet:flex hud-sheet:flex-wrap hud-sheet:landscape:block hud-sheet:landscape:columns-3`,Tr=`flex min-w-0 flex-col hud-sheet:grow hud-sheet:basis-0 hud-sheet:min-w-min hud-sheet:landscape:break-inside-avoid`,Er=`col-span-2 grid grid-cols-subgrid hud-sheet:flex hud-sheet:w-full hud-sheet:flex-wrap hud-sheet:gap-x-1 hud-sheet:[&>label]:grow hud-sheet:[&>label]:basis-0 hud-sheet:[&>label]:min-w-min hud-sheet:landscape:break-inside-avoid`,Dr=`col-span-full px-2 pt-1.5 pb-0.5 text-[11px] leading-4 font-semibold uppercase tracking-[0.08em] text-white/45 hud-sheet:w-full`,Or=`relative flex h-7 cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] text-white/70 transition-colors hover:bg-white/10 active:bg-white/15 has-checked:text-white has-disabled:cursor-default has-disabled:opacity-60 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-aquarius hud-sheet:h-auto hud-sheet:min-h-9 hud-sheet:py-1 hud-sheet:landscape:min-h-8`,q=`flex w-8 shrink-0 items-center justify-end`,J=16,kr=`min-w-0 flex-1 truncate hud-sheet:whitespace-normal`,Ar=`ms-2 shrink-0 text-aquarius invisible peer-checked:visible`,jr=`col-span-2 flex min-w-0 flex-col hud-sheet:w-full hud-sheet:landscape:break-inside-avoid`,Mr=`flex h-7 items-center gap-2 rounded-lg px-2 text-[13px] text-white hud-sheet:h-auto hud-sheet:min-h-9 hud-sheet:py-1 hud-sheet:landscape:min-h-8`,Nr=`ms-auto flex shrink-0 items-center`,Pr=`grid size-6 hud-sheet:size-9 place-items-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white active:bg-white/15 disabled:pointer-events-none disabled:opacity-35`,Fr=`min-w-10 rounded-sm px-1 text-center font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-aquarius`,Ir=`ms-2 shrink-0`,Y=[null,...Array.from({length:8},(e,t)=>3+t)],Lr=`mt-1 hidden max-sm:side-bar:flex shrink-0 items-center gap-2 border-t border-white/12 pt-1 ps-2`,Rr=`text-[11px] text-white/55`,X=8,zr=[[{title:`leaderboard.group_identity`,columns:[`clan`,`playerType`]}],[{title:`leaderboard.group_economy`,columns:[`tiles`,`gold`,`goldIncomePerMin`,`shipTradeGoldPerMin`,`piracyGoldPerMin`,`trainTradeGoldPerMin`]},{title:`leaderboard.group_units`,columns:[`cities`,`ports`,`factories`,`silos`,`sams`,`warships`]}],[{title:`leaderboard.group_military`,columns:[`troops`,`maxtroops`]}],[{title:`leaderboard.group_diplomacy`,columns:[`allies`,`betrayals`]}]],Br=new Set(zr.flat().flatMap(e=>e.columns)),Z=class extends C{constructor(...e){super(...e),this.tables=[],this.gameId=``,this.open=!1,this.anchor=null,this.menuButton=null,this.returnFocus=null,this.returnRow=null,this.closedByHeaderPress=!1,this.portal=null,this.menuResize=typeof ResizeObserver>`u`?null:new ResizeObserver(([e])=>{this.anchor!==null&&this.place(e.target,this.anchor)}),this.userSettings=new ae,this.onDocumentPointerDown=e=>{this.closedByHeaderPress=!1;let t=e.target;if(!this.open||this.portal?.contains(t))return;let n=t instanceof Element?t:null;if(n?.closest(`[data-column-menu-button]`))return;let r=n!==null&&n.closest(`.stats-table-header`)!==null;if(e.button===2&&r){e.preventDefault();return}this.closedByHeaderPress=r,this.close()},this.onDocumentPointerUp=()=>{this.closedByHeaderPress=!1},this.onFocusOut=e=>{let t=e.relatedTarget;this.open&&!(t instanceof Node&&this.portal?.contains(t))&&this.close()},this.onKeyDown=e=>{e.key===`Escape`&&(e.stopPropagation(),this.closeAndReturnFocus())},this.onViewportChange=e=>{let t=e.target;this.open&&!(t instanceof Node&&this.portal?.contains(t))&&this.renderPortal()},this.onRowsKeyDown=e=>{let t=this.rowStep(),n={ArrowUp:t+1,ArrowRight:t+1,ArrowDown:t-1,ArrowLeft:t-1,Home:0,End:Y.length-1}[e.key];n!==void 0&&(e.preventDefault(),e.stopPropagation(),this.setRowStep(n))}}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),document.addEventListener(`pointerdown`,this.onDocumentPointerDown,!0),document.addEventListener(`pointerup`,this.onDocumentPointerUp,!0),document.addEventListener(`pointercancel`,this.onDocumentPointerUp,!0),window.addEventListener(`resize`,this.onViewportChange),window.addEventListener(`scroll`,this.onViewportChange,!0)}disconnectedCallback(){document.removeEventListener(`pointerdown`,this.onDocumentPointerDown,!0),document.removeEventListener(`pointerup`,this.onDocumentPointerUp,!0),document.removeEventListener(`pointercancel`,this.onDocumentPointerUp,!0),window.removeEventListener(`resize`,this.onViewportChange),window.removeEventListener(`scroll`,this.onViewportChange,!0),this.close(),this.removePortal(),super.disconnectedCallback()}updated(e){this.renderPortal(),e.has(`open`)&&this.open&&this.portal?.querySelector(this.returnFocus===null?`[data-column-menu]`:this.returnRow===null?`[data-rows-value], input:enabled`:`[data-column-section] input:enabled`)?.focus()}openFrom(e){if(this.open){this.closeAndReturnFocus();return}this.show(e,e)}toggleAt(e,t,n=null){if(this.closedByHeaderPress){this.closedByHeaderPress=!1;return}if(this.open){this.close();return}this.show({x:e,y:t},n)}show(e,t){let n=document.activeElement;this.returnFocus=n instanceof HTMLElement&&n.matches(`:focus-visible`)&&t!==null&&t.contains(n)?n:null,this.returnRow=this.returnFocus?.closest(`.stats-table-header`)??null,this.anchor=e,this.menuButton=this.getRootNode().querySelector(`[data-column-menu-button]`),this.menuButton?.setAttribute(`aria-expanded`,`true`),this.open=!0}close(){this.menuButton?.setAttribute(`aria-expanded`,`false`),this.menuButton=null,this.anchor=null,this.returnFocus=null,this.returnRow=null,this.open=!1}closeAndReturnFocus(){let e=this.focusToReturn();this.close(),e?.focus()}focusToReturn(){let e=this.returnFocus;return e===null||e.isConnected?e:(this.returnRow?.isConnected?this.returnRow:null)?.querySelector(`button`)??this.menuButton}toggle(e,t){let n=this.userSettings.statsColumns(e),r=n.includes(t);if(r&&n.length===1)return;let i=Ft(e).map(e=>e.id).filter(e=>e===t?!r:n.includes(e));this.userSettings.setStatsColumns(e,i),this.changed()}changed(){this.requestUpdate(),this.dispatchEvent(new Event(`columns-changed`,{bubbles:!0,composed:!0}))}rowStep(){return Y.indexOf(this.userSettings.leaderboardRows())}setRowStep(e){let t=Math.max(0,Math.min(Y.length-1,e));t!==this.rowStep()&&(this.userSettings.setLeaderboardRows(Y[t]),this.changed())}keepSpaceForGame(e){e.target.matches(`:focus-visible`)||this.portal?.querySelector(`[data-column-menu]`)?.focus()}renderRowSettings(){let e=v(`leaderboard.group_rows`),r=v(`leaderboard.rows`),i=v(`leaderboard.fewer_rows`),a=v(`leaderboard.more_rows`),o=v(`leaderboard.show_neighbours`),s=this.rowStep(),c=Y[s],l=c===null?v(`leaderboard.rows_auto`):`${c}`,u=this.userSettings.leaderboardNeighbours();return n`
      <div class=${Sr} role="group" aria-label=${e} data-row-settings>
        <div class=${wr}>
          <div class=${jr}>
            <div class=${Dr} aria-hidden="true">${e}</div>
            <div class=${Mr} data-rows-setting>
              <span class=${q} aria-hidden="true">
                <of-icon name="leaderboard" size=${J}></of-icon>
              </span>
              <span class=${kr} id="leaderboard-rows-label">${r}</span>
              <span class=${Nr}>
                <button
                  type="button"
                  class=${Pr}
                  tabindex="-1"
                  aria-label=${i}
                  title=${i}
                  ?disabled=${s===0}
                  data-rows-step="-1"
                  @mousedown=${e=>e.preventDefault()}
                  @click=${()=>this.setRowStep(s-1)}
                >
                  <of-icon name="minus" size="14"></of-icon>
                </button>
                <span
                  class=${Fr}
                  role="spinbutton"
                  tabindex="0"
                  aria-labelledby="leaderboard-rows-label"
                  aria-valuemin=${3}
                  aria-valuemax=${10}
                  aria-valuenow=${c??t}
                  aria-valuetext=${l}
                  data-rows-value=${c??`auto`}
                  @keydown=${this.onRowsKeyDown}
                  >${l}</span
                >
                <button
                  type="button"
                  class=${Pr}
                  tabindex="-1"
                  aria-label=${a}
                  title=${a}
                  ?disabled=${s===Y.length-1}
                  data-rows-step="1"
                  @mousedown=${e=>e.preventDefault()}
                  @click=${()=>this.setRowStep(s+1)}
                >
                  <of-icon name="plus" size="14"></of-icon>
                </button>
              </span>
            </div>
            <label class=${Or} data-neighbours-setting>
              <input
                type="checkbox"
                role="switch"
                class="peer sr-only"
                .checked=${u}
                @change=${e=>{this.userSettings.setLeaderboardNeighbours(!u),this.changed(),this.keepSpaceForGame(e)}}
              />
              <span class=${q} aria-hidden="true">
                <of-icon name="focus" size=${J}></of-icon>
              </span>
              <span class=${kr} title=${o}>${o}</span>
              <span class=${Ir} aria-hidden="true"
                >${ye(u)}</span
              >
            </label>
          </div>
        </div>
      </div>
    `}renderSection(e){let r=this.userSettings.statsColumns(e),i=Ft(e).filter(e=>e.isHideable),a=v(on[e]),o=zr.map((e,t)=>e.map((e,n)=>({title:e.title,columns:i.filter(r=>e.columns.includes(r.id)||t===0&&n===0&&!Br.has(r.id))})).filter(e=>e.columns.length>0)).filter(e=>e.length>0);return n`
      <div
        class=${Sr}
        role="group"
        aria-label=${a}
        data-column-section=${e}
      >
        ${this.tables.length>1?n`<div class=${Cr} aria-hidden="true">${a}</div>`:t}
        <div class=${wr}>
          ${o.map(t=>t.map(n=>this.renderGroup(e,n,r,t.length===1)))}
        </div>
      </div>
    `}renderGroup(e,t,r,i){let a=v(t.title);return n`
      <div class=${i?Er:Tr} role="group" aria-label=${a}>
        <div class=${Dr} aria-hidden="true">${a}</div>
        ${t.columns.map(t=>this.renderItem(e,t,r))}
      </div>
    `}renderItem(e,t,r){let i=r.includes(t.id),a=v(t.labelKey);return n`
      <label class=${Or} data-column=${t.id}>
        <input
          type="checkbox"
          class="peer sr-only"
          .checked=${i}
          ?disabled=${i&&r.length===1}
          @change=${n=>{this.toggle(e,t.id),this.keepSpaceForGame(n)}}
        />
        <span class=${q} aria-hidden="true">
          ${t.menuIcon===void 0?fr(t,J):n`<of-icon
                  name=${t.menuIcon}
                  size=${J}
                ></of-icon>`}
        </span>
        <span class=${kr} title=${a}>${a}</span>
        <of-icon class=${Ar} name="check" size="14"></of-icon>
      </label>
    `}renderPortal(){let e=this.anchor;if(!this.open||e===null||!this.isConnected){this.removePortal();return}this.portal===null&&(this.portal=document.createElement(`div`),this.portal.className=`column-picker-portal`,document.body.appendChild(this.portal));let r=v(`leaderboard.settings`),i=v(`common.close`);l(n`
        <!--
          Closed once the press ends, not as it starts: gone any sooner, the
          release and a right-click's context menu would land on the map.
          Until then the press keeps focus in the menu.
        -->
        <div
          class=${yr}
          data-column-scrim
          @pointerdown=${e=>e.preventDefault()}
          @click=${()=>this.close()}
          @contextmenu=${e=>{e.preventDefault(),this.close()}}
        ></div>
        <div
          class="column-picker-popover ${vr}"
          role="dialog"
          aria-label=${r}
          tabindex="-1"
          data-column-menu
          @keydown=${this.onKeyDown}
          @focusout=${this.onFocusOut}
        >
          <div class=${br}>
            <span class="${k} hud-caps">${r}</span>
            <button
              type="button"
              class="${Ce} ms-auto"
              aria-label=${i}
              title=${i}
              @mousedown=${e=>e.preventDefault()}
              @keydown=${P}
              @keyup=${P}
              @click=${()=>this.closeAndReturnFocus()}
            >
              <of-icon name="close" size="14"></of-icon>
            </button>
          </div>
          <div class=${xr}>
            ${this.renderRowSettings()}
            <!--
              Keyed: the player table opens above the team table when the
              spawn phase ends, and a focused box must stay its table's.
            -->
            ${j(this.tables,e=>e,e=>this.renderSection(e))}
          </div>
          ${this.gameId?n`
                  <div class=${Lr} data-menu-game-id>
                    <span class=${Rr} aria-hidden="true">
                      ${v(`help_modal.game_id_tooltip`)}
                    </span>
                    ${_r(this.gameId)}
                  </div>
                `:t}
        </div>
      `,this.portal);let a=this.portal.lastElementChild;oe(this.portal,this.parentElement),this.place(a,e),this.menuResize?.observe(a)}place(e,t){let{width:n,height:r}=e.getBoundingClientRect(),i,a,o;if(t instanceof HTMLElement){let e=t.getBoundingClientRect();i=e.left,a=e.bottom+4,o=e.top-4-r}else i=t.x,a=t.y,o=t.y-r;let s=window.innerWidth-X-n,c=window.innerHeight-X-r,l=a>c&&o>=X?o:a,u=e.currentCSSZoom??1,d=Math.max(X,Math.min(i,s))/u,f=Math.max(X,Math.min(l,c))/u;e.style.setProperty(`--menu-x`,`${d}px`),e.style.setProperty(`--menu-y`,`${f}px`)}removePortal(){this.menuResize?.disconnect(),this.portal?.remove(),this.portal=null}render(){return null}};y([w({attribute:!1})],Z.prototype,`tables`,void 0),y([w({attribute:!1})],Z.prototype,`gameId`,void 0),y([S()],Z.prototype,`open`,void 0),Z=y([_(`column-picker`)],Z);var Vr=class extends K{constructor(...e){super(...e),this.eventBus=null,this.tableKind=`player`}refresh(){this.game!==null&&It(this.game),super.refresh()}buildRows(e,t){let n=e.myPlayer(),r=new Set((n?.incomingAttacks()??[]).filter(e=>!e.retreating).map(e=>e.attackerID)),i=t.some(e=>e.id===`troops`||e.id===`maxtroops`);return e.playerViews().filter(e=>e.isAlive()).map(a=>{let o=Lt(a,e,t);return{key:a.id(),name:a.name(),clanTag:a.clanTag(),color:a.territoryColor().toRgbString(),values:o,emphasized:n!==null&&(a===n||a.isOnSameTeam(n)),pinned:a===n,marks:this.marks(a,n,r),troopFill:i?this.troopFill(a,e,o):void 0,onClick:()=>{this.eventBus!==null&&this.eventBus.emit(new be(a))}}})}troopFill(e,t,n){let r=n.get(`troops`)??e.troops(),i=n.get(`maxtroops`)??t.config().maxTroops(e);return Math.min(1,r/Math.max(i,1))}marks(e,t,n){if(e===t)return[];let r=[];return n.has(e.smallID())&&r.push(`attack`),e.isTraitor()&&r.push(`traitor`),t?.isAlive()&&(e.isAlliedWith(t)?r.push(`ally`):e.hasEmbargoAgainst(t)&&r.push(`embargo`)),e.isDisconnected()&&r.push(`offline`),r.slice(0,2)}};Vr=y([_(`player-stats`)],Vr);var Hr=`flex min-h-12 w-full items-center gap-3 rounded-lg px-2 py-1 text-start transition-colors disabled:opacity-60 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-aquarius`,Q=`${Hr} text-white hover:bg-white/6 active:bg-white/10`,Ur=`${Hr} text-red-400 hover:bg-red-500/15 active:bg-red-500/25`,Wr=class{constructor(e=!0,t=!1,n=!1){this.isVisible=e,this.shouldPause=t,this.isPaused=n}},$=class extends C{constructor(...e){super(...e),this.isVisible=!1,this.alternateView=!1,this.shouldPause=!1,this.wasPausedWhenOpened=!1,this.gameConfig=null,this.mapNationCount=null,this.game=null,this.saveStatus=null,this.isDesktopQuery=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(min-width: 640px)`):null,this.handleMediaChange=()=>{this.isAnimating=!1;let e=this.renderRoot?.querySelector(`details[data-game-modifiers]`);if(e){e.classList.remove(`is-closing`),e.open=this.isDesktop;let t=e.querySelector(`.details-grid-wrapper`);t&&(t.style.transition=`none`,t.style.gridTemplateRows=``,t.offsetHeight,t.style.transition=``)}this.requestUpdate()},this.handleOutsideClick=e=>{this.isVisible&&this.modalOverlay&&e.target===this.modalOverlay&&this.closeModal()},this.handleKeyDown=e=>{this.isVisible&&e.key===`Escape`&&this.closeModal()},this.isAnimating=!1,this.onSummaryClick=e=>{let t=e.currentTarget?.closest(`details`);if(!t||this.isAnimating){e.preventDefault();return}!t.open||x()||(e.preventDefault(),this.isAnimating=!0,t.classList.add(`is-closing`))},this.onTransitionEnd=e=>{if(e.propertyName!==`grid-template-rows`)return;let t=e.currentTarget.closest(`details`);t?.classList.contains(`is-closing`)&&(t.classList.remove(`is-closing`),t.open=this.isDesktop),this.isAnimating=!1}}init(){this.eventBus.on(O,e=>{this.alternateView=e.alternateView,this.requestUpdate()}),this.eventBus.on(Wr,e=>{this.isVisible=e.isVisible,this.shouldPause=e.shouldPause,this.wasPausedWhenOpened=e.isPaused,this.saveStatus!==`saving`&&(this.saveStatus=null),this.pauseGame(!0)})}get isDesktop(){return this.isDesktopQuery?.matches??!0}createRenderRoot(){return this}connectedCallback(){super.connectedCallback(),window.addEventListener(`click`,this.handleOutsideClick,!0),window.addEventListener(`keydown`,this.handleKeyDown),this.isDesktopQuery?.addEventListener(`change`,this.handleMediaChange)}disconnectedCallback(){window.removeEventListener(`click`,this.handleOutsideClick,!0),window.removeEventListener(`keydown`,this.handleKeyDown),this.isDesktopQuery?.removeEventListener(`change`,this.handleMediaChange),super.disconnectedCallback()}get open(){return this.isVisible}openModal(){this.isVisible=!0,this.requestUpdate()}closeModal({keepPause:e=!1}={}){this.isVisible=!1,this.requestUpdate(),e||this.pauseGame(!1)}pauseGame(e){e?s.gameplayStop():this.wasPausedWhenOpened||s.gameplayStart(),this.shouldPause&&!this.wasPausedWhenOpened&&this.eventBus.emit(new Te(e))}onTerrainButtonClick(){this.alternateView=!this.alternateView,this.eventBus.emit(new O(this.alternateView)),this.requestUpdate()}onOpenSettingsButtonClick(){let e=document.getElementById(`game-settings`);if(e===null||typeof e.open!=`function`){console.warn(`In-game settings modal (#game-settings) not found`);return}this.closeModal({keepPause:!0}),e.open({tab:`gameplay`,onReturn:()=>this.openModal()})}onRenderDebugGuiButtonClick(){this.eventBus.emit(new Ee),this.closeModal()}onOpenGraphicsButtonClick(){document.getElementById(`game-settings`)?.openGraphicsPanel(()=>this.openModal())&&this.closeModal({keepPause:!0})}canSave(){let e=this.game;return e!==null&&e.config().gameConfig().gameType===ie.Singleplayer&&e.config().gameConfig().tutorial!==!0&&e.config().gameConfig().gameMap!==`Custom`&&!e.config().isReplay()&&ee(_e()?.response??!1)}async onSaveButtonClick(){let e=this.game;if(!(e===null||this.saveStatus===`saving`)){this.saveStatus=`saving`;try{let t=await e.worker.snapshot(re.gitCommit()),n=e.config().gameConfig().gameMap,i=await Ae(t,{name:Gr(r(n)??n,new Date),map:n,tick:e.ticks()});this.saveStatus=typeof i==`string`?i:`saved`}catch(e){console.warn(`Failed to save the game`,e),this.saveStatus=`request_failed`}}}renderSaveRow(){if(!this.canSave())return null;let e=this.saveStatus,t=v(e===null?`saved_games.save_desc`:`saved_games.save_status.${e}`);return n`
      <button
        class=${Q}
        data-save-game
        ?disabled=${e===`saving`}
        @click="${this.onSaveButtonClick}"
      >
        <of-icon name="save" size="20" class="text-white/70"></of-icon>
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="text-sm font-semibold">
            ${v(`saved_games.save_label`)}
          </div>
          <div
            class="text-xs text-white/55"
            data-save-status
            aria-live="polite"
          >
            ${t}
          </div>
        </div>
      </button>
    `}onExitButtonClick(){ve()}renderHeaderBadges(){let t=this.gameConfig??this.game?.config().gameConfig()??null;if(t===null)return null;let r=this.visibleAt;return n`
      <div
        class="flex flex-wrap items-center gap-2 px-2 pt-1"
        data-header-badges
      >
        <span class="border rounded-md ${d}"
          >${c(t)}</span
        >
        <span class="border rounded-md ${u}"
          >${e(t.gameType,r)}</span
        >
      </div>
    `}getModifierData(){let e=this.gameConfig??this.game?.config().gameConfig()??null;if(e===null)return{c:null,settings:[],cheats:[],hasModifiers:!1,isSplitView:!1};let t=fe(e,this.mapNationCount),n=(e.disabledUnits?.length??0)>0,r=pe(e),i=r.length>0;return{c:e,settings:t,cheats:r,hasModifiers:t.length>0||n||i,isSplitView:n||i||t.length>=5}}renderMobileSummary(e){return n`
      <summary
        @click=${this.onSummaryClick}
        class="flex cursor-pointer list-none items-center justify-between px-2 py-1 select-none ${k} hover:text-white [&::-webkit-details-marker]:hidden sm:hidden"
      >
        <div class="flex items-center gap-2">
          <span>${v(`user_setting.modifiers`)}</span>
          <span
            class="rounded-full border border-white/10 bg-white/6 px-2 py-0.5 text-[10px] font-bold tracking-normal text-white/70"
          >
            ${e}
          </span>
        </div>
        <svg
          class="size-3.5 shrink-0 text-white/55 transition-transform duration-120 group-open:-rotate-90 group-[.is-closing]:rotate-0"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fill-rule="evenodd"
            d="M9.78 12.78a.75.75 0 0 1-1.06 0L4.47 8.53a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 1.06L6.06 8l3.72 3.72a.75.75 0 0 1 0 1.06Z"
            clip-rule="evenodd"
          />
        </svg>
      </summary>
    `}renderAccordionStyles(){return n`
      <style>
        @media (max-width: 639px) {
          details[data-game-modifiers] > .details-grid-wrapper {
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows 0.16s ease-out;
          }

          details[data-game-modifiers][open] > .details-grid-wrapper {
            grid-template-rows: 1fr;
          }

          details[data-game-modifiers].is-closing > .details-grid-wrapper {
            grid-template-rows: 0fr;
          }

          details[data-game-modifiers]
            > .details-grid-wrapper
            > .details-grid-inner {
            overflow: hidden;
          }
        }

        @media (min-width: 640px) {
          details[data-game-modifiers] > .details-grid-wrapper {
            display: block;
          }
        }

        :where(:root.reduce-motion)
          details[data-game-modifiers]
          > .details-grid-wrapper {
          transition: none !important;
        }
      </style>
    `}renderModifierContent(e,t,r){let i=v(`public_lobby.custom_default_settings`);return n`
      <div class="flex flex-col gap-3 ${r?``:`pt-2 sm:pt-0`}">
        <div>
          <div
            class="${r?``:`hidden sm:block `}mb-1 px-2 ${k}"
          >
            ${v(`user_setting.modifiers`)}
          </div>
          ${t.length>0?n`<div
                  class="flex flex-wrap gap-1.5 px-2"
                  data-modifier-tags
                >
                  ${t.map(e=>n`<span class=${ue}
                        >${ce(e)}</span
                      >`)}
                </div>`:n`<div
                  class="px-2 text-sm text-white/70"
                  data-standard-settings
                >
                  ${i}
                </div>`}
        </div>
        ${f(e,`px-2`,`flat`)}
        ${ne(e,`px-2`,`flat`)}
      </div>
    `}renderModifiers(){let{c:e,settings:t,cheats:r,hasModifiers:i,isSplitView:a}=this.getModifierData();if(!i||e===null)return null;if(!a)return n`
        <div data-game-modifiers>
          ${this.renderModifierContent(e,t,!0)}
        </div>
      `;let o=t.length+(e.disabledUnits?.length??0)+r.length;return n`
      ${this.renderAccordionStyles()}
      <details class="group" data-game-modifiers ?open=${this.isDesktop}>
        ${this.renderMobileSummary(o)}
        <div
          class="details-grid-wrapper"
          @transitionend=${this.onTransitionEnd}
          @transitioncancel=${this.onTransitionEnd}
        >
          <div class="details-grid-inner">
            ${this.renderModifierContent(e,t,!1)}
          </div>
        </div>
      </details>
    `}renderGameInfo(e){let t=this.renderHeaderBadges(),r=this.renderModifiers();return t===null&&r===null?null:n`
      <div
        class="mt-2 flex flex-col gap-3 border-t border-white/10 pt-2 ${e?`sm:col-start-1 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:border-t-0 sm:border-e sm:pe-6 sm:pt-0`:``}"
      >
        ${t} ${r}
      </div>
    `}renderTopActions(){return n`
      ${this.renderSaveRow()}

      <button
        type="button"
        data-open-graphics
        class=${Q}
        @click=${this.onOpenGraphicsButtonClick}
      >
        <of-icon name="graphics" size="20" class="text-white/70"></of-icon>
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="text-sm font-semibold">
            ${v(`user_setting.tab_graphics`)}
          </div>
        </div>
        <of-icon
          name="chevron-right"
          size="16"
          class="text-white/55 rtl:-scale-x-100"
        ></of-icon>
      </button>

      <button
        class=${Q}
        data-open-settings
        @click="${this.onOpenSettingsButtonClick}"
      >
        <of-icon name="settings" size="20" class="text-white/70"></of-icon>
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="text-sm font-semibold">
            ${v(`user_setting.open_settings_label`)}
          </div>
          <div class="text-xs text-white/55">
            ${v(`user_setting.open_settings_desc`)}
          </div>
        </div>
        <of-icon
          name="chevron-right"
          size="16"
          class="text-white/55 rtl:-scale-x-100"
        ></of-icon>
      </button>

      <button
        class=${Q}
        role="switch"
        aria-checked=${this.alternateView}
        data-toggle-terrain
        @click="${this.onTerrainButtonClick}"
      >
        <of-icon name="terrain" size="20" class="text-white/70"></of-icon>
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="text-sm font-semibold">
            ${v(`user_setting.toggle_terrain`)}
          </div>
          <div class="text-xs text-white/55">
            ${v(`user_setting.toggle_view_desc`)}
          </div>
        </div>
        ${ye(this.alternateView)}
      </button>
    `}renderBottomActions(){return n`
      <div class="mt-2 border-t border-white/10 pt-2">
        <div class="px-2 py-1 ${k}">
          ${v(`user_setting.development_only`)}
        </div>

        <button class=${Q} @click="${this.onRenderDebugGuiButtonClick}">
          <of-icon name="debug" size="20" class="text-white/70"></of-icon>
          <div class="flex min-w-0 flex-1 flex-col">
            <div class="text-sm font-semibold">
              ${v(`user_setting.render_debug_gui`)}
            </div>
            <div class="text-xs text-white/55">
              ${v(`user_setting.render_debug_gui_desc`)}
            </div>
          </div>
          <of-icon
            name="chevron-right"
            size="16"
            class="text-white/55 rtl:-scale-x-100"
          ></of-icon>
        </button>
      </div>

      <div class="mt-2 border-t border-white/10 pt-2">
        <button class=${Ur} @click="${this.onExitButtonClick}">
          <of-icon name="exit" size="20"></of-icon>
          <div class="flex min-w-0 flex-1 flex-col">
            <div class="text-sm font-semibold">
              ${v(`user_setting.exit_game_label`)}
            </div>
            <div class="text-xs text-white/55">
              ${v(`user_setting.exit_game_info`)}
            </div>
          </div>
        </button>
      </div>
    `}render(){if(!this.isVisible)return null;let{isSplitView:e}=this.getModifierData();return n`
      <div
        class="modal-overlay fixed inset-0 z-2000 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs"
        @contextmenu=${e=>e.preventDefault()}
      >
        <div
          class="hud-modal flex max-h-[calc(86dvh/var(--hud-zoom,1))] w-full ${e?`max-w-[420px] sm:max-w-3xl`:`max-w-[420px]`} flex-col overflow-hidden text-white animate-hud-rise motion-reduce:animate-none"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-menu-title"
        >
          ${xe({title:v(`user_setting.game_menu_title`),titleId:`settings-menu-title`,onClose:()=>this.closeModal()})}

          <div class="overflow-y-auto p-3">
            <div
              class="${e?`grid grid-cols-1 sm:grid-cols-[1fr_360px] sm:gap-x-6`:`flex flex-col`}"
            >
              <div
                class="flex flex-col ${e?`sm:col-start-2 sm:row-start-1`:``}"
              >
                ${this.renderTopActions()}
              </div>

              ${this.renderGameInfo(e)}

              <div
                class="flex flex-col ${e?`sm:col-start-2 sm:row-start-2`:``}"
              >
                ${this.renderBottomActions()}
              </div>
            </div>
          </div>
        </div>
      </div>
    `}};y([S()],$.prototype,`isVisible`,void 0),y([S()],$.prototype,`alternateView`,void 0),y([p(`.modal-overlay`)],$.prototype,`modalOverlay`,void 0),y([w({type:Boolean})],$.prototype,`shouldPause`,void 0),y([w({type:Boolean})],$.prototype,`wasPausedWhenOpened`,void 0),y([w({attribute:!1})],$.prototype,`gameConfig`,void 0),y([w({attribute:!1})],$.prototype,`mapNationCount`,void 0),y([w({type:Number})],$.prototype,`visibleAt`,void 0),y([w({attribute:!1})],$.prototype,`game`,void 0),y([S()],$.prototype,`saveStatus`,void 0),$=y([_(`settings-modal`)],$);function Gr(e,t){let n=e=>String(e).padStart(2,`0`),r=`${t.getFullYear()}-${n(t.getMonth()+1)}-${n(t.getDate())}`,i=`${n(t.getHours())}:${n(t.getMinutes())}`;return`${e.slice(0,47)} ${r} ${i}`}export{H as a,Be as c,P as d,Fe as f,je as g,Ne as h,K as i,ze as l,M as m,Wr as n,B as o,Pe as p,_r as r,Ve as s,$ as t,Re as u};