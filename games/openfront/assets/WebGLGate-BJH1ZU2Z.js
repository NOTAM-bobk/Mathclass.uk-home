import{Bc as e,Eo as t,Fc as n,bo as r,fs as i,go as a,xo as o,yo as s,zc as c}from"./index-Dqhk25Ub.js";var l=[{title:`Google Chrome`,steps:[`Click the three dots in the top-right corner and select Settings.`,`Click System on the left menu.`,`Toggle on "Use graphics/hardware acceleration when available".`,`Relaunch your browser.`,`Type chrome://flags into your address bar and press Enter.`,`Search for WebGL in the flags search bar.`,`Set "WebGL Draft Extensions" (and "WebGL Developer Extensions", if shown) to Enabled.`,`Click Relaunch to apply the changes.`]},{title:`Microsoft Edge`,steps:[`Click the three dots in the top-right corner and choose Settings.`,`Select "System and performance" on the left menu.`,`Ensure "Use hardware acceleration when available" is toggled on.`,`Go to edge://flags in your address bar and press Enter.`,`Search for WebGL and set "WebGL Draft Extensions" to Enabled.`,`Click Restart to apply.`]},{title:`Mozilla Firefox`,steps:[`Type about:config in the address bar and press Enter (accept any warning prompts).`,`Search for webgl.disabled and ensure the value is set to false.`,`Search for webgl.force-enabled and toggle the value to true.`,`Restart your browser.`]}],u=[{title:`Firefox / LibreWolf / Mullvad Browser`,steps:[`Type about:config in the address bar and press Enter (accept any warning prompts).`,`Search for privacy.resistFingerprinting.exemptedDomains.`,`Add ${window.location.hostname} to the value (comma-separated if other domains are already listed).`,`Restart your browser.`]}],d=[`This keeps fingerprinting protection active everywhere else — only this site is exempted.`,`Alternatively, set privacy.resistFingerprinting to false to turn the protection off entirely.`],f=[{title:`Restart your browser`,steps:[`Close every window of your browser, not just this tab.`,`Open it again and come back to this page.`]}],p=[`If it keeps happening, update your graphics drivers and close other tabs that use a lot of graphics (games, video, maps) while you play.`,`Lowering the in-game graphics settings also makes it less likely.`],m=[`Mac: WebGL is on by default. If it has been restricted, open Safari > Settings (or Preferences) > Websites > WebGL and set WebGL to Allow or On for this site or globally.`,`iPhone/iPad: WebGL is natively supported and always on for iOS 8 and later.`],h=[`desktop_webgl_gate.step_quit`,`desktop_webgl_gate.step_restart_steam`,`desktop_webgl_gate.step_restart_computer`,`desktop_webgl_gate.step_drivers`],g=class extends o{constructor(...e){super(...e),this.status=`software`}createRenderRoot(){return this}render(){if(this.status!==`limited`&&c())return this.renderDesktop();let e=this.status===`limited`,n=this.status===`software`,r=this.status===`blocked`,i=e?`Your browser is limiting WebGL`:n?`Hardware acceleration is off`:r?`Your browser paused graphics for this site`:`WebGL2 not supported`,a=e?`A privacy setting is capping WebGL texture sizes below what the game needs, so the map may render with black areas. This is usually "resist fingerprinting" protection, which is on by default in some Firefox-based browsers. Here is how to exempt this site:`:n?`Your browser is rendering without GPU acceleration, so the game can't run smoothly. Here is how to activate it across the most popular web browsers:`:r?`Your graphics card reset during a game, and your browser has stopped this site from using it until the browser restarts. Your device supports the game; a restart clears this:`:`Your browser doesn't support WebGL2, which this game requires. Here is how to enable it across the most popular web browsers:`,o=e?u:r?f:l,s=e||r?`Notes`:`Safari`,h=e?d:r?p:m;return t`
      <div
        class="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 p-5"
      >
        <div
          class="w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-xl bg-surface text-white shadow-2xl"
        >
          <h2 class="text-xl font-bold mb-3">${i}</h2>
          <p class="text-sm leading-relaxed text-white/85 mb-5">${a}</p>
          ${o.map(e=>t`
              <section class="mb-5">
                <h3 class="text-sm font-bold text-white mb-1.5">
                  ${e.title}
                </h3>
                <ol
                  class="pl-5 list-decimal text-sm leading-relaxed text-white/85 space-y-1.5"
                >
                  ${e.steps.map(e=>t`<li>${e}</li>`)}
                </ol>
              </section>
            `)}
          <section class="mb-0">
            <h3 class="text-sm font-bold text-white mb-1.5">${s}</h3>
            <ul
              class="pl-5 list-disc text-sm leading-relaxed text-white/85 space-y-1.5"
            >
              ${h.map(e=>t`<li>${e}</li>`)}
            </ul>
          </section>
          ${e?t`
                  <button
                    class="mt-5 w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-bold text-white transition-colors"
                    @click=${()=>this.remove()}
                  >
                    Continue anyway
                  </button>
                `:null}
        </div>
      </div>
    `}renderDesktop(){return t`
      <div
        class="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 p-5"
      >
        <div
          class="w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-xl bg-surface text-white shadow-2xl"
        >
          <h2 class="text-xl font-bold mb-3">
            ${i(`desktop_webgl_gate.title`)}
          </h2>
          <p class="text-sm leading-relaxed text-white/85 mb-5">
            ${i(`desktop_webgl_gate.intro`)}
          </p>
          <ol
            class="pl-5 list-decimal text-sm leading-relaxed text-white/85 space-y-1.5"
          >
            ${h.map(e=>t`<li>${i(e)}</li>`)}
          </ol>
          ${n()===null?null:t`
                  <button
                    class="mt-5 w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-bold text-white transition-colors"
                    @click=${()=>e()}
                  >
                    ${i(`desktop_webgl_gate.quit`)}
                  </button>
                `}
        </div>
      </div>
    `}};a([s()],g.prototype,`status`,void 0),g=a([r(`webgl-gate`)],g);export{g as WebGLGate};