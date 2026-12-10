// Single source of truth for the site version and its user-facing change log.
// Bump SITE_VERSION and add a new entry at the top for every major update.

export const SITE_VERSION = "1.7.48";

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.7.48",
    date: "December 2026",
    title: "OpenFront joins Some Popular Games, and the free-hour form works once",
    changes: [
      "OpenFront now sits in Some Popular Games.",
      "Fixed stray merge text that showed at the top of the page.",
      "The ad free form now locks after you send it once. It says you can't fill it out anymore instead of giving another free hour.",
    ],
  },
  {
    version: "1.7.47",
    date: "December 2026",
    title: "Every Moto X3M game loads, and a survey for a free hour",
    changes: [
      "Moto X3M 2, Pool Party and Spooky Land load again. Each one now opens from a clean page on this site instead of the publisher page.",
      "Moto X3M 2 no longer stops after level 1. The finish screen asked a game service that was not on the page, and that call now gets an answer, so the next level opens.",
      "Spooky Land loads its skeleton, menu and sound files again, so its menu appears instead of a black screen.",
      "Every game in Some Popular Games was opened and checked. 1v1lol's own scripts load again, and Vex 5 left the shelf because its publisher page is missing a file. Chess takes its place.",
      "A short feedback survey opens by itself on your second visit, and at most once a day. Send it and you get 1 hour ad free.",
      "The survey has a clear X to close it, works on phones and iPads, and never opens again after you send it.",
    ],
  },
  {
    version: "1.7.46",
    date: "December 2026",
    title: "1v1lol keeps its own game address in the frame",
    changes: [
      "1v1lol now loads from the game Worker's own address. When this site runs on a mirror host that a school filter blocks, the game frame no longer uses that blocked host.",
      "The game, its scripts and its build files all come from that address, so the game still starts in one click.",
    ],
  },
  {
    version: "1.7.45",
    date: "December 2026",
    title: "OpenFront world conquest, hosted here",
    changes: [
      "Added OpenFront: take over the map against AI nations, build cities, ports and silos, and form alliances.",
      "Every file comes from this site, so the game has no outside servers, ads or trackers to get blocked.",
      "Solo and the tutorial are included, with 13 maps: World, the continents, Britannia, Italia, Black Sea, Mars and Pangaea.",
    ],
  },
  {
    version: "1.7.44",
    date: "December 2026",
    title: "A short form earns one free ad free hour",
    changes: [
      "The Go ad free popup now has a third offer: fill in a short form and get 1 hour with no sponsored link and no resume popup.",
      "The form opens in the same popup, and the hour starts by itself when you send the form.",
      "This free hour counts toward the same three hours a day. When the three hours are used, the form offer says so until midnight.",
    ],
  },
  {
    version: "1.7.43",
    date: "December 2026",
    title: "1v1lol plays again, and three free ad free hours a day",
    changes: [
      "1v1lol loads again. Its address on this site no longer carries the word “unblocked”, so a school filter cannot block the game on that word. The game's own site keeps its address.",
      "1v1lol is now in Some Popular Games.",
      "The free ad free hours now stop at three a day. The count is saved in this browser and starts again at midnight.",
    ],
  },
  {
    version: "1.7.42",
    date: "December 2026",
    title: "A real 24 hour Top 10, and menus above the hero art",
    changes: [
      "Top 10 today now counts only plays from the last 24 hours. The hub keeps a count for every hour, and the chart adds up the last day.",
      "A game played today can enter the chart even when it sits outside the all-time top 200.",
      "The chart uses the fire symbol and a little larger text, and shows a short note until the first play of the day.",
      "The header menus and the sort menu now draw above the hero cover art.",
    ],
  },
  {
    version: "1.7.41",
    date: "December 2026",
    title: "The Bro games take every file from this site",
    changes: [
      "Soccer Bros and Wrestle Bros now load their game files from this site instead of a CDN.",
      "Their ad and tracking scripts are gone, and the pages no longer call themselves an official site.",
      "The Bro cards say Play in the hub, because the games open there.",
    ],
  },
  {
    version: "1.7.40",
    date: "December 2026",
    title: "End an ad free hour early, and two more tools on the board",
    changes: [
      "The Go ad free popup now has an End ad free session button while the hour runs. Press it and the ads come back at once.",
      "Math class tools has two more cards: Unblocked music and Unblocked images. Both are greyed out with no link until they open.",
    ],
  },
  {
    version: "1.7.39",
    date: "December 2026",
    title: "All five Bro games play in the hub",
    changes: [
      "Soccer Bros and Wrestle Bros join the hub, so all five Bro games are on this site.",
      "Every Bro games card now opens the game in the hub launcher instead of the game's own site.",
      "The cards keep their own art and say Play in the hub.",
    ],
  },
  {
    version: "1.7.38",
    date: "December 2026",
    title: "The Go ad free button is a solid primary button",
    changes: [
      "The header's Go ad free button now has a solid amber fill and a check icon in front of the label.",
      "While the hour runs, the same button shows the time left.",
    ],
  },
  {
    version: "1.7.37",
    date: "December 2026",
    title: "Share moves into Settings, and the menus sit above the page",
    changes: [
      "Share this page now sits in the Settings menu in the header. The separate share button is gone.",
      "The header menus now draw above the games, the hero and the chat panel instead of behind them.",
    ],
  },
  {
    version: "1.7.36",
    date: "December 2026",
    title: "Baseball Bros and Football Bros join the hub",
    changes: [
      "Baseball Bros is here: pitch, bat, dive, and steal bases in fast online baseball with franchise mode.",
      "Football Bros is here: call the play, throw deep, and stiff-arm tacklers in fast online football with college teams.",
      "Both games load from this site and show their own cover on the game card.",
      "Both games are in Some Popular Games and lead Released this week.",
    ],
  },
  {
    version: "1.7.35",
    date: "December 2026",
    title: "Both ad-free offers open the sponsor, with a 5 second wait",
    changes: [
      "Both offers in the Go ad free popup now open asianfilm.org, the same link the resume popup uses.",
      "You must wait 5 seconds between the two clicks. The second card shows the countdown.",
      "The header button is now a quiet outline button. While the hour runs, it shows the time left in amber.",
    ],
  },
  {
    version: "1.7.34",
    date: "December 2026",
    title: "Three rows of popular games, and a Bro games row",
    changes: [
      "Some Popular Games now shows three rows of cards instead of two, so more of the hand-picked list is on screen at once.",
      "A new Bro games series row sits under Math class tools. It has Basket Bros, Football Bros, Soccer Bros, Baseball Bros and Wrestle Bros.",
      "Each Bro games card opens the game on its official site in a new tab, because those sites do not load inside another page.",
    ],
  },
  {
    version: "1.7.33",
    date: "December 2026",
    title: "Go ad free, one menu for the network sites, and a Yohoho cover",
    changes: [
      "A Go ad free button now sits in the header. Click two ads and you get 1 hour with no sponsored link and no resume popup.",
      "The hour is saved in this browser, so a reload does not start it again.",
      "The Go ad free popup also lists a $1 plan. It is greyed out until card payments open.",
      "The Panic button and the notifications bell are gone from the header. The panic key still works, and Settings still sets where it goes.",
      "The other math_class sites now sit in one menu in the header. Settings moved into the same bar.",
      "YoHoHo.io now shows a cover on its game card.",
    ],
  },
  {
    version: "1.7.32",
    date: "December 2026",
    title: "GunSpin starts on an iPad, and a shorter filter menu",
    changes: [
      "GunSpin loads again, on an iPad and everywhere else. The game asked this site for its engine and WebAssembly files at the wrong addresses, so the download got an error page and a script error, and the game stopped.",
      "The game now asks for the right files. A slow start after the download is also no longer treated as a stalled download, so the page stops reloading itself on a tablet.",
      "The filter menu no longer has Verified and Mobile only, and the side menu no longer has Verified.",
      "The filter menu no longer has Run Blocked Check.",
    ],
  },
  {
    version: "1.7.31",
    date: "December 2026",
    title: "GunSpin plays again, and a dated Released this week row",
    changes: [
      "GunSpin loads again instead of staying black. It now takes its game files straight from this site with a fresh link each time, and it tries one more load by itself when the download stops.",
      "GunSpin is now in Some Popular Games.",
      "Fireboy and Watergirl left Some Popular Games.",
      "Released this week is now one sideways row like Top 10. Each card shows the day the game went live, then the game.",
      "The row carries the hub week number beside its name.",
    ],
  },
  {
    version: "1.7.30",
    date: "December 2026",
    title: "Search on the left, a named site bar in the middle, and chat opens at the newest message",
    changes: [
      "The search bar now sits on the left of the top bar.",
      "The site links sit in the middle as names in one joined bar. Click a name to open its addresses.",
      "The first game shelf always starts at its first card, so sideways scrolling goes left to right.",
      "The side navigation starts closed and follows the size of the screen, until you set it yourself.",
      "Chat opens at the newest message, even when photos are still loading.",
    ],
  },
  {
    version: "1.7.29",
    date: "December 2026",
    title: "Two new tools, Super Liquid Soccer is back, and a game reload after an ad",
    changes: [
      "Math class tools has two more cards: YT unblocked and VMs. Both are greyed out with no link until they open.",
      "The tool cards now sit in one row that scrolls sideways, so each card is left and right of the next one and none go on a second line.",
      "Super Liquid Soccer is back in the catalog with its own cover art, on a mirror that loads.",
      "When you come back to the hub from the sponsor tab that the game popup opens, the game frame loads again by itself. Before, it stayed blank until you refreshed the page.",
    ],
  },
  {
    version: "1.7.28",
    date: "December 2026",
    title: "Smoother games and Minecraft",
    changes: [
      "Minecraft draws one game pixel per screen pixel, which is up to 4 times less work per frame on Chromebooks and laptops with sharp screens.",
      "Minecraft 1.8.8 starts with lighter settings on every device: render distance 4, no clouds, shadows or fancy graphics, and a 60 fps cap. You can raise any of them in the game's options.",
      "Minecraft 1.8.8 and 1.12.2 load their game data as a separate file instead of one huge page, so they start faster and use less memory, and the 5 second countdown is gone.",
      "While a game is open, the hub behind it stops drawing, so the game gets that power and memory.",
      "Games are no longer copied into the browser's offline storage every time you play, which kept filling up memory and downloaded each game twice. Games you save for offline in Settings still work offline.",
      "The game list redraws far less often while you browse.",
    ],
  },
  {
    version: "1.7.27",
    date: "December 2026",
    title: "Chat photos open on the page",
    changes: [
      "Click a photo in the chat and it opens in a viewer on the page, not in a new tab.",
      "Click the dark edge of the viewer, press Escape or use the close button to go back to the chat.",
      "Continue to the game and Resume to game still open the sponsor offer in a background tab, so the game stays on screen.",
    ],
  },
  {
    version: "1.7.26",
    date: "December 2026",
    title: "More room for Minecraft 1.8.8 on an iPad",
    changes: [
      "When you open the game from the hub on an iPad, the game now moves to the top of the tab first. The tab holds only the game instead of the whole hub and the game together, so a new singleplayer world has the memory it needs.",
      "The game frame no longer uses a sandbox, so Safari gives the game the same photo, world storage and game server access it has on a page of its own.",
      "The first visit on an iPad now sets a render distance of 2 chunks instead of 3, which is the smallest set of chunks the game keeps in memory.",
      "The two big Minecraft files are no longer copied into the offline cache, so the browser keeps more memory free.",
    ],
  },
  {
    version: "1.7.25",
    date: "December 2026",
    title: "Minecraft 1.8.8 runs again on an iPad",
    changes: [
      "On an iPad, an iPhone or an iPod touch the game page now loads the JavaScript build of 1.8.8. The WebAssembly build crashed with \"Maximum call stack size exceeded\" when a singleplayer world started, because Safari gives WebAssembly a smaller call stack.",
      "The game page still uses the faster WebAssembly build on every other device.",
      "Both builds are EaglercraftX 1.8.8 on this site, so the worlds, options and play time saved in the browser are still there on either build.",
    ],
  },
  {
    version: "1.7.24",
    date: "December 2026",
    title: "Minecraft 1.8.8 (WASM) runs faster on an iPad",
    changes: [
      "The page now draws the game at a smaller pixel size on an iPad, so Safari has far fewer pixels to paint each frame.",
      "The first visit on an iPad also sets lighter options in the game: render distance 3 chunks, framerate 60, particles minimal, and clouds, entity shadows and mipmaps off.",
      "Only those options change. Your worlds, keys, skin and sound settings stay as they are, and the page never changes your choices again after the first visit.",
      "The loading screen links to the JavaScript build for a device that is still slow.",
    ],
  },
  {
    version: "1.7.23",
    date: "December 2026",
    title: "Minecraft 1.8.8 (WASM) leads the hero and the popular shelf",
    changes: [
      "Minecraft 1.8.8 (WASM) is the first card in the hero carousel and the first card on Some Popular Games.",
      "The game now carries a Mobile tag in the catalog, so it also shows under the Mobile only filter.",
      "Its page saves how long you have played on this device in the browser, and the game keeps your worlds in the same browser storage.",
    ],
  },
  {
    version: "1.7.22",
    date: "December 2026",
    title: "Minecraft 1.8.8 joins on WebAssembly",
    changes: [
      "Minecraft 1.8.8 (WASM) is on the hub: the EaglercraftX 1.8.8 client compiled to WebAssembly, so it starts faster and holds a smoother frame rate than the JavaScript build.",
      "It keeps singleplayer worlds and multiplayer servers, and the whole client loads from this site, about 17 MB the first time.",
      "The WebAssembly build needs a browser with WebAssembly GC: Chrome 119 or newer, Firefox 120 or newer, or Safari 18 or newer. The JavaScript build stays in the catalog for older browsers.",
    ],
  },
  {
    version: "1.7.21",
    date: "December 2026",
    title: "Fewer hub requests for the online count and the visits chip",
    changes: [
      "The online count now follows the hub's own window instead of a fixed minute, so a tab sends one heartbeat every few minutes and stays counted.",
      "One tab per browser sends the heartbeat now. Other open tabs share its number and send nothing.",
      "The visits chip reads the total once an hour instead of every fifteen minutes, and scrolling it off screen and back no longer reads it again.",
    ],
  },
  {
    version: "1.7.20",
    date: "December 2026",
    title: "Solid chat buttons, and fewer chat requests",
    changes: [
      "The GIF and emoji buttons are solid blocks of colour now, like the Bug button, so they read as buttons.",
      "The chat asks the Worker for fewer messages: opening the panel reads the log once instead of twice, and the notification feed shares that same read.",
      "Scrolling up or changing your name no longer reads the whole log again.",
    ],
  },
  {
    version: "1.7.19",
    date: "December 2026",
    title: "Chat times follow your clock, brighter chat buttons, and no first-visit tour",
    changes: [
      "Chat timestamps now show the time on your own device, not the hub's clock.",
      "The GIF button is violet and the emoji button is amber, so each one stands out from the message bar.",
      "The first-visit walkthrough is gone, so the hub opens straight to the games.",
    ],
  },
  {
    version: "1.7.18",
    date: "December 2026",
    title: "Tools side by side, Yohoho on the popular shelf, and a lighter page",
    changes: [
      "The math class tools now sit two and three across instead of one under the other, so the whole row is on screen at once.",
      "YoHoHo.io joins Some Popular Games.",
      "Play stats count only while the tab is on screen, so a tab left in the background no longer adds time.",
      "The hub asks the Worker for fewer numbers: a game click no longer reads the whole stats table again, and the play counts are cached for five minutes.",
    ],
  },
  {
    version: "1.7.17",
    date: "December 2026",
    title: "Dead embeds are gone, and the last troll games leave",
    changes: [
      "Eight games whose pages stopped loading are out of the catalog: Edgenotfound and Geoneondash answer 404, Chat and HexGL point at dead subdomains, Cut the Rope, Slope and Super Liquid Soccer return \"deployment disabled\" from their mirrors, and Rally Art's host rejects the page.",
      "Ten more unplayed imports are out: the Robux and Roblox Hero City clickers, the troll platformers Trust Issues, I Get You, Trick Paws, Sneaky Spikes and Hazard Pay, Scary Granny, plus Naruto Online and One Piece Online 2.",
      "The automated game check now scans the working mirror, and embeds that only fail a bot challenge are left in place.",
    ],
  },
  {
    version: "1.7.16",
    date: "December 2026",
    title: "The catalog drops its unplayed filler",
    changes: [
      "68 games with no plays on record are out of the catalog: unplayed FreezeNova imports, brainrot and Skibidi knockoffs, 2048 reskins, borrowed-IP fan games and Backrooms clones.",
      "Each one stays in its source feed, so any of them can come back in a later release.",
      "Search, the shelves and the random pick no longer surface the removed games.",
      "The rotating referral pop-up and the automatic install banner no longer appear when the hub loads.",
    ],
  },
  {
    version: "1.7.15",
    date: "December 2026",
    title: "The account pane, chat reactions and the ad-space switch are gone",
    changes: [
      "Settings no longer has an Account pane, so there is no sign in, create account or sign out form anywhere.",
      "Chat reactions are removed, along with the setting that turned them on.",
      "The always-on \"Ad space\" switch is gone from Settings; ads themselves stay on.",
    ],
  },
  {
    version: "1.7.14",
    date: "December 2026",
    title: "Fireboy and Watergirl and Basketball Legends join the hub",
    changes: [
      "Fireboy and Watergirl: The Forest Temple runs here in the site's own Flash player, with the game file served from this origin.",
      "Basketball Legends is mirrored on the site, so 1v1 and 2v2 streetball loads from here instead of another tab.",
      "The five games from 1.7.13, plus these two, now lead the Some Quality Games shelf.",
    ],
  },
  {
    version: "1.7.13",
    date: "December 2026",
    title: "Five more games, all through the proxy",
    changes: [
      "Paper.io 2, Dune Dash, Real Pool 3D, Snow Rider 3D and Only Up are on the hub, so there is more to play without opening another site.",
      "Each one loads its engine and Unity build through this site's own /api/proxy names, so a school network that blocks cdn.jsdelivr.net can still play them.",
      "Snow Rider's build JSON points straight at the CDN, so its build paths are set on the page instead and every request stays on this origin.",
    ],
  },
  {
    version: "1.7.12",
    date: "December 2026",
    title: "A live visit counter",
    changes: [
      "The visit counter in the chat panel re-reads the site total every minute, so it keeps following other visitors while the tab stays open.",
    ],
  },
  {
    version: "1.7.11",
    date: "December 2026",
    title: "Correct covers, alerts with the hub closed and a feedback link",
    changes: [
      "Cookie Clicker and BitLife now use their own key art: the web game's title art and the official BitLife logo, so neither card shows unrelated art.",
      "The offline copy starts from a clean cache on this release, so a cover corrected here is never served from an older cached copy.",
      "New game and update alerts keep arriving when math_games is not open: an installed hub runs a background version check that the browser wakes on its own.",
      "The chat's GIF bar gained a small bug and feature button that opens the feedback form in a new tab.",
      "The Bitlife card, which had no cover and fell back to a broken live capture, now uses the same artwork as BitLife Simulator.",
    ],
  },
  {
    version: "1.7.10",
    date: "December 2026",
    title: "52 browser games from the FreeToGame database",
    changes: [
      "The catalog gained 52 free-to-play browser games from FreeToGame, including RuneScape, Transformice, Habbo, Travian, Aberoth and Realm of the Mad God.",
      "These games open on their publishers' own sites in a browser tab, like the rest of the catalog.",
      "Only games whose launch page still opens on the game itself were added; the feed's dead links and pages that now show a different game were left out.",
      "Every new game ships with its cover saved here, so the cards still load when the image host is blocked.",
      "Settings > Proxies & source now credits FreeToGame as the source of this game data.",
    ],
  },
  {
    version: "1.7.9",
    date: "November 2026",
    title: "Hundreds more games, a three-ad line and Load more",
    changes: [
      "The catalog gained 648 more GameMonetize games, so the genre shelves, search and Mobile only filter are much fuller.",
      "The ad line under Recently played now holds three sponsor slots side by side instead of one.",
      "Every genre shelf has a Load more button that adds another batch of cards without leaving the home page.",
      "The full catalog grid also loads a screenful at a time, with a Load more games button at the bottom.",
      "Unblocked movies and Unblocked chat buttons now sit right below Browse all.",
    ],
  },
  {
    version: "1.7.8",
    date: "November 2026",
    title: "150 more games and a Mobile only filter",
    changes: [
      "The catalog gained 150 games from the GameMonetize feed, including arcade, racing, puzzle and shooter titles.",
      "The new Mobile only filter in the filter menu shows just the GameMonetize games built for phones and touch screens.",
      "Each imported game keeps its own GameMonetize player and cover art, so the cards load straight from the catalog.",
    ],
  },
  {
    version: "1.7.7",
    date: "November 2026",
    title: "Twelve new games from the Gameflare catalog",
    changes: [
      "The catalog gained twelve new action, shooter, racing and puzzle games, including Red Escape, Idle Medieval: Tower Defense and Marine Showdown.",
      "The new games open on Gameflare's own player, so they keep working without anything extra downloaded from here.",
    ],
  },
  {
    version: "1.7.6",
    date: "November 2026",
    title: "A tidier settings menu and more offline games",
    changes: [
      "Settings no longer offers the keyboard shortcut list on touch-only devices that have no keyboard.",
      "Once math_games is installed, the Install app section and the install reminder stop appearing.",
      "The game card layout choices are hidden from Layout & startup.",
      "Per-game offline packs load more games as you reach the bottom of the list, so every downloadable game can be reached.",
    ],
  },
  {
    version: "1.7.5",
    date: "November 2026",
    title: "A notifications bell in the top bar",
    changes: [
      "The new bell in the top bar collects major site updates, newly added games and chat messages in one dropdown.",
      "Unread items show a count on the bell until you open it.",
      "When you have played recently, the dropdown offers a Continue where you left off shortcut back to that game.",
    ],
  },
  {
    version: "1.7.4",
    date: "November 2026",
    title: "Genre shelves on the home page",
    changes: [
      "Games are grouped into genre shelves like Driving, Action and Puzzle instead of one long list.",
      "Each shelf scrolls sideways, with one row on phones and two rows on wide screens.",
      "Every shelf has a See all link that opens that genre's full list, and Browse all games opens the complete catalog.",
    ],
  },
  {
    version: "1.7.3",
    date: "November 2026",
    title: "Performance boost and instant update delivery",
    changes: [
      "Faster startup and smoother loading animation capped for phone and low-end devices.",
      "Optimized scrolling, lightweight settings overlay with idle preloading, and refined card hover effects.",
      "Automatic background update detection: notifies active visitors with an instant 'Update now' banner.",
      "Safely updates without clearing your game saves, high scores, or custom settings.",
    ],
  },
  {
    version: "1.7.2",
    date: "November 2026",
    title: "Manual update checker and instant update controls",
    changes: [
      "Added a 'Check for updates' button in Settings to check for new releases and engine builds on demand.",
      "Displays real-time update status with an 'Update now' button as soon as an update is detected.",
      "Safely applies the newest release without clearing game progress, high scores, or custom tracks.",
    ],
  },
  {
    version: "1.7.1",
    date: "November 2026",
    title: "QR and email sharing, and a tidier phone header",
    changes: [
      "The share dialog can show a QR code for the current page, ready to scan with a phone camera.",
      "You can type a friend's email address in the share dialog and send them the link directly, without a mail app.",
      "Email shares are rate limited so the form cannot be used to send bulk mail.",
      "On phones the top bar now fits the menu, logo and every action button on one row, with search on the row below.",
    ],
  },
  {
    version: "1.7.0",
    date: "November 2026",
    title: "Top 10 today",
    changes: [
      "Top 10 today now sits on the home page, right under Recently played.",
    ],
  },
  {
    version: "1.6.10",
    date: "November 2026",
    title: "Install as an app and a keyboard command palette",
    changes: [
      "math_games can be installed as an app: look for the Install button in the first-visit notice or under Settings > Install app.",
      "Press ⌘ K or Ctrl K anywhere to open a command palette that searches games and runs hub actions.",
      "Settings > Keyboard shortcuts lists every shortcut, including search, the panic key and palette navigation.",
    ],
  },
  {
    version: "1.6.9",
    date: "November 2026",
    title: "A taller hero, faster chat and a /settings address",
    changes: [
      "The featured game at the top of the catalog is taller, with larger text and a bigger Play button.",
      "Chat now checks for new messages every 30 seconds.",
      "Settings has its own /settings address, so it can be opened or shared directly.",
    ],
  },
  {
    version: "1.6.7",
    date: "November 2026",
    title: "A full-screen phone chat",
    changes: [
      "On phones, opening Chat now hides the search bar so the conversation gets the whole screen.",
    ],
  },
  {
    version: "1.6.6",
    date: "November 2026",
    title: "Ads further down, proxied ad scripts and editable Editor's picks",
    changes: [
      "The larger ad unit now appears further down the home game grid instead of above it.",
      "Opening a category from the side navigation only loads the top banner ad, not the larger unit.",
      "Ad scripts load through the site's own proxy, so they also appear on networks that block the ad hosts.",
      "Editor's picks are stored with the catalog, so a choice applies to every device.",
    ],
  },
  {
    version: "1.6.5",
    date: "November 2026",
    title: "Real screenshots for games without cover art",
    changes: [
      "Games that ship no cover art now show a live screenshot of their game page.",
      "Games that already have real cover art keep using it.",
      "If a screenshot cannot be captured, the genre artwork still fills in.",
    ],
  },
  {
    version: "1.6.4",
    date: "November 2026",
    title: "Hearts, a top 10 chart and artwork everywhere",
    changes: [
      "Favorites now use a heart instead of a star.",
      "Trending opens with a Top 10 🔥 today chart, ranked like a streaming service.",
      "Games without a cover image now show painted genre artwork, so the hero always has art.",
    ],
  },
  {
    version: "1.6.3",
    date: "November 2026",
    title: "A rotating hero and in-tab navigation",
    changes: [
      "The featured game at the top of the catalog switches every 5 seconds through the editor's picks.",
      "The featured game is a little taller.",
      "Unblocked AIs and outside games now open in the same tab instead of a new one.",
    ],
  },
  {
    version: "1.6.2",
    date: "November 2026",
    title: "Category headings and a focused chat view",
    changes: [
      "The catalog heading now reads \"82 games in Driving\" for whichever category is selected.",
      "The row of filter tags at the top of the catalog is gone; every category lives in the side navigation.",
      "Opening Community chat from the side navigation shows it centred and much larger.",
    ],
  },
  {
    version: "1.6.1",
    date: "November 2026",
    title: "Hover to open the side navigation",
    changes: [
      "The side navigation opens as you hover it and folds away when you leave.",
      "It now floats over the games instead of shifting the grid when it opens.",
      "Hold a rail icon to see its name in a small label.",
      "The games panel no longer repeats \"Games\" above the count.",
    ],
  },
  {
    version: "1.6.0",
    date: "November 2026",
    title: "Side navigation and a search bar in the top nav",
    changes: [
      "Search moved into the middle of the top bar and is larger, with the same / shortcut.",
      "The top bar is now just the logo, the centred search and quick actions.",
      "A new side navigation holds Home, recently played, favorites, trending and every category in one place.",
      "The side navigation can collapse to icons or expand with labels, and remembers which you chose.",
      "Chat, Unblocked AIs, outside games, submitting a game and bug reports live in the same navigation.",
      "On phones the same list opens as a drawer from the menu button beside the logo.",
      "Added a Recently played filter that keeps the games you opened in the last week.",
    ],
  },
  {
    version: "1.5.0",
    date: "November 2026",
    title: "Offline game packs, faster startup and one-tap feedback",
    changes: [
      "Offline mode can now download one game at a time: search for a game in Settings and save just that pack.",
      "While the browser has no connection, the catalog shows an Offline filter with the games you saved.",
      "Settings and the change log now load on first open instead of shipping in the main bundle.",
      "The game catalog is fetched as JSON, so the hub shell starts before the list of games arrives.",
      "Games occasionally ask a one-tap \"Did this work?\"; answering No opens the bug report with the game name filled in.",
    ],
  },
  {
    version: "1.4.0",
    date: "November 2026",
    title: "Update history grid and customizable system fonts",
    changes: [
      "Added an interactive 371-day update history grid to Settings and the Change log dialog, tracking commits, engine updates, and releases with smooth spring tooltips.",
      "Added custom System Font settings under Theme & Fonts with 10 fun and unique typefaces (8-bit arcade, CRT terminal, cyber, comic, bubbly, chalkboard, developer code, and blocky arcade).",
      "Live typography preview card and instant site-wide application with zero layout flash.",
    ],
  },
  {
    version: "1.3.1",
    date: "November 2026",
    title: "Faster bug reports and game art",
    changes: [
      "Reporting a bug from inside a game now fills in that game's name for you.",
      "Recently played games show their own cover art instead of a generic icon.",
      "Settings shows the build stamp and credit read-only instead of offering editable fields.",
    ],
  },
  {
    version: "1.3.0",
    date: "November 2026",
    title: "Live stats and cover cards",
    changes: [
      "Your stats now count every second, on the hub and while a game is open, and update live in Settings.",
      "A new Always count switch in Your stats pauses or resumes counting.",
      "Settings > Layout & startup gained a Game card layout choice: classic cards or a cover mosaic of different sized boxes with the game name on the art.",
    ],
  },
  {
    version: "1.2.0",
    date: "November 2026",
    title: "Server-side search, mirrors and crawler blocking",
    changes: [
      "Search now runs on the server and the catalog and bundle are cached at the edge, so the hub loads and filters faster.",
      "Notifications are delivered by the browser itself, and the new-game alert only fires when the catalog actually gains a game.",
      "The top navigation starts closed, chat dropped its avatar icons, and the verified check explains itself on hover or tap.",
      "Search engines, automated crawlers and AI training agents are blocked from this site.",
      "A backup mirror of the hub is linked at the bottom of Settings.",
      "The footer and the bottom of Settings show when the site was last updated.",
    ],
  },
  {
    version: "1.1.0",
    date: "November 2026",
    title: "Notifications and this change log",
    changes: [
      "Settings can now ask your browser for notification permission.",
      "Once notifications are allowed, the site sends you a \"new game dropped\" alert and repeats it whenever a new version adds games.",
      "Added this change log, reachable from the button at the bottom of Settings.",
      "Notification preferences are stored on your device only.",
    ],
  },
  {
    version: "1.0.0",
    date: "October 2026",
    title: "Hub, filters and badges",
    changes: [
      "Blocked games now show a Blocked tag with a randomized emoji on every refresh.",
      "Game filters, sorting, favorites and recent plays.",
      "Mobile layout passes, plus a no-mobile tag for desktop-only games.",
      "Verified and error:bug badges sync across devices through the Cloudflare backend.",
      "Background styles in Settings: halftone shader, solid colors and gradients.",
    ],
  },
  {
    version: "0.9.0",
    date: "September 2026",
    title: "Share, panic and analytics",
    changes: [
      "Share dialog and periodic feature tooltips.",
      "Emergency panic redirect with presets.",
      "Analytics across all games and Editor's Pick tags.",
      "Bug report form.",
    ],
  },
];

/** The newest game named in the change log, used by the notification copy. */
export function latestGameMention(): string | null {
  const entry = CHANGELOG[0];
  if (!entry) return null;
  const line = entry.changes.find((change) => change.toLowerCase().includes("game"));
  return line ?? null;
}
