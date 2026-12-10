const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./WorkerClient-C6ItYzJ6.js","./index-Dqhk25Ub.js","./rolldown-runtime-BpQH8Ho1.js","./vendor-D71FA9ib.js","./index-DJxlAq9H.css","./ScenarioStart-TjulLbFP.js","./ScenariosApi-DYsP30fH.js","./BrowserGzip-eFMswVgo.js"])))=>i.map(i=>d[i]);
import{Co as e,Ei as t,Eo as n,Fu as r,Gc as i,Go as a,Io as o,Mi as s,Na as c,Nu as l,Oo as u,Ta as d,Ui as f,Wc as ee,Xn as te,Zn as p,ba as m,bo as h,ci as g,du as _,el as ne,fs as v,gi as y,go as b,gr as x,ho as re,hu as S,kc as C,ko as w,ku as T,mo as E,mu as D,os as O,pu as k,ts as ie,uu as A,vo as j,wa as M,wr as ae,xo as oe,yo as N,yr as se}from"./index-Dqhk25Ub.js";import{a as P,i as ce,n as le,r as ue,t as de}from"./SavedGamesApi-DfiMmYV0.js";import{m as fe,y as F}from"./ScenariosApi-DYsP30fH.js";import{a as I,o as pe,t as me}from"./ScenarioPicker-QZWQlp60.js";import{a as he,i as ge}from"./ScenarioPickerPanel-BV8o7i20.js";import{a as _e,c as L,i as ve,l as R,n as ye,o as z,r as B,s as V,t as be,u as H}from"./GameConfigHelpers-B9XElRXA.js";var U=/^[A-Za-z0-9_-]{1,64}$/;function W(e){let t=e.trim();if(U.test(t))return t;try{let e=new URL(t),n=new URLSearchParams(e.hash.slice(1)).get(`save`);return n!==null&&U.test(n)?n:null}catch{return null}}function xe(e){return`${ne.shareOrigin()}/#modal=single-player&save=${encodeURIComponent(e)}`}var G=class extends oe{constructor(...e){super(...e),this.signedIn=!1,this.sharedId=null,this.busy=!1,this.expanded=!1,this.saves=`loading`,this.shared=null,this.renamingId=null,this.renameValue=``,this.pendingId=null,this.rowError=null,this.codeValue=``,this.codeInvalid=!1}createRenderRoot(){return this}willUpdate(e){e.has(`signedIn`)&&e.get(`signedIn`)!==void 0&&this.refresh(),e.has(`sharedId`)&&(this.sharedId!==null&&this.expand(),this.loadShared())}expand(){this.expanded||(this.expanded=!0,this.refresh())}toggle(){this.expanded?this.expanded=!1:this.expand()}async refresh(){if(!this.signedIn||!this.expanded)return;this.saves=`loading`;let e=await ce();this.saves=e===!1?`error`:e}async loadShared(){let e=this.sharedId;if(e===null){this.shared=null;return}this.shared=`loading`;let t=await ue(e);this.sharedId===e&&(this.shared=t)}load(e,t){this.dispatchEvent(new CustomEvent(`load-saved-game`,{detail:{id:e,shared:t},bubbles:!0,composed:!0}))}openCode(e){e?.preventDefault();let t=W(this.codeValue);if(this.codeInvalid=t===null,t!==null){if(this.codeValue=``,t===this.sharedId){this.loadShared();return}this.dispatchEvent(new CustomEvent(`open-shared-save`,{detail:t,bubbles:!0,composed:!0}))}}async pasteCode(){try{this.codeValue=(await navigator.clipboard.readText()).trim(),this.codeInvalid=!1}catch(e){console.warn(`Failed to read clipboard contents: `,e)}}replace(e){Array.isArray(this.saves)&&(this.saves=this.saves.map(t=>t.id===e.id?e:t))}errorText(e,t){return v(e===`rejected`?t?`saved_games.error.name_not_shareable`:`saved_games.error.name_invalid`:e===`not_found`?`saved_games.error.not_found`:`saved_games.error.request_failed`)}async run(e,t,n){this.pendingId=e.id,this.rowError=null;try{let r=await t();return typeof r==`string`?(this.rowError={id:e.id,message:this.errorText(r,n)},!1):(this.replace(r),!0)}finally{this.pendingId=null}}async toggleShared(e){let t=!e.public;await this.run(e,()=>P(e.id,{public:t}),t)&&t&&await this.copyLink(e.id)}async copyLink(e){try{await o(xe(e)),O(v(`saved_games.link_copied`),`green`)}catch{O(v(`saved_games.error.copy_failed`),`red`)}}startRename(e){this.renamingId=e.id,this.renameValue=e.name,this.rowError=null}async submitRename(e){let t=this.renameValue.trim();if(t===``||t===e.name){this.renamingId=null;return}await this.run(e,()=>P(e.id,{name:t}),e.public)&&(this.renamingId=null)}async deleteSave(e){if(await re(v(`saved_games.delete_confirm`,{name:e.name}))){this.pendingId=e.id,this.rowError=null;try{let t=await de(e.id);if(t===!0||t===`not_found`){Array.isArray(this.saves)&&(this.saves=this.saves.filter(t=>t.id!==e.id));return}this.rowError={id:e.id,message:this.errorText(t,!1)}}finally{this.pendingId=null}}}details(e){return[a(e.map)??e.map,ie(e.tick/10),new Date(e.createdAt).toLocaleDateString()].join(` · `)}button(e,t,r={}){return n`<button
      type="button"
      class="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${r.primary?`bg-blue-600 hover:bg-blue-500 text-white`:`bg-white/5 hover:bg-white/10 text-white/80 border border-white/10`}"
      data-action=${r.attr??``}
      ?disabled=${r.disabled??!1}
      @click=${t}
    >
      ${e}
    </button>`}renderCodeForm(){return n`<form class="flex flex-col gap-1" @submit=${this.openCode}>
      <div class="flex gap-2">
        <input
          type="text"
          class="flex-1 min-w-0 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
          placeholder=${v(`saved_games.code_placeholder`)}
          aria-label=${v(`saved_games.code_placeholder`)}
          data-save-code
          aria-invalid=${this.codeInvalid?`true`:`false`}
          aria-errormessage=${this.codeInvalid?`saved-game-code-error`:e}
          .value=${this.codeValue}
          @input=${e=>{this.codeValue=e.target.value,this.codeInvalid=!1}}
        />
        ${this.button(v(`common.paste`),()=>void this.pasteCode(),{attr:`paste-code`})}
        ${this.button(v(`saved_games.open`),()=>this.openCode(),{primary:!0,disabled:this.codeValue.trim()===``,attr:`open-code`})}
      </div>
      ${this.codeInvalid?n`<div
              id="saved-game-code-error"
              class="text-xs text-red-400"
              data-code-error
            >
              ${v(`saved_games.error.code_invalid`)}
            </div>`:null}
    </form>`}renderShared(){let e=this.shared;if(e===null)return null;let t;return t=e===`loading`?n`<div class="text-sm text-white/50">
        ${v(`saved_games.loading`)}
      </div>`:typeof e==`string`?n`<div class="text-sm text-red-400" data-shared-error>
        ${v(e===`not_found`?`saved_games.error.shared_not_found`:`saved_games.error.request_failed`)}
      </div>`:n`<div class="flex items-center gap-3">
        <div class="flex-1 min-w-0">
          <div class="font-semibold text-white truncate">${e.name}</div>
          <div class="text-xs text-white/50">${this.details(e)}</div>
        </div>
        ${this.button(v(`saved_games.play`),()=>this.load(e.id,!0),{primary:!0,disabled:this.busy,attr:`play-shared`})}
      </div>`,n`<div
      class="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4"
      data-shared-save
    >
      <div
        class="mb-2 text-[11px] font-bold uppercase tracking-wider text-blue-300/80"
      >
        ${v(`saved_games.shared_title`)}
      </div>
      ${t}
    </div>`}renderRow(e){let t=this.pendingId===e.id,r=this.renamingId===e.id,i=this.rowError?.id===e.id?this.rowError.message:null;return n`<li
      class="flex flex-col gap-2 rounded-lg bg-white/5 border border-white/10 p-3"
      data-save-id=${e.id}
    >
      <div class="flex items-center gap-3">
        <div class="flex-1 min-w-0">
          ${r?n`<input
                  class="w-full rounded-md bg-black/30 border border-white/20 px-2 py-1 text-sm text-white"
                  maxlength="64"
                  aria-label=${v(`saved_games.rename`)}
                  .value=${this.renameValue}
                  @input=${e=>this.renameValue=e.target.value}
                  @keydown=${t=>{t.key===`Enter`&&this.submitRename(e),t.key===`Escape`&&(t.stopPropagation(),this.renamingId=null)}}
                />`:n`<div class="flex items-center gap-2">
                  <span class="font-semibold text-white truncate"
                    >${e.name}</span
                  >
                  ${e.public?n`<span
                          class="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-green-500/20 text-green-300"
                          >${v(`saved_games.shared_badge`)}</span
                        >`:null}
                </div>`}
          <div class="text-xs text-white/50">${this.details(e)}</div>
        </div>
        ${this.button(v(`saved_games.play`),()=>this.load(e.id,!1),{primary:!0,disabled:this.busy||t,attr:`play`})}
      </div>
      <div class="flex flex-wrap gap-2">
        ${r?n`${this.button(v(`saved_games.rename_save`),()=>void this.submitRename(e),{disabled:t,attr:`rename-save`})}
              ${this.button(v(`common.cancel`),()=>this.renamingId=null,{disabled:t})}`:this.button(v(`saved_games.rename`),()=>this.startRename(e),{disabled:t,attr:`rename`})}
        ${this.button(v(e.public?`saved_games.unshare`:`saved_games.share`),()=>void this.toggleShared(e),{disabled:t,attr:`toggle-share`})}
        ${e.public?this.button(v(`saved_games.copy_link`),()=>void this.copyLink(e.id),{attr:`copy-link`}):null}
        ${this.button(v(`saved_games.delete`),()=>void this.deleteSave(e),{disabled:t,attr:`delete`})}
      </div>
      ${i===null?null:n`<div class="text-xs text-red-400" data-row-error>
              ${i}
            </div>`}
    </li>`}renderOwn(){if(!this.signedIn)return null;let e=this.saves,t;return t=e===`loading`?n`<div class="text-sm text-white/50">
        ${v(`saved_games.loading`)}
      </div>`:e===`error`?n`<div class="text-sm text-red-400">
        ${v(`saved_games.error.list_failed`)}
      </div>`:e.length===0?n`<div class="text-sm text-white/50" data-saves-empty>
        ${v(`saved_games.empty`)}
      </div>`:n`<ul class="flex flex-col gap-2">
        ${e.map(e=>this.renderRow(e))}
      </ul>`,n`<div data-own-saves>${t}</div>`}render(){let e=this.expanded;return n`<div class="w-full">
      <button
        type="button"
        aria-expanded=${e}
        data-saved-games-toggle
        @click=${this.toggle}
        class="w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-bold text-white uppercase tracking-wider transition-all duration-200 active:scale-[0.99] ${e?`bg-malibu-blue/20 border-malibu-blue/50`:`bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20`}"
      >
        <svg
          class="w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${e?`rotate-90`:``}"
          viewBox="0 0 12 12"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M4 2l5 4-5 4z" />
        </svg>
        ${v(`saved_games.title`)}
      </button>
      ${e?n`<div class="mt-4 flex flex-col gap-4">
              ${this.renderCodeForm()}${this.renderShared()}${this.renderOwn()}
            </div>`:null}
    </div>`}};b([N({type:Boolean})],G.prototype,`signedIn`,void 0),b([N({attribute:!1})],G.prototype,`sharedId`,void 0),b([N({type:Boolean})],G.prototype,`busy`,void 0),b([j()],G.prototype,`expanded`,void 0),b([j()],G.prototype,`saves`,void 0),b([j()],G.prototype,`shared`,void 0),b([j()],G.prototype,`renamingId`,void 0),b([j()],G.prototype,`renameValue`,void 0),b([j()],G.prototype,`pendingId`,void 0),b([j()],G.prototype,`rowError`,void 0),b([j()],G.prototype,`codeValue`,void 0),b([j()],G.prototype,`codeInvalid`,void 0),G=b([h(`saved-games-panel`)],G);var K=15e3,q=6e4;function J(e,t,n){let r,i=new Promise(e=>{r=setTimeout(()=>e(n()),t)});return Promise.race([e,i]).finally(()=>clearTimeout(r))}var Y=class extends Error{constructor(e){super(e),this.messageKey=e}},Se=[T.City,T.DefensePost,T.Factory,T.SAMLauncher,T.HydrogenBomb,T.MIRV],X={selectedMap:r.World,selectedDifficulty:_.Easy,bots:400,infiniteGold:!1,infiniteTroops:!1,compactMap:!1,maxTimer:!1,maxTimerValue:void 0,instantBuild:!1,randomSpawn:!1,crowdControl:!1,useRandomMap:!1,gameMode:D.FFA,teamCount:2,goldMultiplier:!1,goldMultiplierValue:void 0,startingGold:!1,startingGoldValue:void 0,disabledUnits:[],customAlliances:!1,customAllianceMinutes:void 0,waterNukes:!1,doomsdayClock:!1,doomsdayClockSpeed:`normal`,overtime:!1,overtimeStartMinutes:void 0},Z=null,Q=null;async function Ce(){return Z||(Q??=(async()=>{let e=new Set,t=!1;return await Promise.all(l.map(async n=>{try{(await g.getMapData(n.type).manifest()).nations.length>0&&e.add(n.type)}catch{t=!0}})),t?(Q=null,null):(Z=e,e)})(),Q)}var $=class extends p{constructor(...e){super(...e),this.routerName=`single-player`,this.selectedMap=X.selectedMap,this.selectedDifficulty=X.selectedDifficulty,this.nations=0,this.defaultNationCount=0,this.bots=X.bots,this.infiniteGold=X.infiniteGold,this.infiniteTroops=X.infiniteTroops,this.compactMap=X.compactMap,this.maxTimer=X.maxTimer,this.maxTimerValue=X.maxTimerValue,this.instantBuild=X.instantBuild,this.randomSpawn=X.randomSpawn,this.crowdControl=X.crowdControl,this.crowdControlConnected=y().isConnected(),this.stopWatchingCrowdControl=null,this.useRandomMap=X.useRandomMap,this.gameMode=X.gameMode,this.teamCount=X.teamCount,this.showAchievements=!1,this.mapWins=new Map,this.eligibleMaps=null,this.userMeResponse=!1,this.goldMultiplier=X.goldMultiplier,this.goldMultiplierValue=X.goldMultiplierValue,this.startingGold=X.startingGold,this.startingGoldValue=X.startingGoldValue,this.disabledUnits=[...X.disabledUnits],this.customAlliances=X.customAlliances,this.customAllianceMinutes=X.customAllianceMinutes,this.waterNukes=X.waterNukes,this.doomsdayClock=X.doomsdayClock,this.doomsdayClockSpeed=X.doomsdayClockSpeed,this.overtime=X.overtime,this.overtimeStartMinutes=X.overtimeStartMinutes,this.starting=!1,this.sharedSaveId=null,this.scenarioSelection=null,this.customMap=null,this.customMapPick=0,this.startAttempt=0,this.overlayAttempt=0,this.mapLoader=g,this.userSettings=new C,this.lobbyPresets=[],this.selectedPresetName=``,this.toggleAchievements=()=>{this.showAchievements=!this.showAchievements,this.showAchievements&&this.ensureEligibleMaps()},this.handleUserMeResponse=e=>{this.userMeResponse=e.detail,I(e.detail)||(this.scenarioSelection=null,this.customMap!==null&&(this.clearCustomMap(),this.loadNationCount())),this.applyAchievements(e.detail)},this.handlePresetSelect=e=>{this.selectedPresetName=e.detail},this.handlePresetLoad=async e=>{let t=e.detail,n=this.lobbyPresets.find(e=>e.name.toLowerCase()===t.toLowerCase());n&&(await this.importPresetConfig(n.config),this.selectedPresetName=n.name,O(v(`lobby_config.preset.loaded`),`green`))},this.handlePresetSave=e=>{if(this.customMap!==null){O(v(`lobby_config.preset.no_custom_map`),`red`);return}let t=e.detail,n=i(t,this.exportPresetConfig(),this.userSettings);if(!n){O(v(`lobby_config.preset.save_failed`),`red`);return}this.lobbyPresets=n;let r=n.find(e=>e.name.toLowerCase()===t.trim().toLowerCase());this.selectedPresetName=r?r.name:t.trim(),O(v(`lobby_config.preset.saved`),`green`)},this.handlePresetDelete=e=>{let t=e.detail,n=ee(t,this.userSettings);if(!n){O(v(`lobby_config.preset.delete_failed`),`red`);return}this.lobbyPresets=n,this.selectedPresetName.toLowerCase()===t.toLowerCase()&&(this.selectedPresetName=``),O(v(`lobby_config.preset.deleted`),`green`)},this.handleConfigRandomMapSelected=()=>{this.handleSelectRandomMap()},this.handleCustomMapPick=e=>this.pickCustomMap(e.detail),this.handleConfigMapSelected=e=>{let t=e;this.handleMapSelection(t.detail.map)},this.handleConfigDifficultySelected=e=>{let t=e;this.handleDifficultySelection(t.detail.difficulty)},this.handleConfigDoomsdayClockSpeedSelected=e=>{let t=e;this.doomsdayClockSpeed=t.detail.speed},this.handleConfigGameModeSelected=e=>{let t=e;this.handleGameModeSelection(t.detail.mode)},this.handleConfigTeamCountSelected=e=>{let t=e;this.handleTeamCountSelection(t.detail.count)},this.handleConfigOptionToggleChanged=e=>{let{labelKey:t,checked:n}=e.detail;switch(t){case`game_settings.instant_build`:this.instantBuild=n;break;case`game_settings.random_spawn`:this.randomSpawn=n;break;case`game_settings.crowd_control`:this.crowdControl=n;break;case`game_settings.infinite_gold`:this.infiniteGold=n;break;case`game_settings.infinite_troops`:this.infiniteTroops=n;break;case`game_settings.compact_map`:this.handleCompactMapChange(n);break;case`game_settings.water_nukes`:this.waterNukes=n;break;case`game_settings.doomsday_clock`:this.doomsdayClock=n;break;default:break}},this.handleConfigUnitToggleChanged=e=>{let{unit:t,checked:n}=e.detail;this.disabledUnits=ve(this.disabledUnits,t,n)},this.handleBotsChange=e=>{let t=e.detail.value;isNaN(t)||t<0||t>1e3||(this.bots=t)},this.handleNationsChange=e=>{let t=e.detail.value;isNaN(t)||t<0||t>400||(this.nations=t)},this.handleMaxTimerToggle=(e,t)=>{this.maxTimer=e,this.maxTimerValue=H(t)},this.handleGoldMultiplierToggle=(e,t)=>{this.goldMultiplier=e,this.goldMultiplierValue=H(t)},this.handleStartingGoldToggle=(e,t)=>{this.startingGold=e,this.startingGoldValue=H(t)},this.handleCustomAlliancesToggle=(e,t)=>{this.customAlliances=e,this.customAllianceMinutes=H(t)},this.handleOvertimeToggle=(e,t)=>{this.overtime=e,this.overtimeStartMinutes=H(t)},this.handleOvertimeMinutesKeyDown=e=>{L(e,[`-`,`+`,`e`])},this.handleOvertimeMinutesInput=e=>{let t=e.target,n=V(t,{min:1,max:120,stripPattern:/[e+-]/gi});n!==void 0&&(this.overtimeStartMinutes=n)},this.handleCustomAllianceMinutesKeyDown=e=>{L(e,[`-`,`+`,`e`])},this.handleCustomAllianceMinutesInput=e=>{let t=e.target,n=V(t,{min:0,max:15});n!==void 0&&(this.customAllianceMinutes=n)},this.handleMaxTimerValueKeyDown=e=>{L(e,[`-`,`+`,`e`])},this.handleMaxTimerValueChanges=e=>{let t=e.target,n=V(t,{min:1,max:120,stripPattern:/[e+-]/gi});this.maxTimerValue=n},this.handleGoldMultiplierValueKeyDown=e=>{L(e,[`+`,`-`,`e`,`E`])},this.handleGoldMultiplierValueChanges=e=>{let t=e.target,n=z(t,{min:.1,max:1e3});n===void 0?(this.goldMultiplierValue=void 0,t.value=``):this.goldMultiplierValue=n},this.handleStartingGoldValueKeyDown=e=>{L(e,[`-`,`+`,`e`,`E`])},this.handleStartingGoldValueChanges=e=>{let t=e.target,n=z(t,{min:.1,max:1e3});n===void 0?(this.startingGoldValue=void 0,t.value=``):this.startingGoldValue=n},this.handleLoadSavedGame=e=>{let{id:t,shared:n}=e.detail;this.startSavedGame(t,n)},this.handleScenarioSelection=e=>{e.currentTarget.isConnected&&(this.scenarioSelection=e.detail)},this.handleStart=()=>{let e=this.scenarioSelection;e!==`pending`&&(e===null?this.startGame():this.startScenario(e.bundle,e.nationID))}}connectedCallback(){super.connectedCallback(),this.stopWatchingCrowdControl=y().onChange(()=>{this.crowdControlConnected=y().isConnected()}),this.lobbyPresets=this.userSettings.getLobbyPresets(),document.addEventListener(`userMeResponse`,this.handleUserMeResponse);let e=se();e!==null&&(this.userMeResponse=e.response,this.applyAchievements(e.response)),this.loadNationCount()}disconnectedCallback(){this.stopWatchingCrowdControl?.(),this.stopWatchingCrowdControl=null,document.removeEventListener(`userMeResponse`,this.handleUserMeResponse),super.disconnectedCallback()}async ensureEligibleMaps(){if(this.eligibleMaps)return;let e=await Ce();e&&(this.eligibleMaps=e)}medalCounts(){let e={[_.Easy]:0,[_.Medium]:0,[_.Hard]:0,[_.Impossible]:0};if(!this.eligibleMaps)return e;for(let[t,n]of this.mapWins)if(this.eligibleMaps.has(t))for(let t of n)e[t]++;return e}renderNotLoggedInBanner(){return u.isOnGamePortal()?n``:n`<button
      class="px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-200 rounded-lg bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 whitespace-nowrap shrink-0 cursor-pointer hover:bg-yellow-500/30"
      @click=${()=>{this.close(),window.showPage?.(`page-account`)}}
    >
      ${v(`single_modal.sign_in_for_achievements`)}
    </button>`}applyAchievements(e){if(!e){this.mapWins=new Map;return}let t=e.player.achievements.singleplayerMap,n=new Map;for(let e of t){let{mapName:t,difficulty:i}=e??{},a=typeof t==`string`&&Object.values(r).includes(t),o=typeof i==`string`&&Object.values(_).includes(i);if(!a||!o)continue;let s=t,c=n.get(s)??new Set;c.add(i),n.set(s,c)}this.mapWins=n}renderHeaderSlot(){let t=m(this.userMeResponse);return te({title:v(`main.solo`)||`Solo`,onBack:()=>this.close(),ariaLabel:v(`common.back`),rightContent:n`<div class="flex flex-wrap items-center gap-2">
          <lobby-preset-controls
            .presets=${this.lobbyPresets}
            .selectedName=${this.selectedPresetName}
            @preset-select=${this.handlePresetSelect}
            @preset-load=${this.handlePresetLoad}
            @preset-save=${this.handlePresetSave}
            @preset-delete=${this.handlePresetDelete}
          ></lobby-preset-controls>
          ${t?n`<button
                  @click=${this.toggleAchievements}
                  class="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all shrink-0 ${this.showAchievements?`bg-yellow-500/10 border-yellow-500/30 text-yellow-400`:`text-white/60`}"
                >
                  <img
                    src=${c(`images/MedalIconWhite.svg`)}
                    class="w-4 h-4 opacity-80 shrink-0"
                    style="${this.showAchievements?``:`filter: grayscale(1);`}"
                  />
                  <span
                    class="text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                    >${v(`single_modal.toggle_achievements`)}</span
                  >
                </button>`:globalThis.__MC_OFFLINE__?e:this.renderNotLoggedInBanner()}
        </div>
        ${t&&this.showAchievements?this.renderMedalOverview():null}`})}renderMedalOverview(){let e=this.medalCounts(),t=this.eligibleMaps?.size??null;return n`<div class="basis-full w-full">
      <div
        class="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 rounded-xl border border-yellow-500/20 bg-yellow-500/5"
      >
        <span
          class="text-[11px] font-bold uppercase tracking-wider text-yellow-400/80 shrink-0"
        >
          ${v(`single_modal.medals_earned`)}
        </span>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          ${ge.map(t=>this.renderMedalStat(t,e[t]))}
        </div>
        <span
          class="ml-auto text-[11px] font-semibold uppercase tracking-wider text-white/40 shrink-0"
        >
          ${v(`single_modal.medals_of_maps`,{total:t??`…`})}
        </span>
      </div>
    </div>`}renderMedalStat(e,t){return n`<div
      class="flex items-center gap-1.5"
      title=${v(`difficulty.${e.toLowerCase()}`)}
    >
      ${he(e,`w-4 h-4`)}
      <span class="text-xs font-medium text-white/50 hidden sm:inline"
        >${v(`difficulty.${e.toLowerCase()}`)}</span
      >
      <span class="text-sm font-bold text-white tabular-nums">${t}</span>
    </div>`}renderBody(){let e=[n`<toggle-input-card
        .labelKey=${`game_settings.max_timer`}
        .checked=${this.maxTimer}
        .inputId=${`end-timer-value`}
        .inputMin=${1}
        .inputMax=${120}
        .inputValue=${this.maxTimerValue}
        .inputAriaLabel=${v(`game_settings.max_timer`)}
        .inputPlaceholder=${v(`game_settings.mins_placeholder`)}
        .defaultInputValue=${30}
        .minValidOnEnable=${1}
        .onToggle=${this.handleMaxTimerToggle}
        .onInput=${this.handleMaxTimerValueChanges}
        .onKeyDown=${this.handleMaxTimerValueKeyDown}
      ></toggle-input-card>`,n`<toggle-input-card
        .labelKey=${`game_settings.gold_multiplier`}
        .checked=${this.goldMultiplier}
        .inputId=${`gold-multiplier-value`}
        .inputMin=${.1}
        .inputMax=${1e3}
        .inputStep=${`any`}
        .inputValue=${this.goldMultiplierValue}
        .inputAriaLabel=${v(`game_settings.gold_multiplier`)}
        .inputPlaceholder=${`2.0x`}
        .defaultInputValue=${2}
        .minValidOnEnable=${.1}
        .onToggle=${this.handleGoldMultiplierToggle}
        .onChange=${this.handleGoldMultiplierValueChanges}
        .onKeyDown=${this.handleGoldMultiplierValueKeyDown}
      ></toggle-input-card>`,n`<toggle-input-card
        .labelKey=${`game_settings.starting_gold`}
        .checked=${this.startingGold}
        .inputId=${`starting-gold-value`}
        .inputMin=${.1}
        .inputMax=${1e3}
        .inputStep=${`any`}
        .inputValue=${this.startingGoldValue}
        .inputAriaLabel=${v(`game_settings.starting_gold`)}
        .inputPlaceholder=${`5`}
        .defaultInputValue=${5}
        .minValidOnEnable=${.1}
        .onToggle=${this.handleStartingGoldToggle}
        .onChange=${this.handleStartingGoldValueChanges}
        .onKeyDown=${this.handleStartingGoldValueKeyDown}
      ></toggle-input-card>`,n`<toggle-input-card
        .labelKey=${`game_settings.custom_alliances`}
        .checked=${this.customAlliances}
        .inputMin=${0}
        .inputMax=${15}
        .inputStep=${1}
        .inputValue=${this.customAllianceMinutes}
        .inputAriaLabel=${v(`game_settings.custom_alliances`)}
        .inputPlaceholder=${v(`game_settings.mins_placeholder`)}
        .defaultInputValue=${0}
        .minValidOnEnable=${0}
        .zeroLabel=${`(${v(`public_game_modifier.disable_alliances`)})`}
        .onToggle=${this.handleCustomAlliancesToggle}
        .onInput=${this.handleCustomAllianceMinutesInput}
        .onKeyDown=${this.handleCustomAllianceMinutesKeyDown}
      ></toggle-input-card>`,n`<toggle-input-card
        .labelKey=${`game_settings.overtime`}
        .checked=${this.overtime}
        .inputMin=${1}
        .inputMax=${120}
        .inputStep=${1}
        .inputValue=${this.overtimeStartMinutes}
        .inputAriaLabel=${v(`game_settings.overtime`)}
        .inputPlaceholder=${v(`game_settings.mins_placeholder`)}
        .defaultInputValue=${30}
        .minValidOnEnable=${1}
        .onToggle=${this.handleOvertimeToggle}
        .onInput=${this.handleOvertimeMinutesInput}
        .onKeyDown=${this.handleOvertimeMinutesKeyDown}
      ></toggle-input-card>`];return n`
      <div class="flex flex-col h-full">
        <div
          class="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-6 pt-4 pb-6 mr-1 mx-auto w-full max-w-5xl"
        >
          <saved-games-panel
            class="block mb-6"
            .signedIn=${m(this.userMeResponse)}
            .sharedId=${this.sharedSaveId}
            .busy=${this.starting}
            @load-saved-game=${this.handleLoadSavedGame}
            @open-shared-save=${e=>this.sharedSaveId=e.detail}
          ></saved-games-panel>
          ${I(this.userMeResponse)?n`<scenario-picker-panel
                  class="block mb-6"
                  .signedIn=${m(this.userMeResponse)}
                  .busy=${this.starting}
                  @scenario-selection=${this.handleScenarioSelection}
                ></scenario-picker-panel>`:null}
          <game-config-settings
            class="block"
            .sectionGapClass=${`space-y-6`}
            .settings=${{map:{selected:this.customMap===null?this.selectedMap:A,useRandom:this.useRandomMap,showMedals:this.showAchievements,mapWins:this.mapWins,customTab:I(this.userMeResponse)?n`<custom-map-list
                      .signedIn=${m(this.userMeResponse)}
                      .busy=${this.starting}
                      .selected=${this.customMap}
                      @custom-map-pick=${this.handleCustomMapPick}
                    ></custom-map-list>`:void 0},difficulty:{selected:this.selectedDifficulty,disabled:this.nations===0},gameMode:{selected:this.gameMode},teamCount:{selected:this.teamCount},options:{bots:{value:this.bots,labelKey:`game_settings.bots`,disabledKey:`common.disabled`},nations:{value:this.nations,defaultValue:this.defaultNationCount,labelKey:`game_settings.nations`,disabledKey:`common.disabled`},toggles:[{labelKey:`game_settings.instant_build`,checked:this.instantBuild},{labelKey:`game_settings.random_spawn`,checked:this.randomSpawn},...this.crowdControlConnected?[{labelKey:`game_settings.crowd_control`,checked:this.crowdControl}]:[],{labelKey:`game_settings.infinite_gold`,checked:this.infiniteGold},{labelKey:`game_settings.infinite_troops`,checked:this.infiniteTroops},{labelKey:`game_settings.compact_map`,checked:this.compactMap},{labelKey:`game_settings.water_nukes`,checked:this.waterNukes},{labelKey:`game_settings.doomsday_clock`,checked:this.doomsdayClock,doomsdayClockSpeed:this.doomsdayClockSpeed}],inputCards:e},unitTypes:{titleKey:`game_settings.disable_units`,disabledUnits:this.disabledUnits}}}
            @map-selected=${this.handleConfigMapSelected}
            @random-map-selected=${this.handleConfigRandomMapSelected}
            @difficulty-selected=${this.handleConfigDifficultySelected}
            @doomsday-clock-speed-selected=${this.handleConfigDoomsdayClockSpeedSelected}
            @game-mode-selected=${this.handleConfigGameModeSelected}
            @team-count-selected=${this.handleConfigTeamCountSelected}
            @bots-changed=${this.handleBotsChange}
            @nations-changed=${this.handleNationsChange}
            @option-toggle-changed=${this.handleConfigOptionToggleChanged}
            @unit-toggle-changed=${this.handleConfigUnitToggleChanged}
          ></game-config-settings>
        </div>

        <!-- Footer Action -->
        <div
          class="p-6 compact:py-3 border-t border-white/10 bg-black/20 shrink-0"
        >
          ${m(this.userMeResponse)&&this.scenarioSelection===null&&this.hasOptionsChanged()?n`<div
                  class="mb-4 px-4 py-3 rounded-xl bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-bold uppercase tracking-wider text-center"
                >
                  ${v(`single_modal.options_changed_no_achievements`)}
                </div>`:null}
          <o-button
            variant="primary"
            width="block"
            size="lg"
            translationKey=${this.starting?`game_settings.starting`:`game_settings.start`}
            .disable=${this.starting||this.scenarioSelection===`pending`||this.scenarioSelection===null&&!this.customMapReady()}
            @click=${this.handleStart}
          ></o-button>
        </div>
      </div>
    `}hasOptionsChanged(){return this.nations!==this.defaultNationCount||this.bots!==X.bots||this.infiniteGold!==X.infiniteGold||this.infiniteTroops!==X.infiniteTroops||this.compactMap!==X.compactMap||this.maxTimer!==X.maxTimer||this.instantBuild!==X.instantBuild||this.randomSpawn!==X.randomSpawn||this.crowdControl!==X.crowdControl||this.gameMode!==X.gameMode||this.goldMultiplier!==X.goldMultiplier||this.startingGold!==X.startingGold||this.customAlliances!==X.customAlliances||this.customAllianceMinutes!==X.customAllianceMinutes||this.waterNukes!==X.waterNukes||this.doomsdayClock!==X.doomsdayClock||this.doomsdayClock&&this.doomsdayClockSpeed!==X.doomsdayClockSpeed||this.overtime!==X.overtime||this.disabledUnits.length>0}onClose(){if(this.startAttempt++,this.overlayAttempt!==0){this.overlayAttempt=0;let e=document.querySelector(`game-starting-modal`);e instanceof x&&e.hide()}this.sharedSaveId=null,this.scenarioSelection=null,this.querySelector(`scenario-picker-panel`)?.reset(),this.resetOptions()}async startTutorial(){s(),!this.starting&&await this.launch(async({resolvedName:e,cosmetics:t},n)=>{let i=d();return{gameID:i,gameStartInfo:{gameID:i,players:[{clientID:M(),username:e.name,clanTag:this.resolveClanTag(n,D.FFA),cosmetics:t}],config:{gameMap:r.Tutorial,gameMapSize:k.Normal,gameType:S.Singleplayer,gameMode:D.FFA,difficulty:_.Easy,bots:0,nations:`default`,infiniteGold:!1,donateGold:!1,donateTroops:!1,infiniteTroops:!1,instantBuild:!1,randomSpawn:!1,disableAlliances:!0,disabledUnits:Se,startingGold:75e4,tutorial:!0},lobbyCreatedAt:Date.now()},source:`singleplayer`}})}async startSoloWithGuide(){s(),this.resetOptions(),await this.loadNationCount(),new C().setTutorialDismissed(!1),await this.startGame()}resetOptions(){this.starting=!1,this.selectedPresetName=``,this.selectedMap=X.selectedMap,this.clearCustomMap(),this.selectedDifficulty=X.selectedDifficulty,this.gameMode=X.gameMode,this.useRandomMap=X.useRandomMap,this.bots=X.bots,this.nations=0,this.defaultNationCount=0,this.infiniteGold=X.infiniteGold,this.infiniteTroops=X.infiniteTroops,this.compactMap=X.compactMap,this.maxTimer=X.maxTimer,this.maxTimerValue=X.maxTimerValue,this.instantBuild=X.instantBuild,this.randomSpawn=X.randomSpawn,this.crowdControl=X.crowdControl,this.teamCount=X.teamCount,this.disabledUnits=[...X.disabledUnits],this.goldMultiplier=X.goldMultiplier,this.goldMultiplierValue=X.goldMultiplierValue,this.startingGold=X.startingGold,this.startingGoldValue=X.startingGoldValue,this.customAlliances=X.customAlliances,this.customAllianceMinutes=X.customAllianceMinutes,this.waterNukes=X.waterNukes,this.doomsdayClock=X.doomsdayClock,this.doomsdayClockSpeed=X.doomsdayClockSpeed,this.overtime=X.overtime,this.overtimeStartMinutes=X.overtimeStartMinutes}onOpen(e){this.crowdControlConnected=y().isConnected(),this.lobbyPresets=this.userSettings.getLobbyPresets();let t=e?.save;this.sharedSaveId=typeof t==`string`?W(t):null,this.querySelector(`saved-games-panel`)?.refresh(),this.loadNationCount();let n=ae(e);n?.kind===`map`?this.pickCustomMap(n.entry):n?.kind===`scenario`&&this.updateComplete.then(()=>this.querySelector(`scenario-picker-panel`)?.preselect(n.entry)),s()}exportPresetConfig(){return{gameMap:this.selectedMap,useRandomMap:this.useRandomMap,compactMap:this.compactMap,difficulty:this.selectedDifficulty,gameMode:this.gameMode,teamCount:this.teamCount,bots:this.bots,nations:R(this.nations,this.defaultNationCount),infiniteGold:this.infiniteGold,infiniteTroops:this.infiniteTroops,instantBuild:this.instantBuild,randomSpawn:this.randomSpawn,maxTimer:this.maxTimer,maxTimerValue:this.maxTimerValue,disabledUnits:[...this.disabledUnits],goldMultiplier:this.goldMultiplier,goldMultiplierValue:this.goldMultiplierValue,startingGold:this.startingGold,startingGoldValue:this.startingGoldValue,customAlliances:this.customAlliances,customAllianceMinutes:this.customAllianceMinutes,waterNukes:this.waterNukes,doomsdayClock:this.doomsdayClock,doomsdayClockSpeed:this.doomsdayClockSpeed,overtime:this.overtime,overtimeStartMinutes:this.overtimeStartMinutes}}async importPresetConfig(e){this.clearCustomMap(),this.useRandomMap=e.useRandomMap??!1,this.selectedMap=this.useRandomMap?B():e.gameMap,this.compactMap=e.compactMap??!1,this.selectedDifficulty=e.difficulty,this.gameMode=e.gameMode,this.teamCount=e.teamCount,this.bots=e.bots,this.infiniteGold=e.infiniteGold??!1,this.infiniteTroops=e.infiniteTroops??!1,this.instantBuild=e.instantBuild??!1,this.randomSpawn=e.randomSpawn??!1,this.maxTimer=e.maxTimer??!1,this.maxTimerValue=e.maxTimerValue,this.disabledUnits=e.disabledUnits?[...e.disabledUnits]:[],this.goldMultiplier=e.goldMultiplier??!1,this.goldMultiplierValue=e.goldMultiplierValue,this.startingGold=e.startingGold??!1,this.startingGoldValue=e.startingGoldValue,this.customAlliances=e.customAlliances??!1,this.customAllianceMinutes=e.customAllianceMinutes,this.waterNukes=e.waterNukes??!1,this.doomsdayClock=e.doomsdayClock??!1,this.doomsdayClockSpeed=e.doomsdayClockSpeed??`normal`,this.overtime=e.overtime??!1,this.overtimeStartMinutes=e.overtimeStartMinutes,await this.loadNationCount(),e.nations!==void 0&&(this.nations=_e(e.nations,this.defaultNationCount))}handleSelectRandomMap(){this.clearCustomMap(),this.useRandomMap=!0,this.selectedMap=B(),this.loadNationCount()}handleMapSelection(e){this.clearCustomMap(),this.selectedMap=e,this.useRandomMap=!1,this.loadNationCount()}clearCustomMap(){this.customMapPick++,this.customMap=null}customMapReady(){return this.customMap===null||typeof this.customMap.download!=`string`}async pickCustomMap(e){if(this.starting)return;let t=++this.customMapPick;this.useRandomMap=!1,this.customMap={entry:e,download:`loading`};let n=await me(e.id);t===this.customMapPick&&(this.customMap={entry:e,download:n},typeof n!=`string`&&this.setNationCount(n.bundle.files.manifest.nations.length))}handleDifficultySelection(e){this.selectedDifficulty=e}handleCompactMapChange(e){this.compactMap=e,this.bots=be(this.bots,e),this.nations=ye(this.nations,this.defaultNationCount,e)}getEndTimerInput(){return this.renderRoot.querySelector(`#end-timer-value`)??this.querySelector(`#end-timer-value`)}handleGameModeSelection(e){this.gameMode=e}handleTeamCountSelection(e){this.teamCount=e}async resolveNameAndCosmetics(e){let n=()=>e?.resolvedName()??w();return await J((async()=>{await e?.whenSeeded();let n=e?.rerollIfAnonymized()??w(),r=new C().anonymizeToggle();return{resolvedName:n,cosmetics:await t({verified:n.verified,anonymized:r})}})(),K,()=>{console.warn(`Start preparation exceeded its deadline; starting on defaults`);let e=n();return{resolvedName:e,cosmetics:e.verified?{verified:!0}:{}}})}awaitMidgameAd(){return J(u.requestMidgameAd(),q,()=>{console.warn(`Midgame ad never signalled completion; starting anyway`)})}resolveClanTag(e,t){return this.userSettings.anonymizeToggle()&&(t===D.FFA||this.userSettings.anonymizeHideClanTagInTeams())?null:e?.getClanTag()??null}async startGame(){if(this.starting)return;let e;if(this.maxTimer){if(!this.maxTimerValue||this.maxTimerValue<=0){console.error(`Max timer is enabled but no valid value is set`),await E(v(`single_modal.max_timer_invalid`)||`Please enter a valid max timer value (1-120 minutes)`);let e=this.getEndTimerInput();e&&(e.focus(),e.select());return}e=Math.max(1,Math.min(120,this.maxTimerValue))}let t=this.customMap?.download,n=t===void 0||typeof t==`string`?null:t,i=n===null?void 0:()=>F(n.bundle);await this.launch(async({resolvedName:t,cosmetics:i},a)=>{console.log(n===null?`Starting single player game with map: ${r[this.selectedMap]}${this.useRandomMap?` (Randomly selected)`:``}`:`Starting single player game on custom map ${n.customMap.id} v${n.customMap.version}`);let o=M(),s=d();return{gameID:s,gameStartInfo:{gameID:s,players:[{clientID:o,username:t.name,clanTag:this.resolveClanTag(a,this.gameMode),cosmetics:i}],config:{...n===null?{gameMap:this.selectedMap}:{gameMap:A,customMap:n.customMap},gameMapSize:this.compactMap?k.Compact:k.Normal,gameType:S.Singleplayer,gameMode:this.gameMode,playerTeams:this.teamCount,difficulty:this.selectedDifficulty,maxTimerValue:e,bots:this.bots,infiniteGold:this.infiniteGold,donateGold:this.gameMode===D.Team,donateTroops:this.gameMode===D.Team,infiniteTroops:this.infiniteTroops,instantBuild:this.instantBuild,randomSpawn:this.randomSpawn,...this.crowdControl?{crowdControl:!0}:{},disabledUnits:this.disabledUnits.filter(e=>Object.values(T).includes(e)),nations:R(this.nations,this.defaultNationCount),...this.goldMultiplier&&this.goldMultiplierValue?{goldMultiplier:this.goldMultiplierValue}:{},...this.startingGold&&this.startingGoldValue!==void 0?{startingGold:Math.round(this.startingGoldValue*1e6)}:{},...this.customAlliances?{customAllianceDuration:this.customAllianceMinutes??0}:{},...this.waterNukes?{waterNukes:!0}:{},...this.doomsdayClock?{doomsdayClock:{enabled:!0,speed:this.doomsdayClockSpeed}}:{},...this.overtime?{overtime:{enabled:!0,startMinutes:this.overtimeStartMinutes??30}}:{}},lobbyCreatedAt:Date.now()},source:`singleplayer`}},i)}async startSavedGame(e,t){if(!this.starting)try{await this.launch(async({resolvedName:n,cosmetics:r},i)=>{let a=await le(e,t);if(typeof a==`string`)throw new Y(a===`not_found`?`saved_games.error.not_found`:`saved_games.error.download_failed`);let{readSnapshotHeader:o}=await f(async()=>{let{readSnapshotHeader:e}=await import(`./WorkerClient-C6ItYzJ6.js`).then(e=>e.r);return{readSnapshotHeader:e}},__vite__mapDeps([0,1,2,3,4]),import.meta.url),s;try{s=await o(a)}catch(e){throw console.warn(`Saved game is not a snapshot this build reads`,e),new Y(`saved_games.error.unreadable`)}let c=s.humans[0];if(s.gameConfig.gameType!==S.Singleplayer||s.humans.length!==1)throw new Y(`saved_games.error.not_singleplayer`);console.log(`Resuming saved game ${e} on ${s.gameConfig.gameMap} at tick ${s.tick}`);let l=d();return{gameID:l,gameStartInfo:{gameID:l,players:[{clientID:c.clientID,username:n.name,clanTag:this.resolveClanTag(i,s.gameConfig.gameMode),cosmetics:r}],config:s.gameConfig,lobbyCreatedAt:Date.now()},snapshot:a,source:`singleplayer`}})}catch(e){e instanceof Y||console.error(`Failed to start the saved game`,e),await E(v(e instanceof Y?e.messageKey:`saved_games.error.load_failed`))}}async startScenario(e,t){if(this.starting)return;let n=this.startAttempt+1;try{await this.launch(async({resolvedName:n,cosmetics:r},i)=>{let{scenarioBundleGameStart:a}=await f(async()=>{let{scenarioBundleGameStart:e}=await import(`./ScenarioStart-TjulLbFP.js`);return{scenarioBundleGameStart:e}},__vite__mapDeps([5,1,2,3,4,6,7,0]),import.meta.url);return a(e,t,{username:n.name,clanTag:this.resolveClanTag(i,D.FFA),cosmetics:r})},()=>F(e))}catch(e){if(console.error(`Failed to start the scenario`,e),n!==this.startAttempt)return;await E(v(e instanceof fe?pe(e.problem):`scenario_picker.error.start_failed`))}}async launch(e,t){this.starting=!0;let n=++this.startAttempt,r=document.querySelector(`game-starting-modal`),i=r instanceof x?r:null;this.overlayAttempt=n,i?.show();try{let r=document.querySelector(`username-input`),i=await this.resolveNameAndCosmetics(r);if(n!==this.startAttempt)return;let a=await e(i,r);if(n!==this.startAttempt||(await this.awaitMidgameAd(),n!==this.startAttempt))return;t?.(),this.dispatchEvent(new CustomEvent(`join-lobby`,{detail:a,bubbles:!0,composed:!0,cancelable:!0})),this.overlayAttempt=0,this.close()}finally{n===this.startAttempt&&(this.starting=!1),this.overlayAttempt===n&&(this.overlayAttempt=0,i?.hide())}}async loadNationCount(){let e=this.selectedMap;try{let t=await this.mapLoader.getMapData(e).manifest();this.selectedMap===e&&this.customMap===null&&this.setNationCount(t.nations.length)}catch(e){console.warn(`Failed to load nation count`,e)}}setNationCount(e){this.defaultNationCount=e,this.nations=this.compactMap?Math.max(0,Math.floor(e*.25)):e}};b([j()],$.prototype,`selectedMap`,void 0),b([j()],$.prototype,`selectedDifficulty`,void 0),b([j()],$.prototype,`nations`,void 0),b([j()],$.prototype,`defaultNationCount`,void 0),b([j()],$.prototype,`bots`,void 0),b([j()],$.prototype,`infiniteGold`,void 0),b([j()],$.prototype,`infiniteTroops`,void 0),b([j()],$.prototype,`compactMap`,void 0),b([j()],$.prototype,`maxTimer`,void 0),b([j()],$.prototype,`maxTimerValue`,void 0),b([j()],$.prototype,`instantBuild`,void 0),b([j()],$.prototype,`randomSpawn`,void 0),b([j()],$.prototype,`crowdControl`,void 0),b([j()],$.prototype,`crowdControlConnected`,void 0),b([j()],$.prototype,`useRandomMap`,void 0),b([j()],$.prototype,`gameMode`,void 0),b([j()],$.prototype,`teamCount`,void 0),b([j()],$.prototype,`showAchievements`,void 0),b([j()],$.prototype,`mapWins`,void 0),b([j()],$.prototype,`eligibleMaps`,void 0),b([j()],$.prototype,`userMeResponse`,void 0),b([j()],$.prototype,`goldMultiplier`,void 0),b([j()],$.prototype,`goldMultiplierValue`,void 0),b([j()],$.prototype,`startingGold`,void 0),b([j()],$.prototype,`startingGoldValue`,void 0),b([j()],$.prototype,`disabledUnits`,void 0),b([j()],$.prototype,`customAlliances`,void 0),b([j()],$.prototype,`customAllianceMinutes`,void 0),b([j()],$.prototype,`waterNukes`,void 0),b([j()],$.prototype,`doomsdayClock`,void 0),b([j()],$.prototype,`doomsdayClockSpeed`,void 0),b([j()],$.prototype,`overtime`,void 0),b([j()],$.prototype,`overtimeStartMinutes`,void 0),b([j()],$.prototype,`starting`,void 0),b([j()],$.prototype,`sharedSaveId`,void 0),b([j()],$.prototype,`scenarioSelection`,void 0),b([j()],$.prototype,`customMap`,void 0),b([j()],$.prototype,`lobbyPresets`,void 0),b([j()],$.prototype,`selectedPresetName`,void 0),$=b([h(`single-player-modal`)],$);export{q as MIDGAME_AD_DEADLINE_MS,K as START_PREPARE_DEADLINE_MS,$ as SinglePlayerModal};