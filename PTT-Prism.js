// ==UserScript==
// @name         PTT Prism｜PTT 網頁閱讀增強工具箱
// @namespace    urn:ptt-prism:userscript
// @version      0.9.3
// @description  PTT 網頁增強工具箱：推文樓層、媒體預覽、IP 國旗；支援 IPinfo Lite Token、IP 查詢連結及失敗重試。
// @homepageURL  https://github.com/jkgtw/PTT-Prism
// @supportURL   https://github.com/jkgtw/PTT-Prism/issues
// @icon         https://raw.githubusercontent.com/jkgtw/PTT-Prism/refs/heads/main/ptt-prism-icon192.png
// @updateURL    https://raw.githubusercontent.com/jkgtw/PTT-Prism/main/PTT-Prism.js
// @downloadURL  https://raw.githubusercontent.com/jkgtw/PTT-Prism/main/PTT-Prism.js
// @author       jkgtw（整合維護）、Lalong（原作）、eight04（PTT Imgur Fix）
// @match        https://www.ptt.cc/bbs/*
// @match        https://www.ptt.cc/man/*
// @match        https://www.ptt.cc/ask/over18*
// @match        https://term.ptt.cc/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM_registerMenuCommand
// @grant        GM.registerMenuCommand
// @connect      api.imgur.com
// @connect      i.imgur.com
// @connect      meee.com.tw
// @connect      api.ipinfo.io
// @connect      free.freeipapi.com
// @connect      ipwho.is
// ==/UserScript==

 (() => {
   'use strict';

   // =============================
   // PTT Prism 使用者設定（改完儲存並重新整理 PTT 即可生效）
   // true = 啟用，false = 停用；其他設定請依各項註解指定數值。
   // =============================
   const CONFIG = Object.freeze({
     // ── 基本介面與文章操作 ──

     // 進入 PTT 十八歲確認頁時，自動點選「我已滿十八歲」繼續瀏覽。
     autoConfirmOver18: true,

     // 頁面往下捲動時淡化上方導覽列；滑鼠移入時恢復顯示。
     fadeTopbarOnScroll: true,

     // 隱藏文章下方的導覽按鈕區塊（例如上一頁、下一頁）。
     hideBottomNavigation: true,

     // 隱藏頁面底部的 PTT 提示或公告文字。
     hideFooterNotice: true,

     // 取消文章中 .f0 低對比文字的隱藏效果，讓內容正常顯示。
     revealLowKeyText: true,

     // 點擊圖片時先收合成可再次展開的提示列。
     enableImageCollapse: true,

     // 文章頁若提供「自動更新推文」功能，載入時自動啟用。
     autoEnablePolling: false,

     // ── 圖片、影片與媒體預覽 ──

     // 在文章中直接顯示支援的圖片連結（含 Imgur、X/Twitter、meee 等）。
     embedImage: true,

     // 在文章中直接嵌入 MP4、WebM、Ogg 等影片連結。
     embedVideo: true,

     // 啟用 Imgur 相簿內容預覽；需要連線到 Imgur API。
     embedAlbum: true,

     // Imgur 相簿首次展開時最多載入幾張圖片；剩餘圖片可手動載入。
     albumMaxSize: 5,

     // Imgur 的 GIF／GIFV 優先使用 MP4 播放，以降低流量及記憶體使用。
     imgurVideo: true,

     // 自動為文章中的 YouTube 網址建立影片嵌入播放器。
     embedYoutube: true,

     // YouTube 嵌入播放器額外網址參數；不需要時留空，例如 'rel=0&start=30'。
     youtubeParameters: '',

     // 嘗試讀取 meee 網頁判斷圖片副檔名；關閉時直接逐一嘗試常見副檔名。
     meeeSniffExt: false,

     // 媒體接近可視範圍時才開始載入，降低長篇文章初次載入負擔。
     lazyLoad: true,

     // 嵌入媒體容器的最大寬度，可填百分比或 CSS 長度，例如 '100%'、'960px'。
     maxWidth: '100%',

     // 嵌入圖片／影片的最大高度；'none' 表示不限制高度。
     maxHeight: 'none',

     // 允許保留 Referer 的網址正規表示式清單；其他圖片預設不傳送 Referer。
     refererWhitelist: ['^https://i\\.verb\\.tw/'],

     // 刪除 PTT 原生的 .richcontent 媒體預覽，避免與本腳本產生重複內容。
     replaceNativeEmbeds: true,

     // 嘗試攔截 Imgur 自動嵌入腳本；Firefox 支援較佳，其他瀏覽器僅盡力處理。
     blockImgurEmbedScript: true,

     // Imgur MP4 一般載入失敗時，改用跨網域請求取得 Blob 再重試。
     imgurVideoBlobFallback: true,

     // 在 term.ptt.cc 輕鬆閱讀模式中啟用本腳本的媒體嵌入功能。
     enableTermEmbeds: true,

     // ── IP 國家旗幟（僅 www.ptt.cc 文章頁） ──

     // 在發文 IP 與推文 IP 旁顯示地理位置所屬國家的 Emoji 旗幟。
     showIPFlags: true,

     // IP 文字是否可點擊並在新分頁開啟 IPinfo 查詢頁；不需要 Token。
     ipFlagLinkEnabled: true,

     // IPinfo Lite API Token（選填）；留空使用 Free IP API，也可從腳本管理器選單安全設定，勿上傳真實 Token 至 GitHub。
     ipInfoToken: '',

     // IPinfo Lite 兩次查詢啟動的最短間隔（毫秒）；Lite 無免費方案的每日／每月總量限制。
     ipInfoRequestIntervalMs: 70,

     // 國旗插入位置：'after' 顯示在 IP 右側，'before' 顯示在 IP 左側。
     ipFlagPosition: 'after',

     // IP 國家查詢結果保留天數；延長快取可以減少重複查詢（預設 30 天）。
     ipFlagCacheDays: 30,

     // IP 查詢快取最多保存幾組不同 IP，超過時刪除最舊紀錄。
     ipFlagMaxCacheEntries: 3000,

     // 兩次「開始查詢」的最短間隔，單位毫秒；仍受下列每 10 秒／每分鐘限額約束。
     ipFlagRequestIntervalMs: 150,

     // 同時最多執行幾個 IP 查詢；可加速高延遲連線，建議 3～4。
     ipFlagMaxConcurrent: 4,

     // 每 10 秒最多啟動幾次主要 IP 查詢；免費 API 官方上限 10，預設保守值 8。
     ipFlagMaxRequestsPer10Seconds: 8,

     // 每 60 秒最多啟動幾次主要 IP 查詢；免費 API 官方上限 60，預設保守值 48。
     ipFlagMaxRequestsPerMinute: 48,

     // 往可視區域上下額外預先查詢的距離（像素）；越大越早顯示，但請求較多。
     ipFlagPrefetchDistancePx: 2200,

     // 是否提前查詢整篇文章的全部公開 IP；預設關閉，避免無謂請求與耗盡免費額度。
     ipFlagPrefetchAll: false,

     // Free IP API 連線失敗時是否使用 ipwho.is 備援；HTTP 403／429 不切換。
     ipFlagFallback: true,

     // 當國旗顯示 🌐 查詢失敗時，允許點一下圖示重新排入查詢佇列（仍遵守必要的限流）。
     ipFlagRetryOnClick: true
   });

   const gmRequest = typeof GM_xmlhttpRequest === 'function'
     ? GM_xmlhttpRequest
     : (typeof GM !== 'undefined' && typeof GM.xmlHttpRequest === 'function'
       ? GM.xmlHttpRequest : null);

   // Firefox 支援 beforescriptexecute。其他瀏覽器以 DOM 清理作為後備。
   function isImgurEmbedScript(script) {
     if (!script?.src) return false;
     try {
       const url = new URL(script.src, location.href);
       return /(^|\.)imgur\.com$/i.test(url.hostname) && /\/embed(?:\.[^/]*)?\.js$|\/embed\.js$/i.test(url.pathname);
     } catch { return false; }
   }
   if (CONFIG.blockImgurEmbedScript) {
     document.addEventListener('beforescriptexecute', event => {
       if (isImgurEmbedScript(event.target)) event.preventDefault();
     }, true);
   }

   if (document.readyState === 'loading') {
     document.addEventListener('DOMContentLoaded', start, { once: true });
   } else {
     start();
   }

   function start() {
     if (location.pathname.startsWith('/ask/over18')) {
       if (CONFIG.autoConfirmOver18) {
         document.querySelector(
           'form[action*="/ask/over18"] button[name="yes"], ' +
           'form[action*="/ask/over18"] input[name="yes"], ' +
           'form[action*="/ask/over18"] .btn-yes'
         )?.click();
       }
       return;
     }

     const onTerm = location.hostname === 'term.ptt.cc';
     const main = onTerm ? document.body : document.querySelector('#main-content');
     if (!main || document.documentElement.dataset.pttlcModern === '1') return;
     document.documentElement.dataset.pttlcModern = '1';

     const boardMatch = location.pathname.match(/^\/(?:bbs|man)\/([^/]+)\//);
     const board = boardMatch ? decodeURIComponent(boardMatch[1]) : '';
     let authorId = '';
     let selectedId = null;
     let idToRows = new Map();
     let refreshQueued = false;
     let mediaQueued = false;
     let lastPush = null;
     let floorCount = 0;
     let typeCounts = { '推': 0, '噓': 0, '→': 0 };
     let postmark = null;
     let indexed = false;
     let forceRebuild = false;
     const mediaInsertionPoints = new WeakMap();

     const style = document.createElement('style');
     style.id = 'pttlc-modern-style';
     style.textContent = `
       /* 不覆寫 Imgur 或其他文章超連結的顏色。 */
       #main-content .push { position: relative; }
       #main-content .pttlc-floor {
         position: absolute; right: calc(100% + .55em); top: 0;
         width: 5.5em; text-align: right; display: inline-block;
         color: #999; font-size: .85em; line-height: inherit;
         font-variant-numeric: tabular-nums; white-space: nowrap;
         pointer-events: none; user-select: none;
       }
       #main-content .pttlc-floor::before { content: attr(data-floor); }
       #main-content .push:hover > .pttlc-floor {
         background: #292929; color: #fff; border-radius: 4px; text-align: center;
       }
       #main-content .push:hover > .pttlc-floor::before { content: attr(data-detail); }
       #main-content .push.pttlc-op { background-color: #143623 !important; }
       #main-content .push.pttlc-selected { background-color: #18366c !important; }
       #main-content .push-userid.pttlc-id,
       #main-content .pttlc-author, #main-content .pttlc-title { cursor: pointer; }
       #main-content .pttlc-id:hover, #main-content .pttlc-author:hover,
       #main-content .pttlc-title:hover { text-decoration: underline; }
       #main-content .pttlc-id:focus-visible,
       #main-content .pttlc-author:focus-visible,
       #main-content .pttlc-title:focus-visible {
         outline: 2px solid #9bbcff; outline-offset: 2px;
       }
       #topbar-container.pttlc-scrolled { opacity: .06; transition: opacity .2s ease; }
       #topbar-container.pttlc-scrolled:hover,
       #topbar-container.pttlc-scrolled:focus-within { opacity: 1; }
       .pttlc-dropdown {
         position: fixed; z-index: 2147483646;
         max-width: min(90vw, 22rem); padding: 5px;
         border: 1px solid #777; border-radius: 8px;
         background: #252525; box-shadow: 0 5px 18px #0009;
         font-size: 14px; line-height: 1.4;
       }
       .pttlc-dropdown[hidden] { display: none !important; }
       .pttlc-dropdown a {
         display: block; padding: 8px 11px; border-radius: 5px;
         color: #e7e7e7; text-decoration: none; overflow-wrap: anywhere;
       }
       .pttlc-dropdown a:hover,
       .pttlc-dropdown a:focus-visible { background: #415e99; color: #fff; }
       #main-content .pttlc-image-hidden, .pttlc-media .pttlc-image-hidden {
         display: none !important;
       }
       #main-content .pttlc-image-placeholder, .pttlc-media .pttlc-image-placeholder {
         display: block; max-width: min(100%, 720px); padding: 6px 10px;
         border: 1px solid #666; border-radius: 5px;
         color: #ccc; background: #252525; text-align: left;
         cursor: pointer; font: inherit; overflow: hidden;
         text-overflow: ellipsis; white-space: nowrap;
       }
       #main-content .pttlc-image-placeholder:hover,
       .pttlc-media .pttlc-image-placeholder:hover { background: #383838; }
       .pttlc-media {
         display: block; box-sizing: border-box;
         max-width: ${CONFIG.maxWidth}; max-height: none;
         margin: 8px 0 10px; clear: both;
       }
       .pttlc-media img, .pttlc-media video {
         display: block; max-width: 100%; max-height: ${CONFIG.maxHeight};
         width: auto; height: auto;
       }
       .pttlc-media iframe {
         display: block; width: 100%; height: 100%; border: 0;
       }
       .pttlc-media .pttlc-youtube {
         width: min(100%, 960px); aspect-ratio: 16 / 9;
       }
       .pttlc-media .pttlc-status { color: #999; font-size: 13px; padding: 6px 0; }
       .pttlc-media button.pttlc-load-more {
         color: #eee; background: #333; border: 1px solid #666;
         padding: 6px 10px; border-radius: 4px; cursor: pointer;
       }
       .pttlc-media .pttlc-album-item { margin: 7px 0; }
       .pttlc-media[data-pending="1"] { min-height: 44px; }
       .pttlc-media[data-pending="1"]::before { content: '▣ 媒體等待載入'; color: #777; font-size: 12px; }
       #main-content .pttlc-ip-link {
         color: inherit; text-decoration: none;
         border-bottom: 1px dotted #888;
       }
       #main-content .pttlc-ip-link:hover,
       #main-content .pttlc-ip-link:focus-visible {
         color: #9ccfff; text-decoration: underline;
       }
       #main-content .pttlc-ipflag {
          display: inline-block; margin: 0 .28em;
          line-height: 1; vertical-align: baseline;
          font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif;
          font-size: 1em; white-space: nowrap;
          cursor: help; user-select: none;
        }
        #main-content .pttlc-ipflag[data-pttlc-ipflag-state="error"] {
          cursor: pointer; border-radius: 3px; outline-offset: 2px;
        }
        #main-content .pttlc-ipflag[data-pttlc-ipflag-state="error"]:hover,
        #main-content .pttlc-ipflag[data-pttlc-ipflag-state="error"]:focus-visible {
          outline: 1px solid #aaa; background: #383838;
        }
        @media (max-width: 680px) {
         #main-content .pttlc-floor {
           position: static; width: auto; min-width: 3em;
           margin-right: .5em; text-align: right; vertical-align: baseline;
         }
       }
     `;
     (document.head || document.documentElement).append(style);

     // 媒體預覽的 lazy loader：只對預覽容器做觀察，避免監控每一張圖片。
     const lazyObserver = CONFIG.lazyLoad && 'IntersectionObserver' in window
       ? new IntersectionObserver(entries => {
           for (const entry of entries) {
             if (!entry.isIntersecting) continue;
             lazyObserver.unobserve(entry.target);
             if (entry.target.isConnected && entry.target._pttlcRender) {
               entry.target._pttlcRender();
               delete entry.target._pttlcRender;
             }
           }
         }, { rootMargin: '300px 0px' }) : null;

     function requestCrossOrigin(url, responseType = 'json', options = {}) {
       // Authorization 透過 Header 傳送，避免 Token 出現在 URL、記錄或連結中。
       function makeHTTPError(status, retryAfter) {
         const err = new Error(`HTTP ${status}`);
         err.status = status;
         const parsed = parseRetryAfter(retryAfter);
         if (parsed !== null) err.retryAfterMs = parsed;
         return err;
       }
       function parseRetryAfter(value) {
         if (!value) return null;
         const raw = String(value).trim();
         const seconds = Number(raw);
         if (Number.isFinite(seconds) && seconds >= 0) return Math.min(600000, seconds * 1000);
         const date = Date.parse(raw);
         return Number.isFinite(date) ? Math.min(600000, Math.max(0, date - Date.now())) : null;
       }
       if (gmRequest) {
         return new Promise((resolve, reject) => {
           gmRequest({
             method: 'GET', url, responseType, timeout: 20000,
             headers: options.headers || {},
             onload: response => {
               if (response.status < 200 || response.status >= 300) {
                 const retryAfter = String(response.responseHeaders || '').match(/^retry-after:\s*(.+)$/im)?.[1];
                 reject(makeHTTPError(response.status, retryAfter));
               } else {
                 resolve(response.response);
               }
             },
             onerror: () => reject(new Error('跨網域請求失敗')),
             ontimeout: () => reject(new Error('跨網域請求逾時'))
           });
         });
       }
       return fetch(url, {
         credentials: 'omit', referrerPolicy: 'no-referrer', headers: options.headers || {}
       }).then(response => {
         if (!response.ok) throw makeHTTPError(response.status, response.headers.get('retry-after'));
         return responseType === 'blob' ? response.blob() :
           responseType === 'text' ? response.text() : response.json();
       });
     }

     // ======== IP 國旗模組：只插入獨立 span，不覆寫 PTT 的 IP 與日期 ========
     function setupIPFlags() {
       // 延續 v0.9 快取鍵，讓舊版已查詢的 IP 直接沿用。
       const STORAGE_KEY = 'pttlc-ipflags-cache-v1';
       const TOKEN_STORAGE_KEY = 'ptt-prism-ipinfo-token-v1';
       let ipInfoToken = String(CONFIG.ipInfoToken || '').trim();
       const CACHE_TTL = Math.max(1, CONFIG.ipFlagCacheDays) * 86400000;
       const CACHE_LIMIT = Math.max(1, CONFIG.ipFlagMaxCacheEntries);
       const MAX_CONCURRENT = Math.max(1, Math.min(8, CONFIG.ipFlagMaxConcurrent));
       const MAX_PER_10S = Math.max(1, Math.min(10, CONFIG.ipFlagMaxRequestsPer10Seconds));
       const MAX_PER_MIN = Math.max(1, Math.min(60, CONFIG.ipFlagMaxRequestsPerMinute));
       const FREE_MIN_INTERVAL = Math.max(0, CONFIG.ipFlagRequestIntervalMs);
       const LITE_MIN_INTERVAL = Math.max(0, CONFIG.ipInfoRequestIntervalMs);
       const PREFETCH_DISTANCE = Math.max(0, CONFIG.ipFlagPrefetchDistancePx);
       const cache = new Map();
       const badgesByIP = new Map();
       const queued = new Set();
       const manualQueue = new Set(); // 點擊失敗圖示後優先重試；不繞過服務端 Retry-After。
       const activeIPs = new Set();
       const requestTimes = []; // 滑動視窗：限制 10 秒及 60 秒內的實際發送次數
       const nameFormatter = typeof Intl.DisplayNames === 'function'
         ? new Intl.DisplayNames(['zh-TW'], { type: 'region' }) : null;
       let cacheReady = false;
       let saveTimer = null;
       let pumpTimer = null;
       let pumpTimerAt = Infinity;
       let activeCount = 0;
       let nextRequestTime = 0;
       let cooldownUntil = 0;
       let hardCooldownUntil = 0; // 服務端明確指定的 Retry-After，手動重試也不能繞過。

       function getStoredValue(key) {
         try {
           if (typeof GM_getValue === 'function') return Promise.resolve(GM_getValue(key, ''));
           if (typeof GM !== 'undefined' && typeof GM.getValue === 'function') {
             return Promise.resolve(GM.getValue(key, ''));
           }
         } catch (err) { console.warn('[PTT Prism / IP] 快取讀取失敗', err); }
         return Promise.resolve('');
       }

       function setStoredValue(key, value) {
         try {
           if (typeof GM_setValue === 'function') return Promise.resolve(GM_setValue(key, value));
           if (typeof GM !== 'undefined' && typeof GM.setValue === 'function') {
             return Promise.resolve(GM.setValue(key, value));
           }
         } catch (err) { console.warn('[PTT Prism / IP] 快取寫入失敗', err); }
         return Promise.resolve();
       }

       // Token 也能透過腳本選單設定：保存在本機 Userscript 儲存空間，更新腳本不會遺失。
       const registerMenu = typeof GM_registerMenuCommand === 'function'
         ? GM_registerMenuCommand
         : (typeof GM !== 'undefined' && typeof GM.registerMenuCommand === 'function'
           ? GM.registerMenuCommand : null);
       if (registerMenu) {
         registerMenu('PTT Prism：設定／清除 IPinfo Lite Token', async () => {
           const answer = window.prompt(
             '輸入 IPinfo Lite Token（只儲存在本機腳本管理器）。\n留空並確定可清除；取消則不變更。\n注意：若 CONFIG.ipInfoToken 另外有值，會改用 CONFIG 的值。',
             ''
           );
           if (answer === null) return;
           try {
             await setStoredValue(TOKEN_STORAGE_KEY, answer.trim());
             window.alert(answer.trim() ? 'IPinfo Token 已儲存，重新整理後使用 Lite API。' : '已清除儲存的 Token。');
             location.reload();
           } catch (err) {
             window.alert('IPinfo Token 儲存失敗：' + err.message);
           }
         });
       }

       function trimCache() {
         const now = Date.now();
         for (const [ip, entry] of cache) {
           if (!entry || !/^[A-Z]{2}$/.test(entry.cc) ||
               !Number.isFinite(entry.t) || now - entry.t > CACHE_TTL || entry.t > now) {
             cache.delete(ip);
           }
         }
         if (cache.size > CACHE_LIMIT) {
           const oldest = [...cache.entries()].sort((a, b) => a[1].t - b[1].t);
           for (const [ip] of oldest.slice(0, cache.size - CACHE_LIMIT)) cache.delete(ip);
         }
       }

       function writeCache() {
         if (saveTimer !== null) { clearTimeout(saveTimer); saveTimer = null; }
         trimCache();
         void setStoredValue(STORAGE_KEY, JSON.stringify(Object.fromEntries(cache))).catch(err => {
           console.warn('[PTT Prism / IP] 快取儲存失敗', err);
         });
       }

       function scheduleCacheSave() {
         if (saveTimer !== null) return;
         saveTimer = setTimeout(writeCache, 1200);
       }
       window.addEventListener('pagehide', () => {
         if (saveTimer !== null) writeCache();
       });

       function normalizeIP(raw) {
         const ip = raw.trim();
         if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
           const octets = ip.split('.').map(Number);
           if (octets.some(n => n > 255)) return null;
           const [a, b] = octets;
           // 私有、保留、回環、鏈路本地位址不送外部服務。
           if (a === 0 || a === 10 || a === 127 || a >= 224 ||
               (a === 100 && b >= 64 && b <= 127) ||
               (a === 169 && b === 254) ||
               (a === 172 && b >= 16 && b <= 31) ||
               (a === 192 && b === 168) ||
               (a === 198 && (b === 18 || b === 19))) return null;
           return ip;
         }
         if (!ip.includes(':')) return null;
         try {
           const host = new URL(`http://[${ip}]/`).hostname;
           if (!host.startsWith('[')) return null;
           const normalized = host.slice(1, -1).toLowerCase();
           if (normalized === '::' || normalized === '::1' ||
               normalized.startsWith('fc') || normalized.startsWith('fd') ||
               /^fe[89ab]/.test(normalized)) return null;
           return normalized;
         } catch { return null; }
       }

       function matchIP(text) {
         const re = /(?:\d{1,3}\.){3}\d{1,3}|(?:[0-9a-f]{0,4}:){2,}[0-9a-f:.]*/gi;
         for (const match of text.matchAll(re)) {
           const ip = normalizeIP(match[0]);
           if (ip) return { ip, start: match.index, end: match.index + match[0].length };
         }
         return null;
       }

       function emojiFlag(code) {
         return [...code].map(c => String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65)).join('');
       }

       function renderBadge(badge, ip, entry) {
         if (!badge.isConnected) return;
         const cc = entry.cc;
         const country = nameFormatter?.of(cc) || entry.name || cc;
         badge.textContent = emojiFlag(cc);
         const provider = entry.provider === 'ipinfo' ? 'IPinfo Lite' :
           entry.provider === 'freeipapi' ? 'Free IP API' :
           entry.provider === 'ipwho' ? 'ipwho.is' : '快取';
         const asn = entry.asn ? `\n網路：${entry.asn} ${entry.asName || ''}` : '';
         badge.title = `${country} (${cc})\nIP：${ip}${asn}\n來源：${provider}${entry.provider === 'ipinfo' ? '（https://ipinfo.io/）' : ''}\nIP 地理位置僅供參考`;
         badge.setAttribute('aria-label', `${country} IP：${ip}`);
         badge.dataset.pttlcIpflagReady = '1';
         badge.dataset.pttlcIpflagState = 'ready';
         badge.removeAttribute('role');
         badge.removeAttribute('tabindex');
       }

       function renderResult(ip, entry) {
         const badges = badgesByIP.get(ip);
         if (!badges) return;
         for (const badge of badges) {
           if (badge.isConnected) renderBadge(badge, ip, entry);
           else badges.delete(badge);
         }
       }

       function renderError(ip, err) {
         const badges = badgesByIP.get(ip);
         if (!badges) return;
         for (const badge of badges) {
           if (!badge.isConnected) continue;
           badge.textContent = '🌐';
           const reason = err.status === 429 ? 'HTTP 429（API 頻率限制）' : err.message;
           badge.title = `IP：${ip}\n國家查詢失敗：${reason}` +
             (CONFIG.ipFlagRetryOnClick ? '\n點擊 🌐 可手動重試一次（依限流規則等候）' : '');
           badge.setAttribute('aria-label', `IP：${ip} 查詢失敗；點擊可重試`);
           badge.dataset.pttlcIpflagState = 'error';
           if (CONFIG.ipFlagRetryOnClick) {
             badge.setAttribute('role', 'button');
             badge.tabIndex = 0;
           }
         }
       }

       // 將「目前畫面上的 IP」優先發送，不被之前排隊的遠處推文卡住。
       function distanceToViewport(ip) {
         const badges = badgesByIP.get(ip);
         if (!badges) return Infinity;
         let nearest = Infinity;
         for (const badge of badges) {
           if (!badge.isConnected) { badges.delete(badge); continue; }
           const rect = badge.getBoundingClientRect();
           const distance = rect.bottom < 0 ? -rect.bottom :
             rect.top > window.innerHeight ? rect.top - window.innerHeight : 0;
           if (distance < nearest) nearest = distance;
           if (nearest === 0) break;
         }
         return nearest;
       }

       let rankedIPs = [];
       let nextRank = 0;
       let rankingDirty = true;
       function invalidateRanking() {
         rankingDirty = true;
       }
       window.addEventListener('scroll', invalidateRanking, { passive: true, capture: true });
       window.addEventListener('resize', invalidateRanking);
       main.addEventListener('load', invalidateRanking, true);
       if (typeof ResizeObserver === 'function') {
         new ResizeObserver(invalidateRanking).observe(main);
       }

       function pickNextIP() {
         for (const ip of manualQueue) {
           manualQueue.delete(ip);
           if (queued.delete(ip)) return ip;
         }
         if (rankingDirty) {
           const entries = [];
           for (const ip of queued) {
             const distance = distanceToViewport(ip);
             if (distance === Infinity) queued.delete(ip);
             else entries.push({ ip, distance });
           }
           rankedIPs = entries.sort((a, b) => a.distance - b.distance);
           nextRank = 0;
           rankingDirty = false;
         }
         while (nextRank < rankedIPs.length) {
           const { ip } = rankedIPs[nextRank++];
           if (!queued.delete(ip)) continue;
           if (Array.from(badgesByIP.get(ip) || []).some(badge => badge.isConnected)) return ip;
         }
         return null;
       }

       function schedulePump(delayMs = 0) {
         if (!queued.size) return;
         const wait = Math.max(0, Math.ceil(delayMs));
         const due = Date.now() + wait;
         if (pumpTimer !== null && pumpTimerAt <= due) return;
         if (pumpTimer !== null) clearTimeout(pumpTimer);
         pumpTimerAt = due;
         pumpTimer = setTimeout(() => {
           pumpTimer = null;
           pumpTimerAt = Infinity;
           pump();
         }, wait);
       }

       function enqueue(ip, manual = false) {
         const entry = cache.get(ip);
         if (entry) { renderResult(ip, entry); return; }
         if (activeIPs.has(ip)) return;
         if (manual) manualQueue.add(ip);
         if (!queued.has(ip)) invalidateRanking();
         queued.add(ip);
         schedulePump();
       }

       function retryIP(ip) {
         if (!CONFIG.ipFlagRetryOnClick || cache.has(ip) || queued.has(ip) || activeIPs.has(ip)) return;
         for (const badge of badgesByIP.get(ip) || []) {
           if (!badge.isConnected) continue;
           badge.dataset.pttlcIpflagState = 'waiting';
           badge.textContent = '⏳';
           badge.title = `IP：${ip}\n已排入重試佇列，等待允許發送…`;
           badge.removeAttribute('role');
           badge.removeAttribute('tabindex');
         }
         enqueue(ip, true);
       }

       // 只對接近可視區域的國旗發送請求；可在設定中改成全文預先查詢。
       const visibleObserver = 'IntersectionObserver' in window
         ? new IntersectionObserver(entries => {
             for (const entry of entries) {
               if (!entry.isIntersecting) continue;
               visibleObserver.unobserve(entry.target);
               const ip = entry.target.dataset.pttlcFlagIp;
               if (ip) enqueue(ip);
             }
           }, { rootMargin: `${PREFETCH_DISTANCE}px 0px` }) : null;

       async function queryGeo(ip) {
         if (ipInfoToken) {
           // Lite 免費查詢使用 Bearer Token；絕不加入查詢 URL。
           const data = await requestCrossOrigin(
             `https://api.ipinfo.io/lite/${encodeURIComponent(ip)}`,
             'json', { headers: { Authorization: `Bearer ${ipInfoToken}` } }
           );
           const obj = typeof data === 'string' ? JSON.parse(data) : data;
           const cc = String(obj?.country_code || '').toUpperCase();
           if (!/^[A-Z]{2}$/.test(cc)) throw new Error('IPinfo Lite 未回傳有效國家代碼，請確認 Token 已啟用 Lite');
           return {
             cc, name: String(obj.country || cc), provider: 'ipinfo',
             asn: String(obj.asn || ''), asName: String(obj.as_name || ''), t: Date.now()
           };
         }
         try {
           const data = await requestCrossOrigin(
             `https://free.freeipapi.com/api/v1/json/${encodeURIComponent(ip)}`, 'json'
           );
           const obj = typeof data === 'string' ? JSON.parse(data) : data;
           const cc = String(obj?.countryCode || '').toUpperCase();
           if (!/^[A-Z]{2}$/.test(cc)) throw new Error('主要服務未回傳有效國家代碼');
           return { cc, name: String(obj.countryName || cc), provider: 'freeipapi', t: Date.now() };
         } catch (err) {
           // 403／429 代表無權限或限流，不用另一個服務繞過配額。
           if (!CONFIG.ipFlagFallback || /HTTP (?:429|403)\b/.test(err.message)) throw err;
           const data = await requestCrossOrigin(`https://ipwho.is/${encodeURIComponent(ip)}`, 'json');
           const obj = typeof data === 'string' ? JSON.parse(data) : data;
           if (obj?.success === false) throw new Error(obj.message || '備援服務無查詢結果');
           const cc = String(obj?.country_code || '').toUpperCase();
           if (!/^[A-Z]{2}$/.test(cc)) throw new Error('備援服務未回傳有效國家代碼');
           return { cc, name: String(obj.country || cc), provider: 'ipwho', t: Date.now() };
         }
       }

       function pruneRequestTimes(now) {
         while (requestTimes.length && now - requestTimes[0] >= 60000) requestTimes.shift();
       }

       function getRateLimitWait(now, isManual = false) {
         // IPinfo Lite 不適用 Free IP API 的額度；僅保留合理間隔與同時連線數。
         if (ipInfoToken) return Math.max(0, hardCooldownUntil - now, cooldownUntil - now, nextRequestTime - now);
         pruneRequestTimes(now);
         const last10 = requestTimes.filter(t => now - t < 10000);
         // 只有沒有 Retry-After 的手動重試可略過「本地預設冷卻」，仍受實際滑動速率限制。
         let wait = Math.max(0, (isManual ? hardCooldownUntil : cooldownUntil) - now, nextRequestTime - now);
         if (last10.length >= MAX_PER_10S) {
           wait = Math.max(wait, last10[0] + 10000 - now + 60);
         }
         if (requestTimes.length >= MAX_PER_MIN) {
           wait = Math.max(wait, requestTimes[0] + 60000 - now + 60);
         }
         return wait;
       }

       function beginRequest(ip) {
         activeIPs.add(ip);
         activeCount++;
         void queryGeo(ip).then(entry => {
           cache.set(ip, entry);
           trimCache();
           renderResult(ip, entry);
           scheduleCacheSave();
         }).catch(err => {
           if (err.status === 429) {
             const delay = err.retryAfterMs ?? (ipInfoToken ? 10000 : 30000);
             cooldownUntil = Math.max(cooldownUntil, Date.now() + delay);
             if (err.retryAfterMs != null) {
               hardCooldownUntil = Math.max(hardCooldownUntil, Date.now() + delay);
             }
           }
           renderError(ip, err);
           console.warn('[PTT Prism / IP] IP 查詢失敗', ip, err);
         }).finally(() => {
           activeIPs.delete(ip);
           activeCount--;
           schedulePump();
         });
       }

       // 不再等上一筆 API 回覆：最多四筆並行，另以滑動時間窗限制總發送數。
       function pump() {
         while (queued.size && activeCount < MAX_CONCURRENT) {
           const now = Date.now();
           const delay = getRateLimitWait(now, manualQueue.size > 0);
           if (delay > 0) { schedulePump(delay); return; }
           const ip = pickNextIP();
           if (!ip) return;
           if (cache.has(ip)) { renderResult(ip, cache.get(ip)); continue; }
           if (activeIPs.has(ip)) continue;
           if (!ipInfoToken) requestTimes.push(now);
           nextRequestTime = now + (ipInfoToken ? LITE_MIN_INTERVAL : FREE_MIN_INTERVAL);
           beginRequest(ip);
         }
       }

       function attachFlag(container) {
         if (container.dataset.pttlcFlagChecked === '1') return;
         container.dataset.pttlcFlagChecked = '1';
         const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
         let textNode;
         while ((textNode = walker.nextNode())) {
           if (textNode.parentElement?.closest('.pttlc-ipflag, a')) continue;
           const found = matchIP(textNode.nodeValue || '');
           if (!found) continue;
           // 只將原文字中的 IP 部分包成超連結；保留 PTT 原始日期與推文排版。
           const range = document.createRange();
           range.setStart(textNode, found.start);
           range.setEnd(textNode, found.end);
           const anchor = document.createElement(CONFIG.ipFlagLinkEnabled ? 'a' : 'span');
           if (CONFIG.ipFlagLinkEnabled) {
             anchor.className = 'pttlc-ip-link';
             anchor.href = `https://ipinfo.io/${encodeURIComponent(found.ip)}`;
             anchor.target = '_blank';
             anchor.rel = 'noopener noreferrer';
             anchor.referrerPolicy = 'no-referrer';
             anchor.title = `在 IPinfo 開啟 ${found.ip} 的詳細資訊`;
           }
           range.surroundContents(anchor);
           const badge = document.createElement('span');
           badge.className = 'pttlc-ipflag';
           badge.dataset.pttlcFlagIp = found.ip;
           badge.dataset.pttlcIpflagState = 'loading';
           badge.textContent = '🌐';
           badge.title = `IP：${found.ip}\n正在查詢國家…`;
           badge.setAttribute('aria-label', `正在查詢 IP：${found.ip}`);
           badge.addEventListener('click', event => {
             event.stopPropagation();
             if (badge.dataset.pttlcIpflagState === 'error') retryIP(found.ip);
           });
           badge.addEventListener('keydown', event => {
             if ((event.key === 'Enter' || event.key === ' ') && badge.dataset.pttlcIpflagState === 'error') {
               event.preventDefault(); event.stopPropagation(); retryIP(found.ip);
             }
           });
           if (CONFIG.ipFlagPosition === 'before') anchor.before(badge);
           else anchor.after(badge);
           if (!badgesByIP.has(found.ip)) badgesByIP.set(found.ip, new Set());
           badgesByIP.get(found.ip).add(badge);
           invalidateRanking();
           if (cache.has(found.ip)) renderBadge(badge, found.ip, cache.get(found.ip));
           else if (CONFIG.ipFlagPrefetchAll || !visibleObserver) enqueue(found.ip);
           else visibleObserver.observe(badge);
           break;
         }
       }

       function scanIPFlags() {
         if (!cacheReady || !main.isConnected) return;
         for (const node of main.querySelectorAll('.f2:not([data-pttlc-flag-checked])')) {
           const txt = node.textContent || '';
           if (/^\s*※\s*發信站\s*[:：]/.test(txt) && /來自\s*[:：]/.test(txt)) attachFlag(node);
         }
         for (const node of main.querySelectorAll('.push-ipdatetime:not([data-pttlc-flag-checked])')) {
           attachFlag(node);
         }
       }

       void Promise.all([getStoredValue(STORAGE_KEY), getStoredValue(TOKEN_STORAGE_KEY)])
         .then(([stored, storedToken]) => {
           // 透過腳本選單儲存的 Token 優先，沒有時才使用 CONFIG.ipInfoToken。
           if (typeof storedToken === 'string' && storedToken.trim()) ipInfoToken = storedToken.trim();
           let data = {};
           try { data = typeof stored === 'string' ? JSON.parse(stored || '{}') : (stored || {}); }
           catch { data = {}; }
           if (data && typeof data === 'object' && !Array.isArray(data)) {
             for (const [ip, entry] of Object.entries(data)) cache.set(ip, entry);
           }
           trimCache();
         }).catch(err => {
           console.warn('[PTT Prism / IP] 讀取快取或使用者設定失敗', err);
         }).finally(() => {
           cacheReady = true;
           scanIPFlags();
         });
       return scanIPFlags;
     }

     function parseMediaURL(input) {
       let url;
       try { url = new URL(input, location.href); } catch { return null; }
       if (!['https:', 'http:'].includes(url.protocol)) return null;
       const host = url.hostname.toLowerCase();
       const path = url.pathname;
       let match;

       if (['imgur.com', 'www.imgur.com', 'm.imgur.com', 'i.imgur.com'].includes(host)) {
         match = path.match(/^\/(?:a|gallery)\/([a-z0-9]{2,})(?:\/|$)/i);
         if (match) return CONFIG.embedAlbum ? { type: 'album', id: match[1] } : null;
         match = path.match(/^\/([a-z0-9]{2,})(\.(?:jpg|jpeg|png|gif|gifv|webp|mp4))?(?:\/|$)/i);
         if (match && CONFIG.embedImage) {
           const ext = (match[2] || '.jpg').toLowerCase();
           const isMp4 = ext === '.mp4' || ((ext === '.gif' || ext === '.gifv') && CONFIG.imgurVideo);
           const finalExt = isMp4 ? '.mp4' : (ext === '.gifv' ? '.gif' : ext);
           return { type: isMp4 ? 'imgur-video' : 'image', url: `https://i.imgur.com/${match[1]}${finalExt}` };
         }
         return null;
       }

       if (host === 'pbs.twimg.com') {
         match = path.match(/^\/media\/([a-z0-9_-]+)(?:\.(jpg|jpeg|png|webp))?/i);
         if (match && CONFIG.embedImage) {
           const fmt = (url.searchParams.get('format') || match[2] || 'jpg').toLowerCase();
           const format = fmt === 'webp' ? 'jpg' : fmt;
           const stem = `https://pbs.twimg.com/media/${match[1]}`;
           return { type: 'image', candidates: [
             `${stem}?format=${format}&name=orig`,
             `${stem}?format=${format}&name=large`,
             `${stem}.${format}:orig`,
             url.href
           ] };
         }
       }

       if (host === 'meee.com.tw' || host === 'www.meee.com.tw' || host === 'i.meee.com.tw') {
         match = path.match(/^\/([a-z0-9_-]+)(\.(?:jpg|jpeg|png|gif))?/i);
         if (match && CONFIG.embedImage) {
           const extensions = [...new Set([match[2], '.jpg', '.jpeg', '.png', '.gif'].filter(Boolean))];
           return { type: 'meee', id: match[1], extensions };
         }
       }

       if (CONFIG.embedYoutube && (host === 'youtube.com' || host === 'www.youtube.com' ||
           host === 'm.youtube.com' || host === 'youtu.be' || host === 'www.youtube-nocookie.com')) {
         let id = '';
         if (host === 'youtu.be') id = path.slice(1).split('/')[0];
         else if (path === '/watch') id = url.searchParams.get('v') || '';
         else if (/^\/(shorts|live|embed)\//.test(path)) id = path.split('/')[2] || '';
         if (/^[\w-]{11}$/.test(id)) return { type: 'youtube', id, source: url };
       }

       if (CONFIG.embedImage && /\.(?:jpg|jpeg|png|gif|webp|apng|avif|jfif|pjpeg|pjp|svg)$/i.test(path)) {
         return { type: 'image', url: url.href };
       }
       if (CONFIG.embedVideo && /\.(?:mp4|webm|ogg)$/i.test(path)) {
         return { type: 'video', url: url.href };
       }
       return null;
     }

     function allowReferer(url) {
       return CONFIG.refererWhitelist.some(expr => {
         try { return new RegExp(expr).test(url); } catch { return false; }
       });
     }

     function createImage(candidates) {
       const list = [...new Set(candidates)];
       const img = document.createElement('img');
       img.alt = '文章圖片';
       img.decoding = 'async';
       img.loading = 'lazy';
       let index = 0;
       const loadNext = () => {
         if (index >= list.length) {
           img.alt = '圖片無法載入（可點原始連結）';
           img.title = `載入失敗：${list.join('、')}`;
           return;
         }
         const src = list[index++];
         if (!allowReferer(src)) img.referrerPolicy = 'no-referrer';
         else img.removeAttribute('referrerpolicy');
         img.src = src;
       };
       img.addEventListener('error', loadNext);
       loadNext();
       return img;
     }

     function createVideo(info) {
       const video = document.createElement('video');
       video.controls = true;
       video.preload = 'metadata';
       video.playsInline = true;
       video.src = info.url;
       if (info.type === 'imgur-video') {
         video.loop = true;
         video.muted = true;
         // 預設不強制自動播放，避免 Safari 的播放政策阻擋。
         if (CONFIG.imgurVideoBlobFallback) {
           video.addEventListener('error', async () => {
             if (video.dataset.pttlcRetried) return;
             video.dataset.pttlcRetried = '1';
             try {
               const blob = await requestCrossOrigin(info.url, 'blob');
               if (!video.isConnected) return;
               const objectURL = URL.createObjectURL(blob);
               video.src = objectURL;
               window.addEventListener('pagehide', () => URL.revokeObjectURL(objectURL), { once: true });
             } catch (err) { console.warn('[PTT Prism] Imgur MP4 載入失敗', err); }
           });
         }
       }
       return video;
     }

     function createYouTubeEmbed(info) {
       const url = new URL(`https://www.youtube-nocookie.com/embed/${info.id}`);
       for (const [key, value] of info.source.searchParams) {
         if (['v', 'feature', 'si'].includes(key)) continue;
         if (key === 't') url.searchParams.set('start', value);
         else url.searchParams.set(key, value);
       }
       for (const [key, value] of new URLSearchParams(CONFIG.youtubeParameters)) {
         url.searchParams.set(key, value);
       }
       const wrap = document.createElement('div');
       wrap.className = 'pttlc-youtube';
       const iframe = document.createElement('iframe');
       iframe.src = url.href;
       iframe.loading = 'lazy';
       iframe.referrerPolicy = 'strict-origin-when-cross-origin';
       iframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
       iframe.allowFullscreen = true;
       iframe.title = 'YouTube 影片';
       wrap.append(iframe);
       return wrap;
     }

     async function createMeeeMedia(container, info) {
       let exts = info.extensions;
       if (CONFIG.meeeSniffExt) {
         try {
           const html = await requestCrossOrigin(`https://meee.com.tw/${info.id}`, 'text');
           const match = String(html).match(new RegExp(`${info.id}\\.(jpg|jpeg|png|gif)`, 'i'));
           if (match) exts = [...new Set([`.${match[1].toLowerCase()}`, ...exts])];
         } catch (err) { console.warn('[PTT Prism] meee 查詢失敗，改用副檔名嘗試', err); }
       }
       if (!container.isConnected) return;
       container.append(createImage(exts.map(ext => `https://i.meee.com.tw/${info.id}${ext}`)));
     }

     async function createAlbumMedia(container, info) {
       const status = document.createElement('div');
       status.className = 'pttlc-status';
       status.textContent = '正在取得 Imgur 相簿…';
       container.append(status);
       try {
         // 端點與 client_id 沿用 MIT 授權的 PTT Imgur Fix 0.10.6。
         const apiUrl = `https://api.imgur.com/post/v1/albums/${info.id}?client_id=546c25a59c58ad7&include=media`;
         const result = await requestCrossOrigin(apiUrl, 'json');
         const parsed = typeof result === 'string' ? JSON.parse(result) : result;
         const media = Array.isArray(parsed?.media) ? parsed.media : [];
         if (!media.length) throw new Error('相簿沒有可讀取的媒體');
         if (!container.isConnected) return;
         status.remove();
         let index = 0;
         function appendItems(count) {
           let remaining = count;
           while (index < media.length && remaining > 0) {
             const itemUrl = media[index++]?.url;
             remaining--;
             if (typeof itemUrl !== 'string') continue;
             const itemInfo = parseMediaURL(itemUrl);
             if (!itemInfo || itemInfo.type === 'album') continue;
             const item = createMedia(itemInfo);
             item.classList.add('pttlc-album-item');
             container.append(item);
           }
         }
         appendItems(Math.max(1, CONFIG.albumMaxSize));
         if (index < media.length) {
           const button = document.createElement('button');
           button.type = 'button';
           button.className = 'pttlc-load-more';
           button.addEventListener('click', () => {
             button.remove();
             appendItems(media.length - index);
           });
           button.textContent = `載入其餘 ${media.length - index} 個相簿媒體`;
           container.append(button);
         }
       } catch (err) {
         status.textContent = `Imgur 相簿無法預覽：${err.message}（原網址仍可點擊）`;
       }
     }

     function createMedia(info) {
       const container = document.createElement('div');
       container.className = 'pttlc-media';
       container.dataset.pending = '1';
       const render = () => {
         delete container.dataset.pending;
         switch (info.type) {
           case 'image': container.append(createImage(info.candidates || [info.url])); break;
           case 'imgur-video':
           case 'video': container.append(createVideo(info)); break;
           case 'youtube': container.append(createYouTubeEmbed(info)); break;
           case 'meee': void createMeeeMedia(container, info); break;
           case 'album': void createAlbumMedia(container, info); break;
         }
       };
       if (lazyObserver) {
         container._pttlcRender = render;
         lazyObserver.observe(container);
       } else {
         // 必須等節點加入 DOM，避免非同步功能誤認為已被移除。
         queueMicrotask(render);
       }
       return container;
     }

     function nextOutside(node, root) {
       let cur = node;
       while (cur && cur !== root) {
         if (cur.nextSibling) return cur.nextSibling;
         cur = cur.parentNode;
       }
       return null;
     }

     function findInsertionPoint(link) {
       const push = link.closest('.push');
       if (push && main.contains(push)) return push;
       let node = nextOutside(link, main);
       while (node) {
         if (node.nodeType === Node.TEXT_NODE) {
           const index = node.nodeValue.indexOf('\n');
           if (index !== -1) {
             if (index !== node.nodeValue.length - 1) {
               node.splitText(index + 1);
             }
             return node;
           }
         } else if (node.nodeType === Node.ELEMENT_NODE) {
           if (node.matches('.pttlc-media')) {
             node = nextOutside(node, main);
             continue;
           }
           if (node.tagName === 'BR') return node;
           if (node.matches('.push, .article-metaline')) return link;
           if (node.firstChild) { node = node.firstChild; continue; }
         }
         node = nextOutside(node, main);
       }
       return link;
     }

     function processWebLinks() {
       if (CONFIG.replaceNativeEmbeds) {
         main.querySelectorAll('.richcontent:not(.pttlc-media)').forEach(node => {
           if (!node.closest('.pttlc-media')) node.remove();
         });
       }
       for (const link of main.querySelectorAll('a[href]:not([data-pttlc-media-checked])')) {
         if (link.closest('.pttlc-media, .pttlc-dropdown, .article-metaline')) continue;
         link.dataset.pttlcMediaChecked = '1';
         const info = parseMediaURL(link.href);
         if (!info) continue;
         const point = findInsertionPoint(link);
         const prev = mediaInsertionPoints.get(point);
         const base = prev?.isConnected ? prev : point;
         const media = createMedia(info);
         base.parentNode?.insertBefore(media, base.nextSibling);
         mediaInsertionPoints.set(point, media);
       }
     }

     function processTermLinks() {
       if (!CONFIG.enableTermEmbeds) return;
       const easy = document.querySelector('#easyReadingLastRow');
       if (!easy || easy.style.display !== 'block') return;
       for (const link of document.querySelectorAll('span[type="termrow"] a[href]:not([data-pttlc-media-checked])')) {
         link.dataset.pttlcMediaChecked = '1';
         const info = parseMediaURL(link.href);
         const row = link.closest('span[type="termrow"] > div') || link.closest('span[type="termrow"]');
         if (!row) continue;
         // 原版 term 已內建縮圖容器：只清理該行的預覽，不碰原文連結。
         row.querySelectorAll(':scope > .richcontent, :scope > .resize-container').forEach(el => el.remove());
         if (info) row.append(createMedia(info));
       }
     }

     // 僅 term.ptt.cc 使用輕鬆閱讀嵌入；樓層與作者功能限 PTT Web。
     if (onTerm) {
       processTermLinks();
       let termQueued = false;
       const observedEasyRows = new WeakSet();
       function watchEasyReading() {
         const easy = document.querySelector('#easyReadingLastRow');
         if (!easy || observedEasyRows.has(easy)) return;
         observedEasyRows.add(easy);
         new MutationObserver(processTermLinks).observe(easy, {
           attributes: true, attributeFilter: ['style']
         });
       }
       watchEasyReading();
       const termObserver = new MutationObserver(mutations => {
         let relevant = false;
         for (const mutation of mutations) {
           for (const node of mutation.addedNodes) {
             if (node.nodeType !== Node.ELEMENT_NODE) continue;
             if (node.closest?.('.pttlc-media')) continue;
             if (node.matches?.('span[type="termrow"], a[href], #easyReadingLastRow') ||
                 node.querySelector?.('span[type="termrow"], #easyReadingLastRow')) {
               relevant = true;
               break;
             }
           }
           if (relevant) break;
         }
         if (!relevant || termQueued) return;
         termQueued = true;
         requestAnimationFrame(() => {
           termQueued = false;
           watchEasyReading();
           processTermLinks();
         });
       });
       termObserver.observe(document.body, { childList: true, subtree: true });
       return;
     }

     if (CONFIG.hideBottomNavigation) document.querySelector('#navigation-container')?.remove();
     if (CONFIG.hideFooterNotice) {
       document.querySelectorAll('.bbs-footer-message').forEach(el => el.remove());
     }
     if (CONFIG.revealLowKeyText) {
       main.querySelectorAll('.f0').forEach(el => el.classList.remove('f0'));
     }
     if (CONFIG.fadeTopbarOnScroll) {
       const topbar = document.querySelector('#topbar-container');
       if (topbar) {
         const update = () => topbar.classList.toggle('pttlc-scrolled', window.scrollY > 24);
         window.addEventListener('scroll', update, { passive: true });
         update();
       }
     }

     function getMeta(label) {
       for (const line of main.querySelectorAll('.article-metaline')) {
         if (line.querySelector('.article-meta-tag')?.textContent.trim().includes(label)) {
           return line.querySelector('.article-meta-value');
         }
       }
       return null;
     }

     const author = getMeta('作者');
     if (author) {
       authorId = author.textContent.trim().split(/\s+/)[0] || '';
       if (authorId) {
         author.classList.add('pttlc-author');
         author.tabIndex = 0;
         author.setAttribute('role', 'button');
         author.title = `點擊搜尋 ${authorId} 的文章`;
       }
     }

     const title = getMeta('標題');
     if (title && board) {
       const threadTitle = title.textContent.trim().replace(/^(?:Re:\s*)+/gi, '');
       const searchUrl = new URL(`/bbs/${encodeURIComponent(board)}/search`, location.origin);
       searchUrl.searchParams.set('q', `thread:${threadTitle}`);
       title.classList.add('pttlc-title');
       title.tabIndex = 0;
       title.setAttribute('role', 'link');
       title.title = '點擊搜尋同主題文章（Ctrl / Command + 點擊可開新分頁）';
       title.addEventListener('click', event => {
         if (event.ctrlKey || event.metaKey || event.shiftKey) {
           window.open(searchUrl.href, '_blank', 'noopener,noreferrer');
         } else {
           location.assign(searchUrl.href);
         }
       });
     }

     function makeLink(text, href, openNewTab = false) {
       const link = document.createElement('a');
       link.textContent = text;
       link.href = href;
       if (openNewTab) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
       return link;
     }

     const menu = document.createElement('div');
     menu.className = 'pttlc-dropdown';
     menu.hidden = true;
     document.body.append(menu);
     function hideMenu() { menu.hidden = true; }

     function showMenu(id, element) {
       if (!id) return;
       const links = [];
       if (board) {
         const local = new URL(`/bbs/${encodeURIComponent(board)}/search`, location.origin);
         local.searchParams.set('q', `author:${id}`);
         links.push(makeLink(`搜尋「${board}」板：${id}`, local.href));
       }
       const allpost = new URL('/bbs/ALLPOST/search', location.origin);
       allpost.searchParams.set('q', `author:${id}`);
       links.push(makeLink(`搜尋 ALLPOST：${id}`, allpost.href));
       const googlePtt = new URL('https://www.google.com/search');
       googlePtt.searchParams.set('q', `site:ptt.cc ${id}`);
       links.push(makeLink(`Google 搜尋 PTT：${id}`, googlePtt.href, true));
       const google = new URL('https://www.google.com/search');
       google.searchParams.set('q', id);
       links.push(makeLink(`Google 搜尋：${id}`, google.href, true));
       menu.replaceChildren(...links);
       menu.hidden = false;
       const rect = element.getBoundingClientRect();
       const menuRect = menu.getBoundingClientRect();
       menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - menuRect.width - 8))}px`;
       const below = rect.bottom + 5;
       menu.style.top = `${below + menuRect.height <= window.innerHeight - 8 ?
         below : Math.max(8, rect.top - menuRect.height - 5)}px`;
     }

     function toggleIdSelection(id) {
       for (const row of idToRows.get(selectedId) || []) row.classList.remove('pttlc-selected');
       selectedId = selectedId === id ? null : id;
       for (const row of idToRows.get(selectedId) || []) row.classList.add('pttlc-selected');
     }

     function resetPushIndex() {
       main.querySelectorAll('.push[data-pttlc-processed]')
         .forEach(push => delete push.dataset.pttlcProcessed);
       floorCount = 0;
       typeCounts = { '推': 0, '噓': 0, '→': 0 };
       lastPush = null;
       idToRows = new Map();
       postmark = [...main.querySelectorAll('.f2')]
         .find(el => /^\s*※\s*發信站\s*[:：]/.test(el.textContent || '')) || null;
       indexed = true;
       forceRebuild = false;
     }

     function refreshPushes() {
       if (!indexed) resetPushIndex();
       let pending = main.querySelectorAll('.push:not([data-pttlc-processed])');
       if (forceRebuild || (lastPush && (!lastPush.isConnected ||
           (pending.length && (lastPush.compareDocumentPosition(pending[0]) &
           Node.DOCUMENT_POSITION_PRECEDING))))) {
         resetPushIndex();
         pending = main.querySelectorAll('.push:not([data-pttlc-processed])');
       }
       for (const push of pending) {
         push.dataset.pttlcProcessed = '1';
         if (postmark && !(postmark.compareDocumentPosition(push) & Node.DOCUMENT_POSITION_FOLLOWING)) {
           continue;
         }
         const tag = push.querySelector(':scope > .push-tag');
         const user = push.querySelector(':scope > .push-userid');
         if (!tag) continue;
         const type = tag.textContent.trim().charAt(0);
         if (!Object.prototype.hasOwnProperty.call(typeCounts, type)) continue;
         floorCount++;
         typeCounts[type]++;
         lastPush = push;
         const id = user?.textContent.trim() || '';
         push.dataset.pttlcId = id;
         let floor = push.querySelector(':scope > .pttlc-floor');
         if (!floor) {
           floor = document.createElement('span');
           floor.className = 'pttlc-floor';
           floor.setAttribute('aria-hidden', 'true');
           push.prepend(floor);
         }
         const detail = `第 ${typeCounts[type]} ${type === '→' ? '箭頭' : type}`;
         floor.dataset.floor = `${floorCount} 樓`;
         floor.dataset.detail = detail;
         floor.title = `第 ${floorCount} 樓，${detail}`;
         push.classList.toggle('pttlc-op', !!id && id === authorId);
         push.classList.toggle('pttlc-selected', !!id && id === selectedId);
         if (id) {
           const rows = idToRows.get(id) || [];
           rows.push(push);
           idToRows.set(id, rows);
           if (user && !user.classList.contains('pttlc-id')) {
             user.classList.add('pttlc-id');
             user.tabIndex = 0;
             user.setAttribute('role', 'button');
             user.title = `點擊搜尋 ${id} 的文章`;
           }
         }
       }
     }

     function scheduleRefresh() {
       if (refreshQueued) return;
       refreshQueued = true;
       requestAnimationFrame(() => { refreshQueued = false; refreshPushes(); });
     }
     function scheduleMedia() {
       if (mediaQueued) return;
       mediaQueued = true;
       requestAnimationFrame(() => { mediaQueued = false; processWebLinks(); });
     }

     function collapseImage(img) {
       const parent = img.parentElement;
       const onlyImageLink = parent?.tagName === 'A' && parent.children.length === 1 &&
         parent.firstElementChild === img && !parent.textContent.trim();
       const target = onlyImageLink ? parent : img;
       if (target.classList.contains('pttlc-image-hidden')) return;
       const button = document.createElement('button');
       button.type = 'button';
       button.className = 'pttlc-image-placeholder';
       const url = img.currentSrc || img.src || '';
       let filename = url;
       try { filename = decodeURIComponent(new URL(url).pathname.split('/').pop() || url); }
       catch { /* 保留原字串 */ }
       button.textContent = `▸ 圖片已收合：${filename}（點擊展開）`;
       button.title = url;
       target.before(button);
       target.classList.add('pttlc-image-hidden');
       button.addEventListener('click', () => {
         target.classList.remove('pttlc-image-hidden');
         button.remove();
       }, { once: true });
     }

     main.addEventListener('click', event => {
       const target = event.target;
       if (!(target instanceof Element)) return;
       if (target.closest('.pttlc-image-placeholder')) return;
       const img = target.closest('img');
       if (CONFIG.enableImageCollapse && img && main.contains(img)) {
         event.preventDefault(); event.stopPropagation();
         hideMenu(); collapseImage(img); return;
       }
       const idElement = target.closest('.push-userid.pttlc-id, .pttlc-author');
       if (idElement && main.contains(idElement)) {
         event.preventDefault(); event.stopPropagation();
         const id = idElement.classList.contains('pttlc-author')
           ? authorId : idElement.textContent.trim();
         toggleIdSelection(id);
         showMenu(id, idElement);
         return;
       }
       const push = target.closest('.push');
       if (push && main.contains(push) && push.dataset.pttlcId &&
           !target.closest('a, button, input, select, textarea, label')) {
         toggleIdSelection(push.dataset.pttlcId);
         hideMenu();
       }
     });

     main.addEventListener('keydown', event => {
       const target = event.target;
       if (!(target instanceof Element)) return;
       if (event.key !== 'Enter' && event.key !== ' ') return;
       if (target.matches('.pttlc-id, .pttlc-author, .pttlc-title')) {
         event.preventDefault(); target.click();
       }
     });
     document.addEventListener('click', event => {
       if (event.target instanceof Element &&
         !event.target.closest('.pttlc-dropdown, .pttlc-id, .pttlc-author')) hideMenu();
     });
     document.addEventListener('keydown', event => { if (event.key === 'Escape') hideMenu(); });
     window.addEventListener('scroll', hideMenu, { passive: true });
     window.addEventListener('resize', hideMenu, { passive: true });

     refreshPushes();
     processWebLinks();
     const refreshIPFlags = CONFIG.showIPFlags ? setupIPFlags() : null;
     let ipFlagsQueued = false;
     function scheduleIPFlags() {
       if (!refreshIPFlags || ipFlagsQueued) return;
       ipFlagsQueued = true;
       requestAnimationFrame(() => { ipFlagsQueued = false; refreshIPFlags(); });
      }

     const observer = new MutationObserver(mutations => {
       let pushChanged = false;
       let linkChanged = false;
       for (const change of mutations) {
         for (const node of change.addedNodes) {
           if (node.nodeType !== Node.ELEMENT_NODE) continue;
           if (node.matches('.pttlc-media, .pttlc-floor, .pttlc-image-placeholder, .pttlc-ipflag') ||
               node.closest('.pttlc-media')) continue;
           if (node.matches('.push[data-pttlc-processed]')) forceRebuild = true;
           if (node.matches('.push, .push-tag, .push-userid') ||
               node.querySelector('.push, .push-tag, .push-userid')) pushChanged = true;
           if (node.matches('a[href], .richcontent') ||
               node.querySelector('a[href], .richcontent')) linkChanged = true;
         }
       }
       if (pushChanged) scheduleRefresh();
       if (pushChanged || mutations.some(m => [...m.addedNodes].some(node =>
          node.nodeType === Node.ELEMENT_NODE &&
          (node.matches('.f2, .push-ipdatetime') || node.querySelector('.f2, .push-ipdatetime'))
       ))) scheduleIPFlags();
       if (linkChanged) scheduleMedia();
     });
     observer.observe(main, { childList: true, subtree: true });

     if (CONFIG.autoEnablePolling) {
       const polling = document.querySelector('#article-polling');
       if (polling?.getAttribute('aria-pressed') === 'false') polling.click();
     }
   }
 })();
