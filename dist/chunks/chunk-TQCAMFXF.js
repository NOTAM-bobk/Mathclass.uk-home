import{a as A,c as U}from"./chunk-7SZRL6FY.js";var va=A(l=>{"use strict";var E=Symbol.for("react.transitional.element"),Fa=Symbol.for("react.portal"),qa=Symbol.for("react.fragment"),Oa=Symbol.for("react.strict_mode"),Ua=Symbol.for("react.profiler"),Ha=Symbol.for("react.consumer"),Ga=Symbol.for("react.context"),Ea=Symbol.for("react.forward_ref"),za=Symbol.for("react.suspense"),Va=Symbol.for("react.memo"),Ia=Symbol.for("react.lazy"),Wa=Symbol.for("react.activity"),Na=Symbol.for("react.view_transition"),ha=Symbol.iterator;function Xa(e){return e===null||typeof e!="object"?null:(e=ha&&e[ha]||e["@@iterator"],typeof e=="function"?e:null)}var xa={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},wa=Object.assign,Ca={};function m(e,t,o){this.props=e,this.context=t,this.refs=Ca,this.updater=o||xa}m.prototype.isReactComponent={};m.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};m.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function ka(){}ka.prototype=m.prototype;function z(e,t,o){this.props=e,this.context=t,this.refs=Ca,this.updater=o||xa}var V=z.prototype=new ka;V.constructor=z;wa(V,m.prototype);V.isPureReactComponent=!0;var ma=Array.isArray;function G(){}var i={H:null,A:null,T:null,S:null},ya=Object.prototype.hasOwnProperty;function W(e,t,o){var s=o.ref;return{$$typeof:E,type:e,key:t,ref:s!==void 0?s:null,props:o}}function ja(e,t){return W(e.type,t,e.props)}function N(e){return typeof e=="object"&&e!==null&&e.$$typeof===E}function _a(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(o){return t[o]})}var ga=/\/+/g;function H(e,t){return typeof e=="object"&&e!==null&&e.key!=null?_a(""+e.key):t.toString(36)}function Ka(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(G,G):(e.status="pending",e.then(function(t){e.status==="pending"&&(e.status="fulfilled",e.value=t)},function(t){e.status==="pending"&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function h(e,t,o,s,d){var r=typeof e;(r==="undefined"||r==="boolean")&&(e=null);var u=!1;if(e===null)u=!0;else switch(r){case"bigint":case"string":case"number":u=!0;break;case"object":switch(e.$$typeof){case E:case Fa:u=!0;break;case Ia:return u=e._init,h(u(e._payload),t,o,s,d)}}if(u)return d=d(e),u=s===""?"."+H(e,0):s,ma(d)?(o="",u!=null&&(o=u.replace(ga,"$&/")+"/"),h(d,t,o,"",function(c){return c})):d!=null&&(N(d)&&(d=ja(d,o+(d.key==null||e&&e.key===d.key?"":(""+d.key).replace(ga,"$&/")+"/")+u)),t.push(d)),1;u=0;var f=s===""?".":s+":";if(ma(e))for(var n=0;n<e.length;n++)s=e[n],r=f+H(s,n),u+=h(s,t,o,r,d);else if(n=Xa(e),typeof n=="function")for(e=n.call(e),n=0;!(s=e.next()).done;)s=s.value,r=f+H(s,n++),u+=h(s,t,o,r,d);else if(r==="object"){if(typeof e.then=="function")return h(Ka(e),t,o,s,d);throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.")}return u}function M(e,t,o){if(e==null)return e;var s=[],d=0;return h(e,s,"","",function(r){return t.call(o,r,d++)}),s}function Za(e){if(e._status===-1){var t=e._result,o=t();o.then(function(s){(e._status===0||e._status===-1)&&(e._status=1,e._result=s,o.status===void 0&&(o.status="fulfilled",o.value=s))},function(s){(e._status===0||e._status===-1)&&(e._status=2,e._result=s,o.status===void 0&&(o.status="rejected",o.reason=s))}),e._status===-1&&(e._status=0,e._result=o)}if(e._status===1)return e._result.default;throw e._result}var La=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)};function Sa(e){var t=i.T,o={};o.types=t!==null?t.types:null,i.T=o;try{var s=e(),d=i.S;d!==null&&d(o,s),typeof s=="object"&&s!==null&&typeof s.then=="function"&&s.then(G,La)}catch(r){La(r)}finally{t!==null&&o.types!==null&&(t.types=o.types),i.T=t}}function ba(e){var t=i.T;if(t!==null){var o=t.types;o===null?t.types=[e]:o.indexOf(e)===-1&&o.push(e)}else Sa(ba.bind(null,e))}var Ya={map:M,forEach:function(e,t,o){M(e,function(){t.apply(this,arguments)},o)},count:function(e){var t=0;return M(e,function(){t++}),t},toArray:function(e){return M(e,function(t){return t})||[]},only:function(e){if(!N(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};l.Activity=Wa;l.Children=Ya;l.Component=m;l.Fragment=qa;l.Profiler=Ua;l.PureComponent=z;l.StrictMode=Oa;l.Suspense=za;l.ViewTransition=Na;l.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=i;l.__COMPILER_RUNTIME={__proto__:null,c:function(e){return i.H.useMemoCache(e)}};l.addTransitionType=ba;l.cache=function(e){return function(){return e.apply(null,arguments)}};l.cacheSignal=function(){return null};l.cloneElement=function(e,t,o){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var s=wa({},e.props),d=e.key;if(t!=null)for(r in t.key!==void 0&&(d=""+t.key),t)!ya.call(t,r)||r==="key"||r==="__self"||r==="__source"||r==="ref"&&t.ref===void 0||(s[r]=t[r]);var r=arguments.length-2;if(r===1)s.children=o;else if(1<r){for(var u=Array(r),f=0;f<r;f++)u[f]=arguments[f+2];s.children=u}return W(e.type,d,s)};l.createContext=function(e){return e={$$typeof:Ga,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:Ha,_context:e},e};l.createElement=function(e,t,o){var s,d={},r=null;if(t!=null)for(s in t.key!==void 0&&(r=""+t.key),t)ya.call(t,s)&&s!=="key"&&s!=="__self"&&s!=="__source"&&(d[s]=t[s]);var u=arguments.length-2;if(u===1)d.children=o;else if(1<u){for(var f=Array(u),n=0;n<u;n++)f[n]=arguments[n+2];d.children=f}if(e&&e.defaultProps)for(s in u=e.defaultProps,u)d[s]===void 0&&(d[s]=u[s]);return W(e,r,d)};l.createRef=function(){return{current:null}};l.forwardRef=function(e){return{$$typeof:Ea,render:e}};l.isValidElement=N;l.lazy=function(e){return{$$typeof:Ia,_payload:{_status:-1,_result:e},_init:Za}};l.memo=function(e,t){return{$$typeof:Va,type:e,compare:t===void 0?null:t}};l.startTransition=Sa;l.unstable_useCacheRefresh=function(){return i.H.useCacheRefresh()};l.use=function(e){return i.H.use(e)};l.useActionState=function(e,t,o){return i.H.useActionState(e,t,o)};l.useCallback=function(e,t){return i.H.useCallback(e,t)};l.useContext=function(e){return i.H.useContext(e)};l.useDebugValue=function(){};l.useDeferredValue=function(e,t){return i.H.useDeferredValue(e,t)};l.useEffect=function(e,t){return i.H.useEffect(e,t)};l.useEffectEvent=function(e){return i.H.useEffectEvent(e)};l.useId=function(){return i.H.useId()};l.useImperativeHandle=function(e,t,o){return i.H.useImperativeHandle(e,t,o)};l.useInsertionEffect=function(e,t){return i.H.useInsertionEffect(e,t)};l.useLayoutEffect=function(e,t){return i.H.useLayoutEffect(e,t)};l.useMemo=function(e,t){return i.H.useMemo(e,t)};l.useOptimistic=function(e,t){return i.H.useOptimistic(e,t)};l.useReducer=function(e,t,o){return i.H.useReducer(e,t,o)};l.useRef=function(e){return i.H.useRef(e)};l.useState=function(e){return i.H.useState(e)};l.useSyncExternalStore=function(e,t,o){return i.H.useSyncExternalStore(e,t,o)};l.useTransition=function(){return i.H.useTransition()};l.version="19.3.1"});var D=A((dt,Ta)=>{"use strict";Ta.exports=va()});var Ba=A(q=>{"use strict";var et=Symbol.for("react.transitional.element"),at=Symbol.for("react.fragment");function Da(e,t,o){var s=null;if(o!==void 0&&(s=""+o),t.key!==void 0&&(s=""+t.key),"key"in t){o={};for(var d in t)d!=="key"&&(o[d]=t[d])}else o=t;return t=o.ref,{$$typeof:et,type:e,key:s,ref:t!==void 0?t:null,props:o}}q.Fragment=at;q.jsx=Da;q.jsxs=Da});var tt=A((hl,Ra)=>{"use strict";Ra.exports=Ba()});var g="1.9.46",lt=[{version:"1.9.46",date:"December 2026",title:"Twelve Tools badge in the site footer",changes:["Added the Featured on Twelve Tools badge to the footer on the home page, in the static HTML and in the page itself."]},{version:"1.9.45",date:"December 2026",title:"Admin chat names need the /0311/ code",changes:["The chat blocks the names admin and The Admin in any capitalization, spacing, symbols or look-alike letters.","Sending a message with the /0311/ code unlocks the admin name for that browser, and the code still stays hidden."]},{version:"1.9.44",date:"December 2026",title:"Chat /0311/ code turns moderation off and is hidden",changes:["A chat message with the /0311/ code skips the blocked word check and the AI moderation check.","The /0311/ code is removed before the message is saved, so nobody sees it in the chat."]},{version:"1.9.43",date:"December 2026",title:"Chat allows mild, non-targeted swearing",changes:["The chat AI is less likely to block mild profanity when it is not directed at or used to harass someone."]},{version:"1.9.42",date:"December 2026",title:"Chat moderation uses more context",changes:["The chat AI now distinguishes clear harmful content from neutral discussion, good-faith reports, and non-graphic game or story references.","Ordinary clothing, fictional action, and unusual or silly images are less likely to be blocked when they are not actually unsafe."]},{version:"1.9.41",date:"December 2026",title:"Chat AI checks photos and GIFs, and the Go Ultra button is gone",changes:["The chat AI now looks at every photo and GIF before a message is saved. It blocks photos and GIF frames that are nude, sexual, violent, gross, hateful or otherwise inappropriate for a school-friendly site.","Animated GIFs are checked across the whole animation: the chat server turns up to eight GIF frames into pictures for the AI, instead of sending a GIF file the AI cannot read.","Removed the Go Ultra button from the header and the phone menu.","Removed the GitHub source code link from Settings."]},{version:"1.9.40",date:"December 2026",title:"The chat server now rejects blocked words too",changes:["The chat server now rejects any message or display name with a word from chatblockedwordlist.txt, so skipping the browser check cannot send blocked text.","If the server cannot load the blocked list, it refuses the message instead of saving it unchecked."]},{version:"1.9.39",date:"December 2026",title:"Blocked chat words now delete the whole message text",changes:["When a chat message contains a word from chatblockedwordlist.txt, the whole message text is deleted instead of keeping the first and last letters.","The chat does not send a message with a blocked word. The draft is cleared and the chat says the whole message was deleted.","Saved messages with a blocked word show no text, or only their photo when one was attached."]},{version:"1.9.38",date:"December 2026",title:"Gemini key stays in Cloudflare and messages need a successful AI check",changes:["The chat Worker now reads the GEMINI_API_KEY Cloudflare environment variable and sends it only on message posts.",'If that key is missing or the AI check cannot succeed, the message is not saved and the chat says "Unable to send messages."']},{version:"1.9.37",date:"December 2026",title:"Chat only on poly2, stricter moderation, and the Google Sites chat embed is gone",changes:["The chat panel, chat links, visitor counter and chat settings now appear only on poly2.benlaunches.icu. Other hosts hide them, and the chat backend rejects their requests.","The chat AI now refuses racism, slurs, fights, violence and guns. A fixed server-side screen blocks clear violations before Gemini is called, including leet and spaced-out attempts.","Removed the Google Sites chat embed and its builder. The game embed codes for Google Sites stay."]},{version:"1.9.36",date:"December 2026",title:"The chat starts fresh with zero messages",changes:["Cleared the saved chat messages and their photos.","Old copies of sent messages kept in the browser are removed, so a cleared chat shows zero messages."]},{version:"1.9.35",date:"December 2026",title:'The chat says "Unable to send messages." when the AI check cannot run',changes:['When the AI moderation check is unavailable, the chat now says "Unable to send messages." instead of a longer technical message. Messages are still held until the check works again.']},{version:"1.9.34",date:"December 2026",title:"A first-open chat disclaimer, a good-behavior checkbox, and tighter rate limits",changes:["The first time you open the chat in a browser, a disclaimer explains that reports of bad behavior mean chat has to be moderated.",'You must tick "I will be a good boy" before the chat opens; the answer is remembered in this browser.',"The chat is rate limited to 5 messages a minute with a 5-second gap, and the server allows 20 messages a minute and 6 photos every 10 minutes."]},{version:"1.9.33",date:"December 2026",title:"Chat v2 is back, with Gemini checking every message first",changes:["The chat panel, visitor counter, Community chat link, phone Chat tab and chat settings are back in the same style as before.","Every message now goes through Google AI Studio Gemini on the server before it is saved, and photos are checked with their captions.",`If the AI flags a message as bad, it is not sent and the chat says "Don't be a naughty boy."; your draft stays so you can edit it.`,"If the moderation check cannot run, the message is held instead of being sent unchecked. The chat needs the GEMINI_API_KEY secret on its Supabase function."]},{version:"1.9.32",date:"December 2026",title:"The chat is completely gone from the site UI",changes:["Deleted the chat panel, the full-screen chat view, the Chat link in the side navigation and the Chat tab on phones.","Deleted the Chat link from the Sites menu, the side chat switch and the chat notification option in Settings.","Removed the chat-only UI code and its assets; the chat backend and standalone Google Sites embed stay in place.","The chat column and the visitor counter under it are gone, so the game catalog now uses the full width of the screen."]},{version:"1.9.31",date:"December 2026",title:"The chat is hidden from the site",changes:["The chat panel, visitor counter, Community chat link and mobile Chat tab are hidden.","The Chat link is gone from the Sites menu and phone menu, and the chat settings cards are hidden.","The chat backend stays in place, so the chat can come back with one switch."]},{version:"1.9.30",date:"December 2026",title:"The footer at the bottom of the game list is gone",changes:["Removed the footer at the very bottom of the game list, with the signature, name, copyright, social links and DMCA notice."]},{version:"1.9.29",date:"December 2026",title:"A backup link if the site gets blocked",changes:["A banner under the top nav says we will still be here if the site gets blocked, with a link to the backup Google Site.","The little X button closes the banner and keeps it closed in this browser."]},{version:"1.9.28",date:"December 2026",title:"Football Bros loads from the site again, the copyright notice moves to the footer, and the side scrollbar is gone",changes:["Football Bros now loads its engine, art and sound from the site instead of a blocked CDN, so the loading icons show and the game starts.","The all games licensed and copyrighted notice with the DMCA takedown link now sits in the footer at the bottom of the game list.","The visible side scrollbar with arrows on the game list is removed."]},{version:"1.9.27",date:"December 2026",title:"Google Sites chat embed that connects directly to Supabase",changes:["Added a ready-to-paste Google Sites chat embed in embeds/google-sites/chat.html.","The chat embed reads and sends messages and photos straight to Supabase with the public project key, with no site proxy in between.","It checks for new messages every 15 seconds and uses the same chat history, photos and blocked word list as the main site chat."]},{version:"1.9.26",date:"December 2026",title:"Google Sites backup embed codes for the top 10 games",changes:["Added ready-to-paste Google Sites embed codes for the ten most-played games and one hub block that lists all ten.","Each block switches mirrors on its own when a host is blocked or offline, and checks the game page before using a front-end-only mirror."]},{version:"1.9.25",date:"December 2026",title:"Go Ultra, no sponsor card in popular games, GIFs that always play, and a side scrollbar",changes:["The Go ad free button in the header and its popup are now called Go Ultra.","The sponsored card is gone from Some Popular Games, so the shelf is all games.","Chat GIFs and GIF search results now play on every device, even on phones and tablets that pause animated images, because the site draws the frames itself.","The game list has a visible side scrollbar with arrow buttons and a draggable thumb, so it can still be scrolled when the normal scroll does not work."]},{version:"1.9.24",date:"December 2026",title:"Updated footer links and a cleaner signature draw-in",changes:["The footer's Instagram link now opens @sawyer_schulz2 and the portfolio link opens sawyerschulz.base31.org.","The footer signature now draws in with no brief flash of plain text beforehand."]},{version:"1.9.23",date:"December 2026",title:"New maker footer at the bottom of the game list",changes:["Scrolling to the end of the game list now shows a footer with a handwritten Sawyer Schulz signature, copyright and links.","The signature draws in the first time it scrolls into view, and loads only at the bottom of the list."]},{version:"1.9.22",date:"December 2026",title:"All chat history loads, and chat saves only in Supabase",changes:["The chat now loads older messages as you scroll up or tap Load older messages, so the full saved history can be viewed.","The old chat database path is retired: messages, names and photos now go only to Supabase, and the old chat routes forward there.","All 883 old chat messages and 170 photos were copied into Supabase, including any saved after the first move.","Older chat photos keep loading through the site's chat links, now served from Supabase."]},{version:"1.9.21",date:"December 2026",title:"Chat messages now save in Supabase",changes:["Chat messages, claimed names and photos now save in Supabase Postgres and Storage, with no expiry date.","The latest 100 messages and 42 photos from the old chat were copied over.","Chat photos load through the site's own /api/chat link, so school filters can still show them."]},{version:"1.9.20",date:"December 2026",title:"No more bottom left popup ad",changes:["The sponsor popup ad in the bottom left corner of the screen no longer opens or loads."]},{version:"1.9.19",date:"December 2026",title:"No more game click smart link or 20 minute game popup",changes:["Opening a game no longer opens the sponsor smart link or a popunder in a new tab on every second click.",'The "Resume to game" popup no longer opens every 20 minutes while a game runs, and the 5 minute heads-up note is gone too.']},{version:"1.9.18",date:"December 2026",title:"Sponsor links in Settings keep the site referrer",changes:["The referral links in Settings now open with the site referrer, so an Adsterra sponsor link counts the visit again."]},{version:"1.9.17",date:"December 2026",title:"Ads load and count again",changes:["The sponsor link now opens with the site referrer, so the ad network can attribute the visit and count it again.","The bottom left sponsor banner now loads in the page instead of a frame, so the network can fill it."]},{version:"1.9.16",date:"December 2026",title:"BidVertiser ads removed",changes:["BidVertiser push-notification ads no longer load or ask for notification permission.","The site's service worker stops showing BidVertiser ad notifications."]},{version:"1.9.15",date:"December 2026",title:"Copyright notice and DMCA link under the top nav",changes:["A line under the top nav says all games are licensed and copyrighted.","Its DMCA takedown request link opens the site's Google Form in a new tab."]},{version:"1.9.14",date:"December 2026",title:"Search engines are now told to stay away from the site",changes:["robots.txt blocks every crawler, and every page and route sends noindex tags and headers.","The page title, description and share text now describe math class courses, lessons and study help for students.","Game pages no longer put game names or descriptions in their titles, descriptions, alt text or structured data."]},{version:"1.9.13",date:"December 2026",title:"Web proxy and AI are separate top-nav menus again",changes:["The top nav has three menus again: Sites holds unblocked games, movies and chat; Web proxy & VM holds the proxy mirrors and the coming VM; AI holds ChatGPT.","The Sites menu no longer lists the web proxies, so the three menus match the names they had before."]},{version:"1.9.12",date:"December 2026",title:"A flatter top nav and cleaner menus",changes:["The top nav is flatter now: the lift, tilt and deep shadows are gone, and the buttons only change tone on hover and while their menu is open.","The Sites, AI and Settings menus now show only names and links. The extra lines of description are gone, and coming-soon rows keep just the hourglass mark.","The phone menu no longer shows the search hint line."]},{version:"1.9.11",date:"December 2026",title:"A 3D top nav, one Sites menu, and one feedback form for bugs and game ideas",changes:["The top nav now has a raised 3D look: the header bar has a lit top edge, the menu sits in a recessed tray, and each button lifts when you point at it and presses in when its menu opens.","Unblocked sites and Web proxy & VM are now one menu called Sites. The AI menu is unchanged.","Report a bug and Suggest a game under Settings, and the same two items in the phone menu, now open the feedback form in a new tab."]},{version:"1.9.10",date:"December 2026",title:"A heads-up before the resume popup, a cleaner hero and a second sponsor card",changes:["Five minutes before the resume game popup opens, a small note in the top right of the game window says it is coming.","The hero carousel no longer shows the Popular game or Editor's pick label above the title.","Some Popular Games now holds a second sponsor card at the end of the shelf, built like a game card."]},{version:"1.9.9",date:"December 2026",title:"A second v3 proxy address, and krillion's live dive opens through it",changes:["The Web proxy menu now lists v3.base31.org, a second address for the v3 proxy.","The krillion start screen's live card now loads v3.base31.org with krillion.io already open in the game window."]},{version:"1.9.8",date:"December 2026",title:"Save a game's progress, and Back leads the in-game bar",changes:["The bar inside a game now shows Back to class at the left and the game tools at the right.","A new Save button keeps the game's progress in this browser, and the hub puts that copy back the next time you open the game.","Monkey Mart now keeps its save between visits and copies it into local storage too."]},{version:"1.9.7",date:"December 2026",title:"The search title and description now say math class courses and educational games",changes:["The page title, the description, the share card and the app install text now describe math class courses and educational games for students.",'The words "unblocked games" are gone from everything a search engine or a share sheet reads.']},{version:"1.9.6",date:"December 2026",title:"Shelves open on their first card after a reload",changes:["The Top 10 and the other sideways rows reset to their first card once the games load, so a saved sideways offset no longer hides the leaders."]},{version:"1.9.5",date:"December 2026",title:"Top 10 back to small cards with big rank numbers",changes:["The Top 10 cards are smaller again, and each one sits next to a large rank number that turns gold, silver or bronze at the top three places.","The play count moved onto the card art, so the row reads as one chart.","The fire mark beside the title is plain again, with no box around it."]},{version:"1.9.4",date:"December 2026",title:"A cleaner bar inside a game",changes:["The bar inside a game no longer shows the line under the game name.","Favorite, reload, new tab and report now sit at the left of the bar in that order, with Back to class at the right."]},{version:"1.9.3",date:"December 2026",title:"Report a bug or suggest a game from the settings menu",changes:["The settings menu in the header now has Report a bug and Suggest a game buttons.","Suggest a game opens the same form with its own words, and the idea reaches the team with a game idea label.","The phone menu has the same two buttons."]},{version:"1.9.2",date:"December 2026",title:"New covers show up right away",changes:["Cover links now carry the site version, so a browser loads the new game art instead of a copy saved a week ago."]},{version:"1.9.1",date:"December 2026",title:"A sharper look for the Top 10",changes:["Each game in the Top 10 now has its own card, with a gold, silver or bronze rank badge and its play count under the name.","First place wears a crown and a gold edge, so the chart winner stands out."]},{version:"1.9.0",date:"December 2026",title:"Real game icons on seven popular cards",changes:["Awesome Tanks, Moto X3M, Dune Dash, Age of War, Only Up, Idle Breakout and Awesome Tanks 2 now show each game's own official cover art instead of a screenshot or lookalike art.","Every new cover is stored in the repo, so the cards still need no outside image host."]},{version:"1.8.9",date:"December 2026",title:"Soft edges on the chat too",changes:["The chat log now blurs its top and bottom edge as you scroll, like the game list."]},{version:"1.8.8",date:"December 2026",title:"Play now when the bottom left box has no ad",changes:["If the bottom left box loads no ad, it now says Play now and opens a quick game link in a new tab.","The link under the game list now reads Download now."]},{version:"1.8.7",date:"December 2026",title:"A picture on every shelf heading",changes:["Each shelf heading now leads with its own emoji: \u{1F4C8} for Some Popular Games, \u{1F52B} for Action, and a picture for every other genre.","The Bro games, Bloons, Moto X3M and Duck Life rows have their own emoji too."]},{version:"1.8.6",date:"December 2026",title:"Soft edges on the game list and a cleaner site menu",changes:["The game list now blurs the row at its top and bottom edge as you scroll, and the blur goes away when there is nothing more in that direction.","The site menus in the header show each site's name and one line about it, without the app icon."]},{version:"1.8.5",date:"December 2026",title:"Baldi's Basics: the decompile is back",changes:["The Baldi's Basics card opens the fan-made decompile version again.","The newer local page stays in the repo for when its build files arrive."]},{version:"1.8.4",date:"December 2026",title:"Real artwork on the popular games",changes:["Nine games in Some Popular Games now show their own official key art instead of a menu screenshot or a plain tile.","The new covers are Minecraft Beta, Paper.io 2, Awesome Tanks, Awesome Tanks 2, Age of War, Bloons TD 4, OvO, Krillion and Basketball Legends.","Every cover is stored in the repo, so the cards need no outside image host."]},{version:"1.8.3",date:"December 2026",title:"Baldi's Basics loads again",changes:["The Baldi's Basics card opens the working game again.","The new Unity page stays in the repo, but it needs its Build folder before it can run."]},{version:"1.8.2",date:"December 2026",title:"Monkey Mart starts cleanly",changes:["The game page now lets the game start on its own, so the loading screen lifts and play begins."]},{version:"1.8.1",date:"December 2026",title:"Monkey Mart on the front shelves",changes:["Monkey Mart now opens from the catalog and sits in Some Popular Games.","The game page uses the site's own copy of the game files, so no other host is needed."]},{version:"1.8.0",date:"December 2026",title:"A clean top bar on phones",changes:["On a phone the top bar now shows only the menu button and the mathclass name.","Search, the ad-free chip, Settings, Share, GitHub and the site links sit in the menu.","The menu is wider, so the game list under it is still easy to read."]},{version:"1.7.99",date:"December 2026",title:"The Settings gear joins the site menus",changes:["The gear now sits at the right end of the site menu bar, next to AI.","Tap it to open Settings, Share this page or the GitHub repository."]},{version:"1.7.98",date:"December 2026",title:"New top bar icons, a new Idle Breakout cover and Awesome Tanks 2",changes:["Settings is now a gear at the right of the top bar, with no text. It opens the same panel.","A GitHub icon next to Settings opens the code repository in a new tab.","Awesome Tanks 2 joins Some Popular Games.","Idle Breakout has a new cover that shows its bricks, ball and paddle.","On a phone, the ad free popup has a small button that scrolls down to the $1 gift."]},{version:"1.7.97",date:"December 2026",title:"OvO 2 controls fit the phone",changes:["The crouch and jump buttons now sit together in one row, so nothing overlaps and the row stays even on a small screen.","In portrait on a phone, a short tip asks you to turn the phone sideways for a bigger view. You can close it."]},{version:"1.7.96",date:"December 2026",title:"Search engines can find the hub again, with a title that says what it is",changes:["The hub no longer asks search engines to stay away, so it can appear in results.",'The title and description now say "unblocked games", and the page states its own address so the mirror hosts do not compete with it.',"robots.txt now lists the new sitemap at /sitemap.xml."]},{version:"1.7.95",date:"December 2026",title:"Survival Race draws less on a tablet, and steps down to a steady 30 frames when it must",changes:["On a tablet, Survival Race now draws 360,000 pixels instead of 500,000, about three fifths of the last release. The browser stretches the picture to the screen, so it is a little softer and the game runs lighter. A phone keeps its picture.","If a tablet still cannot hold 40 frames a second, the page draws every second frame. The game keeps its speed, the picture stays even, and the iPad spends less power. A device that is fast enough keeps every frame.","A laptop or desktop window no longer gets a tablet's small picture. The page now asks whether the screen is a touch screen, not how wide the window is.","Taps on the game no longer select text, show a tap highlight or start a page zoom."]},{version:"1.7.94",date:"December 2026",title:"The Impossible Quiz 2 joins the hub",changes:["The Impossible Quiz 2 is on Some Popular Games and leads Released this week with today's date."]},{version:"1.7.93",date:"December 2026",title:"OvO 2 gets a down button",changes:["The touch controls now have a down button, so you can crouch and slide on a phone or tablet."]},{version:"1.7.92",date:"December 2026",title:"OvO 2 joins the hub",changes:["OvO 2 is on Some Popular Games and leads Released this week with today's date.","The game page has left, right and jump buttons for phones and tablets."]},{version:"1.7.91",date:"December 2026",title:"The home page loads again",changes:["Fixed a missing icon import that left the home page blank after the last update."]},{version:"1.7.90",date:"December 2026",title:"Four cards now say No mobile instead of Mobile",changes:["Run 3, Slope 2, Snow Rider 3D and 1v1lol show an amber No mobile tag on the cover, because they do not play well on a touch screen.","OvO keeps its Mobile tag because its page now has on-screen buttons."]},{version:"1.7.89",date:"December 2026",title:"A stronger hero, clearer shelf titles and calmer game cards",changes:["The top game banner now uses the game art as its own background. On phones the title gets the full width, because the art sits behind it.",'Shelf titles are larger, so "Top 10 today", "Some Popular Games" and the genre rows are easy to find while you scroll.',"Game card marks share one dark pill instead of a row of separate circles. The Mobile tag moved onto the cover, so the title row shows the game name alone."]},{version:"1.7.88",date:"December 2026",title:"Baldi's Basics joins the hub",changes:["Baldi's Basics is on Some Popular Games, and it leads Released this week with today's date.","The card opens the copy that lives on this site."]},{version:"1.7.87",date:"December 2026",title:"Awesome Tanks and Awesome Tanks 2 now open different games",changes:["Both cards used to open Awesome Tanks 2. The Awesome Tanks card now opens the first game, and the Awesome Tanks 2 card opens the sequel."]},{version:"1.7.86",date:"December 2026",title:"OvO gets on-screen buttons for phones and tablets",changes:["OvO needed a keyboard, so it did not move on a touch screen. The game page now shows a left button, a right button and a Jump button, and the buttons send the same keys to the game.","The game card also carries the green Mobile tag."]},{version:"1.7.85",date:"December 2026",title:"More game cards carry the Mobile tag",changes:["Run 3, Slope 2, Snow Rider 3D and 1v1lol now show the green Mobile tag, so you can see at a glance that they work on phones and tablets."]},{version:"1.7.84",date:"December 2026",title:"Smash Karts starts on tablets that block its ad helper",changes:["The game asked a CDN for a small ad script. A tablet or a school network can block that CDN, and the game then stopped with a Unity error before the menu. The game page now fetches the script through this site, and it keeps a safe no-ad fallback if the script still does not arrive."]},{version:"1.7.83",date:"December 2026",title:"Bob the Robber's direction buttons keep clear of wall buttons",changes:["The four direction buttons sit in a small square at the bottom left, so the lift buttons on the left wall are free to tap. The action button moved up as well."]},{version:"1.7.82",date:"December 2026",title:"Bob the Robber buttons move up and out of the game's way",changes:["The direction pad and the action button sit above the bottom edge, so the game's own Skip button and the lift buttons on the walls stay reachable."]},{version:"1.7.81",date:"December 2026",title:"Survival Race draws a smaller picture on a tablet, so the race runs smoother",changes:["An iPad now draws about half a megapixel of Survival Race, whatever the size of its screen, and the browser stretches that picture to fill the screen. A tablet with a bigger screen gets a bigger cut.","A phone keeps the same picture as before, and a desktop keeps its full sharpness."]},{version:"1.7.80",date:"December 2026",title:"Bob the Robber gets on-screen buttons for phones and iPads",changes:["Bob the Robber needed arrow keys, a space bar and a mouse, so it did not move on a tablet or a phone. The game page now shows a direction pad, an action button and a pause button on touch screens, and the buttons send the same keys to the game.","Taps on the screen still work as clicks, so doors, tools and menus open as before."]},{version:"1.7.79",date:"December 2026",title:"A Bloons Tower Defense row, and Bob the Robber plays again",changes:["The home page has a Bloons Tower Defense row: the first game, the second, the fourth and the fifth, in order.","Bloons Tower Defense 4 is on the Some Popular Games shelf. Only Up was already there.","Bob the Robber drew a black screen because the game asked this site for pictures and sounds at an address the page did not answer. The page now answers from the copies it carries, so the game starts."]},{version:"1.7.78",date:"December 2026",title:"Three new hero games, and Bob the Robber arrives",changes:["The top of the home page now turns through Five Nights at Epstein's, Idle Breakout and Impossible Quiz.","Bob the Robber joins the Some Popular Games shelf and the Released this week shelf."]},{version:"1.7.77",date:"December 2026",title:"Games that ask you to type keep the iPad keyboard open",changes:["When a game puts its text box at the bottom of the screen, the iPad keyboard covered it, the browser scrolled the page, and the keyboard closed. The box now moves up by the height of the keyboard, so it stays in sight and the keyboard stays open.","The lift covers every game the hub runs from this site, such as Krillion. The page goes back to normal as soon as you tap away from the box."]},{version:"1.7.76",date:"December 2026",title:"Five Nights at Epstein's loads on an iPad, and joins the popular shelf",changes:["Five Nights at Epstein's no longer stops its loading bar at 70 percent. An iPad holds back its sound files until you tap the page, so the bar waited forever. Each sound now counts as loaded after three seconds at most.","Five Nights at Epstein's is on the Some Popular Games shelf."]},{version:"1.7.75",date:"December 2026",title:"Survival Race runs smoother on a phone, and Idle Breakout no longer goes black",changes:["Survival Race draws one pixel for each screen pixel on a phone or tablet, instead of two or three. The picture is a little softer and the frame rate is steadier.","Idle Breakout loads its own art, sound and texture files again, so the game shows the bricks after its short loading screen instead of a black screen.","Five Nights at Epstein's is on the Released this week shelf with its launch date."]},{version:"1.7.74",date:"December 2026",title:"Five Nights at Epstein's is on the site",changes:["Five Nights at Epstein's plays from the hub now, with its own camera, sound and jumpscare files, so it needs no outside link."]},{version:"1.7.73",date:"December 2026",title:"Idle Breakout joins the hub and leads the new releases",changes:["Idle Breakout is on the site, on the Some Popular Games shelf and at the top of Released this week with today's date."]},{version:"1.7.72",date:"December 2026",title:"A Duck Life row, the Impossible Quiz on the popular shelf, and Cut the Rope loads again",changes:["A Duck Life collection sits below the Moto X3M row, with all five games from the first one to Treasure Hunt.","The Impossible Quiz is on the Some Popular Games shelf.","The Resume to game popup now comes back every 20 minutes while a game runs, instead of every 5 to 10 minutes.","Cut the Rope and Cut the Rope Holiday load on a narrow screen again. The game asked for a picture size the mirror no longer keeps, and it looked stuck on its loader."]},{version:"1.7.71",date:"December 2026",title:"The character menu fits an iPad, and two classics join the popular shelf",changes:["YoHoHo.io shows the Characters button again, and its character and pet menu scrolls, so the upgrade button and the close button stay on screen on an iPad.","Age of War and Bloons Tower Defense are on the Some Popular Games shelf."]},{version:"1.7.70",date:"December 2026",title:"A game page that fails to load says so, and tries again",changes:["A game page that does not load no longer says you are offline when you are not. It says the page did not load, and it has a Try again button.","The site tries a failed page load three times before it gives up, so one dropped packet does not end your game on a phone or a school network.","The page reloads by itself when the connection comes back.","Offline game packs are saved into the folder the site reads, so a game you saved for offline play now opens without a connection."]},{version:"1.7.69",date:"December 2026",title:"Minecraft 1.8 asks how to play, and the ad free form moved to Tally",changes:["Clicking Minecraft 1.8 (Eaglercraft) now shows two choices first: Play here, marked as laggy, and New tab (faster), greyed out until it is ready.","The ad free form now runs on Tally. Sending it still starts one free hour, once per browser."]},{version:"1.7.68",date:"December 2026",title:"Games wake up again when you come back to Safari",changes:["Leaving the Safari app during a game, then coming back, no longer freezes the game. You do not need to refresh the page.","The hub now tells the game it is visible again as soon as the page comes back, so the game continues where it stopped. This covers games served from this site, such as Retro Bowl."]},{version:"1.7.67",date:"December 2026",title:"The sponsor popup waits, a second sponsor card, and an ad spot for sale",changes:["The bottom left sponsor popup now waits 15 seconds after the page opens, and it comes back every 5 minutes instead of every 75 seconds.","A second sponsor card now sits in the All games grid, built like the game cards around it.","The Go ad free popup has a new greyed out card: Get your site advertised here, $15 on PayPal for a lifetime spot and 50,000 monthly active gamers.","The Watch 2 ads offer is gone from the Go ad free popup."]},{version:"1.7.66",date:"December 2026",title:"The sponsor card is the same size as a game card",changes:["The sponsor card now takes one place in the grid, at the same width and height as the game cards around it.","Its banner area keeps the 16:10 shape of a game cover, so the shelf stays in even rows."]},{version:"1.7.65",date:"December 2026",title:"A sponsor card sits between the popular games",changes:["A native sponsor banner now sits in the Some Popular Games grid and looks like a game card, with a Sponsored label.","The card loads the network's own banner inside the catalog, so it scrolls with the games and takes one card's place.","If the banner stays empty, the card goes away and the grid closes the gap. An ad free hour and a running game leave it out."]},{version:"1.7.64",date:"December 2026",title:"The sponsor popup takes turns between two banner sizes",changes:["A second sponsor banner, the 300x250 rectangle, now shares the bottom left popup.","Each time the popup opens it shows one banner, then the other on its next turn, so the two never stack.","An ad free hour still hides the popup."]},{version:"1.7.63",date:"December 2026",title:"The sponsor banner is a small popup at the bottom left",changes:["The sponsor banner no longer takes room in the game catalog.","It pops up at the bottom left of the screen every so often and slides away on its own.","Tap the X to close it until its next turn."]},{version:"1.7.62",date:"December 2026",title:"The sponsor banner loads on the right of the catalog",changes:["The 160x300 sponsor banner now sits on the right side of the game catalog and stays in view while you scroll.","It loads in place, so the empty gap in the game grid is gone.","If the banner stays empty, its space folds away after a few seconds."]},{version:"1.7.61",date:"December 2026",title:"Every second game click opens the sponsor link",changes:["Every second game you open also opens the sponsor's link in a new tab, in place of the old popunder code.","An active ad free hour still keeps it closed."]},{version:"1.7.60",date:"December 2026",title:"The sponsor banner sits in the catalog instead of following the page",changes:["The 160x300 sponsor banner is now one card in the catalog grid. It scrolls away with the games instead of staying at the bottom left of the screen.","If the ad network leaves the banner empty, the card takes no room and the grid stays as it was.","If a popunder is blocked, the sponsor link opens instead, and it tries again while the click is still fresh."]},{version:"1.7.59",date:"December 2026",title:"No auto hiding, no did this work bar, and a cleaner ad free popup",changes:["A game that fails to load in your browser no longer hides itself from the catalog. A small notice says the game may not have loaded, and the card stays.","The \u201CDid this work?\u201D bar at the bottom of a game is gone.","The ad free popup has one header, a list of offers that scrolls in the panel, and the two free offers side by side.","The feedback survey no longer opens by itself when the page loads. The same form is still inside the ad free popup."]},{version:"1.7.58",date:"December 2026",title:"Super Liquid Soccer is hosted here, and live krillion opens in the v3 proxy",changes:["Super Liquid Soccer now opens from a copy of the game in this site's files. The outside host it used was switched off, so the game did not start.","The page asks no outside host for a file and carries no publisher ad code, so a school filter has nothing to block.","The krillion start screen's live card now loads the v3 proxy in the game window with krillion.io already open, instead of sending you to a new tab."]},{version:"1.7.57",date:"December 2026",title:"The sponsor link takes over when a popunder does not open",changes:["The resume click and every second game click give the ad code 3 seconds to open its tab. If the code fails, or no tab opens, the sponsor link opens instead."]},{version:"1.7.56",date:"December 2026",title:"Territorial joins the catalogue",changes:["The catalogue lists Territorial at /games/territorial.html, a map game where your border tiles grow troops and you spend them to take ground from your neighbours.","The game is one self-contained page, so it also downloads as an offline pack like the other games this site hosts."]},{version:"1.7.55",date:"December 2026",title:"Popular games scroll down the page, and Math class tools is gone",changes:["Some Popular Games is now a grid that scrolls up and down with the page, in tight rows.","The Math class tools section is gone, along with its four Coming soon cards."]},{version:"1.7.54",date:"December 2026",title:"A tight popular shelf, play counts on the covers, and no Coming soon section",changes:["Some Popular Games is now two tight rows that scroll left and right, with every hand-picked game loaded.","Each game card shows its play count on the cover instead of a line under the title, so the cards are shorter.","The Coming soon section is gone, and Minecraft 1.8 (Eaglercraft) left Some Popular Games."]},{version:"1.7.53",date:"December 2026",title:"An 18+ offer for a free hour, and a v3 proxy in the proxy menu",changes:["The Go ad free popup has a new offer: open one sponsor page and get 1 hour ad free. The visitor must first tick a box to say they are 18 or older, and the card warns that the page may show adult content.","The Web proxy & VM menu lists the v3 proxy at newb.benlaunches.icu/app.svg."]},{version:"1.7.52",date:"December 2026",title:"The sponsor banner loads its code with the page",changes:["The 160x300 sponsor banner now runs its ad code with the page itself, in place of a frame, so the network can fill it.","The banner still hides for a free ad free hour, while a game fills the screen, and on narrow views."]},{version:"1.7.51",date:"December 2026",title:"A sponsor banner sits at the bottom left of wide screens",changes:["A 160x300 sponsor banner now loads with the page and stays at the bottom left of wide screens.","The banner goes away while a free ad free hour runs, and hides while a game fills the screen.","Phones and small tablets leave the banner out, because the frame would cover the games."]},{version:"1.7.50",date:"December 2026",title:"The popunder opens only on the resume click and the second game click",changes:["The popunder ad code now runs in two places only: the Resume to game button in the in-game popup, and every second game click that opens a game.","The two offer cards in the Go ad free popup open their sponsor page in a new tab again and run no popunder."]},{version:"1.7.49",date:"December 2026",title:"The ad free button opens sponsor ads, and the $1 chip is gone",changes:["The $1 chip is gone from the Go ad free button in the header.","The in-game resume popup and every second game click run the sponsor ad code in place of the old direct link."]},{version:"1.7.48",date:"December 2026",title:"OpenFront joins Some Popular Games, and the free-hour form works once",changes:["OpenFront now sits in Some Popular Games.","Fixed stray merge text that showed at the top of the page.","The ad free form now locks after you send it once. It says you can't fill it out anymore instead of giving another free hour.","In the Unblocked sites menu, YT unblocked now shows as a greyed-out option with no link, so you know it is coming."]},{version:"1.7.47",date:"December 2026",title:"Every Moto X3M game loads, and a survey for a free hour",changes:["Moto X3M 2, Pool Party and Spooky Land load again. Each one now opens from a clean page on this site instead of the publisher page.","Moto X3M 2 no longer stops after level 1. The finish screen asked a game service that was not on the page, and that call now gets an answer, so the next level opens.","Spooky Land loads its skeleton, menu and sound files again, so its menu appears instead of a black screen.","Every game in Some Popular Games was opened and checked. 1v1lol's own scripts load again, and Vex 5 left the shelf because its publisher page is missing a file. Chess takes its place.","A short feedback survey opens by itself on your second visit, and at most once a day. Send it and you get 1 hour ad free.","The survey has a clear X to close it, works on phones and iPads, and never opens again after you send it."]},{version:"1.7.46",date:"December 2026",title:"1v1lol keeps its own game address in the frame",changes:["1v1lol now loads from the game Worker's own address. When this site runs on a mirror host that a school filter blocks, the game frame no longer uses that blocked host.","The game, its scripts and its build files all come from that address, so the game still starts in one click."]},{version:"1.7.45",date:"December 2026",title:"OpenFront world conquest, hosted here",changes:["Added OpenFront: take over the map against AI nations, build cities, ports and silos, and form alliances.","Every file comes from this site, so the game has no outside servers, ads or trackers to get blocked.","Solo and the tutorial are included, with 13 maps: World, the continents, Britannia, Italia, Black Sea, Mars and Pangaea."]},{version:"1.7.44",date:"December 2026",title:"A short form earns one free ad free hour",changes:["The Go ad free popup now has a third offer: fill in a short form and get 1 hour with no sponsored link and no resume popup.","The form opens in the same popup, and the hour starts by itself when you send the form.","This free hour counts toward the same three hours a day. When the three hours are used, the form offer says so until midnight."]},{version:"1.7.43",date:"December 2026",title:"1v1lol plays again, and three free ad free hours a day",changes:["1v1lol loads again. Its address on this site no longer carries the word \u201Cunblocked\u201D, so a school filter cannot block the game on that word. The game's own site keeps its address.","1v1lol is now in Some Popular Games.","The free ad free hours now stop at three a day. The count is saved in this browser and starts again at midnight."]},{version:"1.7.42",date:"December 2026",title:"A real 24 hour Top 10, and menus above the hero art",changes:["Top 10 today now counts only plays from the last 24 hours. The hub keeps a count for every hour, and the chart adds up the last day.","A game played today can enter the chart even when it sits outside the all-time top 200.","The chart uses the fire symbol and a little larger text, and shows a short note until the first play of the day.","The header menus and the sort menu now draw above the hero cover art."]},{version:"1.7.41",date:"December 2026",title:"The Bro games take every file from this site",changes:["Soccer Bros and Wrestle Bros now load their game files from this site instead of a CDN.","Their ad and tracking scripts are gone, and the pages no longer call themselves an official site.","The Bro cards say Play in the hub, because the games open there."]},{version:"1.7.40",date:"December 2026",title:"End an ad free hour early, and two more tools on the board",changes:["The Go ad free popup now has an End ad free session button while the hour runs. Press it and the ads come back at once.","Math class tools has two more cards: Unblocked music and Unblocked images. Both are greyed out with no link until they open."]},{version:"1.7.39",date:"December 2026",title:"All five Bro games play in the hub",changes:["Soccer Bros and Wrestle Bros join the hub, so all five Bro games are on this site.","Every Bro games card now opens the game in the hub launcher instead of the game's own site.","The cards keep their own art and say Play in the hub."]},{version:"1.7.38",date:"December 2026",title:"The Go ad free button is a solid primary button",changes:["The header's Go ad free button now has a solid amber fill and a check icon in front of the label.","While the hour runs, the same button shows the time left."]},{version:"1.7.37",date:"December 2026",title:"Share moves into Settings, and the menus sit above the page",changes:["Share this page now sits in the Settings menu in the header. The separate share button is gone.","The header menus now draw above the games, the hero and the chat panel instead of behind them."]},{version:"1.7.36",date:"December 2026",title:"Baseball Bros and Football Bros join the hub",changes:["Baseball Bros is here: pitch, bat, dive, and steal bases in fast online baseball with franchise mode.","Football Bros is here: call the play, throw deep, and stiff-arm tacklers in fast online football with college teams.","Both games load from this site and show their own cover on the game card.","Both games are in Some Popular Games and lead Released this week."]},{version:"1.7.35",date:"December 2026",title:"Both ad-free offers open the sponsor, with a 5 second wait",changes:["Both offers in the Go ad free popup now open asianfilm.org, the same link the resume popup uses.","You must wait 5 seconds between the two clicks. The second card shows the countdown.","The header button is now a quiet outline button. While the hour runs, it shows the time left in amber."]},{version:"1.7.34",date:"December 2026",title:"Three rows of popular games, and a Bro games row",changes:["Some Popular Games now shows three rows of cards instead of two, so more of the hand-picked list is on screen at once.","A new Bro games series row sits under Math class tools. It has Basket Bros, Football Bros, Soccer Bros, Baseball Bros and Wrestle Bros.","Each Bro games card opens the game on its official site in a new tab, because those sites do not load inside another page."]},{version:"1.7.33",date:"December 2026",title:"Go ad free, one menu for the network sites, and a Yohoho cover",changes:["A Go ad free button now sits in the header. Click two ads and you get 1 hour with no sponsored link and no resume popup.","The hour is saved in this browser, so a reload does not start it again.","The Go ad free popup also lists a $1 plan. It is greyed out until card payments open.","The Panic button and the notifications bell are gone from the header. The panic key still works, and Settings still sets where it goes.","The other math_class sites now sit in one menu in the header. Settings moved into the same bar.","YoHoHo.io now shows a cover on its game card."]},{version:"1.7.32",date:"December 2026",title:"GunSpin starts on an iPad, and a shorter filter menu",changes:["GunSpin loads again, on an iPad and everywhere else. The game asked this site for its engine and WebAssembly files at the wrong addresses, so the download got an error page and a script error, and the game stopped.","The game now asks for the right files. A slow start after the download is also no longer treated as a stalled download, so the page stops reloading itself on a tablet.","The filter menu no longer has Verified and Mobile only, and the side menu no longer has Verified.","The filter menu no longer has Run Blocked Check."]},{version:"1.7.31",date:"December 2026",title:"GunSpin plays again, and a dated Released this week row",changes:["GunSpin loads again instead of staying black. It now takes its game files straight from this site with a fresh link each time, and it tries one more load by itself when the download stops.","GunSpin is now in Some Popular Games.","Fireboy and Watergirl left Some Popular Games.","Released this week is now one sideways row like Top 10. Each card shows the day the game went live, then the game.","The row carries the hub week number beside its name."]},{version:"1.7.30",date:"December 2026",title:"Search on the left, a named site bar in the middle, and chat opens at the newest message",changes:["The search bar now sits on the left of the top bar.","The site links sit in the middle as names in one joined bar. Click a name to open its addresses.","The first game shelf always starts at its first card, so sideways scrolling goes left to right.","The side navigation starts closed and follows the size of the screen, until you set it yourself.","Chat opens at the newest message, even when photos are still loading."]},{version:"1.7.29",date:"December 2026",title:"Two new tools, Super Liquid Soccer is back, and a game reload after an ad",changes:["Math class tools has two more cards: YT unblocked and VMs. Both are greyed out with no link until they open.","The tool cards now sit in one row that scrolls sideways, so each card is left and right of the next one and none go on a second line.","Super Liquid Soccer is back in the catalog with its own cover art, on a mirror that loads.","When you come back to the hub from the sponsor tab that the game popup opens, the game frame loads again by itself. Before, it stayed blank until you refreshed the page."]},{version:"1.7.28",date:"December 2026",title:"Smoother games and Minecraft",changes:["Minecraft draws one game pixel per screen pixel, which is up to 4 times less work per frame on Chromebooks and laptops with sharp screens.","Minecraft 1.8.8 starts with lighter settings on every device: render distance 4, no clouds, shadows or fancy graphics, and a 60 fps cap. You can raise any of them in the game's options.","Minecraft 1.8.8 and 1.12.2 load their game data as a separate file instead of one huge page, so they start faster and use less memory, and the 5 second countdown is gone.","While a game is open, the hub behind it stops drawing, so the game gets that power and memory.","Games are no longer copied into the browser's offline storage every time you play, which kept filling up memory and downloaded each game twice. Games you save for offline in Settings still work offline.","The game list redraws far less often while you browse."]},{version:"1.7.27",date:"December 2026",title:"Chat photos open on the page",changes:["Click a photo in the chat and it opens in a viewer on the page, not in a new tab.","Click the dark edge of the viewer, press Escape or use the close button to go back to the chat.","Continue to the game and Resume to game still open the sponsor offer in a background tab, so the game stays on screen."]},{version:"1.7.26",date:"December 2026",title:"More room for Minecraft 1.8.8 on an iPad",changes:["When you open the game from the hub on an iPad, the game now moves to the top of the tab first. The tab holds only the game instead of the whole hub and the game together, so a new singleplayer world has the memory it needs.","The game frame no longer uses a sandbox, so Safari gives the game the same photo, world storage and game server access it has on a page of its own.","The first visit on an iPad now sets a render distance of 2 chunks instead of 3, which is the smallest set of chunks the game keeps in memory.","The two big Minecraft files are no longer copied into the offline cache, so the browser keeps more memory free."]},{version:"1.7.25",date:"December 2026",title:"Minecraft 1.8.8 runs again on an iPad",changes:['On an iPad, an iPhone or an iPod touch the game page now loads the JavaScript build of 1.8.8. The WebAssembly build crashed with "Maximum call stack size exceeded" when a singleplayer world started, because Safari gives WebAssembly a smaller call stack.',"The game page still uses the faster WebAssembly build on every other device.","Both builds are EaglercraftX 1.8.8 on this site, so the worlds, options and play time saved in the browser are still there on either build."]},{version:"1.7.24",date:"December 2026",title:"Minecraft 1.8.8 (WASM) runs faster on an iPad",changes:["The page now draws the game at a smaller pixel size on an iPad, so Safari has far fewer pixels to paint each frame.","The first visit on an iPad also sets lighter options in the game: render distance 3 chunks, framerate 60, particles minimal, and clouds, entity shadows and mipmaps off.","Only those options change. Your worlds, keys, skin and sound settings stay as they are, and the page never changes your choices again after the first visit.","The loading screen links to the JavaScript build for a device that is still slow."]},{version:"1.7.23",date:"December 2026",title:"Minecraft 1.8.8 (WASM) leads the hero and the popular shelf",changes:["Minecraft 1.8.8 (WASM) is the first card in the hero carousel and the first card on Some Popular Games.","The game now carries a Mobile tag in the catalog, so it also shows under the Mobile only filter.","Its page saves how long you have played on this device in the browser, and the game keeps your worlds in the same browser storage."]},{version:"1.7.22",date:"December 2026",title:"Minecraft 1.8.8 joins on WebAssembly",changes:["Minecraft 1.8.8 (WASM) is on the hub: the EaglercraftX 1.8.8 client compiled to WebAssembly, so it starts faster and holds a smoother frame rate than the JavaScript build.","It keeps singleplayer worlds and multiplayer servers, and the whole client loads from this site, about 17 MB the first time.","The WebAssembly build needs a browser with WebAssembly GC: Chrome 119 or newer, Firefox 120 or newer, or Safari 18 or newer. The JavaScript build stays in the catalog for older browsers."]},{version:"1.7.21",date:"December 2026",title:"Fewer hub requests for the online count and the visits chip",changes:["The online count now follows the hub's own window instead of a fixed minute, so a tab sends one heartbeat every few minutes and stays counted.","One tab per browser sends the heartbeat now. Other open tabs share its number and send nothing.","The visits chip reads the total once an hour instead of every fifteen minutes, and scrolling it off screen and back no longer reads it again."]},{version:"1.7.20",date:"December 2026",title:"Solid chat buttons, and fewer chat requests",changes:["The GIF and emoji buttons are solid blocks of colour now, like the Bug button, so they read as buttons.","The chat asks the Worker for fewer messages: opening the panel reads the log once instead of twice, and the notification feed shares that same read.","Scrolling up or changing your name no longer reads the whole log again."]},{version:"1.7.19",date:"December 2026",title:"Chat times follow your clock, brighter chat buttons, and no first-visit tour",changes:["Chat timestamps now show the time on your own device, not the hub's clock.","The GIF button is violet and the emoji button is amber, so each one stands out from the message bar.","The first-visit walkthrough is gone, so the hub opens straight to the games."]},{version:"1.7.18",date:"December 2026",title:"Tools side by side, Yohoho on the popular shelf, and a lighter page",changes:["The math class tools now sit two and three across instead of one under the other, so the whole row is on screen at once.","YoHoHo.io joins Some Popular Games.","Play stats count only while the tab is on screen, so a tab left in the background no longer adds time.","The hub asks the Worker for fewer numbers: a game click no longer reads the whole stats table again, and the play counts are cached for five minutes."]},{version:"1.7.17",date:"December 2026",title:"Dead embeds are gone, and the last troll games leave",changes:[`Eight games whose pages stopped loading are out of the catalog: Edgenotfound and Geoneondash answer 404, Chat and HexGL point at dead subdomains, Cut the Rope, Slope and Super Liquid Soccer return "deployment disabled" from their mirrors, and Rally Art's host rejects the page.`,"Ten more unplayed imports are out: the Robux and Roblox Hero City clickers, the troll platformers Trust Issues, I Get You, Trick Paws, Sneaky Spikes and Hazard Pay, Scary Granny, plus Naruto Online and One Piece Online 2.","The automated game check now scans the working mirror, and embeds that only fail a bot challenge are left in place."]},{version:"1.7.16",date:"December 2026",title:"The catalog drops its unplayed filler",changes:["68 games with no plays on record are out of the catalog: unplayed FreezeNova imports, brainrot and Skibidi knockoffs, 2048 reskins, borrowed-IP fan games and Backrooms clones.","Each one stays in its source feed, so any of them can come back in a later release.","Search, the shelves and the random pick no longer surface the removed games.","The rotating referral pop-up and the automatic install banner no longer appear when the hub loads."]},{version:"1.7.15",date:"December 2026",title:"The account pane, chat reactions and the ad-space switch are gone",changes:["Settings no longer has an Account pane, so there is no sign in, create account or sign out form anywhere.","Chat reactions are removed, along with the setting that turned them on.",'The always-on "Ad space" switch is gone from Settings; ads themselves stay on.']},{version:"1.7.14",date:"December 2026",title:"Fireboy and Watergirl and Basketball Legends join the hub",changes:["Fireboy and Watergirl: The Forest Temple runs here in the site's own Flash player, with the game file served from this origin.","Basketball Legends is mirrored on the site, so 1v1 and 2v2 streetball loads from here instead of another tab.","The five games from 1.7.13, plus these two, now lead the Some Quality Games shelf."]},{version:"1.7.13",date:"December 2026",title:"Five more games, all through the proxy",changes:["Paper.io 2, Dune Dash, Real Pool 3D, Snow Rider 3D and Only Up are on the hub, so there is more to play without opening another site.","Each one loads its engine and Unity build through this site's own /api/proxy names, so a school network that blocks cdn.jsdelivr.net can still play them.","Snow Rider's build JSON points straight at the CDN, so its build paths are set on the page instead and every request stays on this origin."]},{version:"1.7.12",date:"December 2026",title:"A live visit counter",changes:["The visit counter in the chat panel re-reads the site total every minute, so it keeps following other visitors while the tab stays open."]},{version:"1.7.11",date:"December 2026",title:"Correct covers, alerts with the hub closed and a feedback link",changes:["Cookie Clicker and BitLife now use their own key art: the web game's title art and the official BitLife logo, so neither card shows unrelated art.","The offline copy starts from a clean cache on this release, so a cover corrected here is never served from an older cached copy.","New game and update alerts keep arriving when math_games is not open: an installed hub runs a background version check that the browser wakes on its own.","The chat's GIF bar gained a small bug and feature button that opens the feedback form in a new tab.","The Bitlife card, which had no cover and fell back to a broken live capture, now uses the same artwork as BitLife Simulator."]},{version:"1.7.10",date:"December 2026",title:"52 browser games from the FreeToGame database",changes:["The catalog gained 52 free-to-play browser games from FreeToGame, including RuneScape, Transformice, Habbo, Travian, Aberoth and Realm of the Mad God.","These games open on their publishers' own sites in a browser tab, like the rest of the catalog.","Only games whose launch page still opens on the game itself were added; the feed's dead links and pages that now show a different game were left out.","Every new game ships with its cover saved here, so the cards still load when the image host is blocked.","Settings > Proxies & source now credits FreeToGame as the source of this game data."]},{version:"1.7.9",date:"November 2026",title:"Hundreds more games, a three-ad line and Load more",changes:["The catalog gained 648 more GameMonetize games, so the genre shelves, search and Mobile only filter are much fuller.","The ad line under Recently played now holds three sponsor slots side by side instead of one.","Every genre shelf has a Load more button that adds another batch of cards without leaving the home page.","The full catalog grid also loads a screenful at a time, with a Load more games button at the bottom.","Unblocked movies and Unblocked chat buttons now sit right below Browse all."]},{version:"1.7.8",date:"November 2026",title:"150 more games and a Mobile only filter",changes:["The catalog gained 150 games from the GameMonetize feed, including arcade, racing, puzzle and shooter titles.","The new Mobile only filter in the filter menu shows just the GameMonetize games built for phones and touch screens.","Each imported game keeps its own GameMonetize player and cover art, so the cards load straight from the catalog."]},{version:"1.7.7",date:"November 2026",title:"Twelve new games from the Gameflare catalog",changes:["The catalog gained twelve new action, shooter, racing and puzzle games, including Red Escape, Idle Medieval: Tower Defense and Marine Showdown.","The new games open on Gameflare's own player, so they keep working without anything extra downloaded from here."]},{version:"1.7.6",date:"November 2026",title:"A tidier settings menu and more offline games",changes:["Settings no longer offers the keyboard shortcut list on touch-only devices that have no keyboard.","Once math_games is installed, the Install app section and the install reminder stop appearing.","The game card layout choices are hidden from Layout & startup.","Per-game offline packs load more games as you reach the bottom of the list, so every downloadable game can be reached."]},{version:"1.7.5",date:"November 2026",title:"A notifications bell in the top bar",changes:["The new bell in the top bar collects major site updates, newly added games and chat messages in one dropdown.","Unread items show a count on the bell until you open it.","When you have played recently, the dropdown offers a Continue where you left off shortcut back to that game."]},{version:"1.7.4",date:"November 2026",title:"Genre shelves on the home page",changes:["Games are grouped into genre shelves like Driving, Action and Puzzle instead of one long list.","Each shelf scrolls sideways, with one row on phones and two rows on wide screens.","Every shelf has a See all link that opens that genre's full list, and Browse all games opens the complete catalog."]},{version:"1.7.3",date:"November 2026",title:"Performance boost and instant update delivery",changes:["Faster startup and smoother loading animation capped for phone and low-end devices.","Optimized scrolling, lightweight settings overlay with idle preloading, and refined card hover effects.","Automatic background update detection: notifies active visitors with an instant 'Update now' banner.","Safely updates without clearing your game saves, high scores, or custom settings."]},{version:"1.7.2",date:"November 2026",title:"Manual update checker and instant update controls",changes:["Added a 'Check for updates' button in Settings to check for new releases and engine builds on demand.","Displays real-time update status with an 'Update now' button as soon as an update is detected.","Safely applies the newest release without clearing game progress, high scores, or custom tracks."]},{version:"1.7.1",date:"November 2026",title:"QR and email sharing, and a tidier phone header",changes:["The share dialog can show a QR code for the current page, ready to scan with a phone camera.","You can type a friend's email address in the share dialog and send them the link directly, without a mail app.","Email shares are rate limited so the form cannot be used to send bulk mail.","On phones the top bar now fits the menu, logo and every action button on one row, with search on the row below."]},{version:"1.7.0",date:"November 2026",title:"Top 10 today",changes:["Top 10 today now sits on the home page, right under Recently played."]},{version:"1.6.10",date:"November 2026",title:"Install as an app and a keyboard command palette",changes:["math_games can be installed as an app: look for the Install button in the first-visit notice or under Settings > Install app.","Press \u2318 K or Ctrl K anywhere to open a command palette that searches games and runs hub actions.","Settings > Keyboard shortcuts lists every shortcut, including search, the panic key and palette navigation."]},{version:"1.6.9",date:"November 2026",title:"A taller hero, faster chat and a /settings address",changes:["The featured game at the top of the catalog is taller, with larger text and a bigger Play button.","Chat now checks for new messages every 30 seconds.","Settings has its own /settings address, so it can be opened or shared directly."]},{version:"1.6.7",date:"November 2026",title:"A full-screen phone chat",changes:["On phones, opening Chat now hides the search bar so the conversation gets the whole screen."]},{version:"1.6.6",date:"November 2026",title:"Ads further down, proxied ad scripts and editable Editor's picks",changes:["The larger ad unit now appears further down the home game grid instead of above it.","Opening a category from the side navigation only loads the top banner ad, not the larger unit.","Ad scripts load through the site's own proxy, so they also appear on networks that block the ad hosts.","Editor's picks are stored with the catalog, so a choice applies to every device."]},{version:"1.6.5",date:"November 2026",title:"Real screenshots for games without cover art",changes:["Games that ship no cover art now show a live screenshot of their game page.","Games that already have real cover art keep using it.","If a screenshot cannot be captured, the genre artwork still fills in."]},{version:"1.6.4",date:"November 2026",title:"Hearts, a top 10 chart and artwork everywhere",changes:["Favorites now use a heart instead of a star.","Trending opens with a Top 10 \u{1F525} today chart, ranked like a streaming service.","Games without a cover image now show painted genre artwork, so the hero always has art."]},{version:"1.6.3",date:"November 2026",title:"A rotating hero and in-tab navigation",changes:["The featured game at the top of the catalog switches every 5 seconds through the editor's picks.","The featured game is a little taller.","Unblocked AIs and outside games now open in the same tab instead of a new one."]},{version:"1.6.2",date:"November 2026",title:"Category headings and a focused chat view",changes:['The catalog heading now reads "82 games in Driving" for whichever category is selected.',"The row of filter tags at the top of the catalog is gone; every category lives in the side navigation.","Opening Community chat from the side navigation shows it centred and much larger."]},{version:"1.6.1",date:"November 2026",title:"Hover to open the side navigation",changes:["The side navigation opens as you hover it and folds away when you leave.","It now floats over the games instead of shifting the grid when it opens.","Hold a rail icon to see its name in a small label.",'The games panel no longer repeats "Games" above the count.']},{version:"1.6.0",date:"November 2026",title:"Side navigation and a search bar in the top nav",changes:["Search moved into the middle of the top bar and is larger, with the same / shortcut.","The top bar is now just the logo, the centred search and quick actions.","A new side navigation holds Home, recently played, favorites, trending and every category in one place.","The side navigation can collapse to icons or expand with labels, and remembers which you chose.","Chat, Unblocked AIs, outside games, submitting a game and bug reports live in the same navigation.","On phones the same list opens as a drawer from the menu button beside the logo.","Added a Recently played filter that keeps the games you opened in the last week."]},{version:"1.5.0",date:"November 2026",title:"Offline game packs, faster startup and one-tap feedback",changes:["Offline mode can now download one game at a time: search for a game in Settings and save just that pack.","While the browser has no connection, the catalog shows an Offline filter with the games you saved.","Settings and the change log now load on first open instead of shipping in the main bundle.","The game catalog is fetched as JSON, so the hub shell starts before the list of games arrives.",'Games occasionally ask a one-tap "Did this work?"; answering No opens the bug report with the game name filled in.']},{version:"1.4.0",date:"November 2026",title:"Update history grid and customizable system fonts",changes:["Added an interactive 371-day update history grid to Settings and the Change log dialog, tracking commits, engine updates, and releases with smooth spring tooltips.","Added custom System Font settings under Theme & Fonts with 10 fun and unique typefaces (8-bit arcade, CRT terminal, cyber, comic, bubbly, chalkboard, developer code, and blocky arcade).","Live typography preview card and instant site-wide application with zero layout flash."]},{version:"1.3.1",date:"November 2026",title:"Faster bug reports and game art",changes:["Reporting a bug from inside a game now fills in that game's name for you.","Recently played games show their own cover art instead of a generic icon.","Settings shows the build stamp and credit read-only instead of offering editable fields."]},{version:"1.3.0",date:"November 2026",title:"Live stats and cover cards",changes:["Your stats now count every second, on the hub and while a game is open, and update live in Settings.","A new Always count switch in Your stats pauses or resumes counting.","Settings > Layout & startup gained a Game card layout choice: classic cards or a cover mosaic of different sized boxes with the game name on the art."]},{version:"1.2.0",date:"November 2026",title:"Server-side search, mirrors and crawler blocking",changes:["Search now runs on the server and the catalog and bundle are cached at the edge, so the hub loads and filters faster.","Notifications are delivered by the browser itself, and the new-game alert only fires when the catalog actually gains a game.","The top navigation starts closed, chat dropped its avatar icons, and the verified check explains itself on hover or tap.","Search engines, automated crawlers and AI training agents are blocked from this site.","A backup mirror of the hub is linked at the bottom of Settings.","The footer and the bottom of Settings show when the site was last updated."]},{version:"1.1.0",date:"November 2026",title:"Notifications and this change log",changes:["Settings can now ask your browser for notification permission.",'Once notifications are allowed, the site sends you a "new game dropped" alert and repeats it whenever a new version adds games.',"Added this change log, reachable from the button at the bottom of Settings.","Notification preferences are stored on your device only."]},{version:"1.0.0",date:"October 2026",title:"Hub, filters and badges",changes:["Blocked games now show a Blocked tag with a randomized emoji on every refresh.","Game filters, sorting, favorites and recent plays.","Mobile layout passes, plus a no-mobile tag for desktop-only games.","Verified and error:bug badges sync across devices through the Cloudflare backend.","Background styles in Settings: halftone shader, solid colors and gradients."]},{version:"0.9.0",date:"September 2026",title:"Share, panic and analytics",changes:["Share dialog and periodic feature tooltips.","Emergency panic redirect with presets.","Analytics across all games and Editor's Pick tags.","Bug report form."]}];var B="2026-12-18T05:04:19.160Z";var Ja=6e4,Qa=new Set;function $a(e){for(let t of Qa)try{t(e)}catch{}}async function ct(){let e=!1,t=g,o=B,s="none",d;if(typeof navigator<"u"&&"serviceWorker"in navigator)try{let u=await navigator.serviceWorker.getRegistrations(),f=!!navigator.serviceWorker.controller;for(let n of u)(n.waiting||f&&n.installing)&&(e=!0,s="service-worker"),await n.update().catch(()=>{}),(n.waiting||f&&n.installing)&&(e=!0,s="service-worker")}catch(u){console.warn("Service worker update check error:",u)}try{let u=await fetch("/version.json",{cache:"no-cache",headers:{Accept:"application/json"}});if(u.ok){let f=await u.json();if(f&&typeof f=="object"){let n=String(f.version||"").trim(),c=String(f.buildIso||"").trim();if(n&&n!==g&&(e=!0,t=n,s="version-endpoint"),c){o=c;let p=new Date(c).getTime(),v=new Date(B).getTime();!Number.isNaN(p)&&!Number.isNaN(v)&&p>v+Ja&&(e=!0,s="version-endpoint")}}}}catch{try{let u=await fetch("/api/version",{cache:"no-cache"});if(u.ok){let f=await u.json();f?.version&&f.version!==g&&(e=!0,t=f.version,s="version-endpoint")}}catch{}}typeof navigator<"u"&&!navigator.onLine&&!e&&(d="You are currently offline. Connect to the internet to check for updates.");let r={hasUpdate:e,currentVersion:g,latestVersion:e?t:g,currentBuildIso:B,latestBuildIso:o,source:s,error:d};return $a(r),r}async function pt(){if(typeof navigator<"u"&&"serviceWorker"in navigator)try{let t=await navigator.serviceWorker.getRegistrations();for(let o of t)o.waiting&&o.waiting.postMessage({type:"SKIP_WAITING"})}catch{}if(typeof caches<"u")try{let t=await caches.keys();for(let o of t)if(o.startsWith("polytrack-offline-")&&!o.includes("meta")&&!o.includes("pack")){let s=await caches.open(o),d=(await s.keys()).map(r=>new URL(r.url).pathname).filter(r=>r.startsWith("/dist/home.bundle"));await Promise.all([s.delete("/"),s.delete("/index.html"),s.delete("/home.bundle.js"),s.delete("/dist/home.bundle.js"),s.delete("/dist/styles.css"),...d.map(r=>s.delete(r))])}}catch{}let e=new URL(window.location.href);e.searchParams.set("updated",String(Date.now())),window.location.replace(e.toString())}var F=U(D());var Pa=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),R=(...e)=>e.filter((t,o,s)=>!!t&&t.trim()!==""&&s.indexOf(t)===o).join(" ").trim();var P=U(D());var Aa={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Ma=(0,P.forwardRef)(({color:e="currentColor",size:t=24,strokeWidth:o=2,absoluteStrokeWidth:s,className:d="",children:r,iconNode:u,...f},n)=>(0,P.createElement)("svg",{ref:n,...Aa,width:t,height:t,stroke:e,strokeWidth:s?Number(o)*24/Number(t):o,className:R("lucide",d),...f},[...u.map(([c,p])=>(0,P.createElement)(c,p)),...Array.isArray(r)?r:[r]]));var a=(e,t)=>{let o=(0,F.forwardRef)(({className:s,...d},r)=>(0,F.createElement)(Ma,{ref:r,iconNode:t,className:R(`lucide-${Pa(e)}`,s),...d}));return o.displayName=`${e}`,o};var X=a("ArrowLeft",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);var j=a("Bell",[["path",{d:"M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9",key:"1qo2s2"}],["path",{d:"M10.3 21a1.94 1.94 0 0 0 3.4 0",key:"qgo35s"}]]);var _=a("Bug",[["path",{d:"m8 2 1.88 1.88",key:"fmnt4t"}],["path",{d:"M14.12 3.88 16 2",key:"qol33r"}],["path",{d:"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1",key:"d7y7pr"}],["path",{d:"M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6",key:"xs1cw7"}],["path",{d:"M12 20v-9",key:"1qisl0"}],["path",{d:"M6.53 9C4.6 8.8 3 7.1 3 5",key:"32zzws"}],["path",{d:"M6 13H2",key:"82j7cp"}],["path",{d:"M3 21c0-2.1 1.7-3.9 3.8-4",key:"4p0ekp"}],["path",{d:"M20.97 5c0 2.1-1.6 3.8-3.5 4",key:"18gb23"}],["path",{d:"M22 13h-4",key:"1jl80f"}],["path",{d:"M17.2 17c2.1.1 3.8 1.9 3.8 4",key:"k3fwyw"}]]);var L=a("ChartColumn",[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16",key:"c24i48"}],["path",{d:"M18 17V9",key:"2bz60n"}],["path",{d:"M13 17V5",key:"1frdt8"}],["path",{d:"M8 17v-3",key:"17ska0"}]]);var K=a("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);var Z=a("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);var I=a("CircleCheck",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var Y=a("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);var J=a("ExternalLink",[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]);var Q=a("EyeOff",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);var $=a("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);var ee=a("Gamepad2",[["line",{x1:"6",x2:"10",y1:"11",y2:"11",key:"1gktln"}],["line",{x1:"8",x2:"8",y1:"9",y2:"13",key:"qnk9ow"}],["line",{x1:"15",x2:"15.01",y1:"12",y2:"12",key:"krot7o"}],["line",{x1:"18",x2:"18.01",y1:"10",y2:"10",key:"1lcuu1"}],["path",{d:"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z",key:"mfqc10"}]]);var ae=a("Gift",[["rect",{x:"3",y:"8",width:"18",height:"4",rx:"1",key:"bkv52"}],["path",{d:"M12 8v13",key:"1c76mn"}],["path",{d:"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7",key:"6wjy6b"}],["path",{d:"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5",key:"1ihvrl"}]]);var te=a("Globe",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",key:"13o1zl"}],["path",{d:"M2 12h20",key:"9i4pu4"}]]);var oe=a("History",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]]);var se=a("Key",[["path",{d:"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4",key:"g0fldk"}],["path",{d:"m21 2-9.6 9.6",key:"1j0ho8"}],["circle",{cx:"7.5",cy:"15.5",r:"5.5",key:"yqb3hr"}]]);var re=a("Keyboard",[["path",{d:"M10 8h.01",key:"1r9ogq"}],["path",{d:"M12 12h.01",key:"1mp3jc"}],["path",{d:"M14 8h.01",key:"1primd"}],["path",{d:"M16 12h.01",key:"1l6xoz"}],["path",{d:"M18 8h.01",key:"emo2bl"}],["path",{d:"M6 8h.01",key:"x9i8wu"}],["path",{d:"M7 16h10",key:"wp8him"}],["path",{d:"M8 12h.01",key:"czm47f"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2",key:"18n3k1"}]]);var de=a("LayoutGrid",[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1",key:"1g98yp"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1",key:"6d4xhi"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1",key:"nxv5o0"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1",key:"1bb6yr"}]]);var le=a("Link2",[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]]);var ue=a("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]);var ne=a("Mail",[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2",key:"18n3k1"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7",key:"1ocrg3"}]]);var fe=a("MousePointerClick",[["path",{d:"M14 4.1 12 6",key:"ita8i4"}],["path",{d:"m5.1 8-2.9-.8",key:"1go3kf"}],["path",{d:"m6 12-1.9 2",key:"mnht97"}],["path",{d:"M7.2 2.2 8 5.1",key:"1cfko1"}],["path",{d:"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z",key:"s0h3yz"}]]);var ie=a("RefreshCw",[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]);var ce=a("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);var pe=a("Search",[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]);var he=a("Share2",[["circle",{cx:"18",cy:"5",r:"3",key:"gq8acd"}],["circle",{cx:"6",cy:"12",r:"3",key:"w7nqdw"}],["circle",{cx:"18",cy:"19",r:"3",key:"1xt0gg"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49",key:"47mynk"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49",key:"1n3mei"}]]);var me=a("ShieldAlert",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"M12 8v4",key:"1got3b"}],["path",{d:"M12 16h.01",key:"1drbdi"}]]);var ge=a("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var Le=a("Siren",[["path",{d:"M7 18v-6a5 5 0 1 1 10 0v6",key:"pcx96s"}],["path",{d:"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z",key:"1b4s83"}],["path",{d:"M21 12h1",key:"jtio3y"}],["path",{d:"M18.5 4.5 18 5",key:"g5sp9y"}],["path",{d:"M2 12h1",key:"1uaihz"}],["path",{d:"M12 2v1",key:"11qlp1"}],["path",{d:"m4.929 4.929.707.707",key:"1i51kw"}],["path",{d:"M12 12v6",key:"3ahymv"}]]);var x=a("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);var Ie=a("Timer",[["line",{x1:"10",x2:"14",y1:"2",y2:"2",key:"14vaq8"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11",key:"17fdiu"}],["circle",{cx:"12",cy:"14",r:"8",key:"1e1u0o"}]]);var xe=a("Trash2",[["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",key:"4alrt4"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2",key:"v07s0e"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17",key:"1uufr5"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17",key:"xtxkd"}]]);var we=a("Trophy",[["path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6",key:"17hqa7"}],["path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18",key:"lmptdp"}],["path",{d:"M4 22h16",key:"57wxv0"}],["path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22",key:"1nw9bq"}],["path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22",key:"1np0yb"}],["path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z",key:"u46fv3"}]]);var Ce=a("WifiOff",[["path",{d:"M12 20h.01",key:"zekei9"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0",key:"1bycff"}],["path",{d:"M5 12.859a10 10 0 0 1 5.17-2.69",key:"1dl1wf"}],["path",{d:"M19 12.859a10 10 0 0 0-2.007-1.523",key:"4k23kn"}],["path",{d:"M2 8.82a15 15 0 0 1 4.177-2.643",key:"1grhjp"}],["path",{d:"M22 8.82a15 15 0 0 0-11.288-3.764",key:"z3jwby"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);var ke=a("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]);var ye=a("ArrowDown",[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]);var w=a("BadgeCheck",[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z",key:"3c2336"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);var Se=a("Ban",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m4.9 4.9 14.2 14.2",key:"1m5liu"}]]);var be=a("Boxes",[["path",{d:"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z",key:"lc1i9w"}],["path",{d:"m7 16.5-4.74-2.85",key:"1o9zyk"}],["path",{d:"m7 16.5 5-3",key:"va8pkn"}],["path",{d:"M7 16.5v5.17",key:"jnp8gn"}],["path",{d:"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z",key:"8zsnat"}],["path",{d:"m17 16.5-5-3",key:"8arw3v"}],["path",{d:"m17 16.5 4.74-2.85",key:"8rfmw"}],["path",{d:"M17 16.5v5.17",key:"k6z78m"}],["path",{d:"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z",key:"1xygjf"}],["path",{d:"M12 8 7.26 5.15",key:"1vbdud"}],["path",{d:"m12 8 4.74-2.85",key:"3rx089"}],["path",{d:"M12 13.5V8",key:"1io7kd"}]]);var ve=a("Car",[["path",{d:"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2",key:"5owen"}],["circle",{cx:"7",cy:"17",r:"2",key:"u2ysq9"}],["path",{d:"M9 17h6",key:"r8uit2"}],["circle",{cx:"17",cy:"17",r:"2",key:"axvx0g"}]]);var Te=a("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]);var Pe=a("ChevronLeft",[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]]);var C=a("CircleAlert",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]]);var Ae=a("Clock3",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16.5 12",key:"1aq6pp"}]]);var Me=a("Coffee",[["path",{d:"M10 2v2",key:"7u0qdc"}],["path",{d:"M14 2v2",key:"6buw04"}],["path",{d:"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1",key:"pwadti"}],["path",{d:"M6 2v2",key:"colzsn"}]]);var De=a("Compass",[["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z",key:"9ktpf1"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);var Be=a("Copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);var Re=a("CornerDownLeft",[["polyline",{points:"9 10 4 15 9 20",key:"r3jprv"}],["path",{d:"M20 4v7a4 4 0 0 1-4 4H4",key:"6o5b7l"}]]);var Fe=a("Crosshair",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12",key:"l9bcsi"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12",key:"13hhkx"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2",key:"10w3f3"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18",key:"15g9kq"}]]);var qe=a("Flame",[["path",{d:"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z",key:"96xj49"}]]);var Oe=a("Footprints",[["path",{d:"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z",key:"1dudjm"}],["path",{d:"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z",key:"l2t8xc"}],["path",{d:"M16 17h4",key:"1dejxt"}],["path",{d:"M4 13h4",key:"1bwh8b"}]]);var Ue=a("Ghost",[["path",{d:"M9 10h.01",key:"qbtxuw"}],["path",{d:"M15 10h.01",key:"1qmjsl"}],["path",{d:"M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z",key:"uwwb07"}]]);var He=a("Github",[["path",{d:"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4",key:"tonef"}],["path",{d:"M9 18c-4.51 2-5-2-7-2",key:"9comsn"}]]);var Ge=a("GraduationCap",[["path",{d:"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z",key:"j76jl0"}],["path",{d:"M22 10v6",key:"1lu8f3"}],["path",{d:"M6 12.5V16a6 3 0 0 0 12 0v-3.5",key:"1r8lef"}]]);var Ee=a("Heart",[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",key:"c3ymky"}]]);var ze=a("Hourglass",[["path",{d:"M5 22h14",key:"ehvnwv"}],["path",{d:"M5 2h14",key:"pdyrp9"}],["path",{d:"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22",key:"1d314k"}],["path",{d:"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2",key:"1vvvr6"}]]);var k=a("House",[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",key:"5wwlr5"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",key:"1d0kgt"}]]);var Ve=a("ImagePlus",[["path",{d:"M16 5h6",key:"1vod17"}],["path",{d:"M19 2v6",key:"4bpg5p"}],["path",{d:"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",key:"1ue2ih"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}]]);var We=a("Infinity",[["path",{d:"M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z",key:"1z0uae"}]]);var Ne=a("Layers",[["path",{d:"m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z",key:"8b97xw"}],["path",{d:"m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65",key:"dd6zsq"}],["path",{d:"m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65",key:"ep9fru"}]]);var Xe=a("Lightbulb",[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",key:"1gvzjb"}],["path",{d:"M9 18h6",key:"x1upvd"}],["path",{d:"M10 22h4",key:"ceow96"}]]);var y=a("LoaderCircle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]);var je=a("Map",[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z",key:"169xi5"}],["path",{d:"M15 5.764v15",key:"1pn4in"}],["path",{d:"M9 3.236v15",key:"1uimfh"}]]);var _e=a("Maximize2",[["polyline",{points:"15 3 21 3 21 9",key:"mznyad"}],["polyline",{points:"9 21 3 21 3 15",key:"1avn1i"}],["line",{x1:"21",x2:"14",y1:"3",y2:"10",key:"ota7mn"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14",key:"1atl0r"}]]);var Ke=a("Megaphone",[["path",{d:"m3 11 18-5v12L3 14v-3z",key:"n962bs"}],["path",{d:"M11.6 16.8a3 3 0 1 1-5.8-1.6",key:"1yl0tm"}]]);var Ze=a("MessageCircle",[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z",key:"vv11sd"}]]);var Ye=a("Moon",[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]]);var S=a("PanelLeft",[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",key:"afitv7"}],["path",{d:"M9 3v18",key:"fh3hqa"}]]);var Je=a("Play",[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]]);var Qe=a("Puzzle",[["path",{d:"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z",key:"w46dr5"}]]);var $e=a("QrCode",[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1",key:"1tu5fj"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1",key:"1v8r4q"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1",key:"1x03jg"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3",key:"177gqh"}],["path",{d:"M21 21v.01",key:"ents32"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7",key:"8crl2c"}],["path",{d:"M3 12h.01",key:"nlz23k"}],["path",{d:"M12 3h.01",key:"n36tog"}],["path",{d:"M12 16v.01",key:"133mhm"}],["path",{d:"M16 12h1",key:"1slzba"}],["path",{d:"M21 12v.01",key:"1lwtk9"}],["path",{d:"M12 21v-1",key:"1880an"}]]);var ea=a("Radio",[["path",{d:"M4.9 19.1C1 15.2 1 8.8 4.9 4.9",key:"1vaf9d"}],["path",{d:"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5",key:"u1ii0m"}],["circle",{cx:"12",cy:"12",r:"2",key:"1c9p78"}],["path",{d:"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5",key:"1j5fej"}],["path",{d:"M19.1 4.9C23 8.8 23 15.1 19.1 19",key:"10b0cb"}]]);var aa=a("Rocket",[["path",{d:"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",key:"m3kijz"}],["path",{d:"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",key:"1fmvmk"}],["path",{d:"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0",key:"1f8sc4"}],["path",{d:"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",key:"qeys4"}]]);var ta=a("Save",[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",key:"1c8476"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7",key:"1ydtos"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7",key:"t51u73"}]]);var oa=a("ScrollText",[["path",{d:"M15 12h-5",key:"r7krc0"}],["path",{d:"M15 8h-5",key:"1khuty"}],["path",{d:"M19 17V5a2 2 0 0 0-2-2H4",key:"zz82l3"}],["path",{d:"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3",key:"1ph1d7"}]]);var sa=a("Send",[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",key:"1ffxy3"}],["path",{d:"m21.854 2.147-10.94 10.939",key:"12cjpa"}]]);var ra=a("Settings",[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",key:"1qme2f"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);var da=a("Shuffle",[["path",{d:"M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22",key:"1wmou1"}],["path",{d:"m18 2 4 4-4 4",key:"pucp1d"}],["path",{d:"M2 6h1.9c1.5 0 2.9.9 3.6 2.2",key:"10bdb2"}],["path",{d:"M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8",key:"vgxac0"}],["path",{d:"m18 14 4 4-4 4",key:"10pe0f"}]]);var la=a("Smartphone",[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2",key:"1yt0o3"}],["path",{d:"M12 18h.01",key:"mhygvu"}]]);var ua=a("Smile",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2",key:"1y1vjs"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9",key:"yxxnd0"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9",key:"1p4y9e"}]]);var na=a("Star",[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",key:"r04s7s"}]]);var fa=a("Swords",[["polyline",{points:"14.5 17.5 3 6 3 3 6 3 17.5 14.5",key:"1hfsw2"}],["line",{x1:"13",x2:"19",y1:"19",y2:"13",key:"1vrmhu"}],["line",{x1:"16",x2:"20",y1:"16",y2:"20",key:"1bron3"}],["line",{x1:"19",x2:"21",y1:"21",y2:"19",key:"13pww6"}],["polyline",{points:"14.5 6.5 18 3 21 3 21 6 17.5 9.5",key:"hbey2j"}],["line",{x1:"5",x2:"9",y1:"14",y2:"18",key:"1hf58s"}],["line",{x1:"7",x2:"4",y1:"17",y2:"20",key:"pidxm4"}],["line",{x1:"3",x2:"5",y1:"19",y2:"21",key:"1pehsh"}]]);var b=a("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);var ia=a("Users",[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87",key:"kshegd"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75",key:"1da9ce"}]]);var ca=a("Wrench",[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",key:"cbrjhi"}]]);var pa=a("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]);var O=U(D()),ot=["a[href]","button:not([disabled])","input:not([disabled])","select:not([disabled])","textarea:not([disabled])",'iframe:not([tabindex="-1"])','[tabindex]:not([tabindex="-1"])'].join(",");function st(e){return Array.from(e.querySelectorAll(ot)).filter(t=>t.tabIndex>=0&&t.getClientRects().length>0)}function ml({active:e,onClose:t,panelRef:o,initialFocusRef:s}){let d=O.useRef(t);d.current=t,O.useEffect(()=>{if(!e)return;let r=o.current;if(!r)return;let u=document.activeElement;(s?.current??r).focus();let f=n=>{if(n.key==="Escape"){n.preventDefault(),n.stopPropagation(),d.current();return}if(n.key!=="Tab")return;let c=st(r);if(c.length===0)return;let p=c[0],v=c[c.length-1],T=document.activeElement;if(!T||!r.contains(T)){n.preventDefault(),p.focus();return}n.shiftKey&&(T===p||T===r)?(n.preventDefault(),v.focus()):!n.shiftKey&&T===v&&(n.preventDefault(),p.focus())};return document.addEventListener("keydown",f,!0),()=>{document.removeEventListener("keydown",f,!0),u?.focus?.()}},[e,o,s])}export{D as a,g as b,lt as c,B as d,ct as e,pt as f,ye as g,X as h,w as i,Se as j,j as k,be as l,_ as m,ve as n,L as o,K as p,Te as q,Pe as r,Z as s,C as t,I as u,Ae as v,Me as w,De as x,Be as y,Re as z,Fe as A,Y as B,J as C,Q as D,$ as E,qe as F,Oe as G,ee as H,Ue as I,ae as J,He as K,te as L,Ge as M,Ee as N,oe as O,ze as P,k as Q,Ve as R,We as S,se as T,re as U,Ne as V,de as W,Xe as X,le as Y,y as Z,ue as _,ne as $,je as aa,_e as ba,Ke as ca,Ze as da,Ye as ea,fe as fa,S as ga,Je as ha,Qe as ia,$e as ja,ea as ka,ie as la,aa as ma,ce as na,ta as oa,oa as pa,pe as qa,sa as ra,ra as sa,he as ta,me as ua,ge as va,da as wa,Le as xa,la as ya,ua as za,x as Aa,na as Ba,fa as Ca,Ie as Da,xe as Ea,b as Fa,we as Ga,ia as Ha,Ce as Ia,ca as Ja,ke as Ka,pa as La,tt as Ma,ml as Na};
/*! Bundled license information:

react/cjs/react.production.js:
  (**
   * @license React
   * react.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/shared/src/utils.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/defaultAttributes.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/Icon.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/createLucideIcon.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/arrow-left.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/bell.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/bug.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/chart-column.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/check.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/chevron-right.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/circle-check.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/download.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/external-link.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/eye-off.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/eye.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/gamepad-2.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/gift.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/globe.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/history.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/key.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/keyboard.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/layout-grid.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/link-2.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/lock.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/mail.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/mouse-pointer-click.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/refresh-cw.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/rotate-ccw.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/search.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/share-2.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/shield-alert.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/shield-check.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/siren.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/sparkles.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/timer.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/trash-2.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/trophy.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/wifi-off.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/x.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/arrow-down.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/badge-check.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/ban.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/boxes.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/car.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/chevron-down.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/chevron-left.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/circle-alert.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/clock-3.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/coffee.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/compass.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/copy.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/corner-down-left.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/crosshair.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/flame.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/footprints.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/ghost.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/github.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/graduation-cap.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/heart.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/hourglass.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/house.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/image-plus.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/infinity.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/layers.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/lightbulb.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/loader-circle.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/map.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/maximize-2.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/megaphone.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/message-circle.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/moon.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/panel-left.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/play.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/puzzle.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/qr-code.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/radio.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/rocket.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/save.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/scroll-text.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/send.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/settings.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/shuffle.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/smartphone.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/smile.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/star.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/swords.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/triangle-alert.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/users.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/wrench.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/icons/zap.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)

lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.460.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
