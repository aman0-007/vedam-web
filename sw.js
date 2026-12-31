// sw.js

// Bump this on every release. Texts, code and styles are downloaded again.
const CACHE_NAME = 'vedam-v28';

// Artwork is ~8 MB, so it is kept between releases. Bump this ONLY when an image changes.
const ART_CACHE = 'vedam-art-v2';

const FONT_CACHE = 'vedam-font-v2';

// Must be identical to the stylesheet link in index.html
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;600;800&family=Noto+Serif+Devanagari:wght@700&family=Tiro+Devanagari+Sanskrit&display=swap';

// The app cannot work offline without these: if one fails, the install is retried later
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './manifest.json',

    // CSS
    './css/variables.css',
    './css/reset.css',
    './css/layout.css',
    './css/theme.css',
    './css/card.css',
    './css/reader.css',
    './css/reading-bg.css',
    './css/filter.css',
    './css/search.css',
    './css/meanings.css',
    './css/loader.css',
    './css/dark.css',
    './css/desktop.css',

    // JavaScript
    './js/data.js',
    './js/theme.js',
    './js/render.js',
    './js/text-engine.js',
    './js/protect.js',
    './js/search.js',
    './js/loader.js',
    './js/pwa.js',

    // Brand Assets
    './assets/favicon.svg',
    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    './assets/icons/icon-maskable-512.png',
    './assets/icons/apple-touch-icon.png',

    // App background
    './assets/svgs/mandala.svg',

    // Reader backgrounds
    './assets/svgs/ganga-waves.svg',
    './assets/svgs/jaali.svg',
    './assets/svgs/om-waves.svg',
    './assets/svgs/sun-rays.svg',
    './assets/svgs/sun-rings.svg',
    './assets/svgs/temple-tower.svg',

    // Drawn card shapes
    './assets/shapes/bilva-leaf.svg',
    './assets/shapes/book-lamp.svg',
    './assets/shapes/bow.svg',
    './assets/shapes/buffalo-spear.svg',
    './assets/shapes/cosmic-being.svg',
    './assets/shapes/discus.svg',
    './assets/shapes/durva-grass.svg',
    './assets/shapes/earth.svg',
    './assets/shapes/fire-altar.svg',
    './assets/shapes/five-rings.svg',
    './assets/shapes/flower.svg',
    './assets/shapes/flute-feather.svg',
    './assets/shapes/folded-hands.svg',
    './assets/shapes/ganesha-yantra.svg',
    './assets/shapes/ganesha.svg',
    './assets/shapes/goad-noose.svg',
    './assets/shapes/hourglass.svg',
    './assets/shapes/infinity.svg',
    './assets/shapes/kailash.svg',
    './assets/shapes/kalash.svg',
    './assets/shapes/lakshmi-star.svg',
    './assets/shapes/lamp-tower.svg',
    './assets/shapes/linga.svg',
    './assets/shapes/mace.svg',
    './assets/shapes/manuscript.svg',
    './assets/shapes/modak.svg',
    './assets/shapes/mother-child.svg',
    './assets/shapes/nine-planets.svg',
    './assets/shapes/om.svg',
    './assets/shapes/ring-of-fire.svg',
    './assets/shapes/ripples.svg',
    './assets/shapes/road.svg',
    './assets/shapes/shield.svg',
    './assets/shapes/storm-trident.svg',
    './assets/shapes/sun-lotus.svg',
    './assets/shapes/sun.svg',
    './assets/shapes/sunrise.svg',
    './assets/shapes/temple.svg',
    './assets/shapes/three-strides.svg',
    './assets/shapes/veena.svg',
    './assets/shapes/water-lotus.svg',

    // Text Files
    './assets/txts/ganapati-prarthana.txt',
    './assets/txts/sri-rudram-namakam.txt',
    './assets/txts/sri-rudram-chamakam.txt',
    './assets/txts/shivopasana-mantra.txt',
    './assets/txts/mantra-pushpam.txt',
    './assets/txts/bhagya-suktam.txt',
    './assets/txts/ganapati-atharvashirsham.txt',
    './assets/txts/durga-suktam.txt',
    './assets/txts/durva-suktam.txt',
    './assets/txts/navagrahasuktam.txt',
    './assets/txts/shri-rama-stotram.txt',
    './assets/txts/shri-sharada-stotram.txt',
    './assets/txts/aditya-hridayam.txt',
    './assets/txts/bhajagovindam.txt',
    './assets/txts/bhu-suktam.txt',
    './assets/txts/bilvashtakam.txt',
    './assets/txts/kalabhairavashtakam.txt',
    './assets/txts/lingashtakam.txt',
    './assets/txts/mahishasura-mardini-stotram.txt',
    './assets/txts/medha-suktam.txt',
    './assets/txts/narayana-suktam.txt',
    './assets/txts/nila-suktam.txt',
    './assets/txts/purusha-suktam.txt',
    './assets/txts/shiva-margabandhu-stotram.txt',
    './assets/txts/shiva-panchakshara-stotram.txt',
    './assets/txts/shiva-tandava-stotram.txt',
    './assets/txts/sri-rudram-laghunyasam.txt',
    './assets/txts/sri-shiv-rudrashtakam.txt',
    './assets/txts/sri-suktam.txt',
    './assets/txts/kshama-prarthana.txt',
    './assets/txts/nama-ramayana.txt',
    './assets/txts/devi-aparadha-kshamapana-stotram.txt',
    './assets/txts/mandukya-upanishad.txt',
    './assets/txts/isha-upanishad.txt',
    './assets/txts/vishnu-suktam.txt',
    './assets/txts/hanuman-chalisa.txt',
    './assets/txts/sri-gananayakashtakam.txt',
    './assets/txts/ganesha-suktam.txt',
    './assets/txts/sarva-devatha-gayatri.txt',
    './assets/txts/swasti-vachaka-sloka.txt',
    './assets/txts/surya-upanishad.txt',

    // Meaning Files
    './assets/meanings/durga-suktam-hi.txt',
    './assets/meanings/durga-suktam-en.txt',
    './assets/meanings/durva-suktam-hi.txt',
    './assets/meanings/durva-suktam-en.txt',
    './assets/meanings/shiva-margabandhu-stotram-hi.txt',
    './assets/meanings/shiva-margabandhu-stotram-en.txt',
    './assets/meanings/shivopasana-mantra-hi.txt',
    './assets/meanings/shivopasana-mantra-en.txt',
    './assets/meanings/ganapati-prarthana-hi.txt',
    './assets/meanings/ganapati-prarthana-en.txt',
    './assets/meanings/kshama-prarthana-hi.txt',
    './assets/meanings/kshama-prarthana-en.txt',
    './assets/meanings/shiva-panchakshara-stotram-hi.txt',
    './assets/meanings/shiva-panchakshara-stotram-en.txt',
    './assets/meanings/shri-sharada-stotram-hi.txt',
    './assets/meanings/shri-sharada-stotram-en.txt',
    './assets/meanings/shri-rama-stotram-hi.txt',
    './assets/meanings/shri-rama-stotram-en.txt',
    './assets/meanings/bhajagovindam-hi.txt',
    './assets/meanings/bhajagovindam-en.txt',
    './assets/meanings/nama-ramayana-hi.txt',
    './assets/meanings/nama-ramayana-en.txt',
    './assets/meanings/devi-aparadha-kshamapana-stotram-hi.txt',
    './assets/meanings/devi-aparadha-kshamapana-stotram-en.txt',
    './assets/meanings/mandukya-upanishad-hi.txt',
    './assets/meanings/mandukya-upanishad-en.txt',
    './assets/meanings/isha-upanishad-hi.txt',
    './assets/meanings/isha-upanishad-en.txt',
    './assets/meanings/sri-shiv-rudrashtakam-hi.txt',
    './assets/meanings/sri-shiv-rudrashtakam-en.txt',
    './assets/meanings/lingashtakam-hi.txt',
    './assets/meanings/lingashtakam-en.txt',
    './assets/meanings/sri-suktam-hi.txt',
    './assets/meanings/sri-suktam-en.txt',
    './assets/meanings/medha-suktam-hi.txt',
    './assets/meanings/medha-suktam-en.txt',
    './assets/meanings/hanuman-chalisa-hi.txt',
    './assets/meanings/hanuman-chalisa-en.txt',
    './assets/meanings/sri-gananayakashtakam-hi.txt',
    './assets/meanings/sri-gananayakashtakam-en.txt',
    './assets/meanings/ganapati-atharvashirsham-hi.txt',
    './assets/meanings/ganapati-atharvashirsham-en.txt',
    './assets/meanings/ganesha-suktam-hi.txt',
    './assets/meanings/ganesha-suktam-en.txt',
    './assets/meanings/mantra-pushpam-hi.txt',
    './assets/meanings/mantra-pushpam-en.txt',
    './assets/meanings/narayana-suktam-hi.txt',
    './assets/meanings/narayana-suktam-en.txt',
    './assets/meanings/vishnu-suktam-hi.txt',
    './assets/meanings/vishnu-suktam-en.txt',
    './assets/meanings/sarva-devatha-gayatri-hi.txt',
    './assets/meanings/sarva-devatha-gayatri-en.txt',
    './assets/meanings/sri-rudram-namakam-hi.txt',
    './assets/meanings/sri-rudram-namakam-en.txt',
    './assets/meanings/sri-rudram-chamakam-hi.txt',
    './assets/meanings/sri-rudram-chamakam-en.txt',
    './assets/meanings/swasti-vachaka-sloka-hi.txt',
    './assets/meanings/swasti-vachaka-sloka-en.txt',
    './assets/meanings/surya-upanishad-hi.txt',
    './assets/meanings/surya-upanishad-en.txt'
];

// Nice to have offline: one failed image must not block the install
const ART_TO_CACHE = [
    './assets/svgs/adiyogi-bg.svg',
    './assets/svgs/bhairav-bg.svg',
    './assets/svgs/devi-bg.webp',
    './assets/svgs/ganesh-bg.svg',
    './assets/svgs/ganesh-icon.svg',
    './assets/svgs/kalash-bg.svg',
    './assets/svgs/kalash-leaves-bg.svg',
    './assets/svgs/krishna-basuri-bg.svg',
    './assets/svgs/line-lotus-bg.svg',
    './assets/svgs/lotus-bg.svg',
    './assets/svgs/namaste-bg.svg',
    './assets/svgs/nataraja-bg.svg',
    './assets/svgs/nine-planets-bg.svg',
    './assets/svgs/om-bg.svg',
    './assets/svgs/om-lotus-bg.svg',
    './assets/svgs/surya-bg.svg',
    './assets/svgs/narayan-2-bg.svg',
    './assets/svgs/narayan-bg.svg',
    './assets/svgs/narayan-tilak-icon.svg',
    './assets/svgs/rudra-bg.svg',
    './assets/svgs/shiv-bg.svg',
    './assets/svgs/shiv-tilak-icon.svg',
    './assets/svgs/shiva-bg.svg',
    './assets/svgs/trishool-bg.svg',
    './assets/svgs/vishnu-bg.svg',
    './assets/svgs/vishnu-tilak-icon.svg',
    './assets/svgs/ram-darbar-bg.svg',
    './assets/svgs/hanuman-gada-icon.svg'
];

// 'reload' skips the browser's HTTP cache, so a new release never stores old files
const fresh = (url) => new Request(url, { cache: 'reload' });

const addWithRetry = async (cache, url, retries = 1, useFresh = true) => {
    let lastError;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            await cache.add(useFresh ? fresh(url) : url);
            return;
        } catch (error) {
            lastError = error;
        }
    }
    throw lastError;
};

// Runs tasks with a small concurrency limit so phones are not flooded with 170+ requests at once
const runPool = async (items, limit, task) => {
    const results = new Array(items.length);
    let next = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (next < items.length) {
            const index = next++;
            try {
                results[index] = { status: 'fulfilled', value: await task(items[index]) };
            } catch (reason) {
                results[index] = { status: 'rejected', reason };
            }
        }
    });
    await Promise.all(workers);
    return results;
};

// Skips files already saved in this release's cache so a retried install resumes where it stopped
const cacheCore = async () => {
    const cache = await caches.open(CACHE_NAME);
    const results = await runPool(ASSETS_TO_CACHE, 8, async (url) => {
        if (!(await cache.match(url))) await addWithRetry(cache, url, 1, true);
    });
    const failed = results.find(result => result.status === 'rejected');
    if (failed) throw failed.reason;
};

const cacheArt = async () => {
    const cache = await caches.open(ART_CACHE);
    await runPool(ART_TO_CACHE, 6, async (url) => {
        if (!(await cache.match(url))) await addWithRetry(cache, url, 1, true);
    });
};

const cacheFonts = async () => {
    try {
        const cache = await caches.open(FONT_CACHE);
        const cachedCss = await cache.match(FONT_CSS, { ignoreVary: true });
        if (cachedCss && cachedCss.type !== 'opaque') {
            const css = await cachedCss.text();
            const fontUrls = [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [])];
            if (fontUrls.length > 0 && (await Promise.all(fontUrls.map(url => cache.match(url)))).every(Boolean)) return;
        }

        const response = await fetch(FONT_CSS);
        if (!response.ok) return;
        const css = await response.clone().text();
        const fontUrls = [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [])];
        const results = await Promise.allSettled(fontUrls.map(async (url) => {
            if (!(await cache.match(url))) await addWithRetry(cache, url, 1, false);
        }));
        if (results.every(result => result.status === 'fulfilled')) {
            await cache.put(FONT_CSS, response);
        }
    } catch (error) {
        // Offline or blocked: fonts are cached on first use instead
    }
};

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        await Promise.all([cacheCore(), cacheFonts()]);
        await cacheArt();
    })());
});

// Sent by js/pwa.js when the reader taps "Update now"
self.addEventListener('message', (event) => {
    if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        // Other apps on this domain share the same storage: only remove Vedam's own old caches
        const isOld = (name) =>
            (name.startsWith('vedam-v') && name !== CACHE_NAME) ||
            (name.startsWith('vedam-art-') && name !== ART_CACHE) ||
            (name.startsWith('vedam-font-') && name !== FONT_CACHE);

        const names = await caches.keys();
        await Promise.all(names.filter(isOld).map(name => caches.delete(name)));

        // Pictures the app no longer uses
        const art = await caches.open(ART_CACHE);
        const wanted = new Set([...ART_TO_CACHE, ...ASSETS_TO_CACHE].map(url => new URL(url, self.location).href));
        await Promise.all((await art.keys()).filter(saved => !wanted.has(saved.url)).map(saved => art.delete(saved)));
        await self.clients.claim();
    })());
});

const fontResponse = async (request, track) => {
    const cache = await caches.open(FONT_CACHE);
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;

    try {
        const response = await fetch(request);
        // Stylesheets loaded without crossorigin come back as "opaque", which is still usable
        if (response.ok || response.type === 'opaque') {
            track(cache.put(request, response.clone()).catch(() => {}));
        }
        return response;
    } catch (error) {
        return new Response('', { status: 404, statusText: 'Font offline' });
    }
};

const localResponse = async (request, track) => {
    const cache = await caches.open(CACHE_NAME);
    const isPage = request.mode === 'navigate';

    // Links such as "?utm_source=..." still open the saved page
    const cached = await cache.match(request, { ignoreSearch: isPage });
    if (cached) return cached;

    const isArt = new URL(request.url).pathname.includes('/assets/svgs/');
    const artCache = isArt ? await caches.open(ART_CACHE) : null;
    const cachedArt = artCache && await artCache.match(request);
    if (cachedArt) return cachedArt;

    try {
        const response = await fetch(request);
        if (artCache && response.ok) {
            track(artCache.put(request, response.clone()).catch(() => {}));
        }
        return response;
    } catch (error) {
        const home = isPage && await cache.match('./index.html');
        if (home) return home;
        throw error;
    }
};

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    const pending = [];
    const track = (promise) => pending.push(promise);

    let response;
    if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
        response = fontResponse(event.request, track);
    } else if (url.origin === self.location.origin) {
        response = localResponse(event.request, track);
    } else {
        return;
    }

    event.respondWith(response);
    // Called synchronously so browsers keep the worker alive until runtime cache writes finish
    event.waitUntil(response.then(() => Promise.all(pending)).catch(() => {}));
});
