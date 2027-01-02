// Single source of truth for the site version and its user-facing change log.
// Bump SITE_VERSION and add a new entry at the top for every major update.

export const SITE_VERSION = "1.9.60";

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.9.60",
    date: "January 2027",
    title: "Safer accounts, clear save labels and a tidier home page",
    changes: [
      "Account requests now work only through the site's Cloudflare Worker. Direct calls to the account service are refused, so the sign-up and sign-in rate limits cannot be bypassed.",
      "Each game page now says whether its progress saves to your account or not. The account dialog lists the popular games that save.",
      "Removed the folded Popular game guides list from the home page. Each game page keeps its own guide text.",
    ],
  },
  {
    version: "1.9.59",
    date: "January 2027",
    title: "Slope and Temple Run 2 join the hub",
    changes: [
      "Added Slope, the endless neon tunnel runner by RobKaySF and Y8, as a hosted copy in this site's files. Press Play, then use the left and right arrow keys or A and D to steer.",
      "Added Temple Run 2, the endless runner by Imangi Studios, as a hosted copy in this site's files. Press Space or tap to start the run, then steer with the arrow keys or swipe.",
      "Both games have real screenshots as covers and sit at the top of Released this week.",
    ],
  },
  {
    version: "1.9.58",
    date: "January 2027",
    title: "Account saves that work better across devices",
    changes: [
      "Fixed saved progress for PolyTrack and other games whose own save keys start with polytrack_. Their progress now saves to the account like the other popular games.",
      "If this browser has newer progress than the account, for example after a dropped connection, the game keeps the newer copy and uploads it instead of replacing it with the older one.",
      "Signing in or out now updates the account box in other open tabs at once.",
      "A signed-in account now stays active with a small daily check when you visit the site, so it is deleted only after 35 days without a visit.",
    ],
  },
  {
    version: "1.9.57",
    date: "January 2027",
    title: "Seventeen new games: twelve classic copies and five new originals",
    changes: [
      "Added Pac-Man, Jacksmith, Escape the Prison, UNO, Clash of Vikings, Helix Jump, Orb Farm, Pocket Champions, Blumgi Racers, a Hollow Knight fan demo, Jewelanche and Tiny Castle, each hosted in this site's files.",
      "Added five new single-page games built for mathclass.uk: Snake, Sky Hop, 2048, Tetris and Brick Break, with keyboard, swipe and touch controls and best scores saved in the browser.",
      "All 17 new games have their own cover art and sit at the top of Released this week.",
      "The Hollow Knight fan demo is clearly marked as a fan demo, not the official game.",
    ],
  },
  {
    version: "1.9.56",
    date: "January 2027",
    title: "Optional accounts with saved progress in popular games",
    changes: [
      "Added a Sign in row under the account menu on the home page. It opens a popup where you enter a username and password, or create a free account.",
      "When you are signed in, your progress in the popular games above Jump back in is saved to the backend and put back when you open the game on any device. Guests can still play without an account.",
      "Accounts that are inactive for 35 days are deleted automatically together with their saved progress. You can also sign out or delete your account from the account menu.",
      "Saving is kept light: progress is read once when a game opens and written only when it changed, which keeps free usage limits low.",
      "Removed the leftover chat backend, chat routes, GIF search and moderation functions that the site no longer uses.",
    ],
  },
  {
    version: "1.9.55",
    date: "January 2027",
    title: "A better game page, popular game guides and a cleaner board",
    changes: [
      "The game page has a new look: a game-coloured stage, a cleaner toolbar, a heart button with a like count, richer About card and footer links to contact and legal pages.",
      "Added long, unique descriptions for all 50 popular games above Jump back in, in a folded \"Popular game guides\" list and on each game page for search.",
      "Jump back in covers now all use the same small square size.",
      "Reaching the bottom of the game list loads more games on its own, with a Load more games button as a fallback.",
      "Removed the Videos game from the site.",
      "Added a soft blurred fade along the top edge of the board when you scroll down.",
    ],
  },
  {
    version: "1.9.54",
    date: "January 2027",
    title: "A new box icon and fun math puzzle SEO",
    changes: [
      "The top-left box now uses the same icon as the browser tab.",
      "The home page title, description, keywords, share tags, structured data and crawlable text now present mathclass.uk as fun math puzzle games that boost your knowledge.",
      "Game, genre and info page titles and descriptions now use the same math puzzle wording without the words \"unblocked games\".",
    ],
  },
  {
    version: "1.9.53",
    date: "December 2026",
    title: "A full-width phone board, slimmer Settings and a faster hub",
    changes: [
      "The phone board now uses the full width: three columns of square tiles edge to edge, a larger top-left box and a single scrolling row of category chips.",
      "Settings no longer shows the General, Notifications or Referrals sections, and the Proxies & mirrors pane no longer shows the FreeToGame credit.",
      "Removed the \"This game is taking a while\" notice from the game launcher.",
      "Added a soft blurred fade along the bottom edge of the board.",
      "Made the site faster: returning visitors see the last catalog at once, each cover loads once at the right size, off-screen tiles skip rendering, the catalog and cover list start loading earlier, and the scroll position saves after scrolling pauses instead of on every frame.",
    ],
  },
  {
    version: "1.9.52",
    date: "December 2026",
    title: "A bright Settings dialog, a Discord button, lively animations and one mosaic for every game list",
    changes: [
      "Settings now uses the same white and green look as the Sites menu, with light cards, green input boxes and yellow main buttons.",
      "Added a Discord button to the top-left box beside Sites, Settings and Guest, and to the compact bar above results.",
      "Added small animations: tiles settle in one after another and zoom on hover, footer icons wiggle, menu rows slide in, quick chips hop and Settings panes fade in.",
      "All games, Jump back in and search results now use the same mixed-size square tile mosaic as the popular games, with a large sponsor tile after the first six cards.",
    ],
  },
  {
    version: "1.9.51",
    date: "December 2026",
    title: "A Duck Math look with the box on the left, a settings gear and better game blocks",
    changes: [
      "Moved the logo, search, Sites and account box to the top left of the game mosaic.",
      "Restyled the box as a white card with a green Sites, Settings and Guest button row, like Duck Math's pill box.",
      "Added a small Settings gear button to the box and to the compact bar above search results and categories.",
      "The site now has Duck Math's bright green board with a soft pattern, and the home mosaic uses square game tiles in two sizes.",
      "Game blocks look sharper: every card has a thick ring in its genre colour, a short drop shadow and the game name always shown along the bottom.",
      "Restyled the All games cards, section headings, filter chips, backup banner, empty state and sponsor card to match the bright board.",
    ],
  },
  {
    version: "1.9.50",
    date: "December 2026",
    title: "Direct game and genre links load on the Cloudflare mirror",
    changes: [
      "Fixed /game/<id>, /genre/<slug>, /settings and the other app routes on poly2.benlaunches.icu, where the Cloudflare mirror answered them with the 404 page instead of the app.",
      "Going back from a game that was opened by a direct link now returns to the home list instead of the game address.",
    ],
  },
  {
    version: "1.9.49",
    date: "December 2026",
    title: "A mixed-size game mosaic, a corner box with other sites, and similar game picks",
    changes: [
      "Removed the Popular games heading. The top games now fill a mosaic of different-sized cards, with the best games first and the largest tiles.",
      "The logo, search box, account menu and a new Sites button now sit in one square box at the top right, and the popular game cards wrap around it.",
      "Added a Sites button that lists the other site addresses and the Google Sites backup, with the address you are on marked.",
      "OpenFront is now called terrio.io.",
      "Rewrote the description of every popular game for search results and shared links.",
      "More games to play on a game page now picks games like the one you are playing, by tags, genre and series.",
      "While you search or browse a category, the corner box folds into a compact bar above the results.",
    ],
  },
  {
    version: "1.9.48",
    date: "December 2026",
    title: "Only the Duck Math home and game pages remain",
    changes: [
      "Removed the old home shelves, hero carousel and old game card code from the site.",
      "Removed the leftover chat, side navigation, visitor counter and header menu components.",
      "Settings no longer shows the old side chat, visitor counter or chat notification controls.",
    ],
  },
  {
    version: "1.9.47",
    date: "December 2026",
    title: "A Duck Math style home and game pages",
    changes: [
      "The home page now leads with Popular games, shown as blocks of cover art in a tight grid, with a small plays pill on every block and the game name fading in on hover.",
      "A small box at the top left holds the app icon, a search box and an account box with favorites, recently played, settings and more.",
      "Clicking a game opens its own page at /game/<id> in place, with the game loaded and more game suggestions on the right side.",
      "The chat, the side navigation and the old header menus are gone from the page.",
      "The play counts on cards, on the game page and in the suggestions are placeholders between a few hundred and a few thousand.",
    ],
  },
  {
    version: "1.9.46",
    date: "December 2026",
    title: "Twelve Tools badge in the site footer",
    changes: [
      "Added the Featured on Twelve Tools badge to the footer on the home page, in the static HTML and in the page itself.",
    ],
  },
  {
    version: "1.9.45",
    date: "December 2026",
    title: "Admin chat names need the /0311/ code",
    changes: [
      "The chat blocks the names admin and The Admin in any capitalization, spacing, symbols or look-alike letters.",
      "Sending a message with the /0311/ code unlocks the admin name for that browser, and the code still stays hidden.",
    ],
  },
  {
    version: "1.9.44",
    date: "December 2026",
    title: "Chat /0311/ code turns moderation off and is hidden",
    changes: [
      "A chat message with the /0311/ code skips the blocked word check and the AI moderation check.",
      "The /0311/ code is removed before the message is saved, so nobody sees it in the chat.",
    ],
  },
  {
    version: "1.9.43",
    date: "December 2026",
    title: "Chat allows mild, non-targeted swearing",
    changes: [
      "The chat AI is less likely to block mild profanity when it is not directed at or used to harass someone.",
    ],
  },
  {
    version: "1.9.42",
    date: "December 2026",
    title: "Chat moderation uses more context",
    changes: [
      "The chat AI now distinguishes clear harmful content from neutral discussion, good-faith reports, and non-graphic game or story references.",
      "Ordinary clothing, fictional action, and unusual or silly images are less likely to be blocked when they are not actually unsafe.",
    ],
  },
  {
    version: "1.9.41",
    date: "December 2026",
    title: "Chat AI checks photos and GIFs, and the Go Ultra button is gone",
    changes: [
      "The chat AI now looks at every photo and GIF before a message is saved. It blocks photos and GIF frames that are nude, sexual, violent, gross, hateful or otherwise inappropriate for a school-friendly site.",
      "Animated GIFs are checked across the whole animation: the chat server turns up to eight GIF frames into pictures for the AI, instead of sending a GIF file the AI cannot read.",
      "Removed the Go Ultra button from the header and the phone menu.",
      "Removed the GitHub source code link from Settings.",
    ],
  },
  {
    version: "1.9.40",
    date: "December 2026",
    title: "The chat server now rejects blocked words too",
    changes: [
      "The chat server now rejects any message or display name with a word from chatblockedwordlist.txt, so skipping the browser check cannot send blocked text.",
      "If the server cannot load the blocked list, it refuses the message instead of saving it unchecked.",
    ],
  },
  {
    version: "1.9.39",
    date: "December 2026",
    title: "Blocked chat words now delete the whole message text",
    changes: [
      "When a chat message contains a word from chatblockedwordlist.txt, the whole message text is deleted instead of keeping the first and last letters.",
      "The chat does not send a message with a blocked word. The draft is cleared and the chat says the whole message was deleted.",
      "Saved messages with a blocked word show no text, or only their photo when one was attached.",
    ],
  },
  {
    version: "1.9.38",
    date: "December 2026",
    title: "Gemini key stays in Cloudflare and messages need a successful AI check",
    changes: [
      "The chat Worker now reads the GEMINI_API_KEY Cloudflare environment variable and sends it only on message posts.",
      "If that key is missing or the AI check cannot succeed, the message is not saved and the chat says \"Unable to send messages.\"",
    ],
  },
  {
    version: "1.9.37",
    date: "December 2026",
    title: "Chat only on poly2, stricter moderation, and the Google Sites chat embed is gone",
    changes: [
      "The chat panel, chat links, visitor counter and chat settings now appear only on poly2.benlaunches.icu. Other hosts hide them, and the chat backend rejects their requests.",
      "The chat AI now refuses racism, slurs, fights, violence and guns. A fixed server-side screen blocks clear violations before Gemini is called, including leet and spaced-out attempts.",
      "Removed the Google Sites chat embed and its builder. The game embed codes for Google Sites stay.",
    ],
  },
  {
    version: "1.9.36",
    date: "December 2026",
    title: "The chat starts fresh with zero messages",
    changes: [
      "Cleared the saved chat messages and their photos.",
      "Old copies of sent messages kept in the browser are removed, so a cleared chat shows zero messages.",
    ],
  },
  {
    version: "1.9.35",
    date: "December 2026",
    title: "The chat says \"Unable to send messages.\" when the AI check cannot run",
    changes: [
      "When the AI moderation check is unavailable, the chat now says \"Unable to send messages.\" instead of a longer technical message. Messages are still held until the check works again.",
    ],
  },
  {
    version: "1.9.34",
    date: "December 2026",
    title: "A first-open chat disclaimer, a good-behavior checkbox, and tighter rate limits",
    changes: [
      "The first time you open the chat in a browser, a disclaimer explains that reports of bad behavior mean chat has to be moderated.",
      "You must tick \"I will be a good boy\" before the chat opens; the answer is remembered in this browser.",
      "The chat is rate limited to 5 messages a minute with a 5-second gap, and the server allows 20 messages a minute and 6 photos every 10 minutes.",
    ],
  },
  {
    version: "1.9.33",
    date: "December 2026",
    title: "Chat v2 is back, with Gemini checking every message first",
    changes: [
      "The chat panel, visitor counter, Community chat link, phone Chat tab and chat settings are back in the same style as before.",
      "Every message now goes through Google AI Studio Gemini on the server before it is saved, and photos are checked with their captions.",
      "If the AI flags a message as bad, it is not sent and the chat says \"Don't be a naughty boy.\"; your draft stays so you can edit it.",
      "If the moderation check cannot run, the message is held instead of being sent unchecked. The chat needs the GEMINI_API_KEY secret on its Supabase function.",
    ],
  },
  {
    version: "1.9.32",
    date: "December 2026",
    title: "The chat is completely gone from the site UI",
    changes: [
      "Deleted the chat panel, the full-screen chat view, the Chat link in the side navigation and the Chat tab on phones.",
      "Deleted the Chat link from the Sites menu, the side chat switch and the chat notification option in Settings.",
      "Removed the chat-only UI code and its assets; the chat backend and standalone Google Sites embed stay in place.",
      "The chat column and the visitor counter under it are gone, so the game catalog now uses the full width of the screen.",
    ],
  },
  {
    version: "1.9.31",
    date: "December 2026",
    title: "The chat is hidden from the site",
    changes: [
      "The chat panel, visitor counter, Community chat link and mobile Chat tab are hidden.",
      "The Chat link is gone from the Sites menu and phone menu, and the chat settings cards are hidden.",
      "The chat backend stays in place, so the chat can come back with one switch.",
    ],
  },
  {
    version: "1.9.30",
    date: "December 2026",
    title: "The footer at the bottom of the game list is gone",
    changes: [
      "Removed the footer at the very bottom of the game list, with the signature, name, copyright, social links and DMCA notice.",
    ],
  },
  {
    version: "1.9.29",
    date: "December 2026",
    title: "A backup link if the site gets blocked",
    changes: [
      "A banner under the top nav says we will still be here if the site gets blocked, with a link to the backup Google Site.",
      "The little X button closes the banner and keeps it closed in this browser.",
    ],
  },
  {
    version: "1.9.28",
    date: "December 2026",
    title: "Football Bros loads from the site again, the copyright notice moves to the footer, and the side scrollbar is gone",
    changes: [
      "Football Bros now loads its engine, art and sound from the site instead of a blocked CDN, so the loading icons show and the game starts.",
      "The all games licensed and copyrighted notice with the DMCA takedown link now sits in the footer at the bottom of the game list.",
      "The visible side scrollbar with arrows on the game list is removed.",
    ],
  },
  {
    version: "1.9.27",
    date: "December 2026",
    title: "Google Sites chat embed that connects directly to Supabase",
    changes: [
      "Added a ready-to-paste Google Sites chat embed in embeds/google-sites/chat.html.",
      "The chat embed reads and sends messages and photos straight to Supabase with the public project key, with no site proxy in between.",
      "It checks for new messages every 15 seconds and uses the same chat history, photos and blocked word list as the main site chat.",
    ],
  },
  {
    version: "1.9.26",
    date: "December 2026",
    title: "Google Sites backup embed codes for the top 10 games",
    changes: [
      "Added ready-to-paste Google Sites embed codes for the ten most-played games and one hub block that lists all ten.",
      "Each block switches mirrors on its own when a host is blocked or offline, and checks the game page before using a front-end-only mirror.",
    ],
  },
  {
    version: "1.9.25",
    date: "December 2026",
    title: "Go Ultra, no sponsor card in popular games, GIFs that always play, and a side scrollbar",
    changes: [
      "The Go ad free button in the header and its popup are now called Go Ultra.",
      "The sponsored card is gone from Some Popular Games, so the shelf is all games.",
      "Chat GIFs and GIF search results now play on every device, even on phones and tablets that pause animated images, because the site draws the frames itself.",
      "The game list has a visible side scrollbar with arrow buttons and a draggable thumb, so it can still be scrolled when the normal scroll does not work.",
    ],
  },
  {
    version: "1.9.24",
    date: "December 2026",
    title: "Updated footer links and a cleaner signature draw-in",
    changes: [
      "The footer's Instagram link now opens @sawyer_schulz2 and the portfolio link opens sawyerschulz.base31.org.",
      "The footer signature now draws in with no brief flash of plain text beforehand.",
    ],
  },
  {
    version: "1.9.23",
    date: "December 2026",
    title: "New maker footer at the bottom of the game list",
    changes: [
      "Scrolling to the end of the game list now shows a footer with a handwritten Sawyer Schulz signature, copyright and links.",
      "The signature draws in the first time it scrolls into view, and loads only at the bottom of the list.",
    ],
  },
  {
    version: "1.9.22",
    date: "December 2026",
    title: "All chat history loads, and chat saves only in Supabase",
    changes: [
      "The chat now loads older messages as you scroll up or tap Load older messages, so the full saved history can be viewed.",
      "The old chat database path is retired: messages, names and photos now go only to Supabase, and the old chat routes forward there.",
      "All 883 old chat messages and 170 photos were copied into Supabase, including any saved after the first move.",
      "Older chat photos keep loading through the site's chat links, now served from Supabase.",
    ],
  },
  {
    version: "1.9.21",
    date: "December 2026",
    title: "Chat messages now save in Supabase",
    changes: [
      "Chat messages, claimed names and photos now save in Supabase Postgres and Storage, with no expiry date.",
      "The latest 100 messages and 42 photos from the old chat were copied over.",
      "Chat photos load through the site's own /api/chat link, so school filters can still show them.",
    ],
  },
  {
    version: "1.9.20",
    date: "December 2026",
    title: "No more bottom left popup ad",
    changes: [
      "The sponsor popup ad in the bottom left corner of the screen no longer opens or loads.",
    ],
  },
  {
    version: "1.9.19",
    date: "December 2026",
    title: "No more game click smart link or 20 minute game popup",
    changes: [
      "Opening a game no longer opens the sponsor smart link or a popunder in a new tab on every second click.",
      "The \"Resume to game\" popup no longer opens every 20 minutes while a game runs, and the 5 minute heads-up note is gone too.",
    ],
  },
  {
    version: "1.9.18",
    date: "December 2026",
    title: "Sponsor links in Settings keep the site referrer",
    changes: [
      "The referral links in Settings now open with the site referrer, so an Adsterra sponsor link counts the visit again.",
    ],
  },
  {
    version: "1.9.17",
    date: "December 2026",
    title: "Ads load and count again",
    changes: [
      "The sponsor link now opens with the site referrer, so the ad network can attribute the visit and count it again.",
      "The bottom left sponsor banner now loads in the page instead of a frame, so the network can fill it.",
    ],
  },
  {
    version: "1.9.16",
    date: "December 2026",
    title: "BidVertiser ads removed",
    changes: [
      "BidVertiser push-notification ads no longer load or ask for notification permission.",
      "The site's service worker stops showing BidVertiser ad notifications.",
    ],
  },
  {
    version: "1.9.15",
    date: "December 2026",
    title: "Copyright notice and DMCA link under the top nav",
    changes: [
      "A line under the top nav says all games are licensed and copyrighted.",
      "Its DMCA takedown request link opens the site's Google Form in a new tab.",
    ],
  },
  {
    version: "1.9.14",
    date: "December 2026",
    title: "Search engines are now told to stay away from the site",
    changes: [
      "robots.txt blocks every crawler, and every page and route sends noindex tags and headers.",
      "The page title, description and share text now describe math class courses, lessons and study help for students.",
      "Game pages no longer put game names or descriptions in their titles, descriptions, alt text or structured data.",
    ],
  },
  {
    version: "1.9.13",
    date: "December 2026",
    title: "Web proxy and AI are separate top-nav menus again",
    changes: [
      "The top nav has three menus again: Sites holds unblocked games, movies and chat; Web proxy & VM holds the proxy mirrors and the coming VM; AI holds ChatGPT.",
      "The Sites menu no longer lists the web proxies, so the three menus match the names they had before.",
    ],
  },
  {
    version: "1.9.12",
    date: "December 2026",
    title: "A flatter top nav and cleaner menus",
    changes: [
      "The top nav is flatter now: the lift, tilt and deep shadows are gone, and the buttons only change tone on hover and while their menu is open.",
      "The Sites, AI and Settings menus now show only names and links. The extra lines of description are gone, and coming-soon rows keep just the hourglass mark.",
      "The phone menu no longer shows the search hint line.",
    ],
  },
  {
    version: "1.9.11",
    date: "December 2026",
    title: "A 3D top nav, one Sites menu, and one feedback form for bugs and game ideas",
    changes: [
      "The top nav now has a raised 3D look: the header bar has a lit top edge, the menu sits in a recessed tray, and each button lifts when you point at it and presses in when its menu opens.",
      "Unblocked sites and Web proxy & VM are now one menu called Sites. The AI menu is unchanged.",
      "Report a bug and Suggest a game under Settings, and the same two items in the phone menu, now open the feedback form in a new tab.",
    ],
  },
  {
    version: "1.9.10",
    date: "December 2026",
    title: "A heads-up before the resume popup, a cleaner hero and a second sponsor card",
    changes: [
      "Five minutes before the resume game popup opens, a small note in the top right of the game window says it is coming.",
      "The hero carousel no longer shows the Popular game or Editor's pick label above the title.",
      "Some Popular Games now holds a second sponsor card at the end of the shelf, built like a game card.",
    ],
  },
  {
    version: "1.9.9",
    date: "December 2026",
    title: "A second v3 proxy address, and krillion's live dive opens through it",
    changes: [
      "The Web proxy menu now lists v3.base31.org, a second address for the v3 proxy.",
      "The krillion start screen's live card now loads v3.base31.org with krillion.io already open in the game window.",
    ],
  },
  {
    version: "1.9.8",
    date: "December 2026",
    title: "Save a game's progress, and Back leads the in-game bar",
    changes: [
      "The bar inside a game now shows Back to class at the left and the game tools at the right.",
      "A new Save button keeps the game's progress in this browser, and the hub puts that copy back the next time you open the game.",
      "Monkey Mart now keeps its save between visits and copies it into local storage too.",
    ],
  },
  {
    version: "1.9.7",
    date: "December 2026",
    title: "The search title and description now say math class courses and educational games",
    changes: [
      "The page title, the description, the share card and the app install text now describe math class courses and educational games for students.",
      "The words \"unblocked games\" are gone from everything a search engine or a share sheet reads.",
    ],
  },
  {
    version: "1.9.6",
    date: "December 2026",
    title: "Shelves open on their first card after a reload",
    changes: [
      "The Top 10 and the other sideways rows reset to their first card once the games load, so a saved sideways offset no longer hides the leaders.",
    ],
  },
  {
    version: "1.9.5",
    date: "December 2026",
    title: "Top 10 back to small cards with big rank numbers",
    changes: [
      "The Top 10 cards are smaller again, and each one sits next to a large rank number that turns gold, silver or bronze at the top three places.",
      "The play count moved onto the card art, so the row reads as one chart.",
      "The fire mark beside the title is plain again, with no box around it.",
    ],
  },
  {
    version: "1.9.4",
    date: "December 2026",
    title: "A cleaner bar inside a game",
    changes: [
      "The bar inside a game no longer shows the line under the game name.",
      "Favorite, reload, new tab and report now sit at the left of the bar in that order, with Back to class at the right.",
    ],
  },
  {
    version: "1.9.3",
    date: "December 2026",
    title: "Report a bug or suggest a game from the settings menu",
    changes: [
      "The settings menu in the header now has Report a bug and Suggest a game buttons.",
      "Suggest a game opens the same form with its own words, and the idea reaches the team with a game idea label.",
      "The phone menu has the same two buttons.",
    ],
  },
  {
    version: "1.9.2",
    date: "December 2026",
    title: "New covers show up right away",
    changes: [
      "Cover links now carry the site version, so a browser loads the new game art instead of a copy saved a week ago.",
    ],
  },
  {
    version: "1.9.1",
    date: "December 2026",
    title: "A sharper look for the Top 10",
    changes: [
      "Each game in the Top 10 now has its own card, with a gold, silver or bronze rank badge and its play count under the name.",
      "First place wears a crown and a gold edge, so the chart winner stands out.",
    ],
  },
  {
    version: "1.9.0",
    date: "December 2026",
    title: "Real game icons on seven popular cards",
    changes: [
      "Awesome Tanks, Moto X3M, Dune Dash, Age of War, Only Up, Idle Breakout and Awesome Tanks 2 now show each game's own official cover art instead of a screenshot or lookalike art.",
      "Every new cover is stored in the repo, so the cards still need no outside image host.",
    ],
  },
  {
    version: "1.8.9",
    date: "December 2026",
    title: "Soft edges on the chat too",
    changes: [
      "The chat log now blurs its top and bottom edge as you scroll, like the game list.",
    ],
  },
  {
    version: "1.8.8",
    date: "December 2026",
    title: "Play now when the bottom left box has no ad",
    changes: [
      "If the bottom left box loads no ad, it now says Play now and opens a quick game link in a new tab.",
      "The link under the game list now reads Download now.",
    ],
  },
  {
    version: "1.8.7",
    date: "December 2026",
    title: "A picture on every shelf heading",
    changes: [
      "Each shelf heading now leads with its own emoji: 📈 for Some Popular Games, 🔫 for Action, and a picture for every other genre.",
      "The Bro games, Bloons, Moto X3M and Duck Life rows have their own emoji too.",
    ],
  },
  {
    version: "1.8.6",
    date: "December 2026",
    title: "Soft edges on the game list and a cleaner site menu",
    changes: [
      "The game list now blurs the row at its top and bottom edge as you scroll, and the blur goes away when there is nothing more in that direction.",
      "The site menus in the header show each site's name and one line about it, without the app icon.",
    ],
  },
  {
    version: "1.8.5",
    date: "December 2026",
    title: "Baldi's Basics: the decompile is back",
    changes: [
      "The Baldi's Basics card opens the fan-made decompile version again.",
      "The newer local page stays in the repo for when its build files arrive.",
    ],
  },
  {
    version: "1.8.4",
    date: "December 2026",
    title: "Real artwork on the popular games",
    changes: [
      "Nine games in Some Popular Games now show their own official key art instead of a menu screenshot or a plain tile.",
      "The new covers are Minecraft Beta, Paper.io 2, Awesome Tanks, Awesome Tanks 2, Age of War, Bloons TD 4, OvO, Krillion and Basketball Legends.",
      "Every cover is stored in the repo, so the cards need no outside image host.",
    ],
  },
  {
    version: "1.8.3",
    date: "December 2026",
    title: "Baldi's Basics loads again",
    changes: [
      "The Baldi's Basics card opens the working game again.",
      "The new Unity page stays in the repo, but it needs its Build folder before it can run.",
    ],
  },
  {
    version: "1.8.2",
    date: "December 2026",
    title: "Monkey Mart starts cleanly",
    changes: [
      "The game page now lets the game start on its own, so the loading screen lifts and play begins.",
    ],
  },
  {
    version: "1.8.1",
    date: "December 2026",
    title: "Monkey Mart on the front shelves",
    changes: [
      "Monkey Mart now opens from the catalog and sits in Some Popular Games.",
      "The game page uses the site's own copy of the game files, so no other host is needed.",
    ],
  },
  {
    version: "1.8.0",
    date: "December 2026",
    title: "A clean top bar on phones",
    changes: [
      "On a phone the top bar now shows only the menu button and the mathclass name.",
      "Search, the ad-free chip, Settings, Share, GitHub and the site links sit in the menu.",
      "The menu is wider, so the game list under it is still easy to read.",
    ],
  },
  {
    version: "1.7.99",
    date: "December 2026",
    title: "The Settings gear joins the site menus",
    changes: [
      "The gear now sits at the right end of the site menu bar, next to AI.",
      "Tap it to open Settings, Share this page or the GitHub repository.",
    ],
  },
  {
    version: "1.7.98",
    date: "December 2026",
    title: "New top bar icons, a new Idle Breakout cover and Awesome Tanks 2",
    changes: [
      "Settings is now a gear at the right of the top bar, with no text. It opens the same panel.",
      "A GitHub icon next to Settings opens the code repository in a new tab.",
      "Awesome Tanks 2 joins Some Popular Games.",
      "Idle Breakout has a new cover that shows its bricks, ball and paddle.",
      "On a phone, the ad free popup has a small button that scrolls down to the $1 gift.",
    ],
  },
  {
    version: "1.7.97",
    date: "December 2026",
    title: "OvO 2 controls fit the phone",
    changes: [
      "The crouch and jump buttons now sit together in one row, so nothing overlaps and the row stays even on a small screen.",
      "In portrait on a phone, a short tip asks you to turn the phone sideways for a bigger view. You can close it.",
    ],
  },
  {
    version: "1.7.96",
    date: "December 2026",
    title: "Search engines can find the hub again, with a title that says what it is",
    changes: [
      "The hub no longer asks search engines to stay away, so it can appear in results.",
      "The title and description now say \"unblocked games\", and the page states its own address so the mirror hosts do not compete with it.",
      "robots.txt now lists the new sitemap at /sitemap.xml.",
    ],
  },
  {
    version: "1.7.95",
    date: "December 2026",
    title: "Survival Race draws less on a tablet, and steps down to a steady 30 frames when it must",
    changes: [
      "On a tablet, Survival Race now draws 360,000 pixels instead of 500,000, about three fifths of the last release. The browser stretches the picture to the screen, so it is a little softer and the game runs lighter. A phone keeps its picture.",
      "If a tablet still cannot hold 40 frames a second, the page draws every second frame. The game keeps its speed, the picture stays even, and the iPad spends less power. A device that is fast enough keeps every frame.",
      "A laptop or desktop window no longer gets a tablet's small picture. The page now asks whether the screen is a touch screen, not how wide the window is.",
      "Taps on the game no longer select text, show a tap highlight or start a page zoom.",
    ],
  },
  {
    version: "1.7.94",
    date: "December 2026",
    title: "The Impossible Quiz 2 joins the hub",
    changes: [
      "The Impossible Quiz 2 is on Some Popular Games and leads Released this week with today's date.",
    ],
  },
  {
    version: "1.7.93",
    date: "December 2026",
    title: "OvO 2 gets a down button",
    changes: [
      "The touch controls now have a down button, so you can crouch and slide on a phone or tablet.",
    ],
  },
  {
    version: "1.7.92",
    date: "December 2026",
    title: "OvO 2 joins the hub",
    changes: [
      "OvO 2 is on Some Popular Games and leads Released this week with today's date.",
      "The game page has left, right and jump buttons for phones and tablets.",
    ],
  },
  {
    version: "1.7.91",
    date: "December 2026",
    title: "The home page loads again",
    changes: [
      "Fixed a missing icon import that left the home page blank after the last update.",
    ],
  },
  {
    version: "1.7.90",
    date: "December 2026",
    title: "Four cards now say No mobile instead of Mobile",
    changes: [
      "Run 3, Slope 2, Snow Rider 3D and 1v1lol show an amber No mobile tag on the cover, because they do not play well on a touch screen.",
      "OvO keeps its Mobile tag because its page now has on-screen buttons.",
    ],
  },
  {
    version: "1.7.89",
    date: "December 2026",
    title: "A stronger hero, clearer shelf titles and calmer game cards",
    changes: [
      "The top game banner now uses the game art as its own background. On phones the title gets the full width, because the art sits behind it.",
      "Shelf titles are larger, so \"Top 10 today\", \"Some Popular Games\" and the genre rows are easy to find while you scroll.",
      "Game card marks share one dark pill instead of a row of separate circles. The Mobile tag moved onto the cover, so the title row shows the game name alone.",
    ],
  },
  {
    version: "1.7.88",
    date: "December 2026",
    title: "Baldi's Basics joins the hub",
    changes: [
      "Baldi's Basics is on Some Popular Games, and it leads Released this week with today's date.",
      "The card opens the copy that lives on this site.",
    ],
  },
  {
    version: "1.7.87",
    date: "December 2026",
    title: "Awesome Tanks and Awesome Tanks 2 now open different games",
    changes: [
      "Both cards used to open Awesome Tanks 2. The Awesome Tanks card now opens the first game, and the Awesome Tanks 2 card opens the sequel.",
    ],
  },
  {
    version: "1.7.86",
    date: "December 2026",
    title: "OvO gets on-screen buttons for phones and tablets",
    changes: [
      "OvO needed a keyboard, so it did not move on a touch screen. The game page now shows a left button, a right button and a Jump button, and the buttons send the same keys to the game.",
      "The game card also carries the green Mobile tag.",
    ],
  },
  {
    version: "1.7.85",
    date: "December 2026",
    title: "More game cards carry the Mobile tag",
    changes: [
      "Run 3, Slope 2, Snow Rider 3D and 1v1lol now show the green Mobile tag, so you can see at a glance that they work on phones and tablets.",
    ],
  },
  {
    version: "1.7.84",
    date: "December 2026",
    title: "Smash Karts starts on tablets that block its ad helper",
    changes: [
      "The game asked a CDN for a small ad script. A tablet or a school network can block that CDN, and the game then stopped with a Unity error before the menu. The game page now fetches the script through this site, and it keeps a safe no-ad fallback if the script still does not arrive.",
    ],
  },
  {
    version: "1.7.83",
    date: "December 2026",
    title: "Bob the Robber's direction buttons keep clear of wall buttons",
    changes: [
      "The four direction buttons sit in a small square at the bottom left, so the lift buttons on the left wall are free to tap. The action button moved up as well.",
    ],
  },
  {
    version: "1.7.82",
    date: "December 2026",
    title: "Bob the Robber buttons move up and out of the game's way",
    changes: [
      "The direction pad and the action button sit above the bottom edge, so the game's own Skip button and the lift buttons on the walls stay reachable.",
    ],
  },
  {
    version: "1.7.81",
    date: "December 2026",
    title: "Survival Race draws a smaller picture on a tablet, so the race runs smoother",
    changes: [
      "An iPad now draws about half a megapixel of Survival Race, whatever the size of its screen, and the browser stretches that picture to fill the screen. A tablet with a bigger screen gets a bigger cut.",
      "A phone keeps the same picture as before, and a desktop keeps its full sharpness.",
    ],
  },
  {
    version: "1.7.80",
    date: "December 2026",
    title: "Bob the Robber gets on-screen buttons for phones and iPads",
    changes: [
      "Bob the Robber needed arrow keys, a space bar and a mouse, so it did not move on a tablet or a phone. The game page now shows a direction pad, an action button and a pause button on touch screens, and the buttons send the same keys to the game.",
      "Taps on the screen still work as clicks, so doors, tools and menus open as before.",
    ],
  },
  {
    version: "1.7.79",
    date: "December 2026",
    title: "A Bloons Tower Defense row, and Bob the Robber plays again",
    changes: [
      "The home page has a Bloons Tower Defense row: the first game, the second, the fourth and the fifth, in order.",
      "Bloons Tower Defense 4 is on the Some Popular Games shelf. Only Up was already there.",
      "Bob the Robber drew a black screen because the game asked this site for pictures and sounds at an address the page did not answer. The page now answers from the copies it carries, so the game starts.",
    ],
  },
  {
    version: "1.7.78",
    date: "December 2026",
    title: "Three new hero games, and Bob the Robber arrives",
    changes: [
      "The top of the home page now turns through Five Nights at Epstein's, Idle Breakout and Impossible Quiz.",
      "Bob the Robber joins the Some Popular Games shelf and the Released this week shelf.",
    ],
  },
  {
    version: "1.7.77",
    date: "December 2026",
    title: "Games that ask you to type keep the iPad keyboard open",
    changes: [
      "When a game puts its text box at the bottom of the screen, the iPad keyboard covered it, the browser scrolled the page, and the keyboard closed. The box now moves up by the height of the keyboard, so it stays in sight and the keyboard stays open.",
      "The lift covers every game the hub runs from this site, such as Krillion. The page goes back to normal as soon as you tap away from the box.",
    ],
  },
  {
    version: "1.7.76",
    date: "December 2026",
    title: "Five Nights at Epstein's loads on an iPad, and joins the popular shelf",
    changes: [
      "Five Nights at Epstein's no longer stops its loading bar at 70 percent. An iPad holds back its sound files until you tap the page, so the bar waited forever. Each sound now counts as loaded after three seconds at most.",
      "Five Nights at Epstein's is on the Some Popular Games shelf.",
    ],
  },
  {
    version: "1.7.75",
    date: "December 2026",
    title: "Survival Race runs smoother on a phone, and Idle Breakout no longer goes black",
    changes: [
      "Survival Race draws one pixel for each screen pixel on a phone or tablet, instead of two or three. The picture is a little softer and the frame rate is steadier.",
      "Idle Breakout loads its own art, sound and texture files again, so the game shows the bricks after its short loading screen instead of a black screen.",
      "Five Nights at Epstein's is on the Released this week shelf with its launch date.",
    ],
  },
  {
    version: "1.7.74",
    date: "December 2026",
    title: "Five Nights at Epstein's is on the site",
    changes: [
      "Five Nights at Epstein's plays from the hub now, with its own camera, sound and jumpscare files, so it needs no outside link.",
    ],
  },
  {
    version: "1.7.73",
    date: "December 2026",
    title: "Idle Breakout joins the hub and leads the new releases",
    changes: [
      "Idle Breakout is on the site, on the Some Popular Games shelf and at the top of Released this week with today's date.",
    ],
  },
  {
    version: "1.7.72",
    date: "December 2026",
    title: "A Duck Life row, the Impossible Quiz on the popular shelf, and Cut the Rope loads again",
    changes: [
      "A Duck Life collection sits below the Moto X3M row, with all five games from the first one to Treasure Hunt.",
      "The Impossible Quiz is on the Some Popular Games shelf.",
      "The Resume to game popup now comes back every 20 minutes while a game runs, instead of every 5 to 10 minutes.",
      "Cut the Rope and Cut the Rope Holiday load on a narrow screen again. The game asked for a picture size the mirror no longer keeps, and it looked stuck on its loader.",
    ],
  },
  {
    version: "1.7.71",
    date: "December 2026",
    title: "The character menu fits an iPad, and two classics join the popular shelf",
    changes: [
      "YoHoHo.io shows the Characters button again, and its character and pet menu scrolls, so the upgrade button and the close button stay on screen on an iPad.",
      "Age of War and Bloons Tower Defense are on the Some Popular Games shelf.",
    ],
  },
  {
    version: "1.7.70",
    date: "December 2026",
    title: "A game page that fails to load says so, and tries again",
    changes: [
      "A game page that does not load no longer says you are offline when you are not. It says the page did not load, and it has a Try again button.",
      "The site tries a failed page load three times before it gives up, so one dropped packet does not end your game on a phone or a school network.",
      "The page reloads by itself when the connection comes back.",
      "Offline game packs are saved into the folder the site reads, so a game you saved for offline play now opens without a connection.",
    ],
  },
  {
    version: "1.7.69",
    date: "December 2026",
    title: "Minecraft 1.8 asks how to play, and the ad free form moved to Tally",
    changes: [
      "Clicking Minecraft 1.8 (Eaglercraft) now shows two choices first: Play here, marked as laggy, and New tab (faster), greyed out until it is ready.",
      "The ad free form now runs on Tally. Sending it still starts one free hour, once per browser.",
    ],
  },
  {
    version: "1.7.68",
    date: "December 2026",
    title: "Games wake up again when you come back to Safari",
    changes: [
      "Leaving the Safari app during a game, then coming back, no longer freezes the game. You do not need to refresh the page.",
      "The hub now tells the game it is visible again as soon as the page comes back, so the game continues where it stopped. This covers games served from this site, such as Retro Bowl.",
    ],
  },
  {
    version: "1.7.67",
    date: "December 2026",
    title: "The sponsor popup waits, a second sponsor card, and an ad spot for sale",
    changes: [
      "The bottom left sponsor popup now waits 15 seconds after the page opens, and it comes back every 5 minutes instead of every 75 seconds.",
      "A second sponsor card now sits in the All games grid, built like the game cards around it.",
      "The Go ad free popup has a new greyed out card: Get your site advertised here, $15 on PayPal for a lifetime spot and 50,000 monthly active gamers.",
      "The Watch 2 ads offer is gone from the Go ad free popup.",
    ],
  },
  {
    version: "1.7.66",
    date: "December 2026",
    title: "The sponsor card is the same size as a game card",
    changes: [
      "The sponsor card now takes one place in the grid, at the same width and height as the game cards around it.",
      "Its banner area keeps the 16:10 shape of a game cover, so the shelf stays in even rows.",
    ],
  },
  {
    version: "1.7.65",
    date: "December 2026",
    title: "A sponsor card sits between the popular games",
    changes: [
      "A native sponsor banner now sits in the Some Popular Games grid and looks like a game card, with a Sponsored label.",
      "The card loads the network's own banner inside the catalog, so it scrolls with the games and takes one card's place.",
      "If the banner stays empty, the card goes away and the grid closes the gap. An ad free hour and a running game leave it out.",
    ],
  },
  {
    version: "1.7.64",
    date: "December 2026",
    title: "The sponsor popup takes turns between two banner sizes",
    changes: [
      "A second sponsor banner, the 300x250 rectangle, now shares the bottom left popup.",
      "Each time the popup opens it shows one banner, then the other on its next turn, so the two never stack.",
      "An ad free hour still hides the popup.",
    ],
  },
  {
    version: "1.7.63",
    date: "December 2026",
    title: "The sponsor banner is a small popup at the bottom left",
    changes: [
      "The sponsor banner no longer takes room in the game catalog.",
      "It pops up at the bottom left of the screen every so often and slides away on its own.",
      "Tap the X to close it until its next turn.",
    ],
  },
  {
    version: "1.7.62",
    date: "December 2026",
    title: "The sponsor banner loads on the right of the catalog",
    changes: [
      "The 160x300 sponsor banner now sits on the right side of the game catalog and stays in view while you scroll.",
      "It loads in place, so the empty gap in the game grid is gone.",
      "If the banner stays empty, its space folds away after a few seconds.",
    ],
  },
  {
    version: "1.7.61",
    date: "December 2026",
    title: "Every second game click opens the sponsor link",
    changes: [
      "Every second game you open also opens the sponsor's link in a new tab, in place of the old popunder code.",
      "An active ad free hour still keeps it closed.",
    ],
  },
  {
    version: "1.7.60",
    date: "December 2026",
    title: "The sponsor banner sits in the catalog instead of following the page",
    changes: [
      "The 160x300 sponsor banner is now one card in the catalog grid. It scrolls away with the games instead of staying at the bottom left of the screen.",
      "If the ad network leaves the banner empty, the card takes no room and the grid stays as it was.",
      "If a popunder is blocked, the sponsor link opens instead, and it tries again while the click is still fresh.",
    ],
  },
  {
    version: "1.7.59",
    date: "December 2026",
    title: "No auto hiding, no did this work bar, and a cleaner ad free popup",
    changes: [
      "A game that fails to load in your browser no longer hides itself from the catalog. A small notice says the game may not have loaded, and the card stays.",
      "The “Did this work?” bar at the bottom of a game is gone.",
      "The ad free popup has one header, a list of offers that scrolls in the panel, and the two free offers side by side.",
      "The feedback survey no longer opens by itself when the page loads. The same form is still inside the ad free popup.",
    ],
  },
  {
    version: "1.7.58",
    date: "December 2026",
    title: "Super Liquid Soccer is hosted here, and live krillion opens in the v3 proxy",
    changes: [
      "Super Liquid Soccer now opens from a copy of the game in this site's files. The outside host it used was switched off, so the game did not start.",
      "The page asks no outside host for a file and carries no publisher ad code, so a school filter has nothing to block.",
      "The krillion start screen's live card now loads the v3 proxy in the game window with krillion.io already open, instead of sending you to a new tab.",
    ],
  },
  {
    version: "1.7.57",
    date: "December 2026",
    title: "The sponsor link takes over when a popunder does not open",
    changes: [
      "The resume click and every second game click give the ad code 3 seconds to open its tab. If the code fails, or no tab opens, the sponsor link opens instead.",
    ],
  },
  {
    version: "1.7.56",
    date: "December 2026",
    title: "Territorial joins the catalogue",
    changes: [
      "The catalogue lists Territorial at /games/territorial.html, a map game where your border tiles grow troops and you spend them to take ground from your neighbours.",
      "The game is one self-contained page, so it also downloads as an offline pack like the other games this site hosts.",
    ],
  },
  {
    version: "1.7.55",
    date: "December 2026",
    title: "Popular games scroll down the page, and Math class tools is gone",
    changes: [
      "Some Popular Games is now a grid that scrolls up and down with the page, in tight rows.",
      "The Math class tools section is gone, along with its four Coming soon cards.",
    ],
  },
  {
    version: "1.7.54",
    date: "December 2026",
    title: "A tight popular shelf, play counts on the covers, and no Coming soon section",
    changes: [
      "Some Popular Games is now two tight rows that scroll left and right, with every hand-picked game loaded.",
      "Each game card shows its play count on the cover instead of a line under the title, so the cards are shorter.",
      "The Coming soon section is gone, and Minecraft 1.8 (Eaglercraft) left Some Popular Games.",
    ],
  },
  {
    version: "1.7.53",
    date: "December 2026",
    title: "An 18+ offer for a free hour, and a v3 proxy in the proxy menu",
    changes: [
      "The Go ad free popup has a new offer: open one sponsor page and get 1 hour ad free. The visitor must first tick a box to say they are 18 or older, and the card warns that the page may show adult content.",
      "The Web proxy & VM menu lists the v3 proxy at newb.benlaunches.icu/app.svg.",
    ],
  },
  {
    version: "1.7.52",
    date: "December 2026",
    title: "The sponsor banner loads its code with the page",
    changes: [
      "The 160x300 sponsor banner now runs its ad code with the page itself, in place of a frame, so the network can fill it.",
      "The banner still hides for a free ad free hour, while a game fills the screen, and on narrow views.",
    ],
  },
  {
    version: "1.7.51",
    date: "December 2026",
    title: "A sponsor banner sits at the bottom left of wide screens",
    changes: [
      "A 160x300 sponsor banner now loads with the page and stays at the bottom left of wide screens.",
      "The banner goes away while a free ad free hour runs, and hides while a game fills the screen.",
      "Phones and small tablets leave the banner out, because the frame would cover the games.",
    ],
  },
  {
    version: "1.7.50",
    date: "December 2026",
    title: "The popunder opens only on the resume click and the second game click",
    changes: [
      "The popunder ad code now runs in two places only: the Resume to game button in the in-game popup, and every second game click that opens a game.",
      "The two offer cards in the Go ad free popup open their sponsor page in a new tab again and run no popunder.",
    ],
  },
  {
    version: "1.7.49",
    date: "December 2026",
    title: "The ad free button opens sponsor ads, and the $1 chip is gone",
    changes: [
      "The $1 chip is gone from the Go ad free button in the header.",
      "The in-game resume popup and every second game click run the sponsor ad code in place of the old direct link.",
    ],
  },
  {
    version: "1.7.48",
    date: "December 2026",
    title: "OpenFront joins Some Popular Games, and the free-hour form works once",
    changes: [
      "OpenFront now sits in Some Popular Games.",
      "Fixed stray merge text that showed at the top of the page.",
      "The ad free form now locks after you send it once. It says you can't fill it out anymore instead of giving another free hour.",
      "In the Unblocked sites menu, YT unblocked now shows as a greyed-out option with no link, so you know it is coming.",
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
