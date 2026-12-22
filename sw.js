/* オフラインでもスライドを開けるようにする仕組み（Service Worker）。tools/publish.js が書き出すときに中身を埋める。直接は編集しない。
   ・スライドと目次（.html）：ネットを優先して最新版を取る。3秒たっても返事がなければ、端末に保存してある版を出す。
   ・KaTeX と Google Fonts：端末に保存したものを使う（一度取れば変わらないため）。
   ・ページを開いたら、科目の全スライドを裏で1つずつ取って保存する（まだ開いていない回もオフラインで開けるように）。
     中身が変わったものだけ取り直す（ハッシュで判断）。 */
const NS = "suuA-slides";
const VERSION = "5065bd609c75";
const FILES = {
 "index.html": "4bd0c3893897",
 "geometry/2-9_futatsu-no-en.html": "943b7a56fbfc",
 "geometry/2-10_setsumatsu-mondai.html": "3efa6eb7f1f8",
 "geometry/2-11_kihon-no-sakuzu.html": "d46db6e5bad9",
 "geometry/2-12_iroiro-na-sakuzu.html": "43b945e9df9c",
 "geometry/2-13_seigokakkei-no-sakuzu.html": "6ca398c6c49c",
 "geometry/2-14_kuukan-chokusen-heimen.html": "8c46810bfb10",
 "geometry/2-15_tamentai.html": "23f9babd28a0",
 "geometry/2-16_seitamentai-5shurui.html": "8a23ba8480d5",
 "geometry/2-17_furikaeri-tamentai.html": "8f8a4513e91b",
 "geometry/2-18_setsumatsu-mondai-4.html": "b02869d6c5e0",
 "geometry/2-19_shoumatsu-mondai.html": "335ff1c3e528",
 "geometry/katex/katex.min.css": "3f94e1b737ae",
 "geometry/katex/katex.min.js": "4881bfc93aaf",
 "geometry/katex/fonts/KaTeX_AMS-Regular.woff2": "34494743736f",
 "geometry/katex/fonts/KaTeX_Caligraphic-Bold.woff2": "5bfa49cac46c",
 "geometry/katex/fonts/KaTeX_Caligraphic-Regular.woff2": "9f8077e0b38a",
 "geometry/katex/fonts/KaTeX_Fraktur-Bold.woff2": "f98f89272eca",
 "geometry/katex/fonts/KaTeX_Fraktur-Regular.woff2": "a5764c6e2784",
 "geometry/katex/fonts/KaTeX_Main-Bold.woff2": "31050a1b1b12",
 "geometry/katex/fonts/KaTeX_Main-BoldItalic.woff2": "a4a4905b8b12",
 "geometry/katex/fonts/KaTeX_Main-Italic.woff2": "c9b2b5ffd2f2",
 "geometry/katex/fonts/KaTeX_Main-Regular.woff2": "c884086c25ce",
 "geometry/katex/fonts/KaTeX_Math-BoldItalic.woff2": "8fcb9d2de65a",
 "geometry/katex/fonts/KaTeX_Math-Italic.woff2": "db4883d0cff9",
 "geometry/katex/fonts/KaTeX_SansSerif-Bold.woff2": "886e61797a52",
 "geometry/katex/fonts/KaTeX_SansSerif-Italic.woff2": "3d5fa3cb309f",
 "geometry/katex/fonts/KaTeX_SansSerif-Regular.woff2": "e45d5f4f4a7f",
 "geometry/katex/fonts/KaTeX_Script-Regular.woff2": "63b80959f1fc",
 "geometry/katex/fonts/KaTeX_Size1-Regular.woff2": "57fa599974a1",
 "geometry/katex/fonts/KaTeX_Size2-Regular.woff2": "ee18713634a3",
 "geometry/katex/fonts/KaTeX_Size3-Regular.woff2": "19a7caadfb66",
 "geometry/katex/fonts/KaTeX_Size4-Regular.woff2": "9bed17fb92f2",
 "geometry/katex/fonts/KaTeX_Typewriter-Regular.woff2": "7a08883fffc6",
 "math-activities/3-3_saidai-kouyakusuu.html": "d04069144021",
 "math-activities/3-5_gojohou.html": "df3f9933b8c1",
 "math-activities/3-6_futei-houteishiki.html": "78a311f3daa4",
 "math-activities/katex/katex.min.css": "3f94e1b737ae",
 "math-activities/katex/katex.min.js": "4881bfc93aaf",
 "math-activities/katex/fonts/KaTeX_AMS-Regular.woff2": "34494743736f",
 "math-activities/katex/fonts/KaTeX_Caligraphic-Bold.woff2": "5bfa49cac46c",
 "math-activities/katex/fonts/KaTeX_Caligraphic-Regular.woff2": "9f8077e0b38a",
 "math-activities/katex/fonts/KaTeX_Fraktur-Bold.woff2": "f98f89272eca",
 "math-activities/katex/fonts/KaTeX_Fraktur-Regular.woff2": "a5764c6e2784",
 "math-activities/katex/fonts/KaTeX_Main-Bold.woff2": "31050a1b1b12",
 "math-activities/katex/fonts/KaTeX_Main-BoldItalic.woff2": "a4a4905b8b12",
 "math-activities/katex/fonts/KaTeX_Main-Italic.woff2": "c9b2b5ffd2f2",
 "math-activities/katex/fonts/KaTeX_Main-Regular.woff2": "c884086c25ce",
 "math-activities/katex/fonts/KaTeX_Math-BoldItalic.woff2": "8fcb9d2de65a",
 "math-activities/katex/fonts/KaTeX_Math-Italic.woff2": "db4883d0cff9",
 "math-activities/katex/fonts/KaTeX_SansSerif-Bold.woff2": "886e61797a52",
 "math-activities/katex/fonts/KaTeX_SansSerif-Italic.woff2": "3d5fa3cb309f",
 "math-activities/katex/fonts/KaTeX_SansSerif-Regular.woff2": "e45d5f4f4a7f",
 "math-activities/katex/fonts/KaTeX_Script-Regular.woff2": "63b80959f1fc",
 "math-activities/katex/fonts/KaTeX_Size1-Regular.woff2": "57fa599974a1",
 "math-activities/katex/fonts/KaTeX_Size2-Regular.woff2": "ee18713634a3",
 "math-activities/katex/fonts/KaTeX_Size3-Regular.woff2": "19a7caadfb66",
 "math-activities/katex/fonts/KaTeX_Size4-Regular.woff2": "9bed17fb92f2",
 "math-activities/katex/fonts/KaTeX_Typewriter-Regular.woff2": "7a08883fffc6"
};                 // 公開フォルダからの相対パス → 元ファイルのハッシュ
const FONT_CSS = [
 "https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&display=swap",
 "https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&family=Noto+Serif:ital@1&display=swap"
];           // スライドが読み込む Google Fonts の CSS
const PAGES = NS + ':pages', FONTS = NS + ':fonts', META = NS + ':meta';
const TIMEOUT = 3000;
const BASE = new URL('./', self.location).href;

// URL の ? と # を取り、フォルダで終わるときは index.html を付ける（保存の名前をそろえる）
function keyOf(u) {
  const x = new URL(u); x.search = ''; x.hash = '';
  if (x.pathname.endsWith('/')) x.pathname += 'index.html';
  return x.href;
}
const isPage = k => k.endsWith('.html');
const sleep = ms => new Promise(r => setTimeout(r, ms));

// リダイレクトを経た応答はページの表示に使えないことがあるので、中身だけの応答に作り直す
async function clean(r) {
  if (!r.redirected) return r;
  return new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers });
}
async function fetchFresh(key) {
  return clean(await fetch(key, { cache: 'no-cache', credentials: 'same-origin' }));
}

// 全ファイルを順に保存する。同時に何本も取りに行かないので、回線が弱くても授業の表示を邪魔しにくい
let filling = null;
function fill() {
  if (!filling) filling = (async () => {
    const pages = await caches.open(PAGES), meta = await caches.open(META);
    let saved = {};
    try { const m = await meta.match('hashes'); if (m) saved = await m.json(); } catch (e) {}
    const want = new Set();
    for (const [rel, h] of Object.entries(FILES)) {
      const key = new URL(rel, BASE).href; want.add(key);
      if (saved[rel] === h && await pages.match(key)) continue;
      try {
        const r = await fetchFresh(key);
        if (!r.ok) continue;
        await pages.put(key, r);
        saved[rel] = h;
        await meta.put('hashes', new Response(JSON.stringify(saved)));
      } catch (e) { break; }          // つながらなくなったらやめて、次に開いたときに続きから
    }
    // 公開をやめたファイルは消す
    for (const req of await pages.keys()) if (!want.has(req.url)) await pages.delete(req);
    // フォント：日本語のフォントは文字の範囲ごとに小さなファイルに分かれていて、ふだんは表示した文字の分だけ取る。
    // まだ開いていないスライドの文字もオフラインで出るように、全部の範囲を最後に1つずつ保存する
    const fonts = await caches.open(FONTS);
    for (const css of FONT_CSS) {
      try {
        let r = await fonts.match(css);
        if (!r) { r = await fetchFont(css); if (!r) continue; await fonts.put(css, r.clone()); }
        const urls = [...new Set((await r.text()).match(/https:\/\/fonts\.gstatic\.com\/[^)'"\s]+/g) || [])];
        for (const u of urls) {
          if (await fonts.match(u)) continue;
          const f = await fetchFont(u); if (f) await fonts.put(u, f);
        }
      } catch (e) { break; }
    }
  })().finally(() => { filling = null; });
  return filling;
}

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(NS + ':') && ![PAGES, FONTS, META].includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(fill()); });

// ネット優先（3秒で保存してある版に切り替え）。取れた最新版は保存しておく
async function networkFirst(e, key) {
  const pages = await caches.open(PAGES);
  const net = fetchFresh(key).then(async r => { if (r.ok) await pages.put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  const cached = await pages.match(key);
  if (!cached) return net.catch(() => offline());
  return Promise.race([
    net.then(r => (r.status >= 500 ? cached : r), () => cached),
    sleep(TIMEOUT).then(() => cached),
  ]);
}
// 保存してあればそれを使う。なければ取って保存する（取れなかった応答は保存しない）
async function cacheFirst(req, name, key) {
  const c = await caches.open(name);
  const hit = await c.match(key);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) await c.put(key, r.clone());
  return r;
}
// Google Fonts は CORS で取る（中身の成否が分かるので、失敗した応答を保存せずにすむ）
async function fetchFont(u) {
  const r = await fetch(u, { mode: 'cors', credentials: 'omit' });
  return r.ok ? r : null;
}
async function fontFirst(req) {
  const c = await caches.open(FONTS);
  const hit = await c.match(req.url);
  if (hit) return hit;
  const r = await fetchFont(req.url).catch(() => null);
  if (r) { await c.put(req.url, r.clone()); return r; }
  return fetch(req);
}
function offline() {
  return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:2em;line-height:1.8">'
    + '<h2>ネットにつながっていません</h2><p>このページはまだこの端末に保存されていません。<br>ネットにつながる場所で一度開くと、次からはつながっていなくても開けます。</p></body>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') {
    e.respondWith(fontFirst(req).catch(() => new Response('', { status: 504 })));
    return;
  }
  if (!req.url.startsWith(BASE)) return;
  const key = keyOf(req.url);
  if (req.mode === 'navigate' || isPage(key)) e.respondWith(networkFirst(e, key));
  else e.respondWith(caches.open(PAGES).then(c => c.match(key)).then(hit => hit || cacheFirst(req, PAGES, key)));
});
