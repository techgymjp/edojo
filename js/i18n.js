// 15 言語の切り替え。画面の文言はすべて lang/<言語>.js にあり、ここでは選んで差し込むだけ
import ja from '../lang/ja.js';
import en from '../lang/en.js';
import es from '../lang/es.js';
import ptBR from '../lang/pt-BR.js';
import de from '../lang/de.js';
import fr from '../lang/fr.js';
import it from '../lang/it.js';
import ko from '../lang/ko.js';
import zhTW from '../lang/zh-TW.js';
import id from '../lang/id.js';
import ru from '../lang/ru.js';
import vi from '../lang/vi.js';
import tr from '../lang/tr.js';
import th from '../lang/th.js';
import ar from '../lang/ar.js';

export const LANGS = { ja, en, es, 'pt-BR': ptBR, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr, th, ar };
const KEY = 'edojo-lang';

// 端末の言語 (ja-JP, pt-PT, zh-Hant-HK, in など) を、用意した 15 言語のどれかに寄せる
function match(tag) {
  if (!tag) return null;
  const t = String(tag).toLowerCase();
  if (LANGS[tag]) return tag;
  const base = t.split(/[-_]/)[0];
  if (base === 'pt') return 'pt-BR';
  if (base === 'zh') return 'zh-TW';
  if (base === 'in') return 'id';
  for (const k of Object.keys(LANGS)) if (k.toLowerCase() === t || k.toLowerCase() === base) return k;
  return null;
}

function detect() {
  let q = null;
  // web-only:start 確かめ用: URL の lang パラメータで言語を選ぶ (Web 版だけ。アプリには入れない)
  q = typeof location !== 'undefined' ? match(new URLSearchParams(location.search).get('lang')) : null;
  // web-only:end
  if (q) return q;
  try { const s = match(localStorage.getItem(KEY)); if (s) return s; } catch (e) {}
  const nav = typeof navigator !== 'undefined' ? (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) : [];
  for (const l of nav) { const m = match(l); if (m) return m; }
  return 'en';
}

export const LANG = detect();
const S = LANGS[LANG];
export const EN = LANG !== 'ja'; // 日本語以外 (地名のローマ字化などで使う)
export const RTL = LANG === 'ar';

// 文言を返す。{p} {n} などを vars で差し込む
export function T(key, vars) {
  let s = S[key] ?? en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
  return s;
}

// 地名 (お濠・川・門・橋・櫓)。日本語はそのまま、ほかは lang/<言語>.js の places
export function place(s) {
  if (!s || LANG === 'ja') return s;
  return S.places[s] ?? en.places[s] ?? s;
}

// 言語を変えてページを読み直す
export function setLang(code) {
  try { localStorage.setItem(KEY, code); } catch (e) {}
  // web-only:start URL で言語を指定していたら外す
  { const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); location.replace(u.href); return; } }
  // web-only:end
  location.reload();
}

// 画面の文 (HTML) を選んだ言語にする
export function applyPage() {
  const root = document.documentElement;
  root.lang = LANG;
  root.dir = RTL ? 'rtl' : 'ltr';
  document.body.classList.add('lang-' + LANG, LANG === 'ja' ? 'lang-cjk-ja' : 'lang-intl');
  document.title = S.htmlTitle;
  const set = (sel, html) => { document.querySelectorAll(sel).forEach((e) => { e.innerHTML = html; }); };
  const txt = (sel, t) => { document.querySelectorAll(sel).forEach((e) => { e.textContent = t; }); };
  txt('#loadtext', S.loading);
  txt('#title .pre', S.pre);
  txt('#title .title-sub', S.sub);
  txt('label[for=nameInput]', S.nameLabel);
  txt('#btnStart', S.start);
  txt('#btnHowto', S.howtoBtn);
  txt('#btnMute', S.soundOn);
  txt('#langLabel', S.langLabel);
  set('#title .legal', S.legal);
  txt('.app-meta a', S.privacy);
  txt('#btnAdPrivacy', S.adSettings);
  // web-only:start
  txt('.gp-link', S.gpLink);
  // web-only:end
  txt('#howto h2', S.howtoTitle);
  set('#howto .story', S.story);
  set('#howto ul', S.list);
  set('#howto table', S.table);
  txt('#howtoClose', S.close);
  txt('#pause h2', S.pauseTitle);
  txt('#btnResume', S.resume);
  txt('#btnQuit', S.toTitle);
  txt('#result .r-pre', S.resultPre);
  set('#result .r-stats', `<tr><th>${S.statCaught}</th><td id="rCap"></td></tr><tr><th>${S.statTime}</th><td id="rTime"></td></tr>`);
  txt('#btnAgain', S.again);
  txt('#btnShare', S.share);
  txt('#btnToTitle', S.toTitle);
  txt('.pname small', S.constable);
  set('.hud-left .cap', `${S.caughtHud} <b id="hCap">0</b> / <span id="hTotal">88</span>`);
  txt('#btnCam', S.btnCam);
  { const c = document.querySelector('#btnCam'); if (c) c.title = S.btnCam; }
  txt('#btnPause', S.btnPause);
  txt('#btnLasso', S.lasso);
  txt('#btnCoin', S.coin);
  txt('#btnJump', S.jump);
  txt('#padUp', S.padUp); txt('#padDown', S.padDown); txt('#padLeft', S.padLeft); txt('#padRight', S.padRight);
  txt('#help', S.help);
  set('#revive .rv-text', `${S.reviveText} <small id="reviveLeft"></small>`);
  txt('#btnRevive', S.reviveBtn);
  set('#btnReviveNo', `${S.reviveNo} (<span id="reviveSec">6</span>)`);
  // タイトル画面の言語の選択
  const sel = document.getElementById('langSel');
  if (sel) {
    sel.innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}"${k === LANG ? ' selected' : ''}>${v.langName}</option>`).join('');
    sel.addEventListener('change', () => setLang(sel.value));
  }
}

// 丸いボタン (なわ・ぜに・十字ボタンなど) に入りきらない長い言葉は、実際の幅を測って字を小さくする。
// 画面に出ているときに呼ぶ (ゲーム開始時と画面の大きさが変わったとき)
const mc = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
export function fitButtons() {
  for (const e of document.querySelectorAll('.tbtn:not(.dash), .dbtn, .mini-btn')) {
    e.style.setProperty('--k', '1');
    const cs = getComputedStyle(e), room = e.clientWidth * 0.84;
    if (!room || !mc) continue;
    mc.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const tw = mc.measureText(e.textContent.trim()).width;
    if (tw > room) e.style.setProperty('--k', (room / tw).toFixed(3));
  }
}
