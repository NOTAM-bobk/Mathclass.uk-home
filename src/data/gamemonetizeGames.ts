import type { GameItem } from "./gameItem";

// Games from the GameMonetize feed
// (https://gamemonetize.com/feed.php?format=0&num=50&page=1), imported on
// 2026-11-24 in batches (this run: pages 9-16). Each entry keeps the feed's own player URL, so
// the games load from html5.gamemonetize.co instead of being copied into this
// repo. Entries the feed tags as "Mobile" (or that ship a portrait player) carry
// `mobile: true`, which is what the catalog's Mobile filter selects. Their
// thumbnails are saved under ./covers so the cards survive the image host being
// blocked. Re-run scripts/import-gamemonetize.mjs to refresh the list.
export const GAMEMONETIZE_GAMES: GameItem[] = [
  {
    "id": "gm-goal-guard",
    "name": "Goal Guard",
    "url": "https://html5.gamemonetize.co/isr8dxg1f3ex7gd4xpiwi47uadspdtia/",
    "description": "Goal Guard is a fast-paced 2D anime-inspired arcade goalkeeper game built for instant fun on desktop and mobile browsers. Step onto the pitch, read incoming shot trajectories in split seconds, and protect your net from…",
    "tags": [
      "Soccer",
      "1 Player",
      "2D",
      "Anime",
      "Arcade",
      "Ball",
      "Mobile"
    ],
    "mobile": true
  },
  {
    "id": "gm-deep-treasure-dive-3d",
    "name": "Deep Treasure Dive 3D",
    "url": "https://html5.gamemonetize.co/c5eei0tq2ixq3yos9drp37wn98amnevb/",
    "description": "Pilot a yellow submarine in Deep Treasure Dive 3D. Dive to the reef and grab bronze, silver and gold treasure chests. The deeper you go, the richer the treasure, but your oxygen drains faster and mines wait in the dark…",
    "tags": [
      "Adventure",
      "3D Games",
      "Boat",
      "Collecting",
      "Fish",
      "Mobile"
    ],
    "mobile": true
  },
  {
    "id": "gm-red-kite-by-roega",
    "name": "RED KITE by ROEGA",
    "url": "https://html5.gamemonetize.co/cvzp80u411vz0nddbpib0v3g8bmzuopq/",
    "description": "In RED KITE, the player takes on the role of the boyfriend of Enya—a neuroscientist working for the pharmaceutical conglomerate NeoTerra. One day, she discovers that numerous deaths in NeoTerra hospitals reveal glaring…",
    "tags": [
      "Adventure",
      "2D",
      "Action",
      "Jump",
      "Pixel",
      "Platform"
    ],
    "mobile": false
  },
  {
    "id": "gm-mini-soccer-3d",
    "name": "Mini Soccer 3D",
    "url": "https://html5.gamemonetize.co/ydb5z2mbz7bd4hfks1vdjrqp0vg91a9a/",
    "description": "Mini Soccer is a fast and fun 4v4 arcade football game made for quick matches and easy controls. Pick your national team, play friendly matches or enter the tournament and try to win the cup. Pass the ball, find space…",
    "tags": [
      "Sports",
      "Boy",
      "Football",
      "Mapi games",
      "Soccer",
      "World"
    ],
    "mobile": false
  },
  {
    "id": "gm-car-outlaws-nitro",
    "name": "Car Outlaws Nitro",
    "url": "https://html5.gamemonetize.co/dilhqk8erw4sx4mrsgf5b1mw3klhm6j9/",
    "description": "Hit the nitro and race through a dockyard, an industrial refinery, and a forest outpost in Car Outlaws Nitro, a 3D arcade racer. Take on five rivals in Circuit Race, refill your boost at every checkpoint in Nitro…",
    "tags": [
      "Sports",
      "Drifting",
      "Driving",
      "Simulator"
    ],
    "mobile": false
  },
  {
    "id": "gm-freekick-clash",
    "name": "Freekick Clash",
    "url": "https://html5.gamemonetize.co/ujehelzcmmfzjrrb1myp5dcyhxkcva38/",
    "description": "Freekick Clash: The ultimate football freekick game! Aim and shoot, beat the goalkeeper, and score spectacular goals. Select your favorite team, challenge the wall, and win the world cup! Enjoy realistic ball physics…",
    "tags": [
      "Sports",
      "Ball",
      "Football",
      "Soccer",
      "Sport"
    ],
    "mobile": false
  },
  {
    "id": "gm-trailbalance",
    "name": "TrailBalance",
    "url": "https://html5.gamemonetize.co/83r4xm4q59urk934mls6zdnhp42hz7hg/",
    "description": "TrailBalance is a 3D mountain-bike racing game built around balance, braking and traction. Race a 20-rider field on 35 technical trail courses with roots, rocks, drops, climbs and descents in dry, wet and winter…",
    "tags": [
      "Sports",
      "3D",
      "Bicycle",
      "Bike",
      "Driving",
      "Mountain"
    ],
    "mobile": false
  },
  {
    "id": "gm-dash-slash",
    "name": "Dash & Slash",
    "url": "https://html5.gamemonetize.co/56wzq0cuv3c4ryszun8e7zbi5ryy158o/",
    "description": "You are a swift stickman ninja armed with a sword. Choose a direction, launch into a lightning-fast dash, and eliminate opponents before they can stop you. Each arena is a short test of planning and reflexes. Plot your…",
    "tags": [
      "Stickman",
      "1 Player",
      "2026 games",
      "3D",
      "3D Games",
      "Android"
    ],
    "mobile": false
  },
  {
    "id": "gm-rim-rebels-3v3",
    "name": "Rim Rebels 3v3",
    "url": "https://html5.gamemonetize.co/ezj7t4c7bsypp7g0gkrjcmmz6wfyoue0/",
    "description": "Grab two teammates and take the blacktop. Rim Rebels 3v3 is full-court street basketball with two hoops, a running clock and four short quarters. Hang in the air before you release a jumper, fake a pass to open the…",
    "tags": [
      "Sports",
      "3D",
      "Basketball",
      "Multiplayer",
      "Online",
      "Unity3D"
    ],
    "mobile": false
  },
  {
    "id": "gm-cage-ballers-football",
    "name": "Cage Ballers Football",
    "url": "https://html5.gamemonetize.co/q1wpzkogglzb4m0lkme3jw9cenxd62wn/",
    "description": "Step into the cage and take on the CPU in a fast, 3D small-sided football match. Choose a pitch, team kit, match length, camera and difficulty, then pass, sprint, tackle and shoot your way to victory. Play two halves…",
    "tags": [
      "Sports",
      "3D",
      "Multiplayer",
      "Soccer"
    ],
    "mobile": false
  },
  {
    "id": "gm-dont-splash",
    "name": "DONT SPLASH",
    "url": "https://html5.gamemonetize.co/xfyxlaku2ksfgh7wp1pgyr8bi5clmnfi/",
    "description": "Dont Splash is a 3D horror platformer set in an endless abandoned pool. Jump from tile to tile through the fog and find the exit, but never fall in: a blind creature lives in the water and hunts by sound. One splash and…",
    "tags": [
      "Adventure",
      "2 Player",
      "3D",
      "Escape",
      "Horror",
      "Jump"
    ],
    "mobile": false
  },
  {
    "id": "gm-trick-or-treat-candy-carnival",
    "name": "Trick Or Treat Candy Carnival",
    "url": "https://html5.gamemonetize.co/xsnwvh21wyptpcxi757n0ji1w1h6n8zt/",
    "description": "Visit a moonlit Halloween carnival with Count Boo and his monster friends. Choose from seven games: pop ghosts, build 24 jigsaw pictures, find matching pairs, explore a talking alphabet, catch falling candy, recognize…",
    "tags": [
      "Puzzle",
      "Family",
      "Halloween",
      "Kids",
      "Mapi games",
      "Monster",
      "Mobile"
    ],
    "mobile": true
  },
  {
    "id": "gm-referee-simulator-3d",
    "name": "Referee Simulator 3D",
    "url": "https://html5.gamemonetize.co/lrumrmdb3jvavy1l4w3yolxahq87x7wh/",
    "description": "Referee Simulator 3D puts the whistle in your hands. Run with play, stay close to the action and make the calls that decide the match: foul or clean tackle, penalty or free kick, offside or goal, yellow or red card. Not…",
    "tags": [
      "Sports",
      "3D",
      "Football",
      "Simulation",
      "Simulator",
      "Soccer"
    ],
    "mobile": false
  },
  {
    "id": "gm-obby-highest-jump-ever",
    "name": "Obby Highest Jump Ever",
    "url": "https://html5.gamemonetize.co/013okql8w85qvv4ryz32yhm2g7oj523m/",
    "description": "Obby Highest Jump Ever is a click-based jumping and climbing game where every click makes you stronger. Start from a small 10M building and push your way up to massive 2500M towers as your jump power grows step by step…",
    "tags": [
      "Arcade",
      "2 Player",
      "2 Player Games",
      "Clicker",
      "Roblox",
      "Running"
    ],
    "mobile": false
  },
  {
    "id": "gm-curve-free-kick",
    "name": "Curve Free Kick",
    "url": "https://html5.gamemonetize.co/cqc4yfi4ntkoiojaw96r7g0zds1v1nwe/",
    "description": "Curve Free Kick is a 3D free kick game with realistic ball physics. Move your player behind the ball and choose your run-up: the wider the angle, the more the ball curves, and the longer the run-up, the harder the shot…",
    "tags": [
      "Sports",
      "3D",
      "Ball",
      "Football",
      "Shoot",
      "Soccer"
    ],
    "mobile": false
  },
  {
    "id": "gm-bike-obby-draw-pencil",
    "name": "Bike Obby Draw Pencil",
    "url": "https://html5.gamemonetize.co/y6wq6n3z1bh9xf8lorl7uve5sz2d2uha/",
    "description": "Use your creativity and reflexes to complete the missing paths in 3D Side Platform Obby Draw Pencil! Draw paths with your pencil across the gaps between platforms to help your character move forward safely. Overcome…",
    "tags": [
      "Adventure",
      "1 Player",
      "2026 games",
      "3D",
      "3D Games",
      "Action",
      "Mobile"
    ],
    "mobile": true
  },
  {
    "id": "gm-gun-thief-auto",
    "name": "Gun Thief Auto",
    "url": "https://html5.gamemonetize.co/2fvcnw7bbqx858nhyy5oq7mcnyvj948p/",
    "description": "Game Overview Gun Theif Auto is an open-world voxel action game featuring a 6x6 urban grid. Explore freely, complete mission contracts, and evade police in sandbox or mission modes. Key Features Modes: Sandbox free roam…",
    "tags": [
      "Adventure",
      "3D",
      "Action",
      "City",
      "Driving",
      "Gta"
    ],
    "mobile": false
  },
];
