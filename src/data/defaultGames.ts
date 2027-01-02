// The hand-maintained part of the catalog: same-origin games and the featured
// entries. It is merged with the imported feeds by scripts/export-catalog.mjs
// into `catalog.json`, which the app fetches at runtime.
import type { GameItem } from "./gameItem";

export const DEFAULT_GAMES: GameItem[] = [
  {
    id: "polytrack-050",
    name: "PolyTrack v0.5.0",
    url: "/0.5.0/index.html",
    description: "Race low-poly cars on custom tracks, chase record times and design your own liveries in PolyTrack v0.5.0, the latest build with new tracks.",
    tags: ["Latest", "3D Physics", "Tracks", "Driving", "Customization"],
    featured: true,
    version: "v0.5.0",
    badge: "FLAGSHIP",
    badgeColor: "amber"
  },
  {
    id: "tool-videos",
    name: "Videos",
    url: "https://videos.mathclass.uk",
    description: "Watch videos on videos.mathclass.uk, part of the math_class network.",
    tags: ["Tools", "Video", "Unblocked"],
    // Hidden on purpose; kept here so the feed entry can be restored later.
    disabled: true
  },
  {
    id: "tool-ai",
    name: "AI",
    url: "https://ai.mathclass.uk",
    description: "Ask questions and study with the AI helper on ai.mathclass.uk.",
    tags: ["Tools", "AI", "Study"]
  },
  {
    id: "game-retro-bowl",
    name: "Retro Bowl",
    url: "/games/rb.html",
    description: "Draft players, call the plays and lead your team to the championship in Retro Bowl, a pick-up-and-play retro football management game.",
    tags: ["Sports", "Football", "Retro", "Arcade", "Management"],
    editorsPick: true
  },
  {
    id: "game-drive-mad",
    name: "Drive Mad",
    url: "/games/dm.html",
    description: "Balance the throttle, pull stunts and survive wild obstacle courses in Drive Mad, a free physics driving game with tricky levels.",
    tags: ["Driving", "3D Physics", "Stunts", "Obstacles"],
    editorsPick: true
  },
  {
    id: "game-moto-x3m",
    name: "Moto X3M",
    url: "/games/mx3.html",
    description: "Race a motorbike through loops, saw blades and explosive stunts. Beat the clock and unlock new bikes in Moto X3M, a free browser stunt racing game.",
    tags: ["Driving", "Stunts", "Racing", "Arcade"]
  },
  {
    id: "game-moto-x3m-3",
    name: "Moto X3M 3",
    url: "/games/moto-x3m-3.html",
    description: "Season 3 of the stunt bike series: 22 tracks of ramps, saw blades, loops and timed flips.",
    tags: ["Driving", "Stunts", "Racing", "Arcade"]
  },
  {
    id: "game-drift-boss",
    name: "Drift Boss",
    url: "/games/db.html",
    description: "Time one-touch drifts around hairpin corners on narrow sky-high roadways without falling off in Drift Boss, a quick free drifting game.",
    tags: ["Driving", "Drift", "Racing", "Skill"]
  },
  {
    id: "game-tunnel-rush",
    name: "Tunnel Rush",
    url: "/games/tunnel-rush.html",
    description: "Blaze down spinning 3D neon tunnels dodging high-speed barriers in this intense reflex test.",
    tags: ["Action", "3D", "Reflex", "Arcade"]
  },
  {
    id: "game-ovo",
    name: "OvO",
    url: "/games/ov.html",
    description: "Run, slide and wall-jump through tight parkour levels in OvO, a fast free speedrunning platformer with smooth controls and clever stage design.",
    tags: ["Arcade", "Parkour", "Platformer", "Speedrun"],
    mobile: true
  },
  {
    id: "game-ovo-2",
    name: "OvO 2",
    url: "/games/ovo-2.html",
    description: "Sprint, slide and wall-jump through harder parkour stages in OvO 2, the free browser sequel with tighter controls and new obstacles.",
    tags: ["Arcade", "Parkour", "Platformer", "Speedrun"],
    mobile: true
  },
  {
    id: "game-stickman-hook",
    name: "Stickman Hook",
    url: "/games/stickman-hook.html",
    description: "Grapple, swing, and bounce across acrobatic levels with physics-based momentum.",
    tags: ["Arcade", "Physics", "Skill", "Stickman"]
  },
  {
    id: "game-doodle-jump",
    name: "Doodle Jump",
    url: "/games/doodle-jump.html",
    description: "Jump up floating platforms, dodge monsters, and aim for high scores in the legendary classic.",
    tags: ["Arcade", "Classic", "Retro", "Jumper"]
  },
  {
    id: "game-flappy-bird",
    name: "Flappy Bird",
    url: "/games/flappy-bird.html",
    description: "Tap to flap and guide your bird through green pipes in the notoriously challenging arcade hit.",
    tags: ["Arcade", "Retro", "Skill", "Classic"]
  },
  {
    id: "game-crossy-road",
    name: "Crossy Road",
    url: "/games/crossy-road.html",
    description: "Hop across busy highways, train tracks, and roaring rivers without getting squashed.",
    tags: ["Arcade", "Casual", "Endless", "Classic"]
  },
  {
    id: "game-tiny-fishing",
    name: "Tiny Fishing",
    url: "/games/tf.html",
    description: "Cast your hook deep into the lake, catch rare fish and upgrade your gear for bigger catches in Tiny Fishing, a relaxing free fishing idle game.",
    tags: ["Casual", "Fishing", "Upgrade", "Idle"]
  },
  {
    id: "game-survival-race",
    name: "Survival Race",
    url: "/games/sr.html",
    description: "Race around a collapsing hexagonal arena, dodge falling tiles and knock rivals into hazards to be the last driver standing in Survival Race.",
    tags: ["Driving", "Racing", "Battle", "3D", "Survival"]
  },
  {
    id: "game-bottle-flip",
    name: "Bottle Flip",
    url: "/games/bf.html",
    description: "Flip a bottle off the table and land it upright: time every tap, clear the platforms and keep the streak going in Bottle Flip, a free skill game.",
    tags: ["Casual", "Skill", "Physics", "Quick Play"]
  },
  {
    id: "game-cookie-clicker",
    name: "Cookie Clicker",
    url: "/games/cc.html",
    description: "Bake cookies, hire grandmas, build factories and grow an astronomical cookie empire in Cookie Clicker, the classic free idle clicker game.",
    tags: ["Casual", "Idle", "Clicker", "Management"],
    editorsPick: true
  },
  {
    id: "game-2048",
    name: "2048 Puzzle",
    url: "/games/2048.html",
    description: "Slide and combine matching numbered tiles on a 4x4 grid to reach the 2048 tile.",
    tags: ["Puzzle", "Logic", "Math", "Quick Play"]
  },
  {
    id: "game-bitlife",
    name: "BitLife Simulator",
    url: "/games/bl.html",
    description: "Live a whole life in BitLife: choose a career, manage money, start a family and see where every decision leads in this branching text life sim.",
    tags: ["Casual", "Simulation", "RPG", "Choice"]
  },
  {
    id: "game-bob-the-robber",
    name: "Bob the Robber",
    url: "/games/bob-the-robber.html",
    description: "Sneak past guards, pick locks and grab the loot as a gentleman thief who never gets caught in Bob the Robber, a free stealth puzzle adventure game.",
    tags: ["Puzzle", "Stealth", "Adventure", "Escape"]
  },
  {
    id: "game-impossible-quiz",
    name: "Impossible Quiz",
    url: "/games/the-impossible-quiz.html",
    description: "Face 110 devious questions packed with traps, trick answers and wild logic in The Impossible Quiz, the classic free brain-teaser game.",
    tags: ["Puzzle", "Quiz", "Trivia", "Challenge"]
  },
  {
    id: "game-impossible-quiz-2",
    name: "The Impossible Quiz 2",
    url: "/games/impossible-quiz-2.html",
    description: "Survive a second batch of trick questions, unfair traps and answers that look right but are not in The Impossible Quiz 2, a free quiz game.",
    tags: ["Puzzle", "Quiz", "Trivia", "Challenge"]
  },
  {
    id: "game-run3",
    name: "Run 3",
    url: "/games/r3.html",
    description: "Jump around space tunnels, rotate gravity and unlock alien runners across cosmic pathways in Run 3, a free endless runner platformer.",
    tags: ["Arcade", "Runner", "Platformer", "Space", "Physics"],
    notMobile: true
  },
  {
    id: "game-awsome-tanks",
    name: "Awesome Tanks",
    url: "/games/awesome-tanks.html",
    description: "Command a tank, blast enemy strongholds and buy heavy cannon and armor upgrades in Awesome Tanks, a free top-down tank shooter.",
    tags: ["Action", "Tanks", "Shooter", "Upgrades"]
  },
  {
    id: "game-brawl-sim-3d",
    name: "Brawl Simulator 3D",
    url: "/games/clbrawlsimulator3d.html",
    description: "3D arena combat with custom fighters, combo attacks, and dynamic brawling action.",
    tags: ["Action", "3D Combat", "Arena", "Brawler"]
  },
  {
    id: "game-super-smash-flash",
    name: "Super Smash Flash",
    url: "/games/super-smash-flash.html",
    description: "Brawl as legendary fighters like Mario, Sonic, Goku, Link, and Mega Man in this iconic crossover.",
    tags: ["Flash", "Action", "Fighting", "Crossover"]
  },
  {
    id: "game-super-mario-63",
    name: "Super Mario 63",
    url: "/games/super-mario-63.html",
    description: "Masterpiece Flash adventure inspired by Super Mario 64 and Sunshine with the FLUDD water pack.",
    tags: ["Flash", "Adventure", "Mario", "Platformer"]
  },
  {
    id: "game-fancy-pants-adventures",
    name: "Fancy Pants Adventures",
    url: "/games/fancy-pants-adventures.html",
    description: "Sprint, slide, and flip through hand-drawn world stages with smooth parkour momentum.",
    tags: ["Flash", "Adventure", "Parkour", "Platformer"]
  },
  {
    id: "game-dad-n-me",
    name: "Dad 'n Me",
    url: "/games/dad-n-me.html",
    description: "Classic beat-'em-up brawler by Dan Paladin and Tom Fulp across the playground neighborhood.",
    tags: ["Flash", "Action", "Brawler", "Fighting"]
  },
  {
    id: "game-portal-flash",
    name: "Portal: The Flash Version",
    url: "/games/portal-flash.html",
    description: "40 mind-bending test chambers with aperture physics, lasers, and dual portal guns.",
    tags: ["Flash", "Puzzle", "Logic", "Sci-Fi"]
  },
  {
    id: "game-henry-stickmin-prison",
    name: "Henry Stickmin: Escaping the Prison",
    url: "/games/henry-stickmin-escaping-the-prison.html",
    description: "Help Henry bust out of prison with crazy gadgets, stealth, and hilarious fail scenes.",
    tags: ["Flash", "Adventure", "Stickman", "Funny"]
  },
  {
    id: "game-henry-stickmin",
    name: "Henry Stickmin: Breaking the Bank",
    url: "/games/henry-stickmin-breaking-the-bank.html",
    description: "Choose wild and hilarious methods to break into the desert bank vault with Henry.",
    tags: ["Flash", "Adventure", "Stickman", "Funny"]
  },
  {
    id: "game-stick-rpg",
    name: "Stick RPG",
    url: "/games/stick-rpg.html",
    description: "Live a stickman's life: work corporate jobs, study, skateboard, and build wealth in Stick City.",
    tags: ["Flash", "Casual", "Life Sim", "RPG", "Stickman"]
  },
  {
    id: "game-bloons-td4",
    name: "Bloons Tower Defense 4",
    url: "/games/bloons-td4.html",
    description: "Place dart monkeys, tack shooters and super monkeys to pop wave after wave of bloons in Bloons Tower Defense 4, a classic free tower defense game.",
    tags: ["Strategy", "Tower Defense", "Puzzle", "Flash", "Monkeys"]
  },
  {
    id: "game-bloons-super-monkey",
    name: "Bloons Super Monkey",
    url: "/games/bloons-super-monkey.html",
    description: "Take to the skies as Super Monkey and blast thousands of bloons with laser and plasma beams.",
    tags: ["Flash", "Action", "Shooter", "Arcade"]
  },
  {
    id: "game-worlds-hardest-game",
    name: "The World's Hardest Game",
    url: "/games/the-worlds-hardest-game.html",
    description: "Guide your red square through 30 treacherous levels. Avoid the blue balls at all costs.",
    tags: ["Flash", "Arcade", "Skill", "Hard", "Classic"]
  },
  {
    id: "game-learn-to-fly",
    name: "Learn to Fly",
    url: "/games/learn-to-fly.html",
    description: "Upgrade your glider, rockets, and ramp to help a determined penguin soar over Antarctica.",
    tags: ["Flash", "Casual", "Upgrade", "Launcher"],
    editorsPick: true
  },
  {
    id: "game-papas-pizzeria",
    name: "Papa's Pizzeria",
    url: "/games/papas-pizzeria.html",
    description: "Run Papa Louie's pizzeria: take orders, top pizzas, bake to perfection, and cut slices.",
    tags: ["Flash", "Casual", "Cooking", "Management"]
  },
  {
    id: "game-bloxorz",
    name: "Bloxorz",
    url: "/games/bloxorz.html",
    description: "Roll the 3D rectangular block across challenging puzzle stages and into the square hole.",
    tags: ["Flash", "Puzzle", "3D Puzzle", "Logic", "Brain"]
  },
  {
    id: "game-age-of-war",
    name: "Age of War",
    url: "/games/age-of-war.html",
    description: "Wage war across five ages of evolution, from primitive cavemen to futuristic cyborgs, in Age of War, a classic free strategy defense game.",
    tags: ["Strategy", "Defense", "Flash", "Puzzle", "Evolution"]
  },
  {
    id: "game-duck-life",
    name: "Duck Life",
    url: "/games/duck-life.html",
    description: "Train your duck in running, swimming, and flying to win races and save the farm.",
    tags: ["Flash", "Casual", "Training", "Racing", "Pets"]
  },
  {
    id: "game-duck-life-2",
    name: "Duck Life 2: World Champion",
    url: "/games/duck-life-2.html",
    description: "Train your champion duck in running, flying, swimming, and climbing to win world trophies.",
    tags: ["Flash", "Casual", "Training", "Racing", "Pets"]
  },
  {
    id: "game-riddle-school",
    name: "Riddle School",
    url: "/games/riddle-school.html",
    description: "Help Phil escape from a boring school day in this classic point-and-click puzzle adventure.",
    tags: ["Flash", "Puzzle", "Escape", "School"]
  },
  {
    id: "game-riddle-school-3",
    name: "Riddle School 3",
    url: "/games/riddle-school-3.html",
    description: "Phil's third school escape with fun puzzles, clever inventory combinations, and snappy humor.",
    tags: ["Flash", "Puzzle", "Escape", "School"]
  },
  {
    id: "site-unblocked-movies",
    name: "Unblocked Movies",
    url: "https://nxsha.space/",
    description: "Watch movies and shows in your browser.",
    tags: ["Casual", "Movies", "Streaming", "Media"]
  },
  {
    id: "game-monster-track",
    name: "Monster Track",
    url: "/games/mt.html",
    description: "Take a monster truck through bumpy off-road courses and master the physics in Monster Track, a free 3D driving game.",
    tags: ["Driving", "4x4", "Offroad", "Physics"]
  },
  {
    id: "game-super-liquid-soccer",
    name: "Super Liquid Soccer",
    url: "/games/super-liquid-soccer/index.html",
    description: "Boot wobbling ragdoll players around a chaotic physics pitch and score wild goals in Super Liquid Soccer, a funny free 2-player soccer game.",
    tags: ["Sports", "Soccer", "Physics", "2 Player", "Funny"]
  },
  {
    id: "game-geometry-dash",
    name: "Geometry Dash",
    url: "/games/gd.html",
    description: "Jump and fly through spiky geometry levels in time with the beat. Learn every pattern, unlock new icons and chase a perfect run in Geometry Dash.",
    tags: ["Arcade", "Rhythm", "Platformer", "Skill", "Hard"],
    editorsPick: true
  },
  {
    id: "game-basket-random",
    name: "Basket Random",
    url: "/games/basket-random.html",
    description: "Hilarious one-button ragdoll 2-player basketball with bouncy balls, changing courts, and wild physics.",
    tags: ["Sports", "Basketball", "Physics", "2 Player", "Funny"]
  },
  {
    id: "game-basketball-stars",
    name: "Basketball Stars",
    url: "/games/basketball-stars.html",
    description: "Dribble, shoot 3-pointers, perform rim-rattling dunks, and steal the ball in 1-on-1 basketball matchups.",
    tags: ["Sports", "Basketball", "2 Player", "Skill", "Tournament"]
  },
  {
    id: "game-getaway-shootout",
    name: "Getaway Shootout",
    url: "/games/getaway-shootout.html",
    description: "Race three opponents to the getaway vehicle using physics-based jumping and an arsenal of wacky weapons.",
    tags: ["Action", "Physics", "2 Player", "Shooter", "Multiplayer"]
  },
  {
    id: "game-bad-ice-cream",
    name: "Bad Ice-Cream",
    url: "/games/bad-ice-cream.html",
    description: "Nitrome's frosty classic: build and break ice block walls, collect delicious fruit, and avoid roaming enemies.",
    tags: ["Arcade", "Retro", "Puzzle", "Classic", "2 Player"]
  },
  {
    id: "game-iron-snout",
    name: "Iron Snout",
    url: "/games/iron-snout.html",
    description: "Fast and furious martial arts action as a pig fighting off hordes of axe-wielding wolves with kicks and punches.",
    tags: ["Action", "Combat", "Fighting", "Arcade", "Reflex"]
  },
  {
    id: "game-we-become-what-we-behold",
    name: "We Become What We Behold",
    url: "/games/we-become-what-we-behold.html",
    description: "A thought-provoking 5-minute game by Nicky Case about media cycles, viral cameras, and how stories amplify differences.",
    tags: ["Casual", "Indie", "Story", "Short", "Simulation"]
  },
  {
    id: "game-happy-wheels",
    name: "Happy Wheels",
    url: "/games/happy-wheels.html",
    description: "Jim Bonacci's legendary physics ragdoll obstacle course: navigate lethal traps, mines, and spikes across dangerous tracks.",
    tags: ["Action", "Physics", "Obstacles", "Classic", "Funny"]
  },
  {
    id: "game-duck-life-3",
    name: "Duck Life 3: Evolution",
    url: "/games/duck-life-3.html",
    description: "Choose your duck's genetic breed, train racing attributes, and evolve into a flying, running champion.",
    tags: ["Casual", "Training", "Racing", "Pets", "Upgrade"]
  },
  {
    id: "game-duck-life-5",
    name: "Duck Life 5: Treasure Hunt",
    url: "/games/dl5.html",
    description: "Set sail for treasure island, train your duck's running, flying and swimming skills, and race rivals to the loot in Duck Life 5: Treasure Hunt.",
    tags: ["Flash", "Casual", "Training", "Racing", "Pets", "Adventure"]
  },
  {
    id: "game-vex-4",
    name: "Vex 4",
    url: "/games/vex-4.html",
    description: "Guide your agile stickman through deadly obstacle courses, lasers, buzzsaws, and high-speed parkour challenges.",
    tags: ["Arcade", "Parkour", "Platformer", "Skill", "Stickman"]
  },
  {
    id: "game-paper-io-2",
    name: "Paper.io 2",
    url: "/games/paper-io-2.html",
    description: "Grow a paint trail, loop back to claim territory and bite rival tails before they bite yours in Paper.io 2, a fast free online area-control game.",
    tags: ["Arcade", "Io", "Area Control", "Skill", "Reflex"]
  },
  {
    id: "game-dune-dash",
    name: "Dune Dash",
    url: "/games/dune-dash.html",
    description: "Tear across the dunes, dodge obstacles and keep your run alive in Dune Dash, a free 3D desert dash game built for quick reflex runs.",
    tags: ["Driving", "3D", "Racing", "Obstacles", "Reflex"]
  },
  {
    id: "game-real-pool-3d",
    name: "Real Pool 3D",
    url: "/games/real-pool-3d.html",
    description: "Line up the cue, read the angles and sink every ball in Real Pool 3D, a free 3D pool game with realistic physics and quick matches.",
    tags: ["Sports", "Billiards", "3D", "Physics", "Skill"]
  },
  {
    id: "game-snow-rider-3d",
    name: "Snow Rider 3D",
    url: "/games/snow-rider.html",
    description: "Sled down snowy slopes, dodge giant snowballs and yetis, and collect gifts to unlock new sleds in Snow Rider 3D, a free browser sledding game.",
    tags: ["Driving", "3D", "Winter", "Obstacles", "Skill"],
    notMobile: true
  },
  {
    id: "game-only-up",
    name: "Only Up",
    url: "/games/only-up.html",
    description: "Climb a towering maze of floating structures, time every jump and try not to look down in Only Up, a free 3D parkour climbing game.",
    tags: ["Arcade", "Parkour", "3D", "Climbing", "Hard"]
  },
  {
    id: "game-fireboy-and-watergirl",
    name: "Fireboy and Watergirl",
    url: "/games/fireboy-and-watergirl.html",
    description: "Guide the fire and water twins through the Forest Temple: split up, hit switches, and reach the doors together.",
    tags: ["Flash", "Puzzle", "Platformer", "2 Player", "Co-op"]
  },
  {
    id: "game-basketball-legends",
    name: "Basketball Legends",
    url: "/games/basketball-legends/index.html",
    description: "Pick a legend and a team, then play fast 1v1 or 2v2 streetball with dunks, blocks and three-pointers in Basketball Legends, a free browser basketball game.",
    tags: ["Sports", "Basketball", "2 Player", "Physics", "Arcade"]
  },
  {
    id: "game-baseball-bros",
    name: "Baseball Bros",
    url: "/games/baseball-bros.html",
    description: "Pitch, bat, dive and steal bases in fast online baseball with a franchise season and wild power-ups in Baseball Bros, a free browser baseball game.",
    tags: ["Sports", "Baseball", "Multiplayer", "Arcade", "Physics"]
  },
  {
    id: "game-football-bros",
    name: "Football Bros",
    url: "/games/football-bros.html",
    description: "Call the play, throw deep, stiff-arm tacklers and run a franchise season in Football Bros, a fast free online football game for one or two players.",
    tags: ["Sports", "Football", "Multiplayer", "Arcade", "Physics"]
  },
  {
    id: "game-soccer-bros",
    name: "Soccer Bros",
    url: "/games/soccer-bros.html",
    description: "Pass, shoot, and tackle in fast online soccer with wild goals and a full season.",
    tags: ["Sports", "Soccer", "Multiplayer", "Arcade", "Physics"]
  },
  {
    id: "game-wrestle-bros",
    name: "Wrestle Bros",
    url: "/games/wrestle-bros.html",
    description: "Body slam, jump off the top rope, and pin your bros in fast pro wrestling.",
    tags: ["Sports", "Wrestling", "Multiplayer", "Fighting", "Arcade"]
  },
  {
    id: "game-infinite-craft",
    name: "Infinite Craft",
    url: "/games/infinite-craft/index.html",
    description: "Combine water, fire, earth and air, then keep merging the results to discover thousands of new things.",
    tags: ["Casual", "Crafting", "Sandbox", "Word"]
  },
  {
    id: "game-agar-io-lite",
    name: "Agar.io Lite",
    url: "/games/agar-io-lite/index.html",
    description: "Eat smaller cells, dodge bigger ones, and grow into the biggest blob in this fast agar.io-style arena.",
    tags: ["IO", "Arena", "Casual", "Arcade"]
  },
  {
    id: "game-krillion",
    name: "Krillion",
    url: "/games/krillion.html",
    description: "Seven prompts, 25 seconds each: answer with the rarest thing you can think of and outsmart everyone in Krillion, a daily free word game.",
    tags: ["Word", "Daily", "Quiz", "Trivia", "Casual"]
  },
  {
    id: "game-five-nights-at-epstein",
    name: "Five Nights at Epstein's",
    url: "/games/five-nights-at-epstein/index.html",
    description: "Survive the night shift: watch the security cameras, lure the visitor away with sound and keep the power on until 6 AM in this free fan-made horror game.",
    tags: ["Horror", "Survival", "Point and Click", "Strategy"]
  },
  {
    id: "game-ducklings",

    name: "Ducklings.io",
    url: "https://ducklings.io/",
    description: "Rescue ducklings and grow your nest.",
    tags: ["Casual", "Multiplayer"],
    disabled: true
  },
  {
    id: "game-snake",
    name: "Retro Snake",
    url: "https://snakegame.org/",
    description: "The classic snake arcade game.",
    tags: ["Arcade", "Retro", "Classic"],
    disabled: true
  },
  {
    id: "game-block-blast",
    name: "Block Blast",
    url: "/games/block-blast.html",
    description: "Clear rows and columns in this block puzzle.",
    tags: ["Puzzle", "Blocks", "Casual"],
    disabled: true
  },
  {
    id: "game-eaglercraft",
    name: "Eaglercraft",
    url: "https://eaglercraft.com/",
    description: "Browser-based Minecraft with survival and multiplayer.",
    tags: ["Casual", "Sandbox", "Minecraft", "Multiplayer"],
    disabled: true
  },
  {
    id: "game-chess",
    name: "Chess!",
    url: "/games/chess.html",
    description: "Play white against a random-move opponent or tick both Auto boxes to watch a full chess game play out at speed in Chess!, a free browser chess board.",
    tags: ["Board", "Chess", "Strategy", "Classic", "Quick Play"]
  },
  {
    id: "game-minecraft-beta",
    name: "Minecraft Beta",
    url: "/games/minecraft.html",
    description: "Mine, craft and build in a browser port of Minecraft Beta 1.3, with offline singleplayer worlds and multiplayer servers to join.",
    tags: ["Sandbox", "Building", "Survival", "Minecraft", "Classic"]
  },
  {
    id: "game-minecraft-1-8",
    name: "Minecraft 1.8 (Eaglercraft)",
    url: "/games/minecraft-1-8.html",
    description: "EaglercraftX 1.8.8, the full Minecraft 1.8 client running from a single self-contained file: singleplayer worlds, multiplayer servers and skins, with no install and no launcher.",
    tags: ["Sandbox", "Building", "Survival", "Minecraft", "Arcade", "Multiplayer"]
  },
  {
    id: "game-minecraft-1-8-wasm",
    name: "Minecraft 1.8.8 (WASM)",
    url: "/games/minecraft-1-8-wasm.html",
    description: "EaglercraftX 1.8.8 compiled to WebAssembly: build in singleplayer worlds or join multiplayer servers with faster starts and smoother frames.",
    tags: ["Sandbox", "Building", "Survival", "Minecraft", "WebAssembly", "Multiplayer"],
    mobile: true
  },
  {
    id: "game-minecraft-1-12-2",
    name: "Minecraft 1.12.2 (Eaglercraft)",
    url: "/games/minecraft-1-12-2.html",
    description: "Explore and build in singleplayer worlds or join a server in Eaglercraft 1.12.2, a full Minecraft 1.12.2 port that runs in the browser.",
    tags: ["Sandbox", "Building", "Survival", "Minecraft", "Arcade", "Multiplayer"]
  },
  {
    id: "game-yohoho",
    name: "YoHoHo.io",
    url: "/games/yo-ho-ho-io.html",
    description: "Fight as a pixel pirate, grab treasure, grow your crew and cut down rival pirates in YoHoHo.io, a fast free online pirate battle royale.",
    tags: ["Action", "Battle Royale", "Pirates", "Multiplayer", "Arcade"]
  },
  {
    id: "game-gunspin",
    name: "GunSpin",
    url: "/games/gunspin.html",
    description: "Spin the revolver and pick your moment to fire: every bullet pushes the gun further down the range in GunSpin, a one-thumb physics shooter.",
    tags: ["Shooter", "Physics", "Arcade", "Skill", "Casual"]
  },
  {
    id: "game-territorial",
    name: "Territorial",
    url: "/games/territorial.html",
    description: "Claim land tile by tile: your border grows troops, and you spend them to take neutral ground and the land of rival nations until you hold the map.",
    tags: ["Strategy", "Conquest", "io", "Map", "Singleplayer"],
    mobile: true
  },
  {
    id: "game-openfront",
    name: "terrio.io",
    url: "/games/openfront/index.html",
    description: "Claim land, build cities, ports and missile silos, and fight or ally with AI nations to conquer the world map in terrio.io, a free online strategy game.",
    tags: ["Strategy", "Conquest", "io", "Singleplayer", "Map"]
  },
  {
    id: "game-pac-man",
    name: "Pac-Man",
    url: "/games/pac-man/index.html",
    description: "Chomp pellets, dodge the ghosts and clear the maze in Pac-Man, the arcade classic played here as a hosted Flash copy through the Ruffle player. Pac-Man belongs to Bandai Namco. Click once inside the game to give it focus and start.",
    tags: ["Flash", "Arcade", "Classic", "Maze"]
  },
  {
    id: "game-jacksmith",
    name: "Jacksmith",
    url: "/games/jacksmith/index.html",
    description: "Forge swords, axes and armour for the king's army, then send your warriors into battle in Jacksmith, the Flash action crafting game by Flipline Studios. This is a hosted copy of the original Flash game. Click Continue and then Play, and click once inside the game to start.",
    tags: ["Flash", "Action", "Crafting", "Adventure"]
  },
  {
    id: "game-escape-the-prison",
    name: "Escape the Prison",
    url: "/games/escape-the-prison/index.html",
    description: "Pick your own path and break out of jail in Escaping the Prison, the Flash choose-your-path adventure by PuffballsUnited. This is a hosted copy of the original Newgrounds Flash game. Click once inside the game to give it focus and start.",
    tags: ["Flash", "Adventure", "Choice", "Classic"]
  },
  {
    id: "game-uno",
    name: "UNO",
    url: "/games/uno/index.html",
    description: "Match colours and numbers, play action cards and shout UNO in this browser card game for 2 to 4 players. UNO is a trademark of its owner; this is a fan copy of the card game.",
    tags: ["Cards", "Multiplayer", "Classic", "Strategy"],
    mobile: true
  },
  {
    id: "game-clash-of-vikings",
    name: "Clash of Vikings",
    url: "/games/clash-of-vikings/index.html",
    description: "Play troop cards, defend your towers and send Vikings across the bridge in Clash of Vikings, a fast strategy card battle by MarketJS. It is a fan copy of the original game.",
    tags: ["Strategy", "Cards", "Battle", "Vikings"],
    mobile: true
  },
  {
    id: "game-helix-jump",
    name: "Helix Jump",
    url: "/games/helix-jump/index.html",
    description: "Drag to spin the helix tower and drop the ball through the gaps without touching the red blocks in Helix Jump, a fast arcade game by Lagged. This copy runs from this site without outside ad scripts.",
    tags: ["Arcade", "Skill", "One Button", "3D"],
    mobile: true
  },
  {
    id: "game-orb-farm",
    name: "Orb Farm",
    url: "/games/orb-farm/index.html",
    description: "Build a sealed aquarium ecosystem: drop sand, add plants, fish and microbes and watch a tiny world grow in Orb.Farm, the relaxing sandbox by Max Bittker.",
    tags: ["Sandbox", "Idle", "Relaxing", "Simulation"],
    mobile: true
  },
  {
    id: "game-pocket-champions",
    name: "Pocket Champions",
    url: "/games/pocket-champions/index.html",
    description: "Flick the puck, defend your goal and score in Pocket Champions, a fast table soccer game for one or two players with unlockable pucks and stadiums. This is a hosted copy of the original browser game.",
    tags: ["Sports", "Soccer", "Multiplayer", "Arcade"],
    mobile: true
  },
  {
    id: "game-blumgi-racers",
    name: "Blumgi Racers",
    url: "/games/blumgi-racers/index.html",
    description: "Drive cars up and down wild tracks, jump ramps and beat the clock in Blumgi Racers, a physics racing game by Blumgi.",
    tags: ["Driving", "Racing", "Physics", "Stunts"],
    mobile: true
  },
  {
    id: "game-hollow-knight",
    name: "Hollow Knight Fan Demo",
    url: "/games/hollow-knight/index.html",
    description: "Explore a hand-drawn cavern and fight bugs in this Hollow Knight fan demo recreation. It is a fan demo, not the official Hollow Knight game; Hollow Knight belongs to Team Cherry.",
    tags: ["Action", "Platformer", "Fan Demo", "Adventure"]
  },
  {
    id: "game-jewelanche",
    name: "Jewelanche",
    url: "/games/jewelanche/index.html",
    description: "Match colourful gems to set off chain reactions and clear the board in Jewelanche, a classic Flash puzzle game. This is a hosted copy of the original game. Click once inside the game to give it focus and start.",
    tags: ["Flash", "Puzzle", "Match 3", "Classic"]
  },
  {
    id: "game-tinycastle",
    name: "Tiny Castle",
    url: "/games/tinycastle/index.html",
    description: "Defend your tiny castle against waves of enemies in Tiny Castle, a classic Flash tower defence game. This is a hosted copy of the original game. Click once inside the game to give it focus and start.",
    tags: ["Flash", "Strategy", "Tower Defence", "Classic"]
  },
  {
    id: "snake",
    name: "Snake",
    url: "/games/snake/index.html",
    description: "Steer the snake, eat the fruit and grow longer without hitting the wall or yourself in Snake, a clean version built for mathclass.uk. Use arrow keys, WASD or swipe; your best score is saved in this browser.",
    tags: ["Snake", "Arcade", "Classic", "Quick Play"],
    mobile: true
  },
  {
    id: "sky-hop",
    name: "Sky Hop",
    url: "/games/sky-hop/index.html",
    description: "Hop from platform to platform, collect stars and bounce higher into the sky in Sky Hop, an endless jumper built for mathclass.uk. Steer with arrow keys, A and D, or the touch buttons; your best height is saved in this browser.",
    tags: ["Casual", "Arcade", "Platformer", "Endless"],
    mobile: true
  },
  {
    id: "2048",
    name: "2048",
    url: "/games/2048/index.html",
    description: "Slide tiles and combine matching numbers to reach the 2048 tile in 2048, a clean version built for mathclass.uk. Use arrow keys, WASD or swipe; your best score is saved in this browser.",
    tags: ["Puzzle", "Math", "Logic", "Quick Play"],
    mobile: true
  },
  {
    id: "tetris",
    name: "Tetris",
    url: "/games/tetris/index.html",
    description: "Stack falling blocks, clear full rows and level up in Tetris, a clean version built for mathclass.uk. Use arrow keys, WASD, the touch pad or swipe; your best score is saved in this browser.",
    tags: ["Puzzle", "Blocks", "Classic", "Arcade"],
    mobile: true
  },
  {
    id: "breakout",
    name: "Brick Break",
    url: "/games/breakout/index.html",
    description: "Bounce the ball, break every brick and clear each level in Brick Break, a clean arcade game built for mathclass.uk. Move the paddle with the mouse, touch drag or arrow keys; your best score is saved in this browser.",
    tags: ["Arcade", "Bricks", "Classic", "Skill"],
    mobile: true
  },
  {
    id: "game-slope",
    name: "Slope",
    url: "/games/slope/index.html",
    description: "Steer a fast ball down a twisting neon track, dodge gaps and red blocks and stay on the road as long as you can in Slope, the endless runner by RobKaySF and Y8. Use the left and right arrow keys or A and D to steer. This is a hosted copy of the original game.",
    tags: ["Arcade", "Endless", "3D", "Skill"]
  },
  {
    id: "game-temple-run-2",
    name: "Temple Run 2",
    url: "/games/temple-run-2/index.html",
    description: "Take the idol and sprint through ancient ruins, swiping to turn and jump while the demon monkeys chase you in Temple Run 2 by Imangi Studios. Press Space or tap to start, then use the arrow keys or swipe to steer. This is a hosted copy of the original game.",
    tags: ["Endless", "Runner", "Adventure", "3D"],
    mobile: true
  },
];
