import{Ar as e,Eo as t,Mo as n,Na as r,No as i,Xn as a,Zn as o,_o as s,bo as c,ds as l,fs as u,go as d,kc as f,kr as p,vo as m}from"./index-Dqhk25Ub.js";import"./Difficulties-BXNnFTjM.js";import{t as h}from"./KeyboardLayout-BJVsBE3n.js";import{TroubleshootingModal as g}from"./TroubleshootingModal-DnbQusrL.js";var _=class extends o{constructor(...e){super(...e),this.routerName=`help`,this.keybinds=this.getKeybinds(),this.keyboardLayout=new h(this),this.handleKeyboardDetected=()=>{this.requestUpdate()}}connectedCallback(){super.connectedCallback(),window.addEventListener(p,this.handleKeyboardDetected)}disconnectedCallback(){window.removeEventListener(p,this.handleKeyboardDetected),super.disconnectedCallback()}getKeybinds(){return new f().keybinds(e.isMac)}getKeyLabel(e){if(!e)return``;let t=this.keyboardLayout.map,n={ShiftLeft:`⇧ Shift`,ShiftRight:`⇧ Shift`,ControlLeft:`Ctrl`,ControlRight:`Ctrl`,AltLeft:`Alt`,AltRight:`Alt`,MetaLeft:`⌘`,MetaRight:`⌘`,Space:`Space`,Escape:`Esc`,Enter:`↵ Return`,ArrowUp:`↑`,ArrowDown:`↓`,ArrowLeft:`←`,ArrowRight:`→`,Period:`>`,Comma:`<`};return(e===`Period`||e===`Comma`)&&t?.has(e)?t.get(e).toUpperCase():n[e]?n[e]:t?.has(e)&&!e.startsWith(`Digit`)&&!e.startsWith(`Numpad`)?t.get(e).toUpperCase():e.startsWith(`Key`)&&e.length===4?e.slice(3):e.startsWith(`Digit`)?e.slice(5):e.startsWith(`Numpad`)?`Num ${e.slice(6)}`:e}renderKey(e){return t`<span
      dir="ltr"
      class="inline-block min-w-[32px] text-center px-2 py-1 rounded bg-[#2a2a2a] border-b-2 border-[#1a1a1a] text-white font-mono text-xs font-bold mx-0.5"
      >${this.getKeyLabel(e)}</span
    >`}renderHeaderSlot(){return a({title:u(`main.help`),onBack:()=>this.close(),ariaLabel:u(`common.back`)})}renderBody(){let a=this.keybinds,o=e.isTouch&&!e.hasKeyboard;return t`
      <div
        dir=${l()}
        class="prose prose-invert prose-sm max-w-none px-6 py-3
          [&_a]:text-blue-400 [&_a:hover]:text-blue-300 transition-colors
          [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-4 [&_h1]:text-white [&_h1]:border-b [&_h1]:border-white/10 [&_h1]:pb-2
          [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-blue-200
          [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-blue-100
          [&_ul]:ps-5 [&_ul]:list-disc [&_ul]:space-y-1
          [&_li]:text-gray-300 [&_li]:leading-relaxed
          [&_p]:text-gray-300 [&_p]:mb-3 [&_strong]:text-white [&_strong]:font-bold
          [&_p]:[unicode-bidi:plaintext] [&_li]:[unicode-bidi:plaintext]
          [&_td:nth-child(2)]:[unicode-bidi:plaintext]
          [&_td:nth-child(3)]:[unicode-bidi:plaintext]"
      >
          <!-- In-game tutorial: starts a default solo game with the guide on -->
          <section
            class="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/5 rounded-xl border border-white/10 px-5 py-4 mb-8"
          >
            <div>
              <h3 class="!mt-0 !mb-1">
                ${u(`help_modal.in_game_tutorial`)}
              </h3>
              <p class="!mb-0 text-sm">
                ${u(`help_modal.in_game_tutorial_desc`)}
              </p>
            </div>
            <button
              class="shrink-0 hover:bg-white/5 px-6 py-2 text-xs font-bold transition-all duration-200 rounded-lg uppercase tracking-widest bg-malibu-blue/20 text-aquarius border border-malibu-blue/30 shadow-[var(--shadow-malibu-blue)]"
              @click=${()=>document.dispatchEvent(new CustomEvent(`start-tutorial`))}
            >
              ${u(`help_modal.in_game_tutorial_start`)}
            </button>
          </section>

          <!-- Video Tutorial Section -->
          <div class="flex items-center gap-3 mb-3">
            <div class="text-blue-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </div>
            <h3
              class="text-xl font-bold uppercase tracking-widest text-white/90"
            >
              ${u(`help_modal.video_tutorial`)}
            </h3>
            <div
              class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
            ></div>
          </div>
          <section
            class="bg-white/5 rounded-xl border border-white/10 overflow-hidden mb-8"
          >
            <div class="relative w-full h-0 pb-[56.25%]">
              ${e.isElectron?t`<video
                      id="tutorial-video-player"
                      class="absolute top-0 left-0 w-full h-full"
                      src="${n}"
                      title="${u(`help_modal.video_tutorial_title`)}"
                      controls
                      preload="metadata"
                    ></video>`:t`<iframe
                      id="tutorial-video-iframe"
                      class="absolute top-0 left-0 w-full h-full"
                      src="${this.isModalOpen?i:``}"
                      title="${u(`help_modal.video_tutorial_title`)}"
                      frameborder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowfullscreen
                    ></iframe>`}
            </div>
          </section>

          <!-- Troubleshooting Section -->
          <div class="flex items-center gap-3 mb-3">
            <div class="text-blue-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M2 20 L12 0 L22 20 L2 20"></path>
                <line x1="12" y1="8" x2="12" y2="14"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            </div>
            <h3
              class="text-xl font-bold uppercase tracking-widest text-white/90"
            >
              ${u(`main.troubleshooting`)}
            </h3>
            <div
              class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
            ></div>
          </div>
          <section>
            <div class="w-full flex flex-col items-center">
              <p class="mb-6 text-white/70 text-sm">
                ${u(`help_modal.troubleshooting_desc`)}
              </p>
              <button
                id="troubleshooting-button"
                class="w-full sm:w-fit max-w-full hover:bg-white/5 px-4 sm:px-6 py-2 text-sm sm:text-xs font-bold transition-all duration-200 rounded-lg uppercase tracking-widest bg-malibu-blue/20 text-aquarius border border-malibu-blue/30 shadow-[var(--shadow-malibu-blue)] whitespace-normal break-words text-center"
                data-page="page-troubleshooting"
                @click="${this.openTroubleshooting}"
              >
                <span
                  class="relative z-10 block max-w-full leading-snug"
                  >${u(`main.go_to_troubleshooting`)}</span
                >
              </button>
            </div>
          </section>
          <!-- Hotkeys Section -->
          <div
            id="help-hotkeys-heading"
            class="flex items-center gap-3 mb-3"
            ?hidden=${o}
          >
            <div class="text-blue-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5 text-blue-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect>
                <path d="M6 8h.001"></path>
                <path d="M10 8h.001"></path>
                <path d="M14 8h.001"></path>
                <path d="M18 8h.001"></path>
                <path d="M6 12h.001"></path>
                <path d="M10 12h.001"></path>
                <path d="M14 12h.001"></path>
                <path d="M18 12h.001"></path>
                <path d="M6 16h12"></path>
              </svg>
            </div>
            <h3
              class="text-xl font-bold uppercase tracking-widest text-white/90"
            >
              ${u(`help_modal.hotkeys`)}
            </h3>
            <div
              class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
            ></div>
          </div>
          <section
            id="help-hotkeys-content"
            class="bg-white/5 rounded-xl border border-white/10 overflow-hidden"
            ?hidden=${o}
          >
            <div class="pt-2 pb-4 px-4 overflow-x-auto">
              <table class="w-full text-sm border-separate border-spacing-y-1">
                <thead>
                  <tr
                    class="text-white/40 text-xs uppercase tracking-wider text-start"
                  >
                    <th class="pb-2 ps-4">
                      ${u(`help_modal.table_key`)}
                    </th>
                    <th class="pb-2">
                      ${u(`help_modal.table_action`)}
                    </th>
                  </tr>
                </thead>
                <tbody class="text-white/80">
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(`Escape`)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_esc`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(`Enter`)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_enter`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.toggleView)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`user_setting.toggle_view_desc`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.coordinateGrid)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_coordinate_grid`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.swapDirection)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.bomb_direction`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="inline-flex items-center gap-2">
                        ${this.renderKey(a.shiftKey)}
                        <span class="text-white/40 font-bold">+</span>
                        <div
                          class="w-5 h-8 border border-white/40 rounded-full relative"
                        >
                          <div
                            class="absolute top-0 left-0 w-1/2 h-1/2 bg-red-500/80 rounded-tl-full"
                          ></div>
                          <div
                            class="w-0.5 h-1.5 bg-white/40 rounded-full absolute top-1.5 left-1/2 -translate-x-1/2"
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_attack_altclick`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="inline-flex items-center gap-2">
                        ${this.renderKey(a.buildMenuModifier)}
                        <span class="text-white/40 font-bold">+</span>
                        <div
                          class="w-5 h-8 border border-white/40 rounded-full relative"
                        >
                          <div
                            class="absolute top-0 left-0 w-1/2 h-1/2 bg-red-500/80 rounded-tl-full"
                          ></div>
                          <div
                            class="w-0.5 h-1.5 bg-white/40 rounded-full absolute top-1.5 left-1/2 -translate-x-1/2"
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_build`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="inline-flex items-center gap-2">
                        ${this.renderKey(a.emojiMenuModifier)}
                        <span class="text-white/40 font-bold">+</span>
                        <div
                          class="w-5 h-8 border border-white/40 rounded-full relative"
                        >
                          <div
                            class="absolute top-0 left-0 w-1/2 h-1/2 bg-red-500/80 rounded-tl-full"
                          ></div>
                          <div
                            class="w-0.5 h-1.5 bg-white/40 rounded-full absolute top-1.5 left-1/2 -translate-x-1/2"
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_emote`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.quickChat)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_quick_chat`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.emojiMenu)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_emote`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.playerPanel)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_player_panel`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.centerCamera)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`user_setting.center_camera_desc`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.pauseGame)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_pause_game`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="flex flex-wrap gap-2">
                        ${this.renderKey(a.gameSpeedDown)}
                        ${this.renderKey(a.gameSpeedUp)}
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_game_speed`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="flex flex-wrap gap-2">
                        ${this.renderKey(a.zoomOut)}
                        ${this.renderKey(a.zoomIn)}
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_zoom`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="flex flex-wrap gap-1 max-w-[200px]">
                        ${this.renderKey(a.moveUp)}
                        ${this.renderKey(a.moveLeft)}
                        ${this.renderKey(a.moveDown)}
                        ${this.renderKey(a.moveRight)}
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_move_camera`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="flex flex-wrap gap-2">
                        ${this.renderKey(a.attackRatioDown)}
                        ${this.renderKey(a.attackRatioUp)}
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_ratio_change`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="inline-flex items-center gap-2">
                        ${this.renderKey(a.shiftKey)}
                        <span class="text-white/40 font-bold">+</span>
                        <div class="flex items-center gap-1">
                          <div
                            class="w-5 h-8 border border-white/40 rounded-full relative"
                          >
                            <div
                              class="w-0.5 h-2 bg-red-400 rounded-full absolute top-1.5 left-1/2 -translate-x-1/2"
                            ></div>
                          </div>
                          <div class="flex flex-col text-[10px] text-white/50">
                            <span>↑</span>
                            <span>↓</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_ratio_change`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="inline-flex items-center gap-2">
                        ${this.renderKey(a.altKey)}
                        <span class="text-white/40 font-bold">+</span>
                        ${this.renderKey(a.resetGfx)}
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_reset_gfx`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div
                        class="w-5 h-8 border border-white/40 rounded-full relative"
                      >
                        <div
                          class="w-0.5 h-2 bg-red-400 rounded-full absolute top-1.5 left-1/2 -translate-x-1/2"
                        ></div>
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_auto_upgrade`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      <div class="inline-flex items-center gap-2">
                        ${this.renderKey(a.boxSelectWarships)}
                        <span class="text-white/40 font-bold">+</span>
                        <span class="text-white/50 text-xs"
                          >${u(`help_modal.drag`)}</span
                        >
                      </div>
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_warship_multiselect`)}
                    </td>
                  </tr>
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5">
                      ${this.renderKey(a.selectAllWarships)}
                    </td>
                    <td class="py-3 border-b border-white/5 text-white/70">
                      ${u(`help_modal.action_warship_selectall`)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- UI Interface Section -->
          <section class="mb-8 mt-8">
            <div class="flex items-center gap-3 mb-6">
              <div class="text-blue-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="3" y1="9" x2="21" y2="9"></line>
                  <line x1="9" y1="21" x2="9" y2="9"></line>
                </svg>
              </div>
              <h3
                class="text-xl font-bold uppercase tracking-widest text-white/90"
              >
                ${u(`help_modal.ui_section`)}
              </h3>
              <div
                class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
              ></div>
            </div>

            <div class="grid grid-cols-1 gap-6">
              <!-- Leaderboard -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col md:flex-row gap-6 hover:bg-white/5 transition-colors"
              >
                <div class="flex flex-col items-center gap-3 shrink-0">
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-blue-300"
                    >${u(`help_modal.ui_leaderboard`)}</span
                  >
                  <img
                    src=${r(`images/helpModal/leaderboard2.webp`)}
                    alt="Leaderboard"
                    class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                    loading="lazy"
                  />
                </div>
                <div
                  class="flex items-center text-white/70 text-sm leading-relaxed"
                >
                  <p>${u(`help_modal.ui_leaderboard_desc`)}</p>
                </div>
              </div>

              <!-- Control Panel -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col md:flex-row gap-6 hover:bg-white/5 transition-colors"
              >
                <div class="flex flex-col items-center gap-3 shrink-0">
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-blue-300"
                    >${u(`help_modal.ui_control`)}</span
                  >
                  <img
                    src=${r(`images/helpModal/controlPanel.webp`)}
                    alt="Control Panel"
                    class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                    loading="lazy"
                  />
                </div>
                <div class="flex flex-col justify-center text-white/70 text-sm">
                  <p class="mb-4 leading-relaxed">
                    ${u(`help_modal.ui_control_desc`)}
                  </p>
                  <ul class="space-y-2 list-disc ps-4 text-white/60">
                    <li>${u(`help_modal.ui_gold`)}</li>
                    <li>${u(`help_modal.ui_attack_ratio`)}</li>
                  </ul>
                </div>
              </div>

              <!-- Events Panel -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col md:flex-row gap-6 hover:bg-white/5 transition-colors"
              >
                <div class="flex flex-col items-center gap-3 shrink-0">
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-blue-300"
                    >${u(`help_modal.ui_events`)}</span
                  >
                  <div class="flex flex-col gap-2">
                    <img
                      src=${r(`images/helpModal/eventsPanel.webp`)}
                      alt="Events"
                      class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                      loading="lazy"
                    />
                    <img
                      src=${r(`images/helpModal/eventsPanelAttack.webp`)}
                      alt="Events Attack"
                      class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div class="flex flex-col justify-center text-white/70 text-sm">
                  <p class="mb-4 leading-relaxed">
                    ${u(`help_modal.ui_events_desc`)}
                  </p>
                  <ul class="space-y-2 list-disc ps-4 text-white/60">
                    <li>${u(`help_modal.ui_events_alliance`)}</li>
                    <li>${u(`help_modal.ui_events_attack`)}</li>
                    <li>${u(`help_modal.ui_events_quickchat`)}</li>
                  </ul>
                </div>
              </div>

              <!-- Options -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col md:flex-row gap-6 hover:bg-white/5 transition-colors"
              >
                <div class="flex flex-col items-center gap-3 shrink-0">
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-blue-300"
                    >${u(`help_modal.ui_options`)}</span
                  >
                  <img
                    src=${r(`images/helpModal/options2.webp`)}
                    alt="Options"
                    class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                    loading="lazy"
                  />
                </div>
                <div class="flex flex-col justify-center text-white/70 text-sm">
                  <p class="mb-4 leading-relaxed">
                    ${u(`help_modal.ui_options_desc`)}
                  </p>
                  <ul class="space-y-2 list-disc ps-4 text-white/60">
                    <li>${u(`help_modal.option_timer`)}</li>
                    <li>${u(`help_modal.option_speed`)}</li>
                    <li>${u(`help_modal.option_pause`)}</li>
                    <li>${u(`help_modal.option_settings`)}</li>
                    <li>${u(`help_modal.option_exit`)}</li>
                  </ul>
                </div>
              </div>

              <!-- Player Overlay -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col md:flex-row gap-6 hover:bg-white/5 transition-colors"
              >
                <div class="flex flex-col items-center gap-3 shrink-0">
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-blue-300"
                    >${u(`help_modal.ui_playeroverlay`)}</span
                  >
                  <img
                    src=${r(`images/helpModal/playerInfoOverlay.webp`)}
                    alt="Player Info"
                    class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                    loading="lazy"
                  />
                </div>
                <div
                  class="flex items-center text-white/70 text-sm leading-relaxed"
                >
                  <p>${u(`help_modal.ui_playeroverlay_desc`)}</p>
                </div>
              </div>
            </div>
          </section>

          <!-- Radial Menu Section -->
          <section class="mb-8">
            <div class="flex items-center gap-3 mb-6">
              <div class="text-blue-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </div>
              <h3
                class="text-xl font-bold uppercase tracking-widest text-white/90"
              >
                ${u(`help_modal.radial_title`)}
              </h3>
              <div
                class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
              ></div>
            </div>

            <div
              class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col md:flex-row gap-6 hover:bg-white/5 transition-colors"
            >
              <div class="flex flex-col gap-4 shrink-0">
                <img
                  src=${r(`images/helpModal/radialMenu2.webp`)}
                  alt="Radial Menu"
                  class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                  loading="lazy"
                />
                <img
                  src=${r(`images/helpModal/radialMenuAlly.webp`)}
                  alt="Radial Menu Ally"
                  class="rounded-lg shadow-lg border border-white/20 max-w-[200px]"
                  loading="lazy"
                />
              </div>
              <div class="text-white/70 text-sm">
                <p class="mb-4 leading-relaxed">
                  ${u(`help_modal.radial_desc`)}
                </p>
                <ul class="space-y-3">
                  <li class="flex items-center gap-3">
                    <img
                      src=${r(`images/BuildIconWhite.svg`)}
                      class="w-8 h-8 scale-75 origin-left"
                    />
                    <span>${u(`help_modal.radial_build`)}</span>
                  </li>
                  <li class="flex items-center gap-3">
                    <img
                      src=${r(`images/InfoIcon.svg`)}
                      class="w-8 h-8 scale-75 origin-left"
                    />
                    <span>${u(`help_modal.radial_info`)}</span>
                  </li>
                  <li class="flex items-center gap-3">
                    <img
                      src=${r(`images/BoatIconWhite.svg`)}
                      class="w-8 h-8 scale-75 origin-left"
                    />
                    <span>${u(`help_modal.radial_boat`)}</span>
                  </li>
                  <li class="flex items-center gap-3">
                    <img
                      src=${r(`images/AllianceIconWhite.svg`)}
                      class="w-8 h-8 scale-75 origin-left"
                    />
                    <span>${u(`help_modal.info_alliance`)}</span>
                  </li>
                  <li class="flex items-center gap-3">
                    <img
                      src=${r(`images/TraitorIconWhite.svg`)}
                      class="w-8 h-8 scale-75 origin-left"
                    />
                    <span>${u(`help_modal.ally_betray`)}</span>
                  </li>
                  <li class="flex items-center gap-3">
                    <img
                      src=${r(`images/DonateTroopIconWhite.svg`)}
                      class="w-8 h-8 scale-75 origin-left"
                    />
                    <span
                      >${u(`help_modal.radial_donate_troops`)}</span
                    >
                  </li>
                  <li class="flex items-center gap-3">
                    <img
                      src=${r(`images/DonateGoldIconWhite.svg`)}
                      class="w-8 h-8 scale-75 origin-left"
                    />
                    <span
                      >${u(`help_modal.radial_donate_gold`)}</span
                    >
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <!-- Info/Ally Panels Section -->
          <section class="mb-8">
            <div class="flex items-center gap-3 mb-6">
              <div class="text-blue-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
              </div>
              <h3
                class="text-xl font-bold uppercase tracking-widest text-white/90"
              >
                ${u(`help_modal.info_title`)}
              </h3>
              <div
                class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
              ></div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Enemy Info -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col gap-6 hover:bg-white/5 transition-colors"
              >
                <div class="flex flex-col items-center gap-3">
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-blue-300"
                    >${u(`help_modal.info_enemy_panel`)}</span
                  >
                  <img
                    src=${r(`images/helpModal/infoMenu2.webp`)}
                    alt="Enemy Info"
                    class="rounded-lg shadow-lg border border-white/20 max-w-[240px]"
                    loading="lazy"
                  />
                </div>
                <div class="text-white/70 text-sm">
                  <p class="mb-4 leading-relaxed">
                    ${u(`help_modal.info_enemy_desc`)}
                  </p>
                  <ul class="space-y-3">
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/ChatIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                      <span>${u(`help_modal.info_chat`)}</span>
                    </li>
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/TargetIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                      <span>${u(`help_modal.info_target`)}</span>
                    </li>
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/AllianceIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                      <span>${u(`help_modal.info_alliance`)}</span>
                    </li>
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/EmojiIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                      <span>${u(`help_modal.info_emoji`)}</span>
                    </li>
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/StopIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                        loading="lazy"
                      />
                      <span>${u(`help_modal.info_trade`)}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <!-- Ally Info -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-6 flex flex-col gap-6 hover:bg-white/5 transition-colors"
              >
                <div class="flex flex-col items-center gap-3">
                  <span
                    class="text-xs font-bold uppercase tracking-wider text-blue-300"
                    >${u(`help_modal.info_ally_panel`)}</span
                  >
                  <img
                    src=${r(`images/helpModal/infoMenu2Ally.webp`)}
                    alt="Ally Info"
                    class="rounded-lg shadow-lg border border-white/20 max-w-[240px]"
                    loading="lazy"
                  />
                </div>
                <div class="text-white/70 text-sm">
                  <p class="mb-4 leading-relaxed">
                    ${u(`help_modal.info_ally_desc`)}
                  </p>
                  <ul class="space-y-3">
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/TraitorIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                      <span>${u(`help_modal.ally_betray`)}</span>
                    </li>
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/DonateTroopIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                      <span>${u(`help_modal.ally_donate`)}</span>
                    </li>
                    <li class="flex items-center gap-3">
                      <img
                        src=${r(`images/DonateGoldIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                      <span
                        >${u(`help_modal.ally_donate_gold`)}</span
                      >
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <!-- Build Menu Section -->
          <section class="mb-8">
            <div class="flex items-center gap-3 mb-6">
              <div class="text-blue-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path>
                  <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path>
                  <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path>
                </svg>
              </div>
              <h3
                class="text-xl font-bold uppercase tracking-widest text-white/90"
              >
                ${u(`help_modal.build_menu_title`)}
              </h3>
              <div
                class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
              ></div>
            </div>

            <p class="mb-4 text-white/70 text-sm">
              ${u(`help_modal.build_menu_desc`)}
            </p>

            <div class="overflow-hidden rounded-xl border border-white/10">
              <table class="w-full border-collapse">
                <thead class="bg-white/10">
                  <tr>
                    <th
                      class="py-3 ps-4 text-start text-xs font-bold uppercase tracking-wider text-blue-300 w-[20%]"
                    >
                      ${u(`help_modal.build_name`)}
                    </th>
                    <th
                      class="py-3 text-start text-xs font-bold uppercase tracking-wider text-blue-300 w-[8%]"
                    >
                      ${u(`help_modal.build_icon`)}
                    </th>
                    <th
                      class="py-3 text-start text-xs font-bold uppercase tracking-wider text-blue-300"
                    >
                      ${u(`help_modal.build_desc`)}
                    </th>
                  </tr>
                </thead>
                <tbody class="text-white/80">
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.city`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/CityIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_city_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.defense_post`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/ShieldIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_defense_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.port`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/PortIcon.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_port_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.factory`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/FactoryIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_factory_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.warship`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/BattleshipIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_warship_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.missile_silo`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/MissileSiloIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_silo_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.sam_launcher`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/SamLauncherIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_sam_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.atom_bomb`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/NukeIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_atom_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.hydrogen_bomb`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/MushroomCloudIconWhite.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_hydrogen_desc`)}
                    </td>
                  </tr>
                  <tr class="bg-white/5 hover:bg-white/10 transition-colors">
                    <td class="py-3 ps-4 border-b border-white/5 font-medium">
                      ${u(`unit_type.mirv`)}
                    </td>
                    <td class="py-3 border-b border-white/5">
                      <img
                        src=${r(`images/MIRVIcon.svg`)}
                        class="w-8 h-8 scale-75 origin-left"
                      />
                    </td>
                    <td
                      class="py-3 border-b border-white/5 text-white/60 text-sm"
                    >
                      ${u(`help_modal.build_mirv_desc`)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <!-- Player Icons Section -->
          <section class="mb-4">
            <div class="flex items-center gap-3 mb-6">
              <div class="text-blue-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <h3
                class="text-xl font-bold uppercase tracking-widest text-white/90"
              >
                ${u(`help_modal.player_icons`)}
              </h3>
              <div
                class="flex-1 h-px bg-gradient-to-r from-blue-500/50 to-transparent"
              ></div>
            </div>

            <p class="mb-6 text-white/70 text-sm">
              ${u(`help_modal.icon_desc`)}
            </p>

            <div class="grid grid-cols-2 md:grid-cols-3 gap-6">
              <!-- Crown -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-4 flex flex-col items-center gap-3 hover:bg-white/5 transition-colors"
              >
                <img
                  src=${r(`images/helpModal/crown.webp`)}
                  alt="Rank 1"
                  class="rounded shadow-lg border border-white/10 h-24 w-auto object-contain"
                  loading="lazy"
                />
                <span
                  class="text-xs font-bold uppercase tracking-wider text-white text-center"
                >
                  ${u(`help_modal.icon_crown`)}
                </span>
              </div>

              <!-- Traitor -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-4 flex flex-col items-center gap-3 hover:bg-white/5 transition-colors"
              >
                <img
                  src=${r(`images/helpModal/traitor2.webp`)}
                  alt="Traitor"
                  class="rounded shadow-lg border border-white/10 h-24 w-auto object-contain"
                  loading="lazy"
                />
                <span
                  class="text-xs font-bold uppercase tracking-wider text-white text-center"
                >
                  ${u(`help_modal.icon_traitor`)}
                </span>
              </div>

              <!-- Ally -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-4 flex flex-col items-center gap-3 hover:bg-white/5 transition-colors"
              >
                <img
                  src=${r(`images/helpModal/ally2.webp`)}
                  alt="Ally"
                  class="rounded shadow-lg border border-white/10 h-24 w-auto object-contain"
                  loading="lazy"
                />
                <span
                  class="text-xs font-bold uppercase tracking-wider text-white text-center"
                >
                  ${u(`help_modal.icon_ally`)}
                </span>
              </div>

              <!-- Embargo -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-4 flex flex-col items-center gap-3 hover:bg-white/5 transition-colors"
              >
                <img
                  src=${r(`images/helpModal/embargo.webp`)}
                  alt="Embargo"
                  class="rounded shadow-lg border border-white/10 h-24 w-auto object-contain"
                  loading="lazy"
                />
                <span
                  class="text-xs font-bold uppercase tracking-wider text-white text-center"
                >
                  ${u(`help_modal.icon_embargo`)}
                </span>
              </div>

              <!-- Alliance Request -->
              <div
                class="bg-black/20 rounded-xl border border-white/10 p-4 flex flex-col items-center gap-3 hover:bg-white/5 transition-colors"
              >
                <img
                  src=${r(`images/helpModal/allianceRequest.webp`)}
                  alt="Request"
                  class="rounded shadow-lg border border-white/10 h-24 w-auto object-contain"
                  loading="lazy"
                />
                <span
                  class="text-xs font-bold uppercase tracking-wider text-white text-center"
                >
                  ${u(`help_modal.icon_request`)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    `}openTroubleshooting(){let e=document.querySelector(`troubleshooting-modal`);if(!e||!(e instanceof g)){console.warn(`Troubleshooting modal element not found`);return}e.open()}onOpen(){this.keybinds=this.getKeybinds(),this.videoIframe&&(this.videoIframe.src=i)}onClose(){this.videoIframe&&(this.videoIframe.src=``),this.videoPlayer?.pause()}};d([m()],_.prototype,`keybinds`,void 0),d([s(`#tutorial-video-iframe`)],_.prototype,`videoIframe`,void 0),d([s(`#tutorial-video-player`)],_.prototype,`videoPlayer`,void 0),_=d([c(`help-modal`)],_);export{_ as HelpModal};