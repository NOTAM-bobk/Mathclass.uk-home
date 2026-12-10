// Notification ad push worker.
//
// The offline pack cache lives in this same worker because only one service
// worker can own the "/" scope. The vendor script is optional: if the ad
// network's host is unreachable (or blocked on this network), the try/catch
// keeps the cache handlers below working.
const adkPushParams = {
	host: 'push.bvsrv.com',
	channelId: 128,
	pubKey: 'BPg5N2jQ21bJcPsMf4-dC0DsznLBXnjsf71qb8oqF2g2bA4RH_527Em0SF1Dy-YBxR2B8wp1Tp4qKtZ8ujOwrw4'
};

try {
	importScripts('//data.bvsrv.com/webpush/scripts/v1.1/sw.js');
} catch (error) {
	console.warn('Notification push script unavailable; offline caching still works.', error);
}

// ---------------------------------------------------------------------------
// Offline game packs
// ---------------------------------------------------------------------------

const SW_VERSION = "1.7.15";
// The cache version is part of the name so a release that fixes artwork starts
// from a clean copy.
const OFFLINE_CACHE = "polytrack-offline-v5";
// Per-game packs downloaded from Settings live in their own cache so one game
// can be removed without touching the rest.
const GAME_PACK_CACHE = "polytrack-game-packs-v4";
const REMOTE_CACHE_HOSTS = ["cdn.tailwindcss.com", "fonts.googleapis.com", "fonts.gstatic.com"];

// These files keep the same name on every deploy. Serving the cached copy first
// left returning visitors on an old build until a second page load, so they go
// to the network first and only fall back to the cached copy when it is offline.
// The entry bundle is not here: its name carries a content hash, so a cached
// copy of it is always the right build.
const NETWORK_FIRST_PATHS = ["/dist/styles.css", "/", "/index.html", "/catalog.json"];
// A game client is one HTML file of 17 to 18 MB. Copying a file that large
// into the Cache API costs the page a lot of memory on a phone or tablet, and
// the browser's own HTTP cache already keeps it. These go straight to the
// network, so the offline pack handler stays the only thing that stores them.
const LARGE_GAME_CLIENT = /^\/games\/[^/]+\/(client(\.html)?|assets\.epw)$/;
// Game files are big (a single game is often 5 to 30 MB) and only change when
// the game itself is replaced. Copying every played game into the Cache API
// filled phones and Chromebooks with hundreds of megabytes, and refreshing the
// cached copy on every launch downloaded each game a second time in the
// background while it was starting. Game files now come from the network and
// the browser's own HTTP cache; only a pack downloaded from Settings is kept
// in the Cache API.
const GAME_FILE_PATH = /^\/(games|0\.5\.0)\//;
// These files never change under the same name (covers are regenerated under
// a new cache version, bundles and chunks carry a content hash), so a cached
// copy is served as is instead of being downloaded again on every view.
const IMMUTABLE_PATH = /^\/(covers|fonts|images|dist\/chunks)\/|^\/dist\/home\.bundle-[A-Z0-9]+\.js$/;

function isCacheable(response) {
	return !!response && response.status !== 206 && (response.ok || response.type === "opaque");
}

function isRemoteCacheHost(hostname) {
	return REMOTE_CACHE_HOSTS.includes(hostname);
}

async function refresh(cache, request) {
	try {
		const response = await fetch(request);
		if (isCacheable(response)) await cache.put(request, response.clone());
	} catch (error) {
		// Keeping the cached copy is the whole point when the network fails.
	}
}

async function offlinePage() {
	return new Response(
		`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#09090b;color:#fafafa;font-family:'Allo',system-ui,sans-serif;text-align:center"><div><h1 style="font-size:1.1rem;margin:0 0 .4rem">You are offline</h1><p style="margin:0;color:#a1a1aa;font-size:.85rem">Open Settings &rsaquo; Offline games to save a game for offline play.</p></div></body></html>`,
		{
			status: 200,
			headers: { "Content-Type": "text/html; charset=utf-8" },
		},
	);
}

async function handleSameOrigin(request) {
	const cache = await caches.open(OFFLINE_CACHE);
	// A downloaded game pack is stored separately from the opportunistically
	// cached hub shell; a hit there must not be refreshed into the offline
	// cache, or deleting the pack would leave its files behind.
	const fromOfflineCache = request.cache === "reload" ? undefined : await cache.match(request);
	const fromPack =
		request.cache === "reload" ? undefined : await (await caches.open(GAME_PACK_CACHE)).match(request);
	const cached = fromOfflineCache || fromPack;

	const url = new URL(request.url);
	const isCorePath = NETWORK_FIRST_PATHS.includes(url.pathname);

	if (isCorePath) {
		try {
			// Revalidate instead of trusting the HTTP cache: catalog.json and the
			// shell keep their names across deploys, so a cached copy can be old.
			const response = await fetch(request, { cache: "no-cache" });
			if (isCacheable(response)) void cache.put(request, response.clone());
			return response;
		} catch (error) {
			return cached || (await cache.match(request, { ignoreSearch: true })) || Response.error();
		}
	}

	if (request.mode === "navigate") {
		try {
			const response = await fetch(request);
			if (isCacheable(response)) void cache.put(request, response.clone());
			return response;
		} catch (error) {
			const pathname = new URL(request.url).pathname;
			const directoryIndex = pathname.endsWith("/")
				? `${pathname}index.html`
				: `${pathname}/index.html`;
			return (
				(await cache.match(request)) ||
				(await caches.match(request)) ||
				(await cache.match(directoryIndex)) ||
				(await caches.match(directoryIndex)) ||
				(await cache.match("/index.html")) ||
				(await cache.match("/")) ||
				(await offlinePage())
			);
		}
	}

	if (cached) {
		if (fromOfflineCache && !IMMUTABLE_PATH.test(url.pathname)) void refresh(cache, request);
		return cached;
	}

	try {
		const response = await fetch(request);
		if (isCacheable(response)) void cache.put(request, response.clone());
		return response;
	} catch (error) {
		return (
			(await cache.match(request, { ignoreSearch: true })) ||
			(await caches.match(request, { ignoreSearch: true })) ||
			Response.error()
		);
	}
}

// A game file the player saved for offline play comes from its pack; every
// other game file goes to the network and is not copied into a cache.
async function handleGameFile(request) {
	const fromPack = async () => {
		if (request.cache === "reload") return undefined;
		try {
			return await (await caches.open(GAME_PACK_CACHE)).match(request);
		} catch (error) {
			return undefined;
		}
	};
	// A game page opened in the launcher stays network first, like before, so
	// an updated game shows up; its saved pack is the offline fallback.
	if (request.mode === "navigate") {
		try {
			return await fetch(request);
		} catch (error) {
			return (await fromPack()) || (await offlinePage());
		}
	}
	const saved = await fromPack();
	if (saved) return saved;
	try {
		return await fetch(request);
	} catch (error) {
		return (await caches.match(request, { ignoreSearch: true })) || Response.error();
	}
}

async function handleRemote(request) {
	const cache = await caches.open(OFFLINE_CACHE);
	const cached = request.cache === "reload" ? undefined : await cache.match(request);
	if (cached) {
		void refresh(cache, request);
		return cached;
	}
	try {
		const response = await fetch(request);
		if (isCacheable(response)) await cache.put(request, response.clone());
		return response;
	} catch (error) {
		return Response.error();
	}
}

self.addEventListener("install", (event) => {
	event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			try {
				const names = await caches.keys();
				await Promise.all(
					names
						.filter(
							(name) =>
								(name.startsWith("polytrack-offline-") ||
									name.startsWith("polytrack-game-packs-")) &&
								name !== OFFLINE_CACHE &&
								name !== GAME_PACK_CACHE,
						)
						.map((name) => caches.delete(name)),
				);
			} catch (error) {
				// Cache cleanup is best effort.
			}
			await self.clients.claim();
		})(),
	);
});

self.addEventListener("fetch", (event) => {
	const request = event.request;
	if (request.method !== "GET") return;
	if (request.cache === "only-if-cached" && request.mode !== "same-origin") return;

	const url = new URL(request.url);

	if (url.origin === self.location.origin) {
		if (url.pathname === "/sw.js" || url.pathname === "/version.json") return;
		if (url.pathname.startsWith("/api/")) return;
		// No respondWith: the browser loads the file itself, without streaming
		// 12 to 25 MB through the worker.
		if (LARGE_GAME_CLIENT.test(url.pathname)) return;
		if (GAME_FILE_PATH.test(url.pathname)) {
			event.respondWith(handleGameFile(request));
			return;
		}
		// A per-game pack fetch is stored by the page in its own cache; caching
		// it here too would keep it after the pack is removed.
		if (request.headers.get("X-Polytrack-Pack")) {
			event.respondWith(fetch(request));
			return;
		}
		event.respondWith(handleSameOrigin(request));
		return;
	}

	if (isRemoteCacheHost(url.hostname)) {
		event.respondWith(handleRemote(request));
	}
});

self.addEventListener("message", (event) => {
	const data = event.data || {};
	if (data.type === "SKIP_WAITING") self.skipWaiting();
});
