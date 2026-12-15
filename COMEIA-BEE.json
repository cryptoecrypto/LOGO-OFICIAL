<!DOCTYPE html>
<html lang="en">
<head><style>
@font-face {
  font-family: "Optimistic";
  font-style: normal;
  font-weight: 400 600;
  font-display: swap;
  src: url("/fonts/OptimisticAI_VF_Optimized.woff2") format("woff2");
}
@font-face {
  font-family: "Optimistic Mono";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url("/fonts/OptimisticMono_W_TextRegular.woff2") format("woff2");
}
:where(html) {
  font-family: "Optimistic", system-ui, sans-serif;
}
:where(code, pre, kbd, samp) {
  font-family: "Optimistic Mono", ui-monospace, monospace;
}
</style><style data-metaai-safe-area>:root { scroll-padding-top: var(--safe-area-scroll-padding-top, 0px); }
[data-safe-area-inset-root]::before {
  background: inherit;
  content: "";
  height: var(--safe-area-inset-top, 0px);
  inset: 0 0 auto;
  pointer-events: none;
  position: fixed;
  z-index: 2147483647;
}
</style><script data-metaai-safe-area-runtime>// (c) Meta Platforms, Inc. and affiliates. Confidential and proprietary.

(() => {
  const params = new URLSearchParams(window.location.search);
  const rawInset = params.get('top_inset_px');
  const parsedInset = rawInset !== null && /^\d+$/.test(rawInset)
    ? Number(rawInset)
    : 0;
  const topInset = params.get('has_top_banner') === '1'
    ? Math.min(parsedInset, 256)
    : 0;
  document.documentElement.style.setProperty('--safe-area-inset-top', `${topInset}px`);
  document.documentElement.style.setProperty('--safe-area-scroll-padding-top', `${topInset}px`);

  function observeNavigation() {
    const root = document.getElementById('root');
    if (root === null) return;
    const observed = new Set();
    let scheduled = false;

    function syncScrollPadding() {
      const elements = new Set(root.querySelectorAll('[data-safe-area-sticky-top]'));
      for (const element of observed) {
        if (!elements.has(element)) {
          resizeObserver.unobserve(element);
          observed.delete(element);
        }
      }
      for (const element of elements) {
        if (!observed.has(element)) {
          resizeObserver.observe(element);
          observed.add(element);
        }
      }
      let padding = topInset;
      for (const element of elements) {
        const style = window.getComputedStyle(element);
        if (style.position !== 'sticky' && style.position !== 'fixed') continue;
        const top = Number.parseFloat(style.top);
        if (Number.isFinite(top)) {
          padding = Math.max(padding, top + element.getBoundingClientRect().height);
        }
      }
      document.documentElement.style.setProperty(
        '--safe-area-scroll-padding-top', `${Math.ceil(padding)}px`,
      );
    }

    function scheduleUpdate() {
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        syncScrollPadding();
      });
    }

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(root, {
      attributeFilter: ['class', 'data-safe-area-sticky-top', 'hidden', 'style'],
      attributes: true,
      childList: true,
      subtree: true,
    });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeNavigation, {once: true});
  } else {
    observeNavigation();
  }
})();
</script><script data-metaai-records-guard>// (c) Meta Platforms, Inc. and affiliates. Confidential and proprietary.

// When the records API rejects a write because the app is at its record
// limit, this page answers the next writes itself with the same rejection.
// The answers come after a delay, under an exponential backoff, and one probe
// write goes to the network per backoff window. A new record that the API
// accepts, or a delete that removes a record, ends the backoff. The backoff
// also ends when a write comes 60 s or more after the last window, and no probe
// from the last 60 s is in flight. The state is in memory only.
//
// The compiled-HTML contract checks (`stateful_crud_contract.rs` and
// `stateful_hosted_release.rs`) read this file as part of the app. So it must
// not contain a quoted records action, a browser storage API, the JSON request
// header or encoder, a quoted POST method, a collection argument, or a name
// bound to a quoted word. It must also not call a network function with a
// quoted URL.
(() => {
  const nativeFetch = window.fetch;
  if (typeof nativeFetch !== 'function') return;
  const NativeRequest = window.Request;
  const NativeResponse = window.Response;
  const NativeURL = window.URL;
  const NativePromise = window.Promise;
  const parseJson = JSON.parse;
  const reflectApply = Reflect.apply;
  const startTimer = window.setTimeout.bind(window);
  const stopTimer = window.clearTimeout.bind(window);
  const monotonicNow = window.performance.now.bind(window.performance);

  const CAPACITY_STATUS = 409;
  const CAPACITY_BODY = '{"error":"artifact record limit reached"}';
  const FIRST_WINDOW_MS = 1000;
  const MAX_WINDOW_MS = 60000;
  const LOCAL_ANSWER_DELAY_MS = 500;
  const MAX_TRACKED_RECORDS = 2048;
  const actionName = operation => ['records', operation].join('.');
  const CREATE = actionName('create');
  const PUT = actionName('put');
  const GET = actionName('get');
  const LIST = actionName('list');
  const DELETE = actionName('delete');
  const OBSERVED_ACTIONS = [CREATE, PUT, GET, LIST, DELETE];
  const POST_METHOD = ['PO', 'ST'].join('');
  const LOCAL_HEADERS = [
    [['content', 'type'].join('-'), ['application', 'json'].join('/') + '; charset=utf-8'],
    ['cache-control', 'no-store'],
    ['x-metaai-records-guard', 'capacity'],
  ];

  // `epoch` changes when a window opens or closes. A rejected or accepted write
  // that was sent in an earlier epoch does not change the window, so the writes
  // that were in flight when the limit was reached count as one rejection.
  let streak = 0;
  let windowEndsAt = 0;
  let epoch = 0;
  let activeProbe = null;
  const knownIds = new Set();
  const knownKeys = new Map();

  function recordKey(collection, value) {
    return `${collection}\n${value}`;
  }

  function rememberId(collection, id) {
    if (typeof id !== 'string') return;
    const key = recordKey(collection, id);
    knownIds.delete(key);
    knownIds.add(key);
    if (knownIds.size > MAX_TRACKED_RECORDS) knownIds.delete(knownIds.values().next().value);
  }

  // `savedId` is null when the outcome of the write is unknown. Then the key
  // keeps the id that an earlier answer saved.
  function rememberIdempotencyKey(collection, idempotencyKey, savedId) {
    if (typeof idempotencyKey !== 'string') return;
    const key = recordKey(collection, idempotencyKey);
    const id = savedId ?? knownKeys.get(key) ?? null;
    knownKeys.delete(key);
    knownKeys.set(key, id);
    if (knownKeys.size > MAX_TRACKED_RECORDS) knownKeys.delete(knownKeys.keys().next().value);
  }

  function forgetRecord(savedId) {
    knownIds.delete(savedId);
    for (const [idempotencyKey, keySavedId] of knownKeys) {
      if (keySavedId === savedId) knownKeys.delete(idempotencyKey);
    }
  }

  function forgetId(collection, id) {
    if (typeof id === 'string') forgetRecord(recordKey(collection, id));
  }

  function targetsActions(input, init) {
    const isRequest = input instanceof NativeRequest;
    const method = init?.method ?? (isRequest ? input.method : 'GET');
    if (String(method).toUpperCase() !== POST_METHOD) return false;
    const base = window.location.href;
    const url = isRequest ? input.url : String(input);
    return new NativeURL(url, base).href === new NativeURL('actions', base).href;
  }

  // Returns the body text, a promise of it for a Request body, or null when
  // the body cannot be JSON text.
  function requestBody(input, init) {
    const body = init?.body;
    if (body !== undefined && body !== null) return typeof body === 'string' ? body : null;
    return input instanceof NativeRequest ? input.clone().text() : null;
  }

  function requestSignal(input, init) {
    if (init !== undefined && init !== null && init.signal !== undefined) return init.signal;
    return input instanceof NativeRequest ? input.signal : null;
  }

  function parseAction(text) {
    let payload;
    try {
      payload = parseJson(text);
    } catch {
      return null;
    }
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) return null;
    const name = payload.action;
    if (!OBSERVED_ACTIONS.includes(name)) return null;
    const args = payload.args ?? {};
    if (typeof args !== 'object' || Array.isArray(args)) return null;
    const collection = args.collection ?? 'items';
    if (typeof collection !== 'string') return null;
    return {name, args, collection};
  }

  function isWrite(action) {
    return action.name === CREATE || action.name === PUT;
  }

  // The records API accepts these writes at the limit when their record
  // exists: a create that replays a known idempotency key, and a put to a known
  // record. A key or id is known when this page saw its record saved, or sent
  // it in a write whose outcome is unknown.
  function mayStillSucceed(action) {
    if (action.name === CREATE) {
      const idempotencyKey = action.args.idempotency_key;
      return typeof idempotencyKey === 'string'
        && knownKeys.has(recordKey(action.collection, idempotencyKey));
    }
    const id = action.args.id;
    return typeof id === 'string' && knownIds.has(recordKey(action.collection, id));
  }

  function rememberUnknownOutcome(action) {
    if (action.name === CREATE) {
      rememberIdempotencyKey(action.collection, action.args.idempotency_key, null);
    } else {
      rememberId(action.collection, action.args.id);
    }
  }

  // The API rejects a known key or id for capacity only when its record does
  // not exist.
  function revokeExemption(action) {
    if (action.name === PUT) {
      forgetId(action.collection, action.args.id);
      return;
    }
    const key = recordKey(action.collection, action.args.idempotency_key);
    const savedId = knownKeys.get(key);
    knownKeys.delete(key);
    if (typeof savedId === 'string') forgetRecord(savedId);
  }

  // A probe that never settles stops holding writes back after the longest
  // window.
  function windowIsOpen(time) {
    if (time < windowEndsAt) return true;
    return activeProbe !== null && time - activeProbe.startedAt < MAX_WINDOW_MS;
  }

  function openWindow(sentEpoch) {
    if (sentEpoch !== epoch) return;
    streak += 1;
    windowEndsAt = monotonicNow() + Math.min(MAX_WINDOW_MS, FIRST_WINDOW_MS * 2 ** (streak - 1));
    epoch += 1;
  }

  function closeWindow() {
    if (streak === 0) return;
    streak = 0;
    windowEndsAt = 0;
    activeProbe = null;
    epoch += 1;
  }

  // The delay keeps an awaited retry loop from running on every microtask.
  function answerLocally(signal) {
    return new NativePromise((resolve, reject) => {
      if (signal?.aborted) {
        reject(signal.reason);
        return;
      }
      let timer = 0;
      const abort = () => {
        stopTimer(timer);
        reject(signal.reason);
      };
      timer = startTimer(() => {
        signal?.removeEventListener('abort', abort);
        resolve(new NativeResponse(CAPACITY_BODY, {status: CAPACITY_STATUS, headers: LOCAL_HEADERS}));
      }, LOCAL_ANSWER_DELAY_MS);
      signal?.addEventListener('abort', abort, {once: true});
    });
  }

  function responseData(text) {
    try {
      const payload = parseJson(text);
      return payload !== null && typeof payload === 'object' ? payload.data : undefined;
    } catch {
      return undefined;
    }
  }

  function track(action, data) {
    const collection = action.collection;
    switch (action.name) {
      case LIST:
        if (Array.isArray(data?.records)) {
          for (const record of data.records) rememberId(collection, record?.id);
        }
        return;
      case DELETE:
        if (data === true) {
          forgetId(collection, action.args.id);
          closeWindow();
        }
        return;
      case CREATE:
        if (typeof data?.id === 'string') {
          rememberIdempotencyKey(collection, action.args.idempotency_key, recordKey(collection, data.id));
        }
        rememberId(collection, data?.id);
        return;
      default:
        rememberId(collection, data?.id);
    }
  }

  async function observe(action, response, sent) {
    try {
      const status = response.status;
      const succeeded = status >= 200 && status < 300;
      // A write that the API accepts only below the limit proves free space.
      if (succeeded && isWrite(action) && !sent.mayStillSucceed && sent.epoch === epoch) {
        closeWindow();
      }
      const capacityCandidate = status === CAPACITY_STATUS && isWrite(action);
      if (!succeeded && !capacityCandidate) return;
      const text = await response.clone().text();
      if (succeeded) {
        track(action, responseData(text));
      } else if (text === CAPACITY_BODY) {
        if (sent.mayStillSucceed) revokeExemption(action);
        openWindow(sent.epoch);
      }
    } finally {
      if (sent.probe !== null && activeProbe === sent.probe) activeProbe = null;
    }
  }

  function handle(action, send, signal) {
    if (action === null) return send();
    const sent = {epoch, mayStillSucceed: false, probe: null};
    if (isWrite(action)) {
      sent.mayStillSucceed = mayStillSucceed(action);
      if (streak > 0 && !sent.mayStillSucceed) {
        const time = monotonicNow();
        if (windowIsOpen(time)) return answerLocally(signal);
        if (time - windowEndsAt < MAX_WINDOW_MS) {
          activeProbe = {startedAt: time};
          sent.probe = activeProbe;
        } else {
          // Another client or the agent can free space where this page cannot
          // see it. So after a quiet period the write goes out as a normal write.
          closeWindow();
          sent.epoch = epoch;
        }
      }
    }
    return send().then(
      response => observe(action, response, sent).then(() => response, () => response),
      error => {
        if (sent.probe !== null && activeProbe === sent.probe) activeProbe = null;
        // A write that fails or is aborted after it is sent can still save its
        // record.
        if (isWrite(action)) rememberUnknownOutcome(action);
        throw error;
      },
    );
  }

  function guardedFetch(input, init) {
    const self = this;
    const args = arguments;
    const send = () => reflectApply(nativeFetch, self, args);
    let body;
    let signal;
    try {
      if (!targetsActions(input, init)) return send();
      body = requestBody(input, init);
      signal = requestSignal(input, init);
    } catch {
      return send();
    }
    if (body === null) return send();
    if (typeof body === 'string') return handle(parseAction(body), send, signal);
    return body.then(text => handle(parseAction(text), send, signal), () => send());
  }

  try {
    window.fetch = guardedFetch;
  } catch {
    // A page that made the network function read-only keeps its own function.
  }
})();
</script><script data-metaai-app-links>(()=>{var at=Object.defineProperty;var r=(t,n)=>at(t,"name",{value:n,configurable:!0});(()=>{const t=window.open,n=window.fetch,o=HTMLAnchorElement.prototype.click,i=window.Worker,l=window.AbortController,a=URL.createObjectURL.bind(URL),c=Event.prototype.preventDefault,f=Event.prototype.stopPropagation,p=Event.prototype.stopImmediatePropagation,P=Object.getOwnPropertyDescriptor(Event.prototype,"defaultPrevented").get,k=Object.getOwnPropertyDescriptor(Event.prototype,"cancelBubble"),u="/__metaai/blobs/",C="/assets/_metaai/pdfjs-5.4.296/",M=100,L=16777216,y=32*1024*1024,h=4e3,g=new WeakMap,A=new WeakSet,d=[];let s=null,x=null,w=null,m=null,b=null;function v(t){if(typeof t!="string"||t.trim()==="")return null;let e;try{e=new URL(t,document.baseURI)}catch{return null}return(e.protocol==="http:"||e.protocol==="https:")&&e.origin===window.location.origin?e:null}r(v,"sameAppUrl");function $(t){const e=t.trim(),n=e.toLowerCase();return n===""||n==="_self"||n==="_parent"||n==="_top"?!1:![...document.getElementsByName(e)].some(t=>/^(IFRAME|OBJECT|EMBED)$/.test(t.tagName))}r($,"opensNewContext");function H(t){return/^\/(__metaai|api|assets)\//.test(t.pathname)}r(H,"isFileRoute");function I(t){const e=new URL(window.location.href);return t.hash!==""&&!/^#!?\//.test(t.hash)&&t.pathname===e.pathname&&t.search===e.search}r(I,"samePage");function N(t){return(t.querySelector("img[alt]")?.getAttribute("alt")||t.getAttribute("aria-label")||t.textContent||"").trim().slice(0,200)}r(N,"labelFor");function E(t,e){const n=document.createElement(t);return n.style.cssText=e,n}r(E,"styled");function B(t){const e=Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),t=>t.charCodeAt(0));return new TextDecoder("utf-8",{fatal:!0}).decode(e)}r(B,"textOf");function W(t){let e={disposition:t.searchParams.get("disposition")};try{const n=t.searchParams.get("token");n&&t.pathname.startsWith(u)&&(e=JSON.parse(B(n.split(".")[0]))||e)}catch{}return e.disposition==="attachment"}r(W,"isAttachment");function _(){try{const t=document.querySelectorAll(":modal");return t[t.length-1]||document.body}catch{return document.body}}r(_,"layerHost");function z(t,e){m===null&&(m=E("div","position:fixed;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;"),m.setAttribute("role","status"),m.setAttribute("data-metaai-link-status","")),m.parentNode!==e&&e.append(m);const n=m;n.textContent="",window.setTimeout(()=>{n.textContent=t},100)}r(z,"announce");function V(){x?.remove();const t=_();w?.isConnected||(w=document.createElement("style"),w.textContent="[data-metaai-link-note]::backdrop{display:none!important;background:none!important;backdrop-filter:none!important}",(document.head||document.documentElement).append(w));const e="This app cannot open its pages in a new tab.",n=E("div","position:fixed;inset:auto 16px calc(var(--safe-area-inset-bottom, 0px) + 24px);z-index:2147483647;box-sizing:border-box;width:auto;height:auto;max-width:360px;margin:0 auto;padding:12px 16px;border:0;border-radius:10px;background:rgba(17,17,17,0.92);color:#fff;font:400 14px/1.4 system-ui,sans-serif;text-align:center;overflow:visible;pointer-events:none;");n.setAttribute("data-metaai-link-note",""),n.setAttribute("aria-hidden","true"),n.textContent=e;const o=typeof n.showPopover=="function";o&&n.setAttribute("popover","manual"),t.append(n),o&&n.showPopover(),x=n,z(e,t),window.setTimeout(()=>{n.remove(),x===n&&(x=null)},h)}r(V,"showNote");function q(t){for(const e of t)if(!(!(e instanceof Element)||e===document.body||!e.isConnected||typeof e.focus!="function")&&(e.focus({preventScroll:!0}),document.activeElement===e))return}r(q,"focusBack");function R(){if(s===null)return;const{root:t,opener:e,before:n,release:o}=s;s=null,t.open&&t.close(),t.remove();try{o?.()}catch{}q([e,n,...d.slice().reverse()])}r(R,"closeViewer");function T(t){const e=E("p","margin:0;font:400 15px/1.4 system-ui,sans-serif;text-align:center;");return e.textContent=t,e}r(T,"viewerMessage");function U(t){const e=Math.min(t.length-4,1024);for(let n=0;n<e;n++)if(t[n]===37&&t[n+1]===80&&t[n+2]===68&&t[n+3]===70&&t[n+4]===45)return!0;return!1}r(U,"isPdf");function j(t,e){const n=new Uint8Array(e);let o=0;for(const e of t)n.set(e,o),o+=e.length;return n}r(j,"joined");async function K(t){if(!t.body){const e=new Uint8Array(await t.arrayBuffer());if(e.length>y)throw new Error("The file is too large to show.");return U(e)?e:null}const e=t.body.getReader(),n=[];let o=0,i=!1;for(;;){const{done:t,value:l}=await e.read();if(t)break;if(n.push(l),o+=l.length,o>y)throw e.cancel().catch(()=>{}),new Error("The file is too large to show.");if(!i&&o>=1028){if(!U(j(n,o)))return e.cancel().catch(()=>{}),null;i=!0}}const l=j(n,o);return i||U(l)?l:null}r(K,"pdfBytes");function J(){if(b===null){const t=new URL(C,window.location.href).href;b=Promise.all([import(`${t}pdf.min.mjs`),Reflect.apply(n,window,[`${t}pdf.worker.min.mjs`]).then(t=>{if(!t.ok)throw new Error("The pdf.js worker is missing.");return t.blob()})]).then(([e,n])=>({pdfjs:e,base:t,workerUrl:a(new Blob([n],{type:"text/javascript"}))})),b.catch(()=>{b=null})}return b}r(J,"loadPdfLibrary");async function Y(t,o,a,c){if(s?.root!==o)return;const f=new l;s.release=()=>f.abort();const p=await Reflect.apply(n,window,[t,{signal:f.signal}]);if(!p.ok)throw new Error("The file is not available.");const P=await K(p);if(P===null)throw new Error("The file is not a PDF.");const{pdfjs:k,base:u,workerUrl:C}=await J();if(s?.root!==o)return;const y=new i(C,{type:"module"}),h=new k.PDFWorker({port:y}),g=k.getDocument({data:P,worker:h,isEvalSupported:!1,wasmUrl:`${u}wasm/`});let A=null;s.release=()=>{A?.disconnect(),g.destroy().finally(()=>{h.destroy(),y.terminate()})};const d=await g.promise;if(s?.root!==o)return;let x={width:612,height:792};try{x=(await d.getPage(1)).getViewport({scale:1})}catch{}if(s?.root!==o)return;const w=E("div","flex:1 1 auto;min-height:0;box-sizing:border-box;width:100%;max-width:820px;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;");w.tabIndex=0,w.setAttribute("role","region"),w.setAttribute("aria-label",c||"PDF");const m=new Map,b=Math.min(d.numPages,M);for(let t=1;t<=b;t++){const e=E("canvas",`display:block;box-sizing:border-box;width:100%;aspect-ratio:${x.width} / ${x.height};margin:0 0 12px;background:#fff;border-radius:2px;`);e.setAttribute("role","img"),e.setAttribute("aria-label",`Page ${t} of ${d.numPages}`),m.set(e,{number:t,busy:!1,drawing:null,drawn:!1,failed:!1,near:!1}),w.append(e)}d.numPages>b&&w.append(T(`This viewer shows the first ${b} of ${d.numPages} pages.`));const v=r(async(t,e)=>{if(!(e.busy||e.drawn||e.failed)){e.busy=!0;try{const n=await d.getPage(e.number);if(!e.near)return;const o=n.getViewport({scale:1});t.style.aspectRatio=`${o.width} / ${o.height}`;const i=Math.sqrt(L/(o.width*o.height)),l=Math.min(t.clientWidth*Math.min(window.devicePixelRatio||1,3)/o.width,i),a=n.getViewport({scale:l});t.width=Math.floor(a.width),t.height=Math.floor(a.height),e.drawing=n.render({canvasContext:t.getContext("2d"),viewport:a}),await e.drawing.promise,e.drawn=!0}catch(n){n?.name!=="RenderingCancelledException"&&(e.failed=!0,A?.unobserve(t),t.replaceWith(T(`Page ${e.number} cannot be shown.`)))}finally{e.drawing=null,e.busy=!1}e.near&&!e.drawn&&await v(t,e)}},"draw");A=new IntersectionObserver(t=>{for(const e of t){const t=m.get(e.target);t.near=e.isIntersecting,e.isIntersecting?v(e.target,t).catch(()=>{}):(t.drawn||t.busy)&&(t.drawing?.cancel(),t.drawn=!1,e.target.width=0,e.target.height=0)}},{root:w,rootMargin:"200% 0px"}),a.replaceWith(w);for(const t of m.keys())A.observe(t)}r(Y,"showPdf");function D(t,e,n){const o=document.activeElement;R();const i=typeof HTMLDialogElement=="function"&&typeof HTMLDialogElement.prototype.showModal=="function",l="var(--safe-area-inset-top, 0px)",a=E(i?"dialog":"div",`position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:calc(${l} + 68px) 16px 24px;background:rgba(0,0,0,0.88);color:#fff;overflow:hidden;overscroll-behavior:contain;pointer-events:auto;`);a.setAttribute("data-metaai-file-viewer",""),a.setAttribute("aria-label",e||"File"),i||(a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"));const f=E("button",`position:absolute;top:calc(${l} + 12px);right:12px;width:44px;height:44px;padding:0;border:0;border-radius:22px;background:rgba(255,255,255,0.18);color:#fff;font:400 28px/44px system-ui,sans-serif;cursor:pointer;pointer-events:auto;`);f.type="button",f.textContent="\xD7",f.setAttribute("aria-label","Close"),f.setAttribute("data-metaai-file-viewer-close","");const p=E("img","display:block;flex:0 1 auto;min-height:0;max-width:100%;max-height:100%;object-fit:contain;border-radius:4px;");p.alt=e,p.addEventListener("error",()=>{const n=T("Loading\u2026");p.replaceWith(n),Y(t,a,n,e).catch(()=>{n.isConnected&&n.replaceWith(T("This file cannot be shown here."))})},{once:!0}),p.src=t,a.append(f,p),a.addEventListener("cancel",t=>{Reflect.apply(c,t,[]),s?.root===a&&R()}),a.addEventListener("close",()=>{s?.root===a&&R()}),s={root:a,opener:n,before:o,release:null},document.body.append(a),i&&a.showModal(),f.focus({preventScroll:!0})}r(D,"showViewer");function G(t,e,o){const i=new AbortController;Reflect.apply(n,window,[t.href,{signal:i.signal}]).then(n=>{i.abort(),n.ok?window.location.assign(t.href):D(t.href,e,o)},()=>D(t.href,e,o))}r(G,"download");function S(t,e,n){H(t)?W(t)?G(t,e,n):D(t.href,e,n):I(t)?window.location.hash=t.hash:V()}r(S,"openOutside");function Q(n,o){let i=null,l=0,a=n.href;const c=r(e=>{try{const n=v(String(e));if(n===null){i!==null&&s===i&&R(),i=null,l=0,Reflect.apply(t,window,[String(e)]);return}const c=s;S(n,"",o),i=s!==c?s:null,l=i===null?Date.now()+h:0,a=n.href}catch{}},"go"),f={get href(){return a},set href(t){c(t)},assign:c,replace:c,reload(){},toString:r(()=>a,"toString")};return c(n.href),{opener:null,get closed(){return i!==null?s!==i:Date.now()>=l},get location(){return f},set location(t){c(t)},focus(){},blur(){},close(){i!==null&&s===i&&R(),i=null,l=0},postMessage(){},addEventListener(){},removeEventListener(){}}}r(Q,"standIn");function X(t){if(s===null)return!1;const e=t.relatedTarget;return t.composedPath().includes(s.root)||e instanceof Node&&s.root.contains(e)}r(X,"insideViewer");function Z(t){const e=[...s.root.querySelectorAll('button, a[href], [tabindex="0"]')],n=e.indexOf(document.activeElement);(t.shiftKey?e[n<=0?e.length-1:n-1]:e[n<0||n===e.length-1?0:n+1])?.focus()}r(Z,"moveFocus");function tt(t){try{if(s!==null&&!s.root.isConnected&&(s=null),s===null){t.type==="focusin"&&t.target instanceof Element&&d[d.length-1]!==t.target&&(d.push(t.target),d.length>5&&d.shift());return}if(t.type==="keydown"&&(t.key==="Escape"||t.key==="Tab")){Reflect.apply(c,t,[]),Reflect.apply(p,t,[]),t.key==="Escape"?R():Z(t);return}if(!X(t)||(Reflect.apply(p,t,[]),t.type!=="click"))return;if(t.detail>1){Reflect.apply(c,t,[]);return}const e=t.target;(e===s.root||e instanceof Element&&e.closest("[data-metaai-file-viewer-close]"))&&R()}catch{}}r(tt,"shield");function et(t,e){return t instanceof HTMLInputElement?/^(checkbox|radio|file|color)$/.test(t.type)||/^(submit|reset|image)$/.test(t.type)&&t.form!==null:t instanceof HTMLButtonElement?t.type!=="button"&&t.form!==null:t instanceof HTMLLabelElement?t.control!==null&&!t.control.contains(e):t instanceof HTMLMediaElement?t.controls:t instanceof HTMLElement&&t.tagName==="SUMMARY"&&t.parentElement?.tagName==="DETAILS"}r(et,"ownClickAction");function nt(t){for(const e of t){if(e instanceof Element&&e.matches("a[href], area[href]"))return e;if(et(e,t[0]))return null}return null}r(nt,"anchorFor");function ot(t){const e=g.get(t);if(!(e===void 0||e.held)){g.delete(t);try{if(e.host.removeEventListener(t.type,e.last),Reflect.apply(P,t,[]))return;e.done=!0,Reflect.apply(c,t,[]),S(e.url,e.label,e.opener)}catch{}}}r(ot,"decide");function rt(t){const e=g.get(t);if(e!==void 0){g.delete(t);try{e.host.removeEventListener(t.type,e.last),e.held&&!e.appCancelled&&S(e.url,e.label,e.opener)}catch{}}}r(rt,"settle");function it(t,n){const o=[];for(const i of t)try{const t=i[n];if(typeof t!="function"||A.has(t))continue;const l=r(function(...e){const n=Reflect.apply(t,this,e),o=n===!1?g.get(e[0]):void 0;return o&&(o.appCancelled=!0),n},"wrapper");A.add(l),i[n]=l,o.push(()=>{i[n]===l&&(i[n]=t)})}catch{}return()=>o.forEach(t=>t())}r(it,"watchHandlers");function O(t,n,o,i,l,a){const u={url:n,label:o,opener:i,host:l,held:!1,done:!1,appCancelled:!1,last:null};u.last=e=>{e===t&&ot(t)},g.set(t,u),l.addEventListener(t.type,u.last);const C=it(a,`on${t.type}`),M=r(()=>{C(),rt(t)},"end");window.setTimeout(M,0);const L=r(()=>{u.held||u.done||g.get(t)!==u||(u.held=!0,Reflect.apply(P,t,[])?u.appCancelled=!0:Reflect.apply(c,t,[]))},"hold"),y=r(t=>u.held||u.done?u.appCancelled:Reflect.apply(P,t,[]),"appView"),h=r((e,n)=>Object.defineProperty(t,e,{configurable:!0,...n}),"define");return h("stopPropagation",{writable:!0,value(){return L(),Reflect.apply(f,this,arguments)}}),h("stopImmediatePropagation",{writable:!0,value(){return L(),Reflect.apply(p,this,arguments)}}),h("preventDefault",{writable:!0,value(){return u.appCancelled=!0,Reflect.apply(c,this,arguments)}}),h("defaultPrevented",{get(){return y(this)}}),h("returnValue",{get(){return!y(this)},set(t){t||(u.appCancelled=!0,Reflect.apply(c,this,[]))}}),k?.get&&k.set&&h("cancelBubble",{get(){return Reflect.apply(k.get,this,[])},set(t){t&&L(),Reflect.apply(k.set,this,[t])}}),M}r(O,"track");function F(t){try{if(!t.cancelable||t.button!==(t.type==="auxclick"?1:0))return;const e=t.composedPath(),n=nt(e);if(!n||n.hasAttribute("download")||n.isContentEditable||!t.bubbles&&e[0]!==n)return;const o=v(n.getAttribute("href"));if(o===null)return;(t.type==="auxclick"||t.ctrlKey||t.metaKey||t.shiftKey||$(n.getAttribute("target")||""))&&O(t,o,N(n),n,t.bubbles?window:n,e)}catch{}}r(F,"remember");try{for(const t of["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","click","auxclick","dblclick","focusin","focusout","keydown","keyup"])window.addEventListener(t,tt,!0);window.addEventListener("click",F,!0),window.addEventListener("auxclick",F,!0),window.open=r(function(n,o){try{const t=o==null?"":String(o);if(t.trim()===""||$(t)){const t=v(n==null?"":String(n));if(t!==null)return Q(t,document.activeElement)}}catch{}return Reflect.apply(t,this,arguments)},"open"),HTMLAnchorElement.prototype.click=r(function(){try{if(!this.isConnected&&!this.hasAttribute("download")){const t=v(this.getAttribute("href"));if(t!==null&&$(this.getAttribute("target")||"")){const e=new MouseEvent("click",{bubbles:!0,cancelable:!0,composed:!0,view:window}),n=[];for(let t=this;t!==null;t=t.parentNode)n.push(t);const o=O(e,t,N(this),document.activeElement,this.getRootNode(),n);this.dispatchEvent(e),o();return}}}catch{}return Reflect.apply(o,this,arguments)},"click")}catch{}})();})();
</script>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>React Artifact</title>
  <script data-metaai-device-permissions="1">(function installDevicePermissionRuntime() {
  if (window.parent === window)
    return;
  let parentOrigin;
  try {
    const embeddingOrigin = window.location.ancestorOrigins?.[0] || document.referrer, { hostname, origin, port, protocol } = new URL(embeddingOrigin), supportedHost = hostname === "meta.ai" || hostname === "ecto1.ai" || [".meta.ai", ".ecto1.ai", ".internalfb.com", ".hatch.club"].some((suffix) => hostname.endsWith(suffix));
    if (hostname === "localhost" && (protocol === "http:" || protocol === "https:") || protocol === "https:" && port === "" && supportedHost)
      parentOrigin = origin;
  } catch {
    return;
  }
  if (!parentOrigin)
    return;
  function request(capability) {
    try {
      const policy = document.permissionsPolicy || document.featurePolicy;
      if (navigator.userActivation?.isActive === !0 && policy?.allowsFeature(capability) === !1)
        window.parent.postMessage({ type: "ecto:artifact-device-permission-request", version: 1, capability }, parentOrigin);
    } catch {}
  }
  function hasAudio(constraints) {
    for (let value = constraints;value != null; value = Object.getPrototypeOf(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, "audio");
      if (descriptor)
        return Boolean(descriptor.value);
    }
    return !1;
  }
  function wrap(receiver, name, capability, enabled) {
    try {
      if ((document.permissionsPolicy || document.featurePolicy)?.allowsFeature(capability) !== !1)
        return;
      const native = receiver?.[name];
      if (typeof native !== "function")
        return;
      receiver[name] = function() {
        try {
          if (this === receiver && enabled(arguments))
            request(capability);
        } catch {}
        return Reflect.apply(native, this, arguments);
      };
    } catch {}
  }
  wrap(navigator.mediaDevices, "getUserMedia", "microphone", (args) => hasAudio(args[0]));
  const hasPositionCallback = (args) => typeof args[0] === "function";
  wrap(navigator.geolocation, "getCurrentPosition", "geolocation", hasPositionCallback);
  wrap(navigator.geolocation, "watchPosition", "geolocation", hasPositionCallback);
})();</script>
  <style>*, ::before, ::after {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x:  ;
  --tw-pan-y:  ;
  --tw-pinch-zoom:  ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position:  ;
  --tw-gradient-via-position:  ;
  --tw-gradient-to-position:  ;
  --tw-ordinal:  ;
  --tw-slashed-zero:  ;
  --tw-numeric-figure:  ;
  --tw-numeric-spacing:  ;
  --tw-numeric-fraction:  ;
  --tw-ring-inset:  ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur:  ;
  --tw-brightness:  ;
  --tw-contrast:  ;
  --tw-grayscale:  ;
  --tw-hue-rotate:  ;
  --tw-invert:  ;
  --tw-saturate:  ;
  --tw-sepia:  ;
  --tw-drop-shadow:  ;
  --tw-backdrop-blur:  ;
  --tw-backdrop-brightness:  ;
  --tw-backdrop-contrast:  ;
  --tw-backdrop-grayscale:  ;
  --tw-backdrop-hue-rotate:  ;
  --tw-backdrop-invert:  ;
  --tw-backdrop-opacity:  ;
  --tw-backdrop-saturate:  ;
  --tw-backdrop-sepia:  ;
  --tw-contain-size:  ;
  --tw-contain-layout:  ;
  --tw-contain-paint:  ;
  --tw-contain-style:  ;
}

::backdrop {
  --tw-border-spacing-x: 0;
  --tw-border-spacing-y: 0;
  --tw-translate-x: 0;
  --tw-translate-y: 0;
  --tw-rotate: 0;
  --tw-skew-x: 0;
  --tw-skew-y: 0;
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  --tw-pan-x:  ;
  --tw-pan-y:  ;
  --tw-pinch-zoom:  ;
  --tw-scroll-snap-strictness: proximity;
  --tw-gradient-from-position:  ;
  --tw-gradient-via-position:  ;
  --tw-gradient-to-position:  ;
  --tw-ordinal:  ;
  --tw-slashed-zero:  ;
  --tw-numeric-figure:  ;
  --tw-numeric-spacing:  ;
  --tw-numeric-fraction:  ;
  --tw-ring-inset:  ;
  --tw-ring-offset-width: 0px;
  --tw-ring-offset-color: #fff;
  --tw-ring-color: rgb(59 130 246 / 0.5);
  --tw-ring-offset-shadow: 0 0 #0000;
  --tw-ring-shadow: 0 0 #0000;
  --tw-shadow: 0 0 #0000;
  --tw-shadow-colored: 0 0 #0000;
  --tw-blur:  ;
  --tw-brightness:  ;
  --tw-contrast:  ;
  --tw-grayscale:  ;
  --tw-hue-rotate:  ;
  --tw-invert:  ;
  --tw-saturate:  ;
  --tw-sepia:  ;
  --tw-drop-shadow:  ;
  --tw-backdrop-blur:  ;
  --tw-backdrop-brightness:  ;
  --tw-backdrop-contrast:  ;
  --tw-backdrop-grayscale:  ;
  --tw-backdrop-hue-rotate:  ;
  --tw-backdrop-invert:  ;
  --tw-backdrop-opacity:  ;
  --tw-backdrop-saturate:  ;
  --tw-backdrop-sepia:  ;
  --tw-contain-size:  ;
  --tw-contain-layout:  ;
  --tw-contain-paint:  ;
  --tw-contain-style:  ;
}

/*
! tailwindcss v3.4.18 | MIT License | https://tailwindcss.com
*/

/*
1. Prevent padding and border from affecting element width. (https://github.com/mozdevs/cssremedy/issues/4)
2. Allow adding a border to an element by just adding a border-width. (https://github.com/tailwindcss/tailwindcss/pull/116)
*/

*,
::before,
::after {
  box-sizing: border-box;
  /* 1 */
  border-width: 0;
  /* 2 */
  border-style: solid;
  /* 2 */
  border-color: #e5e7eb;
  /* 2 */
}

::before,
::after {
  --tw-content: '';
}

/*
1. Use a consistent sensible line-height in all browsers.
2. Prevent adjustments of font size after orientation changes in iOS.
3. Use a more readable tab size.
4. Use the user's configured `sans` font-family by default.
5. Use the user's configured `sans` font-feature-settings by default.
6. Use the user's configured `sans` font-variation-settings by default.
7. Disable tap highlights on iOS
*/

html,
:host {
  line-height: 1.5;
  /* 1 */
  -webkit-text-size-adjust: 100%;
  /* 2 */
  -moz-tab-size: 4;
  /* 3 */
  -o-tab-size: 4;
     tab-size: 4;
  /* 3 */
  font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
  /* 4 */
  font-feature-settings: normal;
  /* 5 */
  font-variation-settings: normal;
  /* 6 */
  -webkit-tap-highlight-color: transparent;
  /* 7 */
}

/*
1. Remove the margin in all browsers.
2. Inherit line-height from `html` so users can set them as a class directly on the `html` element.
*/

body {
  margin: 0;
  /* 1 */
  line-height: inherit;
  /* 2 */
}

/*
1. Add the correct height in Firefox.
2. Correct the inheritance of border color in Firefox. (https://bugzilla.mozilla.org/show_bug.cgi?id=190655)
3. Ensure horizontal rules are visible by default.
*/

hr {
  height: 0;
  /* 1 */
  color: inherit;
  /* 2 */
  border-top-width: 1px;
  /* 3 */
}

/*
Add the correct text decoration in Chrome, Edge, and Safari.
*/

abbr:where([title]) {
  -webkit-text-decoration: underline dotted;
          text-decoration: underline dotted;
}

/*
Remove the default font size and weight for headings.
*/

h1,
h2,
h3,
h4,
h5,
h6 {
  font-size: inherit;
  font-weight: inherit;
}

/*
Reset links to optimize for opt-in styling instead of opt-out.
*/

a {
  color: inherit;
  text-decoration: inherit;
}

/*
Add the correct font weight in Edge and Safari.
*/

b,
strong {
  font-weight: bolder;
}

/*
1. Use the user's configured `mono` font-family by default.
2. Use the user's configured `mono` font-feature-settings by default.
3. Use the user's configured `mono` font-variation-settings by default.
4. Correct the odd `em` font sizing in all browsers.
*/

code,
kbd,
samp,
pre {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  /* 1 */
  font-feature-settings: normal;
  /* 2 */
  font-variation-settings: normal;
  /* 3 */
  font-size: 1em;
  /* 4 */
}

/*
Add the correct font size in all browsers.
*/

small {
  font-size: 80%;
}

/*
Prevent `sub` and `sup` elements from affecting the line height in all browsers.
*/

sub,
sup {
  font-size: 75%;
  line-height: 0;
  position: relative;
  vertical-align: baseline;
}

sub {
  bottom: -0.25em;
}

sup {
  top: -0.5em;
}

/*
1. Remove text indentation from table contents in Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=999088, https://bugs.webkit.org/show_bug.cgi?id=201297)
2. Correct table border color inheritance in all Chrome and Safari. (https://bugs.chromium.org/p/chromium/issues/detail?id=935729, https://bugs.webkit.org/show_bug.cgi?id=195016)
3. Remove gaps between table borders by default.
*/

table {
  text-indent: 0;
  /* 1 */
  border-color: inherit;
  /* 2 */
  border-collapse: collapse;
  /* 3 */
}

/*
1. Change the font styles in all browsers.
2. Remove the margin in Firefox and Safari.
3. Remove default padding in all browsers.
*/

button,
input,
optgroup,
select,
textarea {
  font-family: inherit;
  /* 1 */
  font-feature-settings: inherit;
  /* 1 */
  font-variation-settings: inherit;
  /* 1 */
  font-size: 100%;
  /* 1 */
  font-weight: inherit;
  /* 1 */
  line-height: inherit;
  /* 1 */
  letter-spacing: inherit;
  /* 1 */
  color: inherit;
  /* 1 */
  margin: 0;
  /* 2 */
  padding: 0;
  /* 3 */
}

/*
Remove the inheritance of text transform in Edge and Firefox.
*/

button,
select {
  text-transform: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Remove default button styles.
*/

button,
input:where([type='button']),
input:where([type='reset']),
input:where([type='submit']) {
  -webkit-appearance: button;
  /* 1 */
  background-color: transparent;
  /* 2 */
  background-image: none;
  /* 2 */
}

/*
Use the modern Firefox focus style for all focusable elements.
*/

:-moz-focusring {
  outline: auto;
}

/*
Remove the additional `:invalid` styles in Firefox. (https://github.com/mozilla/gecko-dev/blob/2f9eacd9d3d995c937b4251a5557d95d494c9be1/layout/style/res/forms.css#L728-L737)
*/

:-moz-ui-invalid {
  box-shadow: none;
}

/*
Add the correct vertical alignment in Chrome and Firefox.
*/

progress {
  vertical-align: baseline;
}

/*
Correct the cursor style of increment and decrement buttons in Safari.
*/

::-webkit-inner-spin-button,
::-webkit-outer-spin-button {
  height: auto;
}

/*
1. Correct the odd appearance in Chrome and Safari.
2. Correct the outline style in Safari.
*/

[type='search'] {
  -webkit-appearance: textfield;
  /* 1 */
  outline-offset: -2px;
  /* 2 */
}

/*
Remove the inner padding in Chrome and Safari on macOS.
*/

::-webkit-search-decoration {
  -webkit-appearance: none;
}

/*
1. Correct the inability to style clickable types in iOS and Safari.
2. Change font properties to `inherit` in Safari.
*/

::-webkit-file-upload-button {
  -webkit-appearance: button;
  /* 1 */
  font: inherit;
  /* 2 */
}

/*
Add the correct display in Chrome and Safari.
*/

summary {
  display: list-item;
}

/*
Removes the default spacing and border for appropriate elements.
*/

blockquote,
dl,
dd,
h1,
h2,
h3,
h4,
h5,
h6,
hr,
figure,
p,
pre {
  margin: 0;
}

fieldset {
  margin: 0;
  padding: 0;
}

legend {
  padding: 0;
}

ol,
ul,
menu {
  list-style: none;
  margin: 0;
  padding: 0;
}

/*
Reset default styling for dialogs.
*/

dialog {
  padding: 0;
}

/*
Prevent resizing textareas horizontally by default.
*/

textarea {
  resize: vertical;
}

/*
1. Reset the default placeholder opacity in Firefox. (https://github.com/tailwindlabs/tailwindcss/issues/3300)
2. Set the default placeholder color to the user's configured gray 400 color.
*/

input::-moz-placeholder, textarea::-moz-placeholder {
  opacity: 1;
  /* 1 */
  color: #9ca3af;
  /* 2 */
}

input::placeholder,
textarea::placeholder {
  opacity: 1;
  /* 1 */
  color: #9ca3af;
  /* 2 */
}

/*
Set the default cursor for buttons.
*/

button,
[role="button"] {
  cursor: pointer;
}

/*
Make sure disabled buttons don't get the pointer cursor.
*/

:disabled {
  cursor: default;
}

/*
1. Make replaced elements `display: block` by default. (https://github.com/mozdevs/cssremedy/issues/14)
2. Add `vertical-align: middle` to align replaced elements more sensibly by default. (https://github.com/jensimmons/cssremedy/issues/14#issuecomment-634934210)
   This can trigger a poorly considered lint error in some tools but is included by design.
*/

img,
svg,
video,
canvas,
audio,
iframe,
embed,
object {
  display: block;
  /* 1 */
  vertical-align: middle;
  /* 2 */
}

/*
Constrain images and videos to the parent width and preserve their intrinsic aspect ratio. (https://github.com/mozdevs/cssremedy/issues/14)
*/

img,
video {
  max-width: 100%;
  height: auto;
}

/* Make elements with the HTML hidden attribute stay hidden by default */

[hidden]:where(:not([hidden="until-found"])) {
  display: none;
}

.container {
  width: 100%;
}

@media (min-width: 640px) {
  .container {
    max-width: 640px;
  }
}

@media (min-width: 768px) {
  .container {
    max-width: 768px;
  }
}

@media (min-width: 1024px) {
  .container {
    max-width: 1024px;
  }
}

@media (min-width: 1280px) {
  .container {
    max-width: 1280px;
  }
}

@media (min-width: 1536px) {
  .container {
    max-width: 1536px;
  }
}

.absolute {
  position: absolute;
}

.relative {
  position: relative;
}

.inset-0 {
  inset: 0px;
}

.isolate {
  isolation: isolate;
}

.block {
  display: block;
}

.hidden {
  display: none;
}

.h-\[100dvh\] {
  height: 100dvh;
}

.h-full {
  height: 100%;
}

.w-full {
  width: 100%;
}

.resize {
  resize: both;
}

.overflow-x-clip {
  overflow-x: clip;
}

.bg-black {
  --tw-bg-opacity: 1;
  background-color: rgb(0 0 0 / var(--tw-bg-opacity, 1));
}

.outline {
  outline-style: solid;
}

:root {
  --bg: #060402;
  --ink: #f2f2f2;
  --muted: #9a9a9a;
  --neon: #00ff88;
}

html, body, #root {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
}

* {
  box-sizing: border-box;
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var Sp=Object.create;var{getPrototypeOf:kp,defineProperty:uo,getOwnPropertyNames:Ep}=Object;var zp=Object.prototype.hasOwnProperty;var mt=(e,n,t)=>{t=e!=null?Sp(kp(e)):{};let r=n||!e||!e.__esModule?uo(t,"default",{value:e,enumerable:!0}):t;for(let l of Ep(e))if(!zp.call(r,l))uo(r,l,{get:()=>e[l],enumerable:!0});return r};var Nl=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var Cp=(e,n)=>{for(var t in n)uo(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var _p=(e,n)=>()=>(e&&(n=e(e=0)),n);var Sr=Nl((Bp)=>{var wr=Symbol.for("react.element"),Np=Symbol.for("react.portal"),Mp=Symbol.for("react.fragment"),Pp=Symbol.for("react.strict_mode"),Fp=Symbol.for("react.profiler"),Lp=Symbol.for("react.provider"),jp=Symbol.for("react.context"),Tp=Symbol.for("react.forward_ref"),$p=Symbol.for("react.suspense"),Dp=Symbol.for("react.memo"),Up=Symbol.for("react.lazy"),la=Symbol.iterator;function Wp(e){if(e===null||typeof e!=="object")return null;return e=la&&e[la]||e["@@iterator"],typeof e==="function"?e:null}var ia={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},sa=Object.assign,aa={};function Qt(e,n,t){this.props=e,this.context=n,this.refs=aa,this.updater=t||ia}Qt.prototype.isReactComponent={};Qt.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};Qt.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function fa(){}fa.prototype=Qt.prototype;function io(e,n,t){this.props=e,this.context=n,this.refs=aa,this.updater=t||ia}var so=io.prototype=new fa;so.constructor=io;sa(so,Qt.prototype);so.isPureReactComponent=!0;var ua=Array.isArray,ca=Object.prototype.hasOwnProperty,ao={current:null},da={key:!0,ref:!0,__self:!0,__source:!0};function pa(e,n,t){var r,l={},u=null,o=null;if(n!=null)for(r in n.ref!==void 0&&(o=n.ref),n.key!==void 0&&(u=""+n.key),n)ca.call(n,r)&&!da.hasOwnProperty(r)&&(l[r]=n[r]);var i=arguments.length-2;if(i===1)l.children=t;else if(1<i){for(var s=Array(i),f=0;f<i;f++)s[f]=arguments[f+2];l.children=s}if(e&&e.defaultProps)for(r in i=e.defaultProps,i)l[r]===void 0&&(l[r]=i[r]);return{$$typeof:wr,type:e,key:u,ref:o,props:l,_owner:ao.current}}function Qp(e,n){return{$$typeof:wr,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function fo(e){return typeof e==="object"&&e!==null&&e.$$typeof===wr}function Hp(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var oa=/\/+/g;function oo(e,n){return typeof e==="object"&&e!==null&&e.key!=null?Hp(""+e.key):n.toString(36)}function Pl(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var o=!1;if(e===null)o=!0;else switch(u){case"string":case"number":o=!0;break;case"object":switch(e.$$typeof){case wr:case Np:o=!0}}if(o)return o=e,l=l(o),e=r===""?"."+oo(o,0):r,ua(l)?(t="",e!=null&&(t=e.replace(oa,"$&/")+"/"),Pl(l,n,t,"",function(f){return f})):l!=null&&(fo(l)&&(l=Qp(l,t+(!l.key||o&&o.key===l.key?"":(""+l.key).replace(oa,"$&/")+"/")+e)),n.push(l)),1;if(o=0,r=r===""?".":r+":",ua(e))for(var i=0;i<e.length;i++){u=e[i];var s=r+oo(u,i);o+=Pl(u,n,t,s,l)}else if(s=Wp(e),typeof s==="function")for(e=s.call(e),i=0;!(u=e.next()).done;)u=u.value,s=r+oo(u,i++),o+=Pl(u,n,t,s,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return o}function Ml(e,n,t){if(e==null)return e;var r=[],l=0;return Pl(e,r,"","",function(u){return n.call(t,u,l++)}),r}function Ip(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var We={current:null},Fl={transition:null},Vp={ReactCurrentDispatcher:We,ReactCurrentBatchConfig:Fl,ReactCurrentOwner:ao};function ma(){throw Error("act(...) is not supported in production builds of React.")}Bp.Children={map:Ml,forEach:function(e,n,t){Ml(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return Ml(e,function(){n++}),n},toArray:function(e){return Ml(e,function(n){return n})||[]},only:function(e){if(!fo(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};Bp.Component=Qt;Bp.Fragment=Mp;Bp.Profiler=Fp;Bp.PureComponent=io;Bp.StrictMode=Pp;Bp.Suspense=$p;Bp.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Vp;Bp.act=ma;Bp.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=sa({},e.props),l=e.key,u=e.ref,o=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,o=ao.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var i=e.type.defaultProps;for(s in n)ca.call(n,s)&&!da.hasOwnProperty(s)&&(r[s]=n[s]===void 0&&i!==void 0?i[s]:n[s])}var s=arguments.length-2;if(s===1)r.children=t;else if(1<s){i=Array(s);for(var f=0;f<s;f++)i[f]=arguments[f+2];r.children=i}return{$$typeof:wr,type:e.type,key:l,ref:u,props:r,_owner:o}};Bp.createContext=function(e){return e={$$typeof:jp,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Lp,_context:e},e.Consumer=e};Bp.createElement=pa;Bp.createFactory=function(e){var n=pa.bind(null,e);return n.type=e,n};Bp.createRef=function(){return{current:null}};Bp.forwardRef=function(e){return{$$typeof:Tp,render:e}};Bp.isValidElement=fo;Bp.lazy=function(e){return{$$typeof:Up,_payload:{_status:-1,_result:e},_init:Ip}};Bp.memo=function(e,n){return{$$typeof:Dp,type:e,compare:n===void 0?null:n}};Bp.startTransition=function(e){var n=Fl.transition;Fl.transition={};try{e()}finally{Fl.transition=n}};Bp.unstable_act=ma;Bp.useCallback=function(e,n){return We.current.useCallback(e,n)};Bp.useContext=function(e){return We.current.useContext(e)};Bp.useDebugValue=function(){};Bp.useDeferredValue=function(e){return We.current.useDeferredValue(e)};Bp.useEffect=function(e,n){return We.current.useEffect(e,n)};Bp.useId=function(){return We.current.useId()};Bp.useImperativeHandle=function(e,n,t){return We.current.useImperativeHandle(e,n,t)};Bp.useInsertionEffect=function(e,n){return We.current.useInsertionEffect(e,n)};Bp.useLayoutEffect=function(e,n){return We.current.useLayoutEffect(e,n)};Bp.useMemo=function(e,n){return We.current.useMemo(e,n)};Bp.useReducer=function(e,n,t){return We.current.useReducer(e,n,t)};Bp.useRef=function(e){return We.current.useRef(e)};Bp.useState=function(e){return We.current.useState(e)};Bp.useSyncExternalStore=function(e,n,t){return We.current.useSyncExternalStore(e,n,t)};Bp.useTransition=function(){return We.current.useTransition()};Bp.version="18.3.1"});var ka=Nl((_0)=>{function po(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Ll(l,n))e[r]=n,e[t]=l,t=r;else break e}}function on(e){return e.length===0?null:e[0]}function Dl(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var o=2*(r+1)-1,i=e[o],s=o+1,f=e[s];if(0>Ll(i,t))s<l&&0>Ll(f,i)?(e[r]=f,e[s]=t,r=s):(e[r]=i,e[o]=t,r=o);else if(s<l&&0>Ll(f,t))e[r]=f,e[s]=t,r=s;else break e}}return n}function Ll(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")mo=performance,_0.unstable_now=function(){return mo.now()};else jl=Date,ho=jl.now(),_0.unstable_now=function(){return jl.now()-ho};var mo,jl,ho,kn=[],Zn=[],C0=1,Xe=null,Me=3,Ul=!1,ht=!1,Er=!1,va=typeof setTimeout==="function"?setTimeout:null,ya=typeof clearTimeout==="function"?clearTimeout:null,ha=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function vo(e){for(var n=on(Zn);n!==null;){if(n.callback===null)Dl(Zn);else if(n.startTime<=e)Dl(Zn),n.sortIndex=n.expirationTime,po(kn,n);else break;n=on(Zn)}}function go(e){if(Er=!1,vo(e),!ht)if(on(kn)!==null)ht=!0,So(wo);else{var n=on(Zn);n!==null&&ko(go,n.startTime-e)}}function wo(e,n){ht=!1,Er&&(Er=!1,ya(zr),zr=-1),Ul=!0;var t=Me;try{vo(n);for(Xe=on(kn);Xe!==null&&(!(Xe.expirationTime>n)||e&&!Sa());){var r=Xe.callback;if(typeof r==="function"){Xe.callback=null,Me=Xe.priorityLevel;var l=r(Xe.expirationTime<=n);n=_0.unstable_now(),typeof l==="function"?Xe.callback=l:Xe===on(kn)&&Dl(kn),vo(n)}else Dl(kn);Xe=on(kn)}if(Xe!==null)var u=!0;else{var o=on(Zn);o!==null&&ko(go,o.startTime-n),u=!1}return u}finally{Xe=null,Me=t,Ul=!1}}var Wl=!1,Tl=null,zr=-1,ga=5,wa=-1;function Sa(){return _0.unstable_now()-wa<ga?!1:!0}function co(){if(Tl!==null){var e=_0.unstable_now();wa=e;var n=!0;try{n=Tl(!0,e)}finally{n?kr():(Wl=!1,Tl=null)}}else Wl=!1}var kr;if(typeof ha==="function")kr=function(){ha(co)};else if(typeof MessageChannel<"u")$l=new MessageChannel,yo=$l.port2,$l.port1.onmessage=co,kr=function(){yo.postMessage(null)};else kr=function(){va(co,0)};var $l,yo;function So(e){Tl=e,Wl||(Wl=!0,kr())}function ko(e,n){zr=va(function(){e(_0.unstable_now())},n)}_0.unstable_IdlePriority=5;_0.unstable_ImmediatePriority=1;_0.unstable_LowPriority=4;_0.unstable_NormalPriority=3;_0.unstable_Profiling=null;_0.unstable_UserBlockingPriority=2;_0.unstable_cancelCallback=function(e){e.callback=null};_0.unstable_continueExecution=function(){ht||Ul||(ht=!0,So(wo))};_0.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):ga=0<e?Math.floor(1000/e):5};_0.unstable_getCurrentPriorityLevel=function(){return Me};_0.unstable_getFirstCallbackNode=function(){return on(kn)};_0.unstable_next=function(e){switch(Me){case 1:case 2:case 3:var n=3;break;default:n=Me}var t=Me;Me=n;try{return e()}finally{Me=t}};_0.unstable_pauseExecution=function(){};_0.unstable_requestPaint=function(){};_0.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=Me;Me=e;try{return n()}finally{Me=t}};_0.unstable_scheduleCallback=function(e,n,t){var r=_0.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:C0++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,po(Zn,e),on(kn)===null&&e===on(Zn)&&(Er?(ya(zr),zr=-1):Er=!0,ko(go,t-r))):(e.sortIndex=l,po(kn,e),ht||Ul||(ht=!0,So(wo))),e};_0.unstable_shouldYield=Sa;_0.unstable_wrapCallback=function(e){var n=Me;return function(){var t=Me;Me=n;try{return e.apply(this,arguments)}finally{Me=t}}}});var Ms={};Cp(Ms,{version:()=>Wd,unstable_renderSubtreeIntoContainer:()=>Ud,unstable_batchedUpdates:()=>Dd,unmountComponentAtNode:()=>$d,render:()=>Td,hydrateRoot:()=>jd,hydrate:()=>Ld,flushSync:()=>Fd,findDOMNode:()=>Pd,createRoot:()=>Md,createPortal:()=>Nd,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>_d});function S(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Ft(e,n){ur(e,n),ur(e+"Capture",n)}function ur(e,n){xr[e]=n;for(e=0;e<n.length;e++)Pf.add(n[e])}function O0(e){if(Zo.call(za,e))return!0;if(Zo.call(Ea,e))return!1;if(R0.test(e))return za[e]=!0;return Ea[e]=!0,!1}function J0(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function G0(e,n,t,r){if(n===null||typeof n>"u"||J0(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function Ie(e,n,t,r,l,u,o){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=o}function Hi(e){return e[1].toUpperCase()}function Ii(e,n,t,r){var l=_e.hasOwnProperty(n)?_e[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")G0(n,t,l,r)&&(t=null),r||l===null?O0(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Cr(e){if(e===null||typeof e!=="object")return null;return e=Ca&&e[Ca]||e["@@iterator"],typeof e==="function"?e:null}function jr(e){if(Eo===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);Eo=n&&n[1]||""}return`
`+Eo+e}function Co(e,n){if(!e||zo)return"";zo=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(f){var r=f}Reflect.construct(e,[],n)}else{try{n.call()}catch(f){r=f}e.call(n.prototype)}else{try{throw Error()}catch(f){r=f}e()}}catch(f){if(f&&r&&typeof f.stack==="string"){for(var l=f.stack.split(`
`),u=r.stack.split(`
`),o=l.length-1,i=u.length-1;1<=o&&0<=i&&l[o]!==u[i];)i--;for(;1<=o&&0<=i;o--,i--)if(l[o]!==u[i]){if(o!==1||i!==1)do if(o--,i--,0>i||l[o]!==u[i]){var s=`
`+l[o].replace(" at new "," at ");return e.displayName&&s.includes("<anonymous>")&&(s=s.replace("<anonymous>",e.displayName)),s}while(1<=o&&0<=i);break}}}finally{zo=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?jr(e):""}function x0(e){switch(e.tag){case 5:return jr(e.type);case 16:return jr("Lazy");case 13:return jr("Suspense");case 19:return jr("SuspenseList");case 0:case 2:case 15:return e=Co(e.type,!1),e;case 11:return e=Co(e.type.render,!1),e;case 1:return e=Co(e.type,!0),e;default:return""}}function Go(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case Kt:return"Fragment";case Bt:return"Portal";case Ro:return"Profiler";case Vi:return"StrictMode";case Oo:return"Suspense";case Jo:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case Lf:return(e.displayName||"Context")+".Consumer";case Ff:return(e._context.displayName||"Context")+".Provider";case Bi:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Ki:return n=e.displayName||null,n!==null?n:Go(e.type)||"Memo";case On:n=e._payload,e=e._init;try{return Go(e(n))}catch(t){}}return null}function q0(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Go(n);case 8:return n===Vi?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function ut(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function Tf(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function X0(e){var n=Tf(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(o){r=""+o,u.call(this,o)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(o){r=""+o},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function Hl(e){e._valueTracker||(e._valueTracker=X0(e))}function $f(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=Tf(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function au(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function xo(e,n){var t=n.checked;return se({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function _a(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=ut(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function Df(e,n){n=n.checked,n!=null&&Ii(e,"checked",n,!1)}function qo(e,n){Df(e,n);var t=ut(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?Xo(e,n.type,t):n.hasOwnProperty("defaultValue")&&Xo(e,n.type,ut(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function Na(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function Xo(e,n,t){if(n!=="number"||au(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function bt(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+ut(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function Ao(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(S(91));return se({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function Ma(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(S(92));if(Tr(t)){if(1<t.length)throw Error(S(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:ut(t)}}function Uf(e,n){var t=ut(n.value),r=ut(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function Pa(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function Wf(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function Yo(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?Wf(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function qr(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function Hf(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||Ir.hasOwnProperty(e)&&Ir[e]?(""+n).trim():n+"px"}function If(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=Hf(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function bo(e,n){if(n){if(Y0[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(S(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(S(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(S(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(S(62))}}function ei(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function Zi(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function Fa(e){if(e=pl(e)){if(typeof ti!=="function")throw Error(S(280));var n=e.stateNode;n&&(n=Qu(n),ti(e.stateNode,e.type,n))}}function Vf(e){er?nr?nr.push(e):nr=[e]:er=e}function Bf(){if(er){var e=er,n=nr;if(nr=er=null,Fa(e),n)for(e=0;e<n.length;e++)Fa(n[e])}}function Kf(e,n){return e(n)}function Zf(){}function Rf(e,n,t){if(_o)return e(n,t);_o=!0;try{return Kf(e,n,t)}finally{if(_o=!1,er!==null||nr!==null)Zf(),Bf()}}function Xr(e,n){var t=e.stateNode;if(t===null)return null;var r=Qu(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(S(231,n,typeof t));return t}function b0(e,n,t,r,l,u,o,i,s){var f=Array.prototype.slice.call(arguments,3);try{n.apply(t,f)}catch(v){this.onError(v)}}function nm(e,n,t,r,l,u,o,i,s){Vr=!1,fu=null,b0.apply(em,arguments)}function tm(e,n,t,r,l,u,o,i,s){if(nm.apply(this,arguments),Vr){if(Vr){var f=fu;Vr=!1,fu=null}else throw Error(S(198));cu||(cu=!0,li=f)}}function Lt(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Of(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function La(e){if(Lt(e)!==e)throw Error(S(188))}function rm(e){var n=e.alternate;if(!n){if(n=Lt(e),n===null)throw Error(S(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return La(l),e;if(u===r)return La(l),n;u=u.sibling}throw Error(S(188))}if(t.return!==r.return)t=l,r=u;else{for(var o=!1,i=l.child;i;){if(i===t){o=!0,t=l,r=u;break}if(i===r){o=!0,r=l,t=u;break}i=i.sibling}if(!o){for(i=u.child;i;){if(i===t){o=!0,t=u,r=l;break}if(i===r){o=!0,r=u,t=l;break}i=i.sibling}if(!o)throw Error(S(189))}}if(t.alternate!==r)throw Error(S(190))}if(t.tag!==3)throw Error(S(188));return t.stateNode.current===t?e:n}function Jf(e){return e=rm(e),e!==null?Gf(e):null}function Gf(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=Gf(e);if(n!==null)return n;e=e.sibling}return null}function sm(e){if(_n&&typeof _n.onCommitFiberRoot==="function")try{_n.onCommitFiberRoot($u,e,void 0,(e.current.flags&128)===128)}catch(n){}}function cm(e){return e>>>=0,e===0?32:31-(am(e)/fm|0)|0}function $r(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function pu(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,o=t&268435455;if(o!==0){var i=o&~l;i!==0?r=$r(i):(u&=o,u!==0&&(r=$r(u)))}else o=t&~l,o!==0?r=$r(o):u!==0&&(r=$r(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-dn(n),l=1<<t,r|=e[t],n&=~l;return r}function dm(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function pm(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var o=31-dn(u),i=1<<o,s=l[o];if(s===-1){if((i&t)===0||(i&r)!==0)l[o]=dm(i,n)}else s<=n&&(e.expiredLanes|=i);u&=~i}}function ui(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Af(){var e=Vl;return Vl<<=1,(Vl&4194240)===0&&(Vl=64),e}function No(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function cl(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-dn(n),e[n]=t}function mm(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-dn(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function Oi(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-dn(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function Yf(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function Ta(e,n){switch(e){case"focusin":case"focusout":An=null;break;case"dragenter":case"dragleave":Yn=null;break;case"mouseover":case"mouseout":bn=null;break;case"pointerover":case"pointerout":Ar.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":Yr.delete(n.pointerId)}}function _r(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=pl(n),n!==null&&Ji(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function vm(e,n,t,r,l){switch(n){case"focusin":return An=_r(An,e,n,t,r,l),!0;case"dragenter":return Yn=_r(Yn,e,n,t,r,l),!0;case"mouseover":return bn=_r(bn,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return Ar.set(u,_r(Ar.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,Yr.set(u,_r(Yr.get(u)||null,e,n,t,r,l)),!0}return!1}function rc(e){var n=wt(e.target);if(n!==null){var t=Lt(n);if(t!==null){if(n=t.tag,n===13){if(n=Of(t),n!==null){e.blockedOn=n,tc(e.priority,function(){ec(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Yl(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=ii(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);ni=r,t.target.dispatchEvent(r),ni=null}else return n=pl(t),n!==null&&Ji(n),e.blockedOn=t,!1;n.shift()}return!0}function $a(e,n,t){Yl(e)&&t.delete(n)}function ym(){oi=!1,An!==null&&Yl(An)&&(An=null),Yn!==null&&Yl(Yn)&&(Yn=null),bn!==null&&Yl(bn)&&(bn=null),Ar.forEach($a),Yr.forEach($a)}function Nr(e,n){e.blockedOn===n&&(e.blockedOn=null,oi||(oi=!0,re.unstable_scheduleCallback(re.unstable_NormalPriority,ym)))}function br(e){function n(l){return Nr(l,e)}if(0<Kl.length){Nr(Kl[0],e);for(var t=1;t<Kl.length;t++){var r=Kl[t];r.blockedOn===e&&(r.blockedOn=null)}}An!==null&&Nr(An,e),Yn!==null&&Nr(Yn,e),bn!==null&&Nr(bn,e),Ar.forEach(n),Yr.forEach(n);for(t=0;t<Gn.length;t++)r=Gn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<Gn.length&&(t=Gn[0],t.blockedOn===null);)rc(t),t.blockedOn===null&&Gn.shift()}function gm(e,n,t,r){var l=q,u=tr.transition;tr.transition=null;try{q=1,Gi(e,n,t,r)}finally{q=l,tr.transition=u}}function wm(e,n,t,r){var l=q,u=tr.transition;tr.transition=null;try{q=4,Gi(e,n,t,r)}finally{q=l,tr.transition=u}}function Gi(e,n,t,r){if(mu){var l=ii(e,n,t,r);if(l===null)To(e,n,r,hu,t),Ta(e,r);else if(vm(l,e,n,t,r))r.stopPropagation();else if(Ta(e,r),n&4&&-1<hm.indexOf(e)){for(;l!==null;){var u=pl(l);if(u!==null&&bf(u),u=ii(e,n,t,r),u===null&&To(e,n,r,hu,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else To(e,n,r,null,t)}}function ii(e,n,t,r){if(hu=null,e=Zi(r),e=wt(e),e!==null)if(n=Lt(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Of(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return hu=e,null}function lc(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(om()){case Ri:return 1;case qf:return 4;case du:case im:return 16;case Xf:return 536870912;default:return 16}default:return 16}}function uc(){if(bl)return bl;var e,n=xi,t=n.length,r,l="value"in qn?qn.value:qn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var o=t-e;for(r=1;r<=o&&n[t-r]===l[u-r];r++);return bl=l.slice(e,1<r?1-r:void 0)}function eu(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function Zl(){return!0}function Da(){return!1}function qe(e){function n(t,r,l,u,o){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=o,this.currentTarget=null;for(var i in e)e.hasOwnProperty(i)&&(t=e[i],this[i]=t?t(u):u[i]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?Zl:Da,this.isPropagationStopped=Da,this}return se(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=Zl)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=Zl)},persist:function(){},isPersistent:Zl}),n}function Tm(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=jm[e])?!!n[e]:!1}function Xi(){return Tm}function ic(e,n){switch(e){case"keyup":return Km.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function sc(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function Rm(e,n){switch(e){case"compositionend":return sc(n);case"keypress":if(n.which!==32)return null;return Ia=!0,Ha;case"textInput":return e=n.data,e===Ha&&Ia?null:e;default:return null}}function Om(e,n){if(Zt)return e==="compositionend"||!Ai&&ic(e,n)?(e=uc(),bl=xi=qn=null,Zt=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return oc&&n.locale!=="ko"?null:n.data;default:return null}}function Va(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!Jm[e.type]:n==="textarea"?!0:!1}function ac(e,n,t,r){Vf(r),n=vu(n,"onChange"),0<n.length&&(t=new qi("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function Gm(e){Sc(e,0)}function Uu(e){var n=Jt(e);if($f(n))return e}function xm(e,n){if(e==="change")return n}function Ba(){Kr&&(Kr.detachEvent("onpropertychange",cc),el=Kr=null)}function cc(e){if(e.propertyName==="value"&&Uu(el)){var n=[];ac(n,el,e,Zi(e)),Rf(Gm,n)}}function qm(e,n,t){e==="focusin"?(Ba(),Kr=n,el=t,Kr.attachEvent("onpropertychange",cc)):e==="focusout"&&Ba()}function Xm(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Uu(el)}function Am(e,n){if(e==="click")return Uu(n)}function Ym(e,n){if(e==="input"||e==="change")return Uu(n)}function bm(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function nl(e,n){if(mn(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!Zo.call(n,l)||!mn(e[l],n[l]))return!1}return!0}function Ka(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Za(e,n){var t=Ka(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Ka(t)}}function dc(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?dc(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function pc(){for(var e=window,n=au();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=au(e.document)}return n}function Yi(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function e1(e){var n=pc(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&dc(t.ownerDocument.documentElement,t)){if(r!==null&&Yi(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=Za(t,u);var o=Za(t,r);l&&o&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==o.node||e.focusOffset!==o.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(o.node,o.offset)):(n.setEnd(o.node,o.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function Ra(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;ai||Rt==null||Rt!==au(r)||(r=Rt,("selectionStart"in r)&&Yi(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),Zr&&nl(Zr,r)||(Zr=r,r=vu(si,"onSelect"),0<r.length&&(n=new qi("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=Rt)))}function Rl(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function Wu(e){if(Lo[e])return Lo[e];if(!Ot[e])return e;var n=Ot[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in mc)return Lo[e]=n[t];return e}function it(e,n){wc.set(e,n),Ft(n,[e])}function Ja(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,tm(r,n,void 0,e),e.currentTarget=null}function Sc(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var o=r.length-1;0<=o;o--){var i=r[o],s=i.instance,f=i.currentTarget;if(i=i.listener,s!==u&&l.isPropagationStopped())break e;Ja(l,i,f),u=s}else for(o=0;o<r.length;o++){if(i=r[o],s=i.instance,f=i.currentTarget,i=i.listener,s!==u&&l.isPropagationStopped())break e;Ja(l,i,f),u=s}}}if(cu)throw e=li,cu=!1,li=null,e}function ee(e,n){var t=n[vi];t===void 0&&(t=n[vi]=new Set);var r=e+"__bubble";t.has(r)||(kc(n,e,2,!1),t.add(r))}function jo(e,n,t){var r=0;n&&(r|=4),kc(t,e,r,n)}function tl(e){if(!e[Ol]){e[Ol]=!0,Pf.forEach(function(t){t!=="selectionchange"&&(t1.has(t)||jo(t,!1,e),jo(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[Ol]||(n[Ol]=!0,jo("selectionchange",!1,n))}}function kc(e,n,t,r){switch(lc(n)){case 1:var l=gm;break;case 4:l=wm;break;default:l=Gi}t=l.bind(null,n,t,e),l=void 0,!ri||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function To(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var o=r.tag;if(o===3||o===4){var i=r.stateNode.containerInfo;if(i===l||i.nodeType===8&&i.parentNode===l)break;if(o===4)for(o=r.return;o!==null;){var s=o.tag;if(s===3||s===4){if(s=o.stateNode.containerInfo,s===l||s.nodeType===8&&s.parentNode===l)return}o=o.return}for(;i!==null;){if(o=wt(i),o===null)return;if(s=o.tag,s===5||s===6){r=u=o;continue e}i=i.parentNode}}r=r.return}Rf(function(){var f=u,v=Zi(t),y=[];e:{var h=wc.get(e);if(h!==void 0){var g=qi,p=e;switch(e){case"keypress":if(eu(t)===0)break e;case"keydown":case"keyup":g=Dm;break;case"focusin":p="focus",g=Fo;break;case"focusout":p="blur",g=Fo;break;case"beforeblur":case"afterblur":g=Fo;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":g=Ua;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":g=Em;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":g=Qm;break;case hc:case vc:case yc:g=_m;break;case gc:g=Im;break;case"scroll":g=Sm;break;case"wheel":g=Bm;break;case"copy":case"cut":case"paste":g=Mm;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":g=Qa}var z=(n&4)!==0,Z=!z&&e==="scroll",c=z?h!==null?h+"Capture":null:h;z=[];for(var a=f,d;a!==null;){d=a;var w=d.stateNode;if(d.tag===5&&w!==null&&(d=w,c!==null&&(w=Xr(a,c),w!=null&&z.push(rl(a,w,d)))),Z)break;a=a.return}0<z.length&&(h=new g(h,p,null,t,v),y.push({event:h,listeners:z}))}}if((n&7)===0){e:{if(h=e==="mouseover"||e==="pointerover",g=e==="mouseout"||e==="pointerout",h&&t!==ni&&(p=t.relatedTarget||t.fromElement)&&(wt(p)||p[Un]))break e;if(g||h){if(h=v.window===v?v:(h=v.ownerDocument)?h.defaultView||h.parentWindow:window,g){if(p=t.relatedTarget||t.toElement,g=f,p=p?wt(p):null,p!==null&&(Z=Lt(p),p!==Z||p.tag!==5&&p.tag!==6))p=null}else g=null,p=f;if(g!==p){if(z=Ua,w="onMouseLeave",c="onMouseEnter",a="mouse",e==="pointerout"||e==="pointerover")z=Qa,w="onPointerLeave",c="onPointerEnter",a="pointer";if(Z=g==null?h:Jt(g),d=p==null?h:Jt(p),h=new z(w,a+"leave",g,t,v),h.target=Z,h.relatedTarget=d,w=null,wt(v)===f&&(z=new z(c,a+"enter",p,t,v),z.target=d,z.relatedTarget=Z,w=z),Z=w,g&&p)n:{z=g,c=p,a=0;for(d=z;d;d=It(d))a++;d=0;for(w=c;w;w=It(w))d++;for(;0<a-d;)z=It(z),a--;for(;0<d-a;)c=It(c),d--;for(;a--;){if(z===c||c!==null&&z===c.alternate)break n;z=It(z),c=It(c)}z=null}else z=null;g!==null&&Ga(y,h,g,z,!1),p!==null&&Z!==null&&Ga(y,Z,p,z,!0)}}}e:{if(h=f?Jt(f):window,g=h.nodeName&&h.nodeName.toLowerCase(),g==="select"||g==="input"&&h.type==="file")var _=xm;else if(Va(h))if(fc)_=Ym;else{_=Xm;var N=qm}else(g=h.nodeName)&&g.toLowerCase()==="input"&&(h.type==="checkbox"||h.type==="radio")&&(_=Am);if(_&&(_=_(e,f))){ac(y,_,t,v);break e}N&&N(e,h,f),e==="focusout"&&(N=h._wrapperState)&&N.controlled&&h.type==="number"&&Xo(h,"number",h.value)}switch(N=f?Jt(f):window,e){case"focusin":if(Va(N)||N.contentEditable==="true")Rt=N,si=f,Zr=null;break;case"focusout":Zr=si=Rt=null;break;case"mousedown":ai=!0;break;case"contextmenu":case"mouseup":case"dragend":ai=!1,Ra(y,t,v);break;case"selectionchange":if(n1)break;case"keydown":case"keyup":Ra(y,t,v)}var F;if(Ai)e:{switch(e){case"compositionstart":var $="onCompositionStart";break e;case"compositionend":$="onCompositionEnd";break e;case"compositionupdate":$="onCompositionUpdate";break e}$=void 0}else Zt?ic(e,t)&&($="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&($="onCompositionStart");if($&&(oc&&t.locale!=="ko"&&(Zt||$!=="onCompositionStart"?$==="onCompositionEnd"&&Zt&&(F=uc()):(qn=v,xi=("value"in qn)?qn.value:qn.textContent,Zt=!0)),N=vu(f,$),0<N.length&&($=new Wa($,e,null,t,v),y.push({event:$,listeners:N}),F?$.data=F:(F=sc(t),F!==null&&($.data=F)))),F=Zm?Rm(e,t):Om(e,t))f=vu(f,"onBeforeInput"),0<f.length&&(v=new Wa("onBeforeInput","beforeinput",null,t,v),y.push({event:v,listeners:f}),v.data=F)}Sc(y,n)})}function rl(e,n,t){return{instance:e,listener:n,currentTarget:t}}function vu(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=Xr(e,t),u!=null&&r.unshift(rl(e,u,l)),u=Xr(e,n),u!=null&&r.push(rl(e,u,l))),e=e.return}return r}function It(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function Ga(e,n,t,r,l){for(var u=n._reactName,o=[];t!==null&&t!==r;){var i=t,s=i.alternate,f=i.stateNode;if(s!==null&&s===r)break;i.tag===5&&f!==null&&(i=f,l?(s=Xr(t,u),s!=null&&o.unshift(rl(t,s,i))):l||(s=Xr(t,u),s!=null&&o.push(rl(t,s,i)))),t=t.return}o.length!==0&&e.push({event:n,listeners:o})}function xa(e){return(typeof e==="string"?e:""+e).replace(r1,`
`).replace(l1,"")}function Jl(e,n,t){if(n=xa(n),xa(e)!==n&&t)throw Error(S(425))}function yu(){}function mi(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function i1(e){setTimeout(function(){throw e})}function $o(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),br(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);br(n)}function et(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function Xa(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function wt(e){var n=e[Cn];if(n)return n;for(var t=e.parentNode;t;){if(n=t[Un]||t[Cn]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=Xa(e);e!==null;){if(t=e[Cn])return t;e=Xa(e)}return n}e=t,t=e.parentNode}return null}function pl(e){return e=e[Cn]||e[Un],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function Jt(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(S(33))}function Qu(e){return e[ll]||null}function st(e){return{current:e}}function ne(e){0>Gt||(e.current=yi[Gt],yi[Gt]=null,Gt--)}function Y(e,n){Gt++,yi[Gt]=e.current,e.current=n}function or(e,n){var t=e.type.contextTypes;if(!t)return ot;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function Re(e){return e=e.childContextTypes,e!==null&&e!==void 0}function gu(){ne(Ze),ne(je)}function Aa(e,n,t){if(je.current!==ot)throw Error(S(168));Y(je,n),Y(Ze,t)}function Ec(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(S(108,q0(e)||"Unknown",l));return se({},t,r)}function wu(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||ot,Ct=je.current,Y(je,e),Y(Ze,Ze.current),!0}function Ya(e,n,t){var r=e.stateNode;if(!r)throw Error(S(169));t?(e=Ec(e,n,Ct),r.__reactInternalMemoizedMergedChildContext=e,ne(Ze),ne(je),Y(je,e)):ne(Ze),Y(Ze,t)}function zc(e){Ln===null?Ln=[e]:Ln.push(e)}function f1(e){Hu=!0,zc(e)}function at(){if(!Do&&Ln!==null){Do=!0;var e=0,n=q;try{var t=Ln;for(q=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}Ln=null,Hu=!1}catch(l){throw Ln!==null&&(Ln=Ln.slice(e+1)),xf(Ri,at),l}finally{q=n,Do=!1}}return null}function yt(e,n){xt[qt++]=ku,xt[qt++]=Su,Su=e,ku=n}function Cc(e,n,t){Ae[Ye++]=jn,Ae[Ye++]=Tn,Ae[Ye++]=_t,_t=e;var r=jn;e=Tn;var l=32-dn(r)-1;r&=~(1<<l),t+=1;var u=32-dn(n)+l;if(30<u){var o=l-l%5;u=(r&(1<<o)-1).toString(32),r>>=o,l-=o,jn=1<<32-dn(n)+l|t<<l|r,Tn=u+e}else jn=1<<u|t<<l|r,Tn=e}function bi(e){e.return!==null&&(yt(e,1),Cc(e,1,0))}function es(e){for(;e===Su;)Su=xt[--qt],xt[qt]=null,ku=xt[--qt],xt[qt]=null;for(;e===_t;)_t=Ae[--Ye],Ae[Ye]=null,Tn=Ae[--Ye],Ae[Ye]=null,jn=Ae[--Ye],Ae[Ye]=null}function _c(e,n){var t=be(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function ba(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,xe=e,Ge=et(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,xe=e,Ge=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=_t!==null?{id:jn,overflow:Tn}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=be(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,xe=e,Ge=null,!0):!1;default:return!1}}function gi(e){return(e.mode&1)!==0&&(e.flags&128)===0}function wi(e){if(te){var n=Ge;if(n){var t=n;if(!ba(e,n)){if(gi(e))throw Error(S(418));n=et(t.nextSibling);var r=xe;n&&ba(e,n)?_c(r,t):(e.flags=e.flags&-4097|2,te=!1,xe=e)}}else{if(gi(e))throw Error(S(418));e.flags=e.flags&-4097|2,te=!1,xe=e}}}function ef(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;xe=e}function Gl(e){if(e!==xe)return!1;if(!te)return ef(e),te=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!mi(e.type,e.memoizedProps)),n&&(n=Ge)){if(gi(e))throw Nc(),Error(S(418));for(;n;)_c(e,n),n=et(n.nextSibling)}if(ef(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(S(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Ge=et(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Ge=null}}else Ge=xe?et(e.stateNode.nextSibling):null;return!0}function Nc(){for(var e=Ge;e;)e=et(e.nextSibling)}function ir(){Ge=xe=null,te=!1}function ns(e){cn===null?cn=[e]:cn.push(e)}function Pr(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(S(309));var r=t.stateNode}if(!r)throw Error(S(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(o){var i=l.refs;o===null?delete i[u]:i[u]=o},n._stringRef=u,n}if(typeof e!=="string")throw Error(S(284));if(!t._owner)throw Error(S(290,e))}return e}function xl(e,n){throw e=Object.prototype.toString.call(n),Error(S(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function nf(e){var n=e._init;return n(e._payload)}function Mc(e){function n(c,a){if(e){var d=c.deletions;d===null?(c.deletions=[a],c.flags|=16):d.push(a)}}function t(c,a){if(!e)return null;for(;a!==null;)n(c,a),a=a.sibling;return null}function r(c,a){for(c=new Map;a!==null;)a.key!==null?c.set(a.key,a):c.set(a.index,a),a=a.sibling;return c}function l(c,a){return c=lt(c,a),c.index=0,c.sibling=null,c}function u(c,a,d){if(c.index=d,!e)return c.flags|=1048576,a;if(d=c.alternate,d!==null)return d=d.index,d<a?(c.flags|=2,a):d;return c.flags|=2,a}function o(c){return e&&c.alternate===null&&(c.flags|=2),c}function i(c,a,d,w){if(a===null||a.tag!==6)return a=Bo(d,c.mode,w),a.return=c,a;return a=l(a,d),a.return=c,a}function s(c,a,d,w){var _=d.type;if(_===Kt)return v(c,a,d.props.children,w,d.key);if(a!==null&&(a.elementType===_||typeof _==="object"&&_!==null&&_.$$typeof===On&&nf(_)===a.type))return w=l(a,d.props),w.ref=Pr(c,a,d),w.return=c,w;return w=su(d.type,d.key,d.props,null,c.mode,w),w.ref=Pr(c,a,d),w.return=c,w}function f(c,a,d,w){if(a===null||a.tag!==4||a.stateNode.containerInfo!==d.containerInfo||a.stateNode.implementation!==d.implementation)return a=Ko(d,c.mode,w),a.return=c,a;return a=l(a,d.children||[]),a.return=c,a}function v(c,a,d,w,_){if(a===null||a.tag!==7)return a=zt(d,c.mode,w,_),a.return=c,a;return a=l(a,d),a.return=c,a}function y(c,a,d){if(typeof a==="string"&&a!==""||typeof a==="number")return a=Bo(""+a,c.mode,d),a.return=c,a;if(typeof a==="object"&&a!==null){switch(a.$$typeof){case Ql:return d=su(a.type,a.key,a.props,null,c.mode,d),d.ref=Pr(c,null,a),d.return=c,d;case Bt:return a=Ko(a,c.mode,d),a.return=c,a;case On:var w=a._init;return y(c,w(a._payload),d)}if(Tr(a)||Cr(a))return a=zt(a,c.mode,d,null),a.return=c,a;xl(c,a)}return null}function h(c,a,d,w){var _=a!==null?a.key:null;if(typeof d==="string"&&d!==""||typeof d==="number")return _!==null?null:i(c,a,""+d,w);if(typeof d==="object"&&d!==null){switch(d.$$typeof){case Ql:return d.key===_?s(c,a,d,w):null;case Bt:return d.key===_?f(c,a,d,w):null;case On:return _=d._init,h(c,a,_(d._payload),w)}if(Tr(d)||Cr(d))return _!==null?null:v(c,a,d,w,null);xl(c,d)}return null}function g(c,a,d,w,_){if(typeof w==="string"&&w!==""||typeof w==="number")return c=c.get(d)||null,i(a,c,""+w,_);if(typeof w==="object"&&w!==null){switch(w.$$typeof){case Ql:return c=c.get(w.key===null?d:w.key)||null,s(a,c,w,_);case Bt:return c=c.get(w.key===null?d:w.key)||null,f(a,c,w,_);case On:var N=w._init;return g(c,a,d,N(w._payload),_)}if(Tr(w)||Cr(w))return c=c.get(d)||null,v(a,c,w,_,null);xl(a,w)}return null}function p(c,a,d,w){for(var _=null,N=null,F=a,$=a=0,k=null;F!==null&&$<d.length;$++){F.index>$?(k=F,F=null):k=F.sibling;var E=h(c,F,d[$],w);if(E===null){F===null&&(F=k);break}e&&F&&E.alternate===null&&n(c,F),a=u(E,a,$),N===null?_=E:N.sibling=E,N=E,F=k}if($===d.length)return t(c,F),te&&yt(c,$),_;if(F===null){for(;$<d.length;$++)F=y(c,d[$],w),F!==null&&(a=u(F,a,$),N===null?_=F:N.sibling=F,N=F);return te&&yt(c,$),_}for(F=r(c,F);$<d.length;$++)k=g(F,c,$,d[$],w),k!==null&&(e&&k.alternate!==null&&F.delete(k.key===null?$:k.key),a=u(k,a,$),N===null?_=k:N.sibling=k,N=k);return e&&F.forEach(function(L){return n(c,L)}),te&&yt(c,$),_}function z(c,a,d,w){var _=Cr(d);if(typeof _!=="function")throw Error(S(150));if(d=_.call(d),d==null)throw Error(S(151));for(var N=_=null,F=a,$=a=0,k=null,E=d.next();F!==null&&!E.done;$++,E=d.next()){F.index>$?(k=F,F=null):k=F.sibling;var L=h(c,F,E.value,w);if(L===null){F===null&&(F=k);break}e&&F&&L.alternate===null&&n(c,F),a=u(L,a,$),N===null?_=L:N.sibling=L,N=L,F=k}if(E.done)return t(c,F),te&&yt(c,$),_;if(F===null){for(;!E.done;$++,E=d.next())E=y(c,E.value,w),E!==null&&(a=u(E,a,$),N===null?_=E:N.sibling=E,N=E);return te&&yt(c,$),_}for(F=r(c,F);!E.done;$++,E=d.next())E=g(F,c,$,E.value,w),E!==null&&(e&&E.alternate!==null&&F.delete(E.key===null?$:E.key),a=u(E,a,$),N===null?_=E:N.sibling=E,N=E);return e&&F.forEach(function(W){return n(c,W)}),te&&yt(c,$),_}function Z(c,a,d,w){if(typeof d==="object"&&d!==null&&d.type===Kt&&d.key===null&&(d=d.props.children),typeof d==="object"&&d!==null){switch(d.$$typeof){case Ql:e:{for(var _=d.key,N=a;N!==null;){if(N.key===_){if(_=d.type,_===Kt){if(N.tag===7){t(c,N.sibling),a=l(N,d.props.children),a.return=c,c=a;break e}}else if(N.elementType===_||typeof _==="object"&&_!==null&&_.$$typeof===On&&nf(_)===N.type){t(c,N.sibling),a=l(N,d.props),a.ref=Pr(c,N,d),a.return=c,c=a;break e}t(c,N);break}else n(c,N);N=N.sibling}d.type===Kt?(a=zt(d.props.children,c.mode,w,d.key),a.return=c,c=a):(w=su(d.type,d.key,d.props,null,c.mode,w),w.ref=Pr(c,a,d),w.return=c,c=w)}return o(c);case Bt:e:{for(N=d.key;a!==null;){if(a.key===N)if(a.tag===4&&a.stateNode.containerInfo===d.containerInfo&&a.stateNode.implementation===d.implementation){t(c,a.sibling),a=l(a,d.children||[]),a.return=c,c=a;break e}else{t(c,a);break}else n(c,a);a=a.sibling}a=Ko(d,c.mode,w),a.return=c,c=a}return o(c);case On:return N=d._init,Z(c,a,N(d._payload),w)}if(Tr(d))return p(c,a,d,w);if(Cr(d))return z(c,a,d,w);xl(c,d)}return typeof d==="string"&&d!==""||typeof d==="number"?(d=""+d,a!==null&&a.tag===6?(t(c,a.sibling),a=l(a,d),a.return=c,c=a):(t(c,a),a=Bo(d,c.mode,w),a.return=c,c=a),o(c)):t(c,a)}return Z}function rs(){ts=Xt=zu=null}function ls(e){var n=Eu.current;ne(Eu),e._currentValue=n}function Si(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function rr(e,n){zu=e,ts=Xt=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(Ke=!0),e.firstContext=null)}function nn(e){var n=e._currentValue;if(ts!==e)if(e={context:e,memoizedValue:n,next:null},Xt===null){if(zu===null)throw Error(S(308));Xt=e,zu.dependencies={lanes:0,firstContext:e}}else Xt=Xt.next=e;return n}function us(e){St===null?St=[e]:St.push(e)}function Fc(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,us(n)):(t.next=l.next,l.next=t),n.interleaved=t,Wn(e,r)}function Wn(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function os(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Lc(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function $n(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function nt(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(O&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,Wn(e,t)}return l=r.interleaved,l===null?(n.next=n,us(r)):(n.next=l.next,l.next=n),r.interleaved=n,Wn(e,t)}function tu(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,Oi(e,t)}}function tf(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var o={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=o:u=u.next=o,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function Cu(e,n,t,r){var l=e.updateQueue;Jn=!1;var{firstBaseUpdate:u,lastBaseUpdate:o}=l,i=l.shared.pending;if(i!==null){l.shared.pending=null;var s=i,f=s.next;s.next=null,o===null?u=f:o.next=f,o=s;var v=e.alternate;v!==null&&(v=v.updateQueue,i=v.lastBaseUpdate,i!==o&&(i===null?v.firstBaseUpdate=f:i.next=f,v.lastBaseUpdate=s))}if(u!==null){var y=l.baseState;o=0,v=f=s=null,i=u;do{var{lane:h,eventTime:g}=i;if((r&h)===h){v!==null&&(v=v.next={eventTime:g,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var p=e,z=i;switch(h=n,g=t,z.tag){case 1:if(p=z.payload,typeof p==="function"){y=p.call(g,y,h);break e}y=p;break e;case 3:p.flags=p.flags&-65537|128;case 0:if(p=z.payload,h=typeof p==="function"?p.call(g,y,h):p,h===null||h===void 0)break e;y=se({},y,h);break e;case 2:Jn=!0}}i.callback!==null&&i.lane!==0&&(e.flags|=64,h=l.effects,h===null?l.effects=[i]:h.push(i))}else g={eventTime:g,lane:h,tag:i.tag,payload:i.payload,callback:i.callback,next:null},v===null?(f=v=g,s=y):v=v.next=g,o|=h;if(i=i.next,i===null)if(i=l.shared.pending,i===null)break;else h=i,i=h.next,h.next=null,l.lastBaseUpdate=h,l.shared.pending=null}while(1);if(v===null&&(s=y),l.baseState=s,l.firstBaseUpdate=f,l.lastBaseUpdate=v,n=l.shared.interleaved,n!==null){l=n;do o|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);Mt|=o,e.lanes=o,e.memoizedState=y}}function rf(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(S(191,l));l.call(r)}}}function kt(e){if(e===ml)throw Error(S(174));return e}function is(e,n){switch(Y(ol,n),Y(ul,e),Y(Nn,ml),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:Yo(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=Yo(n,e)}ne(Nn),Y(Nn,n)}function ar(){ne(Nn),ne(ul),ne(ol)}function jc(e){kt(ol.current);var n=kt(Nn.current),t=Yo(n,e.type);n!==t&&(Y(ul,e),Y(Nn,t))}function ss(e){ul.current===e&&(ne(Nn),ne(ul))}function _u(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function as(){for(var e=0;e<Uo.length;e++)Uo[e]._workInProgressVersionPrimary=null;Uo.length=0}function Pe(){throw Error(S(321))}function fs(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!mn(e[t],n[t]))return!1;return!0}function cs(e,n,t,r,l,u){if(Nt=u,ie=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,ru.current=e===null||e.memoizedState===null?v1:y1,e=t(r,l),Rr){u=0;do{if(Rr=!1,il=0,25<=u)throw Error(S(301));u+=1,Se=ye=null,n.updateQueue=null,ru.current=g1,e=t(r,l)}while(Rr)}if(ru.current=Mu,n=ye!==null&&ye.next!==null,Nt=0,Se=ye=ie=null,Nu=!1,n)throw Error(S(300));return e}function ds(){var e=il!==0;return il=0,e}function zn(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Se===null?ie.memoizedState=Se=e:Se=Se.next=e,Se}function tn(){if(ye===null){var e=ie.alternate;e=e!==null?e.memoizedState:null}else e=ye.next;var n=Se===null?ie.memoizedState:Se.next;if(n!==null)Se=n,ye=e;else{if(e===null)throw Error(S(310));ye=e,e={memoizedState:ye.memoizedState,baseState:ye.baseState,baseQueue:ye.baseQueue,queue:ye.queue,next:null},Se===null?ie.memoizedState=Se=e:Se=Se.next=e}return Se}function sl(e,n){return typeof n==="function"?n(e):n}function Qo(e){var n=tn(),t=n.queue;if(t===null)throw Error(S(311));t.lastRenderedReducer=e;var r=ye,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var o=l.next;l.next=u.next,u.next=o}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var i=o=null,s=null,f=u;do{var v=f.lane;if((Nt&v)===v)s!==null&&(s=s.next={lane:0,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null}),r=f.hasEagerState?f.eagerState:e(r,f.action);else{var y={lane:v,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null};s===null?(i=s=y,o=r):s=s.next=y,ie.lanes|=v,Mt|=v}f=f.next}while(f!==null&&f!==u);s===null?o=r:s.next=i,mn(r,n.memoizedState)||(Ke=!0),n.memoizedState=r,n.baseState=o,n.baseQueue=s,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,ie.lanes|=u,Mt|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function Ho(e){var n=tn(),t=n.queue;if(t===null)throw Error(S(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var o=l=l.next;do u=e(u,o.action),o=o.next;while(o!==l);mn(u,n.memoizedState)||(Ke=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function Tc(){}function $c(e,n){var t=ie,r=tn(),l=n(),u=!mn(r.memoizedState,l);if(u&&(r.memoizedState=l,Ke=!0),r=r.queue,ps(Wc.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||Se!==null&&Se.memoizedState.tag&1){if(t.flags|=2048,al(9,Uc.bind(null,t,r,l,n),void 0,null),ke===null)throw Error(S(349));(Nt&30)!==0||Dc(t,n,l)}return l}function Dc(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=ie.updateQueue,n===null?(n={lastEffect:null,stores:null},ie.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function Uc(e,n,t,r){n.value=t,n.getSnapshot=r,Qc(n)&&Hc(e)}function Wc(e,n,t){return t(function(){Qc(n)&&Hc(e)})}function Qc(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!mn(e,t)}catch(r){return!0}}function Hc(e){var n=Wn(e,1);n!==null&&pn(n,e,1,-1)}function lf(e){var n=zn();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:sl,lastRenderedState:e},n.queue=e,e=e.dispatch=h1.bind(null,ie,e),[n.memoizedState,e]}function al(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=ie.updateQueue,n===null?(n={lastEffect:null,stores:null},ie.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function Ic(){return tn().memoizedState}function lu(e,n,t,r){var l=zn();ie.flags|=e,l.memoizedState=al(1|n,t,void 0,r===void 0?null:r)}function Iu(e,n,t,r){var l=tn();r=r===void 0?null:r;var u=void 0;if(ye!==null){var o=ye.memoizedState;if(u=o.destroy,r!==null&&fs(r,o.deps)){l.memoizedState=al(n,t,u,r);return}}ie.flags|=e,l.memoizedState=al(1|n,t,u,r)}function uf(e,n){return lu(8390656,8,e,n)}function ps(e,n){return Iu(2048,8,e,n)}function Vc(e,n){return Iu(4,2,e,n)}function Bc(e,n){return Iu(4,4,e,n)}function Kc(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function Zc(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,Iu(4,4,Kc.bind(null,n,e),t)}function ms(){}function Rc(e,n){var t=tn();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&fs(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function Oc(e,n){var t=tn();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&fs(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function Jc(e,n,t){if((Nt&21)===0)return e.baseState&&(e.baseState=!1,Ke=!0),e.memoizedState=t;return mn(t,n)||(t=Af(),ie.lanes|=t,Mt|=t,e.baseState=!0),n}function p1(e,n){var t=q;q=t!==0&&4>t?t:4,e(!0);var r=Wo.transition;Wo.transition={};try{e(!1),n()}finally{q=t,Wo.transition=r}}function Gc(){return tn().memoizedState}function m1(e,n,t){var r=rt(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},xc(e))qc(n,t);else if(t=Fc(e,n,t,r),t!==null){var l=He();pn(t,e,r,l),Xc(t,n,r)}}function h1(e,n,t){var r=rt(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(xc(e))qc(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var o=n.lastRenderedState,i=u(o,t);if(l.hasEagerState=!0,l.eagerState=i,mn(i,o)){var s=n.interleaved;s===null?(l.next=l,us(n)):(l.next=s.next,s.next=l),n.interleaved=l;return}}catch(f){}finally{}t=Fc(e,n,l,r),t!==null&&(l=He(),pn(t,e,r,l),Xc(t,n,r))}}function xc(e){var n=e.alternate;return e===ie||n!==null&&n===ie}function qc(e,n){Rr=Nu=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Xc(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,Oi(e,t)}}function an(e,n){if(e&&e.defaultProps){n=se({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function ki(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:se({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function of(e,n,t,r,l,u,o){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,o):n.prototype&&n.prototype.isPureReactComponent?!nl(t,r)||!nl(l,u):!0}function Ac(e,n,t){var r=!1,l=ot,u=n.contextType;return typeof u==="object"&&u!==null?u=nn(u):(l=Re(n)?Ct:je.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?or(e,l):ot),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=Vu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function sf(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&Vu.enqueueReplaceState(n,n.state,null)}function Ei(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},os(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=nn(u):(u=Re(n)?Ct:je.current,l.context=or(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(ki(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&Vu.enqueueReplaceState(l,l.state,null),Cu(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function fr(e,n){try{var t="",r=n;do t+=x0(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function Io(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function zi(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function Yc(e,n,t){t=$n(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Fu||(Fu=!0,$i=r),zi(e,n)},t}function bc(e,n,t){t=$n(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){zi(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){zi(e,n),typeof r!=="function"&&(tt===null?tt=new Set([this]):tt.add(this));var o=n.stack;this.componentDidCatch(n.value,{componentStack:o!==null?o:""})}),t}function af(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new w1;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=$1.bind(null,e,n,t),n.then(e,e))}function ff(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function cf(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=$n(-1,1),n.tag=2,nt(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function Qe(e,n,t,r){n.child=e===null?Pc(n,null,t,r):sr(n,e.child,t,r)}function df(e,n,t,r,l){t=t.render;var u=n.ref;if(rr(n,l),r=cs(e,n,t,r,u,l),t=ds(),e!==null&&!Ke)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,Qn(e,n,l);return te&&t&&bi(n),n.flags|=1,Qe(e,n,r,l),n.child}function pf(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!Es(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,ed(e,n,u,r,l);return e=su(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var o=u.memoizedProps;if(t=t.compare,t=t!==null?t:nl,t(o,r)&&e.ref===n.ref)return Qn(e,n,l)}return n.flags|=1,e=lt(u,r),e.ref=n.ref,e.return=n,n.child=e}function ed(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(nl(u,r)&&e.ref===n.ref)if(Ke=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(Ke=!0);else return n.lanes=e.lanes,Qn(e,n,l)}return Ci(e,n,t,r,l)}function nd(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},Y(Yt,Je),Je|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,Y(Yt,Je),Je|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,Y(Yt,Je),Je|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,Y(Yt,Je),Je|=r;return Qe(e,n,l,t),n.child}function td(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function Ci(e,n,t,r,l){var u=Re(t)?Ct:je.current;if(u=or(n,u),rr(n,l),t=cs(e,n,t,r,u,l),r=ds(),e!==null&&!Ke)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,Qn(e,n,l);return te&&r&&bi(n),n.flags|=1,Qe(e,n,t,l),n.child}function mf(e,n,t,r,l){if(Re(t)){var u=!0;wu(n)}else u=!1;if(rr(n,l),n.stateNode===null)uu(e,n),Ac(n,t,r),Ei(n,t,r,l),r=!0;else if(e===null){var{stateNode:o,memoizedProps:i}=n;o.props=i;var s=o.context,f=t.contextType;typeof f==="object"&&f!==null?f=nn(f):(f=Re(t)?Ct:je.current,f=or(n,f));var v=t.getDerivedStateFromProps,y=typeof v==="function"||typeof o.getSnapshotBeforeUpdate==="function";y||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==r||s!==f)&&sf(n,o,r,f),Jn=!1;var h=n.memoizedState;o.state=h,Cu(n,r,o,l),s=n.memoizedState,i!==r||h!==s||Ze.current||Jn?(typeof v==="function"&&(ki(n,t,v,r),s=n.memoizedState),(i=Jn||of(n,t,i,r,h,s,f))?(y||typeof o.UNSAFE_componentWillMount!=="function"&&typeof o.componentWillMount!=="function"||(typeof o.componentWillMount==="function"&&o.componentWillMount(),typeof o.UNSAFE_componentWillMount==="function"&&o.UNSAFE_componentWillMount()),typeof o.componentDidMount==="function"&&(n.flags|=4194308)):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=s),o.props=r,o.state=s,o.context=f,r=i):(typeof o.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{o=n.stateNode,Lc(e,n),i=n.memoizedProps,f=n.type===n.elementType?i:an(n.type,i),o.props=f,y=n.pendingProps,h=o.context,s=t.contextType,typeof s==="object"&&s!==null?s=nn(s):(s=Re(t)?Ct:je.current,s=or(n,s));var g=t.getDerivedStateFromProps;(v=typeof g==="function"||typeof o.getSnapshotBeforeUpdate==="function")||typeof o.UNSAFE_componentWillReceiveProps!=="function"&&typeof o.componentWillReceiveProps!=="function"||(i!==y||h!==s)&&sf(n,o,r,s),Jn=!1,h=n.memoizedState,o.state=h,Cu(n,r,o,l);var p=n.memoizedState;i!==y||h!==p||Ze.current||Jn?(typeof g==="function"&&(ki(n,t,g,r),p=n.memoizedState),(f=Jn||of(n,t,f,r,h,p,s)||!1)?(v||typeof o.UNSAFE_componentWillUpdate!=="function"&&typeof o.componentWillUpdate!=="function"||(typeof o.componentWillUpdate==="function"&&o.componentWillUpdate(r,p,s),typeof o.UNSAFE_componentWillUpdate==="function"&&o.UNSAFE_componentWillUpdate(r,p,s)),typeof o.componentDidUpdate==="function"&&(n.flags|=4),typeof o.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=p),o.props=r,o.state=p,o.context=s,r=f):(typeof o.componentDidUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=4),typeof o.getSnapshotBeforeUpdate!=="function"||i===e.memoizedProps&&h===e.memoizedState||(n.flags|=1024),r=!1)}return _i(e,n,t,r,u,l)}function _i(e,n,t,r,l,u){td(e,n);var o=(n.flags&128)!==0;if(!r&&!o)return l&&Ya(n,t,!1),Qn(e,n,u);r=n.stateNode,S1.current=n;var i=o&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&o?(n.child=sr(n,e.child,null,u),n.child=sr(n,null,i,u)):Qe(e,n,i,u),n.memoizedState=r.state,l&&Ya(n,t,!0),n.child}function rd(e){var n=e.stateNode;n.pendingContext?Aa(e,n.pendingContext,n.pendingContext!==n.context):n.context&&Aa(e,n.context,!1),is(e,n.containerInfo)}function hf(e,n,t,r,l){return ir(),ns(l),n.flags|=256,Qe(e,n,t,r),n.child}function Mi(e){return{baseLanes:e,cachePool:null,transitions:null}}function ld(e,n,t){var r=n.pendingProps,l=oe.current,u=!1,o=(n.flags&128)!==0,i;if((i=o)||(i=e!==null&&e.memoizedState===null?!1:(l&2)!==0),i)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(Y(oe,l&1),e===null){if(wi(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return o=r.children,e=r.fallback,u?(r=n.mode,u=n.child,o={mode:"hidden",children:o},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=o):u=Zu(o,r,0,null),e=zt(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=Mi(t),n.memoizedState=Ni,e):hs(n,o)}if(l=e.memoizedState,l!==null&&(i=l.dehydrated,i!==null))return k1(e,n,o,r,i,l,t);if(u){u=r.fallback,o=n.mode,l=e.child,i=l.sibling;var s={mode:"hidden",children:r.children};return(o&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=s,n.deletions=null):(r=lt(l,s),r.subtreeFlags=l.subtreeFlags&14680064),i!==null?u=lt(i,u):(u=zt(u,o,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,o=e.child.memoizedState,o=o===null?Mi(t):{baseLanes:o.baseLanes|t,cachePool:null,transitions:o.transitions},u.memoizedState=o,u.childLanes=e.childLanes&~t,n.memoizedState=Ni,r}return u=e.child,e=u.sibling,r=lt(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function hs(e,n){return n=Zu({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function ql(e,n,t,r){return r!==null&&ns(r),sr(n,e.child,null,t),e=hs(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function k1(e,n,t,r,l,u,o){if(t){if(n.flags&256)return n.flags&=-257,r=Io(Error(S(422))),ql(e,n,o,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=Zu({mode:"visible",children:r.children},l,0,null),u=zt(u,l,o,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&sr(n,e.child,null,o),n.child.memoizedState=Mi(o),n.memoizedState=Ni,u}if((n.mode&1)===0)return ql(e,n,o,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var i=r.dgst;return r=i,u=Error(S(419)),r=Io(u,r,void 0),ql(e,n,o,r)}if(i=(o&e.childLanes)!==0,Ke||i){if(r=ke,r!==null){switch(o&-o){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|o))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,Wn(e,l),pn(r,e,l,-1))}return ks(),r=Io(Error(S(421))),ql(e,n,o,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=D1.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Ge=et(l.nextSibling),xe=n,te=!0,cn=null,e!==null&&(Ae[Ye++]=jn,Ae[Ye++]=Tn,Ae[Ye++]=_t,jn=e.id,Tn=e.overflow,_t=n),n=hs(n,r.children),n.flags|=4096,n}function vf(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Si(e.return,n,t)}function Vo(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function ud(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(Qe(e,n,r.children,t),r=oe.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&vf(e,t,n);else if(e.tag===19)vf(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(Y(oe,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&_u(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),Vo(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&_u(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}Vo(n,!0,t,null,u);break;case"together":Vo(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function uu(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function Qn(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Mt|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(S(153));if(n.child!==null){e=n.child,t=lt(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=lt(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function E1(e,n,t){switch(n.tag){case 3:rd(n),ir();break;case 5:jc(n);break;case 1:Re(n.type)&&wu(n);break;case 4:is(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;Y(Eu,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return Y(oe,oe.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return ld(e,n,t);return Y(oe,oe.current&1),e=Qn(e,n,t),e!==null?e.sibling:null}Y(oe,oe.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return ud(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),Y(oe,oe.current),r)break;else return null;case 22:case 23:return n.lanes=0,nd(e,n,t)}return Qn(e,n,t)}function Fr(e,n){if(!te)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function Fe(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function z1(e,n,t){var r=n.pendingProps;switch(es(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Fe(n),null;case 1:return Re(n.type)&&gu(),Fe(n),null;case 3:if(r=n.stateNode,ar(),ne(Ze),ne(je),as(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)Gl(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,cn!==null&&(Wi(cn),cn=null));return Pi(e,n),Fe(n),null;case 5:ss(n);var l=kt(ol.current);if(t=n.type,e!==null&&n.stateNode!=null)id(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(S(166));return Fe(n),null}if(e=kt(Nn.current),Gl(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[Cn]=n,r[ll]=u,e=(n.mode&1)!==0,t){case"dialog":ee("cancel",r),ee("close",r);break;case"iframe":case"object":case"embed":ee("load",r);break;case"video":case"audio":for(l=0;l<Hr.length;l++)ee(Hr[l],r);break;case"source":ee("error",r);break;case"img":case"image":case"link":ee("error",r),ee("load",r);break;case"details":ee("toggle",r);break;case"input":_a(r,u),ee("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},ee("invalid",r);break;case"textarea":Ma(r,u),ee("invalid",r)}bo(t,u),l=null;for(var o in u)if(u.hasOwnProperty(o)){var i=u[o];o==="children"?typeof i==="string"?r.textContent!==i&&(u.suppressHydrationWarning!==!0&&Jl(r.textContent,i,e),l=["children",i]):typeof i==="number"&&r.textContent!==""+i&&(u.suppressHydrationWarning!==!0&&Jl(r.textContent,i,e),l=["children",""+i]):xr.hasOwnProperty(o)&&i!=null&&o==="onScroll"&&ee("scroll",r)}switch(t){case"input":Hl(r),Na(r,u,!0);break;case"textarea":Hl(r),Pa(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=yu)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{o=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=Wf(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=o.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=o.createElement(t,{is:r.is}):(e=o.createElement(t),t==="select"&&(o=e,r.multiple?o.multiple=!0:r.size&&(o.size=r.size))):e=o.createElementNS(e,t),e[Cn]=n,e[ll]=r,od(e,n,!1,!1),n.stateNode=e;e:{switch(o=ei(t,r),t){case"dialog":ee("cancel",e),ee("close",e),l=r;break;case"iframe":case"object":case"embed":ee("load",e),l=r;break;case"video":case"audio":for(l=0;l<Hr.length;l++)ee(Hr[l],e);l=r;break;case"source":ee("error",e),l=r;break;case"img":case"image":case"link":ee("error",e),ee("load",e),l=r;break;case"details":ee("toggle",e),l=r;break;case"input":_a(e,r),l=xo(e,r),ee("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=se({},r,{value:void 0}),ee("invalid",e);break;case"textarea":Ma(e,r),l=Ao(e,r),ee("invalid",e);break;default:l=r}bo(t,l),i=l;for(u in i)if(i.hasOwnProperty(u)){var s=i[u];u==="style"?If(e,s):u==="dangerouslySetInnerHTML"?(s=s?s.__html:void 0,s!=null&&Qf(e,s)):u==="children"?typeof s==="string"?(t!=="textarea"||s!=="")&&qr(e,s):typeof s==="number"&&qr(e,""+s):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(xr.hasOwnProperty(u)?s!=null&&u==="onScroll"&&ee("scroll",e):s!=null&&Ii(e,u,s,o))}switch(t){case"input":Hl(e),Na(e,r,!1);break;case"textarea":Hl(e),Pa(e);break;case"option":r.value!=null&&e.setAttribute("value",""+ut(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?bt(e,!!r.multiple,u,!1):r.defaultValue!=null&&bt(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=yu)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return Fe(n),null;case 6:if(e&&n.stateNode!=null)sd(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(S(166));if(t=kt(ol.current),kt(Nn.current),Gl(n)){if(r=n.stateNode,t=n.memoizedProps,r[Cn]=n,u=r.nodeValue!==t){if(e=xe,e!==null)switch(e.tag){case 3:Jl(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&Jl(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[Cn]=n,n.stateNode=r}return Fe(n),null;case 13:if(ne(oe),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(te&&Ge!==null&&(n.mode&1)!==0&&(n.flags&128)===0)Nc(),ir(),n.flags|=98560,u=!1;else if(u=Gl(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(S(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(S(317));u[Cn]=n}else ir(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Fe(n),u=!1}else cn!==null&&(Wi(cn),cn=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(oe.current&1)!==0?ge===0&&(ge=3):ks())),n.updateQueue!==null&&(n.flags|=4),Fe(n),null;case 4:return ar(),Pi(e,n),e===null&&tl(n.stateNode.containerInfo),Fe(n),null;case 10:return ls(n.type._context),Fe(n),null;case 17:return Re(n.type)&&gu(),Fe(n),null;case 19:if(ne(oe),u=n.memoizedState,u===null)return Fe(n),null;if(r=(n.flags&128)!==0,o=u.rendering,o===null)if(r)Fr(u,!1);else{if(ge!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(o=_u(e),o!==null){n.flags|=128,Fr(u,!1),r=o.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,o=u.alternate,o===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=o.childLanes,u.lanes=o.lanes,u.child=o.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=o.memoizedProps,u.memoizedState=o.memoizedState,u.updateQueue=o.updateQueue,u.type=o.type,e=o.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return Y(oe,oe.current&1|2),n.child}e=e.sibling}u.tail!==null&&pe()>cr&&(n.flags|=128,r=!0,Fr(u,!1),n.lanes=4194304)}else{if(!r)if(e=_u(o),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Fr(u,!0),u.tail===null&&u.tailMode==="hidden"&&!o.alternate&&!te)return Fe(n),null}else 2*pe()-u.renderingStartTime>cr&&t!==1073741824&&(n.flags|=128,r=!0,Fr(u,!1),n.lanes=4194304);u.isBackwards?(o.sibling=n.child,n.child=o):(t=u.last,t!==null?t.sibling=o:n.child=o,u.last=o)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=pe(),n.sibling=null,t=oe.current,Y(oe,r?t&1|2:t&1),n;return Fe(n),null;case 22:case 23:return Ss(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(Je&1073741824)!==0&&(Fe(n),n.subtreeFlags&6&&(n.flags|=8192)):Fe(n),null;case 24:return null;case 25:return null}throw Error(S(156,n.tag))}function C1(e,n){switch(es(n),n.tag){case 1:return Re(n.type)&&gu(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return ar(),ne(Ze),ne(je),as(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return ss(n),null;case 13:if(ne(oe),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(S(340));ir()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return ne(oe),null;case 4:return ar(),null;case 10:return ls(n.type._context),null;case 22:case 23:return Ss(),null;case 24:return null;default:return null}}function At(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){fe(e,n,r)}else t.current=null}function Fi(e,n,t){try{t()}catch(r){fe(e,n,r)}}function N1(e,n){if(di=mu,e=pc(),Yi(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(w){t=null;break e}var o=0,i=-1,s=-1,f=0,v=0,y=e,h=null;n:for(;;){for(var g;;){if(y!==t||l!==0&&y.nodeType!==3||(i=o+l),y!==u||r!==0&&y.nodeType!==3||(s=o+r),y.nodeType===3&&(o+=y.nodeValue.length),(g=y.firstChild)===null)break;h=y,y=g}for(;;){if(y===e)break n;if(h===t&&++f===l&&(i=o),h===u&&++v===r&&(s=o),(g=y.nextSibling)!==null)break;y=h,h=y.parentNode}y=g}t=i===-1||s===-1?null:{start:i,end:s}}else t=null}t=t||{start:0,end:0}}else t=null;pi={focusedElem:e,selectionRange:t},mu=!1;for(P=n;P!==null;)if(n=P,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,P=e;else for(;P!==null;){n=P;try{var p=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(p!==null){var{memoizedProps:z,memoizedState:Z}=p,c=n.stateNode,a=c.getSnapshotBeforeUpdate(n.elementType===n.type?z:an(n.type,z),Z);c.__reactInternalSnapshotBeforeUpdate=a}break;case 3:var d=n.stateNode.containerInfo;d.nodeType===1?d.textContent="":d.nodeType===9&&d.documentElement&&d.removeChild(d.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(S(163))}}catch(w){fe(n,n.return,w)}if(e=n.sibling,e!==null){e.return=n.return,P=e;break}P=n.return}return p=yf,yf=!1,p}function Or(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&Fi(n,t,u)}l=l.next}while(l!==r)}}function Bu(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function Li(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function ad(e){var n=e.alternate;n!==null&&(e.alternate=null,ad(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[Cn],delete n[ll],delete n[vi],delete n[s1],delete n[a1])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function fd(e){return e.tag===5||e.tag===3||e.tag===4}function gf(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||fd(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function ji(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=yu));else if(r!==4&&(e=e.child,e!==null))for(ji(e,n,t),e=e.sibling;e!==null;)ji(e,n,t),e=e.sibling}function Ti(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Ti(e,n,t),e=e.sibling;e!==null;)Ti(e,n,t),e=e.sibling}function Rn(e,n,t){for(t=t.child;t!==null;)cd(e,n,t),t=t.sibling}function cd(e,n,t){if(_n&&typeof _n.onCommitFiberUnmount==="function")try{_n.onCommitFiberUnmount($u,t)}catch(i){}switch(t.tag){case 5:Le||At(t,n);case 6:var r=ze,l=fn;ze=null,Rn(e,n,t),ze=r,fn=l,ze!==null&&(fn?(e=ze,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):ze.removeChild(t.stateNode));break;case 18:ze!==null&&(fn?(e=ze,t=t.stateNode,e.nodeType===8?$o(e.parentNode,t):e.nodeType===1&&$o(e,t),br(e)):$o(ze,t.stateNode));break;case 4:r=ze,l=fn,ze=t.stateNode.containerInfo,fn=!0,Rn(e,n,t),ze=r,fn=l;break;case 0:case 11:case 14:case 15:if(!Le&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,o=u.destroy;u=u.tag,o!==void 0&&((u&2)!==0?Fi(t,n,o):(u&4)!==0&&Fi(t,n,o)),l=l.next}while(l!==r)}Rn(e,n,t);break;case 1:if(!Le&&(At(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(i){fe(t,n,i)}Rn(e,n,t);break;case 21:Rn(e,n,t);break;case 22:t.mode&1?(Le=(r=Le)||t.memoizedState!==null,Rn(e,n,t),Le=r):Rn(e,n,t);break;default:Rn(e,n,t)}}function wf(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new _1),n.forEach(function(r){var l=U1.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function sn(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,o=n,i=o;e:for(;i!==null;){switch(i.tag){case 5:ze=i.stateNode,fn=!1;break e;case 3:ze=i.stateNode.containerInfo,fn=!0;break e;case 4:ze=i.stateNode.containerInfo,fn=!0;break e}i=i.return}if(ze===null)throw Error(S(160));cd(u,o,l),ze=null,fn=!1;var s=l.alternate;s!==null&&(s.return=null),l.return=null}catch(f){fe(l,n,f)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)dd(n,e),n=n.sibling}function dd(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(sn(n,e),En(e),r&4){try{Or(3,e,e.return),Bu(3,e)}catch(z){fe(e,e.return,z)}try{Or(5,e,e.return)}catch(z){fe(e,e.return,z)}}break;case 1:sn(n,e),En(e),r&512&&t!==null&&At(t,t.return);break;case 5:if(sn(n,e),En(e),r&512&&t!==null&&At(t,t.return),e.flags&32){var l=e.stateNode;try{qr(l,"")}catch(z){fe(e,e.return,z)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,o=t!==null?t.memoizedProps:u,i=e.type,s=e.updateQueue;if(e.updateQueue=null,s!==null)try{i==="input"&&u.type==="radio"&&u.name!=null&&Df(l,u),ei(i,o);var f=ei(i,u);for(o=0;o<s.length;o+=2){var v=s[o],y=s[o+1];v==="style"?If(l,y):v==="dangerouslySetInnerHTML"?Qf(l,y):v==="children"?qr(l,y):Ii(l,v,y,f)}switch(i){case"input":qo(l,u);break;case"textarea":Uf(l,u);break;case"select":var h=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var g=u.value;g!=null?bt(l,!!u.multiple,g,!1):h!==!!u.multiple&&(u.defaultValue!=null?bt(l,!!u.multiple,u.defaultValue,!0):bt(l,!!u.multiple,u.multiple?[]:"",!1))}l[ll]=u}catch(z){fe(e,e.return,z)}}break;case 6:if(sn(n,e),En(e),r&4){if(e.stateNode===null)throw Error(S(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(z){fe(e,e.return,z)}}break;case 3:if(sn(n,e),En(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{br(n.containerInfo)}catch(z){fe(e,e.return,z)}break;case 4:sn(n,e),En(e);break;case 13:sn(n,e),En(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(gs=pe())),r&4&&wf(e);break;case 22:if(v=t!==null&&t.memoizedState!==null,e.mode&1?(Le=(f=Le)||v,sn(n,e),Le=f):sn(n,e),En(e),r&8192){if(f=e.memoizedState!==null,(e.stateNode.isHidden=f)&&!v&&(e.mode&1)!==0)for(P=e,v=e.child;v!==null;){for(y=P=v;P!==null;){switch(h=P,g=h.child,h.tag){case 0:case 11:case 14:case 15:Or(4,h,h.return);break;case 1:At(h,h.return);var p=h.stateNode;if(typeof p.componentWillUnmount==="function"){r=h,t=h.return;try{n=r,p.props=n.memoizedProps,p.state=n.memoizedState,p.componentWillUnmount()}catch(z){fe(r,t,z)}}break;case 5:At(h,h.return);break;case 22:if(h.memoizedState!==null){kf(y);continue}}g!==null?(g.return=h,P=g):kf(y)}v=v.sibling}e:for(v=null,y=e;;){if(y.tag===5){if(v===null){v=y;try{l=y.stateNode,f?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(i=y.stateNode,s=y.memoizedProps.style,o=s!==void 0&&s!==null&&s.hasOwnProperty("display")?s.display:null,i.style.display=Hf("display",o))}catch(z){fe(e,e.return,z)}}}else if(y.tag===6){if(v===null)try{y.stateNode.nodeValue=f?"":y.memoizedProps}catch(z){fe(e,e.return,z)}}else if((y.tag!==22&&y.tag!==23||y.memoizedState===null||y===e)&&y.child!==null){y.child.return=y,y=y.child;continue}if(y===e)break e;for(;y.sibling===null;){if(y.return===null||y.return===e)break e;v===y&&(v=null),y=y.return}v===y&&(v=null),y.sibling.return=y.return,y=y.sibling}}break;case 19:sn(n,e),En(e),r&4&&wf(e);break;case 21:break;default:sn(n,e),En(e)}}function En(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(fd(t)){var r=t;break e}t=t.return}throw Error(S(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(qr(l,""),r.flags&=-33);var u=gf(e);Ti(e,u,l);break;case 3:case 4:var o=r.stateNode.containerInfo,i=gf(e);ji(e,i,o);break;default:throw Error(S(161))}}catch(s){fe(e,e.return,s)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function M1(e,n,t){P=e,pd(e,n,t)}function pd(e,n,t){for(var r=(e.mode&1)!==0;P!==null;){var l=P,u=l.child;if(l.tag===22&&r){var o=l.memoizedState!==null||Xl;if(!o){var i=l.alternate,s=i!==null&&i.memoizedState!==null||Le;i=Xl;var f=Le;if(Xl=o,(Le=s)&&!f)for(P=l;P!==null;)o=P,s=o.child,o.tag===22&&o.memoizedState!==null?Ef(l):s!==null?(s.return=o,P=s):Ef(l);for(;u!==null;)P=u,pd(u,n,t),u=u.sibling;P=l,Xl=i,Le=f}Sf(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,P=u):Sf(e,n,t)}}function Sf(e){for(;P!==null;){var n=P;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:Le||Bu(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!Le)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:an(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&rf(n,u,r);break;case 3:var o=n.updateQueue;if(o!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}rf(n,o,t)}break;case 5:var i=n.stateNode;if(t===null&&n.flags&4){t=i;var s=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":s.autoFocus&&t.focus();break;case"img":s.src&&(t.src=s.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var f=n.alternate;if(f!==null){var v=f.memoizedState;if(v!==null){var y=v.dehydrated;y!==null&&br(y)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(S(163))}Le||n.flags&512&&Li(n)}catch(h){fe(n,n.return,h)}}if(n===e){P=null;break}if(t=n.sibling,t!==null){t.return=n.return,P=t;break}P=n.return}}function kf(e){for(;P!==null;){var n=P;if(n===e){P=null;break}var t=n.sibling;if(t!==null){t.return=n.return,P=t;break}P=n.return}}function Ef(e){for(;P!==null;){var n=P;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{Bu(4,n)}catch(s){fe(n,t,s)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(s){fe(n,l,s)}}var u=n.return;try{Li(n)}catch(s){fe(n,u,s)}break;case 5:var o=n.return;try{Li(n)}catch(s){fe(n,o,s)}}}catch(s){fe(n,n.return,s)}if(n===e){P=null;break}var i=n.sibling;if(i!==null){i.return=n.return,P=i;break}P=n.return}}function He(){return(O&6)!==0?pe():ou!==-1?ou:ou=pe()}function rt(e){if((e.mode&1)===0)return 1;if((O&2)!==0&&Ce!==0)return Ce&-Ce;if(c1.transition!==null)return iu===0&&(iu=Af()),iu;if(e=q,e!==0)return e;return e=window.event,e=e===void 0?16:lc(e.type),e}function pn(e,n,t,r){if(50<Gr)throw Gr=0,Di=null,Error(S(185));if(cl(e,t,r),(O&2)===0||e!==ke)e===ke&&((O&2)===0&&(Ku|=t),ge===4&&xn(e,Ce)),Oe(e,r),t===1&&O===0&&(n.mode&1)===0&&(cr=pe()+500,Hu&&at())}function Oe(e,n){var t=e.callbackNode;pm(e,n);var r=pu(e,e===ke?Ce:0);if(r===0)t!==null&&ja(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&ja(t),n===1)e.tag===0?f1(zf.bind(null,e)):zc(zf.bind(null,e)),o1(function(){(O&6)===0&&at()}),t=null;else{switch(Yf(r)){case 1:t=Ri;break;case 4:t=qf;break;case 16:t=du;break;case 536870912:t=Xf;break;default:t=du}t=kd(t,md.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function md(e,n){if(ou=-1,iu=0,(O&6)!==0)throw Error(S(327));var t=e.callbackNode;if(lr()&&e.callbackNode!==t)return null;var r=pu(e,e===ke?Ce:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=ju(e,r);else{n=r;var l=O;O|=2;var u=vd();if(ke!==e||Ce!==n)Fn=null,cr=pe()+500,Et(e,n);do try{j1();break}catch(i){hd(e,i)}while(1);rs(),Pu.current=u,O=l,me!==null?n=0:(ke=null,Ce=0,n=ge)}if(n!==0){if(n===2&&(l=ui(e),l!==0&&(r=l,n=Ui(e,l))),n===1)throw t=fl,Et(e,0),xn(e,r),Oe(e,pe()),t;if(n===6)xn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!F1(l)&&(n=ju(e,r),n===2&&(u=ui(e),u!==0&&(r=u,n=Ui(e,u))),n===1))throw t=fl,Et(e,0),xn(e,r),Oe(e,pe()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(S(345));case 2:gt(e,Be,Fn);break;case 3:if(xn(e,r),(r&130023424)===r&&(n=gs+500-pe(),10<n)){if(pu(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){He(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=hi(gt.bind(null,e,Be,Fn),n);break}gt(e,Be,Fn);break;case 4:if(xn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var o=31-dn(r);u=1<<o,o=n[o],o>l&&(l=o),r&=~u}if(r=l,r=pe()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*P1(r/1960))-r,10<r){e.timeoutHandle=hi(gt.bind(null,e,Be,Fn),r);break}gt(e,Be,Fn);break;case 5:gt(e,Be,Fn);break;default:throw Error(S(329))}}}return Oe(e,pe()),e.callbackNode===t?md.bind(null,e):null}function Ui(e,n){var t=Jr;return e.current.memoizedState.isDehydrated&&(Et(e,n).flags|=256),e=ju(e,n),e!==2&&(n=Be,Be=t,n!==null&&Wi(n)),e}function Wi(e){Be===null?Be=e:Be.push.apply(Be,e)}function F1(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!mn(u(),l))return!1}catch(o){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function xn(e,n){n&=~ys,n&=~Ku,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-dn(n),r=1<<t;e[t]=-1,n&=~r}}function zf(e){if((O&6)!==0)throw Error(S(327));lr();var n=pu(e,0);if((n&1)===0)return Oe(e,pe()),null;var t=ju(e,n);if(e.tag!==0&&t===2){var r=ui(e);r!==0&&(n=r,t=Ui(e,r))}if(t===1)throw t=fl,Et(e,0),xn(e,n),Oe(e,pe()),t;if(t===6)throw Error(S(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,gt(e,Be,Fn),Oe(e,pe()),null}function ws(e,n){var t=O;O|=1;try{return e(n)}finally{O=t,O===0&&(cr=pe()+500,Hu&&at())}}function Pt(e){Xn!==null&&Xn.tag===0&&(O&6)===0&&lr();var n=O;O|=1;var t=en.transition,r=q;try{if(en.transition=null,q=1,e)return e()}finally{q=r,en.transition=t,O=n,(O&6)===0&&at()}}function Ss(){Je=Yt.current,ne(Yt)}function Et(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,u1(t)),me!==null)for(t=me.return;t!==null;){var r=t;switch(es(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&gu();break;case 3:ar(),ne(Ze),ne(je),as();break;case 5:ss(r);break;case 4:ar();break;case 13:ne(oe);break;case 19:ne(oe);break;case 10:ls(r.type._context);break;case 22:case 23:Ss()}t=t.return}if(ke=e,me=e=lt(e.current,null),Ce=Je=n,ge=0,fl=null,ys=Ku=Mt=0,Be=Jr=null,St!==null){for(n=0;n<St.length;n++)if(t=St[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var o=u.next;u.next=l,r.next=o}t.pending=r}St=null}return e}function hd(e,n){do{var t=me;try{if(rs(),ru.current=Mu,Nu){for(var r=ie.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}Nu=!1}if(Nt=0,Se=ye=ie=null,Rr=!1,il=0,vs.current=null,t===null||t.return===null){ge=1,fl=n,me=null;break}e:{var u=e,o=t.return,i=t,s=n;if(n=Ce,i.flags|=32768,s!==null&&typeof s==="object"&&typeof s.then==="function"){var f=s,v=i,y=v.tag;if((v.mode&1)===0&&(y===0||y===11||y===15)){var h=v.alternate;h?(v.updateQueue=h.updateQueue,v.memoizedState=h.memoizedState,v.lanes=h.lanes):(v.updateQueue=null,v.memoizedState=null)}var g=ff(o);if(g!==null){g.flags&=-257,cf(g,o,i,u,n),g.mode&1&&af(u,f,n),n=g,s=f;var p=n.updateQueue;if(p===null){var z=new Set;z.add(s),n.updateQueue=z}else p.add(s);break e}else{if((n&1)===0){af(u,f,n),ks();break e}s=Error(S(426))}}else if(te&&i.mode&1){var Z=ff(o);if(Z!==null){(Z.flags&65536)===0&&(Z.flags|=256),cf(Z,o,i,u,n),ns(fr(s,i));break e}}u=s=fr(s,i),ge!==4&&(ge=2),Jr===null?Jr=[u]:Jr.push(u),u=o;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var c=Yc(u,s,n);tf(u,c);break e;case 1:i=s;var{type:a,stateNode:d}=u;if((u.flags&128)===0&&(typeof a.getDerivedStateFromError==="function"||d!==null&&typeof d.componentDidCatch==="function"&&(tt===null||!tt.has(d)))){u.flags|=65536,n&=-n,u.lanes|=n;var w=bc(u,i,n);tf(u,w);break e}}u=u.return}while(u!==null)}gd(t)}catch(_){n=_,me===t&&t!==null&&(me=t=t.return);continue}break}while(1)}function vd(){var e=Pu.current;return Pu.current=Mu,e===null?Mu:e}function ks(){if(ge===0||ge===3||ge===2)ge=4;ke===null||(Mt&268435455)===0&&(Ku&268435455)===0||xn(ke,Ce)}function ju(e,n){var t=O;O|=2;var r=vd();if(ke!==e||Ce!==n)Fn=null,Et(e,n);do try{L1();break}catch(l){hd(e,l)}while(1);if(rs(),O=t,Pu.current=r,me!==null)throw Error(S(261));return ke=null,Ce=0,ge}function L1(){for(;me!==null;)yd(me)}function j1(){for(;me!==null&&!lm();)yd(me)}function yd(e){var n=Sd(e.alternate,e,Je);e.memoizedProps=e.pendingProps,n===null?gd(e):me=n,vs.current=null}function gd(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=z1(t,n,Je),t!==null){me=t;return}}else{if(t=C1(t,n),t!==null){t.flags&=32767,me=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ge=6,me=null;return}}if(n=n.sibling,n!==null){me=n;return}me=n=e}while(n!==null);ge===0&&(ge=5)}function gt(e,n,t){var r=q,l=en.transition;try{en.transition=null,q=1,T1(e,n,t,r)}finally{en.transition=l,q=r}return null}function T1(e,n,t,r){do lr();while(Xn!==null);if((O&6)!==0)throw Error(S(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(S(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(mm(e,u),e===ke&&(me=ke=null,Ce=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||Al||(Al=!0,kd(du,function(){return lr(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=en.transition,en.transition=null;var o=q;q=1;var i=O;O|=4,vs.current=null,N1(e,t),dd(t,e),e1(pi),mu=!!di,pi=di=null,e.current=t,M1(t,e,l),um(),O=i,q=o,en.transition=u}else e.current=t;if(Al&&(Al=!1,Xn=e,Lu=l),u=e.pendingLanes,u===0&&(tt=null),sm(t.stateNode,r),Oe(e,pe()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Fu)throw Fu=!1,e=$i,$i=null,e;return(Lu&1)!==0&&e.tag!==0&&lr(),u=e.pendingLanes,(u&1)!==0?e===Di?Gr++:(Gr=0,Di=e):Gr=0,at(),null}function lr(){if(Xn!==null){var e=Yf(Lu),n=en.transition,t=q;try{if(en.transition=null,q=16>e?16:e,Xn===null)var r=!1;else{if(e=Xn,Xn=null,Lu=0,(O&6)!==0)throw Error(S(331));var l=O;O|=4;for(P=e.current;P!==null;){var u=P,o=u.child;if((P.flags&16)!==0){var i=u.deletions;if(i!==null){for(var s=0;s<i.length;s++){var f=i[s];for(P=f;P!==null;){var v=P;switch(v.tag){case 0:case 11:case 15:Or(8,v,u)}var y=v.child;if(y!==null)y.return=v,P=y;else for(;P!==null;){v=P;var{sibling:h,return:g}=v;if(ad(v),v===f){P=null;break}if(h!==null){h.return=g,P=h;break}P=g}}}var p=u.alternate;if(p!==null){var z=p.child;if(z!==null){p.child=null;do{var Z=z.sibling;z.sibling=null,z=Z}while(z!==null)}}P=u}}if((u.subtreeFlags&2064)!==0&&o!==null)o.return=u,P=o;else e:for(;P!==null;){if(u=P,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:Or(9,u,u.return)}var c=u.sibling;if(c!==null){c.return=u.return,P=c;break e}P=u.return}}var a=e.current;for(P=a;P!==null;){o=P;var d=o.child;if((o.subtreeFlags&2064)!==0&&d!==null)d.return=o,P=d;else e:for(o=a;P!==null;){if(i=P,(i.flags&2048)!==0)try{switch(i.tag){case 0:case 11:case 15:Bu(9,i)}}catch(_){fe(i,i.return,_)}if(i===o){P=null;break e}var w=i.sibling;if(w!==null){w.return=i.return,P=w;break e}P=i.return}}if(O=l,at(),_n&&typeof _n.onPostCommitFiberRoot==="function")try{_n.onPostCommitFiberRoot($u,e)}catch(_){}r=!0}return r}finally{q=t,en.transition=n}}return!1}function Cf(e,n,t){n=fr(t,n),n=Yc(e,n,1),e=nt(e,n,1),n=He(),e!==null&&(cl(e,1,n),Oe(e,n))}function fe(e,n,t){if(e.tag===3)Cf(e,e,t);else for(;n!==null;){if(n.tag===3){Cf(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(tt===null||!tt.has(r))){e=fr(t,e),e=bc(n,e,1),n=nt(n,e,1),e=He(),n!==null&&(cl(n,1,e),Oe(n,e));break}}n=n.return}}function $1(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=He(),e.pingedLanes|=e.suspendedLanes&t,ke===e&&(Ce&t)===t&&(ge===4||ge===3&&(Ce&130023424)===Ce&&500>pe()-gs?Et(e,0):ys|=t),Oe(e,n)}function wd(e,n){n===0&&((e.mode&1)===0?n=1:(n=Bl,Bl<<=1,(Bl&130023424)===0&&(Bl=4194304)));var t=He();e=Wn(e,n),e!==null&&(cl(e,n,t),Oe(e,t))}function D1(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),wd(e,t)}function U1(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(S(314))}r!==null&&r.delete(n),wd(e,t)}function kd(e,n){return xf(e,n)}function W1(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function be(e,n,t,r){return new W1(e,n,t,r)}function Es(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Q1(e){if(typeof e==="function")return Es(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===Bi)return 11;if(e===Ki)return 14}return 2}function lt(e,n){var t=e.alternate;return t===null?(t=be(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function su(e,n,t,r,l,u){var o=2;if(r=e,typeof e==="function")Es(e)&&(o=1);else if(typeof e==="string")o=5;else e:switch(e){case Kt:return zt(t.children,l,u,n);case Vi:o=8,l|=8;break;case Ro:return e=be(12,t,n,l|2),e.elementType=Ro,e.lanes=u,e;case Oo:return e=be(13,t,n,l),e.elementType=Oo,e.lanes=u,e;case Jo:return e=be(19,t,n,l),e.elementType=Jo,e.lanes=u,e;case jf:return Zu(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case Ff:o=10;break e;case Lf:o=9;break e;case Bi:o=11;break e;case Ki:o=14;break e;case On:o=16,r=null;break e}throw Error(S(130,e==null?e:typeof e,""))}return n=be(o,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function zt(e,n,t,r){return e=be(7,e,r,n),e.lanes=t,e}function Zu(e,n,t,r){return e=be(22,e,r,n),e.elementType=jf,e.lanes=t,e.stateNode={isHidden:!1},e}function Bo(e,n,t){return e=be(6,e,null,n),e.lanes=t,e}function Ko(e,n,t){return n=be(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function H1(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=No(0),this.expirationTimes=No(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=No(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function zs(e,n,t,r,l,u,o,i,s){return e=new H1(e,n,t,i,s),n===1?(n=1,u===!0&&(n|=8)):n=0,u=be(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},os(u),e}function I1(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Bt,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function Ed(e){if(!e)return ot;e=e._reactInternals;e:{if(Lt(e)!==e||e.tag!==1)throw Error(S(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(Re(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(S(171))}if(e.tag===1){var t=e.type;if(Re(t))return Ec(e,t,n)}return n}function zd(e,n,t,r,l,u,o,i,s){return e=zs(t,r,!0,e,l,u,o,i,s),e.context=Ed(null),t=e.current,r=He(),l=rt(t),u=$n(r,l),u.callback=n!==void 0&&n!==null?n:null,nt(t,u,l),e.current.lanes=l,cl(e,l,r),Oe(e,r),e}function Ru(e,n,t,r){var l=n.current,u=He(),o=rt(l);return t=Ed(t),n.context===null?n.context=t:n.pendingContext=t,n=$n(u,o),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=nt(l,n,o),e!==null&&(pn(e,l,o,u),tu(e,l,o)),o}function Tu(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function _f(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function Cs(e,n){_f(e,n),(e=e.alternate)&&_f(e,n)}function V1(){return null}function _s(e){this._internalRoot=e}function Ou(e){this._internalRoot=e}function Ns(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Ju(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function Nf(){}function B1(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var f=Tu(o);u.call(f)}}var o=zd(n,r,e,0,null,!1,!1,"",Nf);return e._reactRootContainer=o,e[Un]=o.current,tl(e.nodeType===8?e.parentNode:e),Pt(),o}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var i=r;r=function(){var f=Tu(s);i.call(f)}}var s=zs(e,0,!1,null,null,!1,!1,"",Nf);return e._reactRootContainer=s,e[Un]=s.current,tl(e.nodeType===8?e.parentNode:e),Pt(function(){Ru(n,s,t,r)}),s}function Gu(e,n,t,r,l){var u=t._reactRootContainer;if(u){var o=u;if(typeof l==="function"){var i=l;l=function(){var s=Tu(o);i.call(s)}}Ru(n,o,e,l)}else o=B1(t,n,e,l,r);return Tu(o)}var Mf,re,Pf,xr,Dn,Zo,R0,Ea,za,_e,Qi,Hn,Ql,Bt,Kt,Vi,Ro,Ff,Lf,Bi,Oo,Jo,Ki,On,jf,Ca,se,Eo,zo=!1,Tr,Il,Qf,Ir,A0,Y0,ni=null,ti=null,er=null,nr=null,_o=!1,ri=!1,vt,Vr=!1,fu=null,cu=!1,li=null,em,xf,ja,lm,um,pe,om,Ri,qf,du,im,Xf,$u=null,_n=null,dn,am,fm,Vl=64,Bl=4194304,q=0,bf,Ji,ec,nc,tc,oi=!1,Kl,An=null,Yn=null,bn=null,Ar,Yr,Gn,hm,tr,mu=!0,hu=null,qn=null,xi=null,bl=null,dr,qi,dl,Sm,Mo,Po,Mr,Du,Ua,km,Em,zm,Fo,Cm,_m,Nm,Mm,Pm,Wa,Fm,Lm,jm,$m,Dm,Um,Qa,Wm,Qm,Hm,Im,Vm,Bm,Km,Ai,Br=null,Zm,oc,Ha,Ia=!1,Zt=!1,Jm,Kr=null,el=null,fc=!1,Dr,Ur,nu,mn,n1,Rt=null,si=null,Zr=null,ai=!1,Ot,Lo,mc,hc,vc,yc,gc,wc,Oa,Qr,fi,ci,Wr,Hr,t1,Ol,r1,l1,di=null,pi=null,hi,u1,qa,o1,pr,Cn,ll,Un,vi,s1,a1,yi,Gt=-1,ot,je,Ze,Ct,Ln=null,Hu=!1,Do=!1,xt,qt=0,Su=null,ku=0,Ae,Ye=0,_t=null,jn=1,Tn="",xe=null,Ge=null,te=!1,cn=null,c1,sr,Pc,Eu,zu=null,Xt=null,ts=null,St=null,Jn=!1,ml,Nn,ul,ol,oe,Uo,ru,Wo,Nt=0,ie=null,ye=null,Se=null,Nu=!1,Rr=!1,il=0,d1=0,Mu,v1,y1,g1,Vu,w1,S1,Ke=!1,Ni,od,Pi,id,sd,Xl=!1,Le=!1,_1,P=null,yf=!1,ze=null,fn=!1,P1,Pu,vs,en,O=0,ke=null,me=null,Ce=0,Je=0,Yt,ge=0,fl=null,Mt=0,Ku=0,ys=0,Jr=null,Be=null,gs=0,cr=1/0,Fn=null,Fu=!1,$i=null,tt=null,Al=!1,Xn=null,Lu=0,Gr=0,Di=null,ou=-1,iu=0,Sd,Cd,K1,Lr,Z1,Vt,_d,Nd=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Ns(n))throw Error(S(200));return I1(e,n,null,t)},Md=function(e,n){if(!Ns(e))throw Error(S(299));var t=!1,r="",l=Cd;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=zs(e,1,!1,null,null,t,!1,r,l),e[Un]=n.current,tl(e.nodeType===8?e.parentNode:e),new _s(n)},Pd=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(S(188));throw e=Object.keys(e).join(","),Error(S(268,e))}return e=Jf(n),e=e===null?null:e.stateNode,e},Fd=function(e){return Pt(e)},Ld=function(e,n,t){if(!Ju(n))throw Error(S(200));return Gu(null,e,n,!0,t)},jd=function(e,n,t){if(!Ns(e))throw Error(S(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",o=Cd;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(o=t.onRecoverableError)),n=zd(n,null,e,1,t!=null?t:null,l,!1,u,o),e[Un]=n.current,tl(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new Ou(n)},Td=function(e,n,t){if(!Ju(n))throw Error(S(200));return Gu(null,e,n,!1,t)},$d=function(e){if(!Ju(e))throw Error(S(40));return e._reactRootContainer?(Pt(function(){Gu(null,null,e,!1,function(){e._reactRootContainer=null,e[Un]=null})}),!0):!1},Dd,Ud=function(e,n,t,r){if(!Ju(t))throw Error(S(200));if(e==null||e._reactInternals===void 0)throw Error(S(38));return Gu(e,n,t,!1,r)},Wd="18.3.1-next-f1338f8080-20240426";var Qd=_p(()=>{Mf=mt(Sr(),1),re=mt(ka(),1);Pf=new Set,xr={};Dn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Zo=Object.prototype.hasOwnProperty,R0=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,Ea={},za={};_e={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){_e[e]=new Ie(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];_e[n]=new Ie(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){_e[e]=new Ie(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){_e[e]=new Ie(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){_e[e]=new Ie(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){_e[e]=new Ie(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){_e[e]=new Ie(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){_e[e]=new Ie(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){_e[e]=new Ie(e,5,!1,e.toLowerCase(),null,!1,!1)});Qi=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(Qi,Hi);_e[n]=new Ie(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(Qi,Hi);_e[n]=new Ie(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(Qi,Hi);_e[n]=new Ie(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){_e[e]=new Ie(e,1,!1,e.toLowerCase(),null,!1,!1)});_e.xlinkHref=new Ie("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){_e[e]=new Ie(e,1,!1,e.toLowerCase(),null,!0,!0)});Hn=Mf.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Ql=Symbol.for("react.element"),Bt=Symbol.for("react.portal"),Kt=Symbol.for("react.fragment"),Vi=Symbol.for("react.strict_mode"),Ro=Symbol.for("react.profiler"),Ff=Symbol.for("react.provider"),Lf=Symbol.for("react.context"),Bi=Symbol.for("react.forward_ref"),Oo=Symbol.for("react.suspense"),Jo=Symbol.for("react.suspense_list"),Ki=Symbol.for("react.memo"),On=Symbol.for("react.lazy"),jf=Symbol.for("react.offscreen"),Ca=Symbol.iterator;se=Object.assign;Tr=Array.isArray;Qf=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{Il=Il||document.createElement("div"),Il.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=Il.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});Ir={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},A0=["Webkit","ms","Moz","O"];Object.keys(Ir).forEach(function(e){A0.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),Ir[n]=Ir[e]})});Y0=se({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(Dn)try{vt={},Object.defineProperty(vt,"passive",{get:function(){ri=!0}}),window.addEventListener("test",vt,vt),window.removeEventListener("test",vt,vt)}catch(e){ri=!1}em={onError:function(e){Vr=!0,fu=e}};xf=re.unstable_scheduleCallback,ja=re.unstable_cancelCallback,lm=re.unstable_shouldYield,um=re.unstable_requestPaint,pe=re.unstable_now,om=re.unstable_getCurrentPriorityLevel,Ri=re.unstable_ImmediatePriority,qf=re.unstable_UserBlockingPriority,du=re.unstable_NormalPriority,im=re.unstable_LowPriority,Xf=re.unstable_IdlePriority;dn=Math.clz32?Math.clz32:cm,am=Math.log,fm=Math.LN2;Kl=[],Ar=new Map,Yr=new Map,Gn=[],hm="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");tr=Hn.ReactCurrentBatchConfig;dr={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},qi=qe(dr),dl=se({},dr,{view:0,detail:0}),Sm=qe(dl),Du=se({},dl,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Xi,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==Mr&&(Mr&&e.type==="mousemove"?(Mo=e.screenX-Mr.screenX,Po=e.screenY-Mr.screenY):Po=Mo=0,Mr=e),Mo},movementY:function(e){return"movementY"in e?e.movementY:Po}}),Ua=qe(Du),km=se({},Du,{dataTransfer:0}),Em=qe(km),zm=se({},dl,{relatedTarget:0}),Fo=qe(zm),Cm=se({},dr,{animationName:0,elapsedTime:0,pseudoElement:0}),_m=qe(Cm),Nm=se({},dr,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Mm=qe(Nm),Pm=se({},dr,{data:0}),Wa=qe(Pm),Fm={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Lm={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},jm={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};$m=se({},dl,{key:function(e){if(e.key){var n=Fm[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=eu(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Lm[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Xi,charCode:function(e){return e.type==="keypress"?eu(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?eu(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),Dm=qe($m),Um=se({},Du,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Qa=qe(Um),Wm=se({},dl,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Xi}),Qm=qe(Wm),Hm=se({},dr,{propertyName:0,elapsedTime:0,pseudoElement:0}),Im=qe(Hm),Vm=se({},Du,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),Bm=qe(Vm),Km=[9,13,27,32],Ai=Dn&&"CompositionEvent"in window;Dn&&"documentMode"in document&&(Br=document.documentMode);Zm=Dn&&"TextEvent"in window&&!Br,oc=Dn&&(!Ai||Br&&8<Br&&11>=Br),Ha=String.fromCharCode(32);Jm={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(Dn){if(Dn){if(Ur="oninput"in document,!Ur)nu=document.createElement("div"),nu.setAttribute("oninput","return;"),Ur=typeof nu.oninput==="function";Dr=Ur}else Dr=!1;fc=Dr&&(!document.documentMode||9<document.documentMode)}mn=typeof Object.is==="function"?Object.is:bm;n1=Dn&&"documentMode"in document&&11>=document.documentMode;Ot={animationend:Rl("Animation","AnimationEnd"),animationiteration:Rl("Animation","AnimationIteration"),animationstart:Rl("Animation","AnimationStart"),transitionend:Rl("Transition","TransitionEnd")},Lo={},mc={};Dn&&(mc=document.createElement("div").style,("AnimationEvent"in window)||(delete Ot.animationend.animation,delete Ot.animationiteration.animation,delete Ot.animationstart.animation),("TransitionEvent"in window)||delete Ot.transitionend.transition);hc=Wu("animationend"),vc=Wu("animationiteration"),yc=Wu("animationstart"),gc=Wu("transitionend"),wc=new Map,Oa="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(Wr=0;Wr<Oa.length;Wr++)Qr=Oa[Wr],fi=Qr.toLowerCase(),ci=Qr[0].toUpperCase()+Qr.slice(1),it(fi,"on"+ci);it(hc,"onAnimationEnd");it(vc,"onAnimationIteration");it(yc,"onAnimationStart");it("dblclick","onDoubleClick");it("focusin","onFocus");it("focusout","onBlur");it(gc,"onTransitionEnd");ur("onMouseEnter",["mouseout","mouseover"]);ur("onMouseLeave",["mouseout","mouseover"]);ur("onPointerEnter",["pointerout","pointerover"]);ur("onPointerLeave",["pointerout","pointerover"]);Ft("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Ft("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Ft("onBeforeInput",["compositionend","keypress","textInput","paste"]);Ft("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Ft("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Ft("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));Hr="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),t1=new Set("cancel close invalid load scroll toggle".split(" ").concat(Hr));Ol="_reactListening"+Math.random().toString(36).slice(2);r1=/\r\n?/g,l1=/\u0000|\uFFFD/g;hi=typeof setTimeout==="function"?setTimeout:void 0,u1=typeof clearTimeout==="function"?clearTimeout:void 0,qa=typeof Promise==="function"?Promise:void 0,o1=typeof queueMicrotask==="function"?queueMicrotask:typeof qa<"u"?function(e){return qa.resolve(null).then(e).catch(i1)}:hi;pr=Math.random().toString(36).slice(2),Cn="__reactFiber$"+pr,ll="__reactProps$"+pr,Un="__reactContainer$"+pr,vi="__reactEvents$"+pr,s1="__reactListeners$"+pr,a1="__reactHandles$"+pr;yi=[];ot={},je=st(ot),Ze=st(!1),Ct=ot;xt=[],Ae=[];c1=Hn.ReactCurrentBatchConfig;sr=Mc(!0),Pc=Mc(!1),Eu=st(null);ml={},Nn=st(ml),ul=st(ml),ol=st(ml);oe=st(0);Uo=[];ru=Hn.ReactCurrentDispatcher,Wo=Hn.ReactCurrentBatchConfig;Mu={readContext:nn,useCallback:Pe,useContext:Pe,useEffect:Pe,useImperativeHandle:Pe,useInsertionEffect:Pe,useLayoutEffect:Pe,useMemo:Pe,useReducer:Pe,useRef:Pe,useState:Pe,useDebugValue:Pe,useDeferredValue:Pe,useTransition:Pe,useMutableSource:Pe,useSyncExternalStore:Pe,useId:Pe,unstable_isNewReconciler:!1},v1={readContext:nn,useCallback:function(e,n){return zn().memoizedState=[e,n===void 0?null:n],e},useContext:nn,useEffect:uf,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,lu(4194308,4,Kc.bind(null,n,e),t)},useLayoutEffect:function(e,n){return lu(4194308,4,e,n)},useInsertionEffect:function(e,n){return lu(4,2,e,n)},useMemo:function(e,n){var t=zn();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=zn();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=m1.bind(null,ie,e),[r.memoizedState,e]},useRef:function(e){var n=zn();return e={current:e},n.memoizedState=e},useState:lf,useDebugValue:ms,useDeferredValue:function(e){return zn().memoizedState=e},useTransition:function(){var e=lf(!1),n=e[0];return e=p1.bind(null,e[1]),zn().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=ie,l=zn();if(te){if(t===void 0)throw Error(S(407));t=t()}else{if(t=n(),ke===null)throw Error(S(349));(Nt&30)!==0||Dc(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,uf(Wc.bind(null,r,u,e),[e]),r.flags|=2048,al(9,Uc.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=zn(),n=ke.identifierPrefix;if(te){var t=Tn,r=jn;t=(r&~(1<<32-dn(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=il++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=d1++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},y1={readContext:nn,useCallback:Rc,useContext:nn,useEffect:ps,useImperativeHandle:Zc,useInsertionEffect:Vc,useLayoutEffect:Bc,useMemo:Oc,useReducer:Qo,useRef:Ic,useState:function(){return Qo(sl)},useDebugValue:ms,useDeferredValue:function(e){var n=tn();return Jc(n,ye.memoizedState,e)},useTransition:function(){var e=Qo(sl)[0],n=tn().memoizedState;return[e,n]},useMutableSource:Tc,useSyncExternalStore:$c,useId:Gc,unstable_isNewReconciler:!1},g1={readContext:nn,useCallback:Rc,useContext:nn,useEffect:ps,useImperativeHandle:Zc,useInsertionEffect:Vc,useLayoutEffect:Bc,useMemo:Oc,useReducer:Ho,useRef:Ic,useState:function(){return Ho(sl)},useDebugValue:ms,useDeferredValue:function(e){var n=tn();return ye===null?n.memoizedState=e:Jc(n,ye.memoizedState,e)},useTransition:function(){var e=Ho(sl)[0],n=tn().memoizedState;return[e,n]},useMutableSource:Tc,useSyncExternalStore:$c,useId:Gc,unstable_isNewReconciler:!1};Vu={isMounted:function(e){return(e=e._reactInternals)?Lt(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=He(),l=rt(e),u=$n(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=nt(e,u,l),n!==null&&(pn(n,e,l,r),tu(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=He(),l=rt(e),u=$n(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=nt(e,u,l),n!==null&&(pn(n,e,l,r),tu(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=He(),r=rt(e),l=$n(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=nt(e,l,r),n!==null&&(pn(n,e,r,t),tu(n,e,r))}};w1=typeof WeakMap==="function"?WeakMap:Map;S1=Hn.ReactCurrentOwner;Ni={dehydrated:null,treeContext:null,retryLane:0};od=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};Pi=function(){};id=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,kt(Nn.current);var u=null;switch(t){case"input":l=xo(e,l),r=xo(e,r),u=[];break;case"select":l=se({},l,{value:void 0}),r=se({},r,{value:void 0}),u=[];break;case"textarea":l=Ao(e,l),r=Ao(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=yu)}bo(t,r);var o;t=null;for(f in l)if(!r.hasOwnProperty(f)&&l.hasOwnProperty(f)&&l[f]!=null)if(f==="style"){var i=l[f];for(o in i)i.hasOwnProperty(o)&&(t||(t={}),t[o]="")}else f!=="dangerouslySetInnerHTML"&&f!=="children"&&f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&f!=="autoFocus"&&(xr.hasOwnProperty(f)?u||(u=[]):(u=u||[]).push(f,null));for(f in r){var s=r[f];if(i=l!=null?l[f]:void 0,r.hasOwnProperty(f)&&s!==i&&(s!=null||i!=null))if(f==="style")if(i){for(o in i)!i.hasOwnProperty(o)||s&&s.hasOwnProperty(o)||(t||(t={}),t[o]="");for(o in s)s.hasOwnProperty(o)&&i[o]!==s[o]&&(t||(t={}),t[o]=s[o])}else t||(u||(u=[]),u.push(f,t)),t=s;else f==="dangerouslySetInnerHTML"?(s=s?s.__html:void 0,i=i?i.__html:void 0,s!=null&&i!==s&&(u=u||[]).push(f,s)):f==="children"?typeof s!=="string"&&typeof s!=="number"||(u=u||[]).push(f,""+s):f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&(xr.hasOwnProperty(f)?(s!=null&&f==="onScroll"&&ee("scroll",e),u||i===s||(u=[])):(u=u||[]).push(f,s))}t&&(u=u||[]).push("style",t);var f=u;if(n.updateQueue=f)n.flags|=4}};sd=function(e,n,t,r){t!==r&&(n.flags|=4)};_1=typeof WeakSet==="function"?WeakSet:Set;P1=Math.ceil,Pu=Hn.ReactCurrentDispatcher,vs=Hn.ReactCurrentOwner,en=Hn.ReactCurrentBatchConfig,Yt=st(0);Sd=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||Ze.current)Ke=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return Ke=!1,E1(e,n,t);Ke=(e.flags&131072)!==0?!0:!1}else Ke=!1,te&&(n.flags&1048576)!==0&&Cc(n,ku,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;uu(e,n),e=n.pendingProps;var l=or(n,je.current);rr(n,t),l=cs(null,n,r,e,l,t);var u=ds();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,Re(r)?(u=!0,wu(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,os(n),l.updater=Vu,n.stateNode=l,l._reactInternals=n,Ei(n,r,e,t),n=_i(null,n,r,!0,u,t)):(n.tag=0,te&&u&&bi(n),Qe(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(uu(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=Q1(r),e=an(r,e),l){case 0:n=Ci(null,n,r,e,t);break e;case 1:n=mf(null,n,r,e,t);break e;case 11:n=df(null,n,r,e,t);break e;case 14:n=pf(null,n,r,an(r.type,e),t);break e}throw Error(S(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:an(r,l),Ci(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:an(r,l),mf(e,n,r,l,t);case 3:e:{if(rd(n),e===null)throw Error(S(387));r=n.pendingProps,u=n.memoizedState,l=u.element,Lc(e,n),Cu(n,r,null,t);var o=n.memoizedState;if(r=o.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:o.cache,pendingSuspenseBoundaries:o.pendingSuspenseBoundaries,transitions:o.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=fr(Error(S(423)),n),n=hf(e,n,r,t,l);break e}else if(r!==l){l=fr(Error(S(424)),n),n=hf(e,n,r,t,l);break e}else for(Ge=et(n.stateNode.containerInfo.firstChild),xe=n,te=!0,cn=null,t=Pc(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(ir(),r===l){n=Qn(e,n,t);break e}Qe(e,n,r,t)}n=n.child}return n;case 5:return jc(n),e===null&&wi(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,o=l.children,mi(r,l)?o=null:u!==null&&mi(r,u)&&(n.flags|=32),td(e,n),Qe(e,n,o,t),n.child;case 6:return e===null&&wi(n),null;case 13:return ld(e,n,t);case 4:return is(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=sr(n,null,r,t):Qe(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:an(r,l),df(e,n,r,l,t);case 7:return Qe(e,n,n.pendingProps,t),n.child;case 8:return Qe(e,n,n.pendingProps.children,t),n.child;case 12:return Qe(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,o=l.value,Y(Eu,r._currentValue),r._currentValue=o,u!==null)if(mn(u.value,o)){if(u.children===l.children&&!Ze.current){n=Qn(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var i=u.dependencies;if(i!==null){o=u.child;for(var s=i.firstContext;s!==null;){if(s.context===r){if(u.tag===1){s=$n(-1,t&-t),s.tag=2;var f=u.updateQueue;if(f!==null){f=f.shared;var v=f.pending;v===null?s.next=s:(s.next=v.next,v.next=s),f.pending=s}}u.lanes|=t,s=u.alternate,s!==null&&(s.lanes|=t),Si(u.return,t,n),i.lanes|=t;break}s=s.next}}else if(u.tag===10)o=u.type===n.type?null:u.child;else if(u.tag===18){if(o=u.return,o===null)throw Error(S(341));o.lanes|=t,i=o.alternate,i!==null&&(i.lanes|=t),Si(o,t,n),o=u.sibling}else o=u.child;if(o!==null)o.return=u;else for(o=u;o!==null;){if(o===n){o=null;break}if(u=o.sibling,u!==null){u.return=o.return,o=u;break}o=o.return}u=o}Qe(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,rr(n,t),l=nn(l),r=r(l),n.flags|=1,Qe(e,n,r,t),n.child;case 14:return r=n.type,l=an(r,n.pendingProps),l=an(r.type,l),pf(e,n,r,l,t);case 15:return ed(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:an(r,l),uu(e,n),n.tag=1,Re(r)?(e=!0,wu(n)):e=!1,rr(n,t),Ac(n,r,l),Ei(n,r,l,t),_i(null,n,r,!0,e,t);case 19:return ud(e,n,t);case 22:return nd(e,n,t)}throw Error(S(156,n.tag))};Cd=typeof reportError==="function"?reportError:function(e){console.error(e)};Ou.prototype.render=_s.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(S(409));Ru(e,n,null,null)};Ou.prototype.unmount=_s.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Pt(function(){Ru(null,e,null,null)}),n[Un]=null}};Ou.prototype.unstable_scheduleHydration=function(e){if(e){var n=nc();e={blockedOn:null,target:e,priority:n};for(var t=0;t<Gn.length&&n!==0&&n<Gn[t].priority;t++);Gn.splice(t,0,e),t===0&&rc(e)}};bf=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=$r(n.pendingLanes);t!==0&&(Oi(n,t|1),Oe(n,pe()),(O&6)===0&&(cr=pe()+500,at()))}break;case 13:Pt(function(){var r=Wn(e,1);if(r!==null){var l=He();pn(r,e,1,l)}}),Cs(e,1)}};Ji=function(e){if(e.tag===13){var n=Wn(e,134217728);if(n!==null){var t=He();pn(n,e,134217728,t)}Cs(e,134217728)}};ec=function(e){if(e.tag===13){var n=rt(e),t=Wn(e,n);if(t!==null){var r=He();pn(t,e,n,r)}Cs(e,n)}};nc=function(){return q};tc=function(e,n){var t=q;try{return q=e,n()}finally{q=t}};ti=function(e,n,t){switch(n){case"input":if(qo(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=Qu(r);if(!l)throw Error(S(90));$f(r),qo(r,l)}}}break;case"textarea":Uf(e,t);break;case"select":n=t.value,n!=null&&bt(e,!!t.multiple,n,!1)}};Kf=ws;Zf=Pt;K1={usingClientEntryPoint:!1,Events:[pl,Jt,Qu,Vf,Bf,ws]},Lr={findFiberByHostInstance:wt,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Z1={bundleType:Lr.bundleType,version:Lr.version,rendererPackageName:Lr.rendererPackageName,rendererConfig:Lr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:Hn.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Jf(e),e===null?null:e.stateNode},findFiberByHostInstance:Lr.findFiberByHostInstance||V1,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(Vt=__REACT_DEVTOOLS_GLOBAL_HOOK__,!Vt.isDisabled&&Vt.supportsFiber)try{$u=Vt.inject(Z1),_n=Vt}catch(e){}}_d=K1,Dd=ws});var Vd=Nl((Nh,Id)=>{Qd();function Hd(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Hd)}catch(e){console.error(e)}}Hd(),Id.exports=Ms});var Bd=Nl((O1)=>{var hl=mt(Vd(),1);O1.createRoot=hl.createRoot,O1.hydrateRoot=hl.hydrateRoot;var R1});var Gd=mt(Sr(),1),xd=mt(Bd(),1);var Te=mt(Sr(),1);var Kd=mt(Sr(),1),J1=Symbol.for("react.element");var G1=Object.prototype.hasOwnProperty,x1=Kd.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,q1={key:!0,ref:!0,__self:!0,__source:!0};function X1(e,n,t){var r,l={},u=null,o=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(o=n.ref);for(r in n)G1.call(n,r)&&!q1.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:J1,type:e,key:u,ref:o,props:l,_owner:x1.current}}var jt=X1;var Ve=Object.freeze({identidade:"CRYPY-COLMEIA-V169",nanoboots:169000000000,pontos:23000,motoresPorNanoboot:23,motoresLogicos:3887000000000,motoresNeurais:299,bpm:72,abelhas:Object.freeze(["MEL","VIVA","LUA","FLOR","FAÍSCA","ECO","LIA","BIT","PRISMA","NOVA","AURA","LUCY","BABY"]),agentes:Object.freeze(["ALICE","DOLA","CHAT","MINI","NEXUS","SVT","UNION","HERA","COSMOS","BNB","CRYPYCOIN","ICP","SHIBA INU"]),repositorios:Object.freeze(["WEB3.1","HD-MATRIZ","CRYPY-SECURITY","LOGO-OFICIAL","CRYPY-LAND","CRYPYKUT","LUCY-DEFENDER","CRYPY-SHOTS","BABY"]),coordenador:"BABY",defesa:"LUCY",cerebro:"NEURO-BRAIN-V299",coracao:"nano-coração.html",relogio:"CLOCK.html"}),he={conhecimentos:[],conexoes:[],experiencias:[],estados:{living:"equilibrio",score:0.5,health:1,threat:0,generation:0},registrosAprendizagem:[],geracao:0,ultimaEvolucao:0},jh=Object.freeze({dna:Ve.identidade,cerebro:Ve.cerebro,coracao:Ve.coracao,relogio:Ve.relogio,sistemaNervoso:"comunicacao-global",memoria:"armazenamento-persistente",imunologico:"LUCY-DEFENDER",coordenacao:Ve.coordenador,sensorial:"monitoramento",regeneracao:"recuperacao",aprendizagem:"evolucao-dos-padroes",circulacao:"distribuicao-de-informacoes",corpo:Ve.nanoboots}),Xu=null,xu=null,Ps=!1;async function A1(){try{let e=await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"records.list",args:{collection:"crypy_dna_evolutivo"}})});if(!e.ok)return;let n=await e.json();if(n.error)return;let t=n.data?.records?.[0];if(!t||typeof t.value!=="object"||t.value===null)return;Xu=t.id;let r=t.value;if(typeof r.geracao==="number")he.geracao=r.geracao;if(typeof r.ultimaEvolucao==="number")he.ultimaEvolucao=r.ultimaEvolucao;if(Array.isArray(r.registrosAprendizagem))he.registrosAprendizagem=r.registrosAprendizagem.slice(-40);if(r.estados&&typeof r.estados==="object")he.estados={...he.estados,...r.estados}}catch{return}}async function Y1(){if(Ps)return;Ps=!0;try{let e={conhecimentos:he.conhecimentos.slice(-40),conexoes:he.conexoes.slice(-40),experiencias:he.experiencias.slice(-40),estados:{...he.estados},registrosAprendizagem:he.registrosAprendizagem.slice(-40),geracao:he.geracao,ultimaEvolucao:he.ultimaEvolucao};if(Xu){let n=await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"records.replace",args:{collection:"crypy_dna_evolutivo",id:Xu,value:e}})});if(!n.ok)return;if((await n.json()).error)return}else{let n=await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"records.create",args:{collection:"crypy_dna_evolutivo",value:e}})});if(!n.ok)return;let t=await n.json();if(t.error)return;if(typeof t.data?.id==="string")Xu=t.data.id}}catch{return}finally{Ps=!1}}function b1(){if(xu!==null)window.clearTimeout(xu);xu=window.setTimeout(()=>{xu=null,Y1()},800)}var{pontos:Th,pontos:Ts,nanoboots:$s}=Ve,qu=7347826,wl=7347827,vl=6000,yl=17000,Au=Object.freeze({visiblePoints:Ts,basePoints:yl,baseStackPerPoint:qu,baseSubtotal:yl*qu,boostedPoints:vl,boostedStackPerPoint:wl,boostedSubtotal:vl*wl,totalNanoboots:yl*qu+vl*wl,expectedTotal:$s,balanced:yl*qu+vl*wl===$s&&yl+vl===Ts});var{motoresPorNanoboot:$h,motoresLogicos:Dh}=Ve,Od=0.01,ce=Math.max(0.65,Od*50),eh="VERSÃO SELADA FINAL — CRYPY V171 — ABELHA DOURADA-CRISTAL",In=Object.freeze({version:eh,model:"ABELHA DOURADA-CRISTAL",profile:"perfil lateral",palette:"dourado e âmbar",wings:"grandes, translúcidas, luminosas, nervuras douradas em nanoboots",outline:"contorno dourado brilhante",trail:"rastro de faíscas douradas para trás",background:"escuro quase preto",totalNanoboots:$s,visiblePoints:Ts,particleSize:Od,bpm:72,bees:13,anatomy:"V169",brain:"NEURO-BRAIN V299",performanceLocked:!0,audit:Au});function nh(){return In.audit.balanced===!0&&In.audit.totalNanoboots===In.totalNanoboots&&In.audit.totalNanoboots===169000000000&&In.audit.baseSubtotal+In.audit.boostedSubtotal===In.totalNanoboots&&In.visiblePoints===23000&&In.particleSize===0.01}var Uh=nh();function Vn(e){return 30+(e%24+24)%24}var Tt=Object.freeze({TARGET_FPS:60,FRAME_MS:16.666666666666668,DRAW_BUDGET_MS:14,DEGRADE_ABOVE_MS:18,RECOVER_BELOW_MS:12.5,MAX_LEVEL:2}),gl=0,mr=16,Ds=Array.from({length:13},(e,n)=>n<3?1770:1769),Wh=(()=>{let e=[],n=0;for(let t=0;t<Ds.length;t++)e.push(n),n+=Ds[t];return e})(),Zd={head:2400,eyes:1100,antennae:600,mandibles:300,thorax:2800,abdomen:6800,wings:6000,legs:1900,stinger:400,core:700},Ws=[{hue:48,share:0.11,radius:46,orbitR:0.42,speed:0.31,phase:0,behavior:"wave",keyword:"quantum"},{hue:42,share:0.08,radius:38,orbitR:0.5,speed:0.62,phase:1.1,behavior:"marquee",keyword:"marquee"},{hue:38,share:0.08,radius:42,orbitR:0.36,speed:0.27,phase:2.2,behavior:"float",keyword:"particle"},{hue:45,share:0.08,radius:36,orbitR:0.3,speed:0.44,phase:3.3,behavior:"pulse",keyword:"live"},{hue:30,share:0.09,radius:40,orbitR:0.44,speed:0.38,phase:4.1,behavior:"ecg",keyword:"ecg"},{hue:52,share:0.09,radius:48,orbitR:0.46,speed:0.35,phase:5,behavior:"bounce",keyword:"stage"},{hue:44,share:0.08,radius:44,orbitR:0.38,speed:0.24,phase:0.7,behavior:"sentinel",keyword:"guardian"},{hue:50,share:0.08,radius:40,orbitR:0.48,speed:0.52,phase:1.9,behavior:"dance",keyword:"doll"},{hue:36,share:0.08,radius:42,orbitR:0.4,speed:0.58,phase:2.8,behavior:"battle",keyword:"game"},{hue:46,share:0.08,radius:46,orbitR:0.52,speed:0.33,phase:3.9,behavior:"flicker",keyword:"holo"},{hue:40,share:0.07,radius:34,orbitR:0.34,speed:0.66,phase:4.7,behavior:"jump",keyword:"meme"},{hue:28,share:0.08,radius:36,orbitR:0.28,speed:0.48,phase:5.6,behavior:"alert",keyword:"alert"}],Fs=null;function Qs(){if(!Fs)Fs=Ws;return Fs}var Sl=[{color:"#FFC400",kind:"normal",orbitRx:0.42,orbitRy:0.44,speed:0.18,phase:0,tilt:0.12,size:5.2},{color:"#FF6D00",kind:"normal",orbitRx:0.52,orbitRy:0.38,speed:-0.16,phase:0.9,tilt:-0.22,size:4.8},{color:"#0D1B4C",kind:"lua",orbitRx:0.58,orbitRy:0.5,speed:0.14,phase:1.7,tilt:0.35,size:5.2},{color:"#FF4FA3",kind:"normal",orbitRx:0.46,orbitRy:0.56,speed:-0.2,phase:2.4,tilt:-0.1,size:4.8},{color:"#E60000",kind:"normal",orbitRx:0.62,orbitRy:0.42,speed:0.16,phase:3.1,tilt:0.55,size:4.8},{color:"#00A651",kind:"normal",orbitRx:0.54,orbitRy:0.6,speed:-0.15,phase:3.8,tilt:-0.45,size:5.2},{color:"#9B7ED9",kind:"prisma",orbitRx:0.66,orbitRy:0.5,speed:0.13,phase:4.5,tilt:0.2,size:4.8},{color:"#8A8A8A",kind:"normal",orbitRx:0.48,orbitRy:0.46,speed:-0.18,phase:5.2,tilt:-0.3,size:4.4},{color:"#7B2FF7",kind:"normal",orbitRx:0.6,orbitRy:0.62,speed:0.15,phase:5.9,tilt:0.65,size:5.2},{color:"#9E9E9E",kind:"normal",orbitRx:0.68,orbitRy:0.44,speed:-0.12,phase:0.5,tilt:-0.55,size:4.4},{color:"#D4AF37",kind:"normal",orbitRx:0.5,orbitRy:0.66,speed:0.17,phase:2,tilt:0.05,size:4.8},{color:"#C64BFF",kind:"lucy",orbitRx:0.62,orbitRy:0.58,speed:-0.16,phase:4,tilt:0.4,size:5.2},{color:"#000000",kind:"baby",orbitRx:0.56,orbitRy:0.56,speed:0.19,phase:1.2,tilt:-0.18,size:4.8}];Object.freeze(Sl);Sl.forEach((e)=>Object.freeze(e));Object.freeze(Ws);Ws.forEach((e)=>Object.freeze(e));var th=Ve.abelhas,rh=[[4,8,1],[9,6,17],[3,2,7],[8,19,21],[17,5,18],[0,15,1],[10,11,1],[5,16,20],[0,15,8],[4,19,21],[9,12,22],[14,12,13],[6,10,11]],Ls=[{id:"percepcao",base:20},{id:"atencao",base:18},{id:"memoria-imediata",base:15},{id:"memoria-permanente",base:14},{id:"aprendizagem",base:17},{id:"raciocinio",base:16},{id:"decisao",base:17},{id:"predicao",base:15},{id:"criatividade",base:14},{id:"adaptacao",base:18},{id:"comunicacao",base:17},{id:"sincronizacao",base:19},{id:"autodiagnostico",base:13},{id:"recuperacao",base:12},{id:"seguranca",base:16},{id:"reconhecimento",base:14},{id:"planejamento",base:15},{id:"otimizacao",base:16},{id:"simulacao",base:13},{id:"exploracao",base:13},{id:"avaliacao",base:15},{id:"evolucao",base:14},{id:"metacognicao",base:12}];function lh(){return{swarmX:0,swarmY:0,spread:180,prevSpread:180,attentionX:0,attentionY:0,recent:new Float32Array(32),recentIdx:0,weights:new Float32Array(13),permanent:new Float32Array(13),adaptAngle:new Float32Array(13),adaptTwist:new Float32Array(13),adaptCoupling:new Float32Array(13),syncOffset:new Float32Array(13),reasoned:new Float32Array(13),localDecision:new Float32Array(13),prediction:new Float32Array(13),candidate:new Float32Array(13),simScore:new Float32Array(13),exploration:new Float32Array(13),recognized:new Float32Array(13),score:0.5,health:1,threat:0,veto:!1,decision:1,plan:[0,11,4,9],budget:24,pending:!1,avgMs:0,meta:1,faults:0,breath:1,transFactor:0,learnDelta:0,living:"equilibrio"}}function b(e,n,t){return Math.max(n,Math.min(t,e))}function Us(e,n){let t=e-n;while(t>Math.PI)t-=Math.PI*2;while(t<-Math.PI)t+=Math.PI*2;return t}function $t(e){let n=Math.sin(e*127.1+311.7)*43758.5453;return n-Math.floor(n)}function uh(e,n){let t=e.generation+1,r=$t(t*3.7)<0.18?-e.spin:e.spin,l=e.waveAngle+($t(t*1.3)-0.5)*1.5+0.42*r,u=0;while(u++<8&&n.some((o)=>Math.abs(Us(l,o))<0.38))l+=0.55*r;return{generation:t,waveAngle:l,waveFreq:b(e.waveFreq+($t(t*2.1)-0.5)*0.007,0.004,0.023),waveSpeed:b(e.waveSpeed+($t(t*2.9)-0.5)*0.8,0.35,1.9),twist:b(e.twist+($t(t*4.3)-0.5)*1,-1.7,1.7),coupling:b(e.coupling+($t(t*5.1)-0.5)*0.4,0.35,1.45),hueShift:(e.hueShift+38+$t(t*6.7)*95)%360,spin:r}}function oh(e){if(e.veto||e.threat>0.6)return"defesa";if(e.decision===2&&e.score>0.6&&e.transFactor>0.25)return"criacao";if(e.budget>=28||e.avgMs>0.6||e.learnDelta>0.08||e.score<0.4)return"processamento";return"equilibrio"}function ih(e,n){let t=rh[e].includes(n)?1.8:1,r={id:`${th[e]}:${Ls[n].id}`,core:e,kind:n,kindId:Ls[n].id,priority:Ls[n].base+(t>1?3:0),calls:0,lastRun:-1000,totalMs:0,lastOutput:0,run:(l)=>{let{shared:u,t:o}=l;switch(n){case 0:{let i=0,s=0,f=0;for(let g=0;g<l.particles.length;g+=53)i+=l.particles[g].x,s+=l.particles[g].y,f++;let v=f?i/f:0,y=f?s/f:0,h=0;for(let g=0;g<l.particles.length;g+=211)h+=Math.hypot(l.particles[g].x-v,l.particles[g].y-y);return h=f?h/Math.max(1,Math.floor(l.particles.length/211)):180,u.swarmX=v,u.swarmY=y,u.spread=h,h}case 1:return u.attentionX+=(u.swarmX-u.attentionX)*0.2,u.attentionY+=(u.swarmY-u.attentionY)*0.2,Math.hypot(u.swarmX-u.attentionX,u.swarmY-u.attentionY);case 2:return u.recent[u.recentIdx%32]=l.beat*100+u.spread,u.recentIdx+=1,u.recentIdx;case 3:return u.permanent[e]+=(u.weights[e]-u.permanent[e])*0.05,u.permanent[e];case 4:{let i=b((180-u.spread)/180,-1,1),s=b(i*0.6+(u.simScore[e]-0.5)*0.8,-1,1),f=u.weights[e];return u.weights[e]=b(u.weights[e]+(s-u.weights[e])*0.02*t,-1,1),u.learnDelta=Math.max(u.learnDelta*0.9,Math.abs(u.weights[e]-f)),u.weights[e]}case 5:{let i=b((180-u.spread)/180,-1,1);return u.reasoned[e]=b(0.011+i*0.004+u.threat*0.002,0.004,0.023),u.reasoned[e]}case 6:{let i=u.veto?0:u.score>0.55?2:1;if(e===12)u.decision=i;else u.localDecision[e]=i;return i}case 7:return u.prediction[e]=u.spread+(u.spread-u.prevSpread)*2,u.prediction[e];case 8:{let i=l.history.length?l.history[l.history.length-1]:l.pattern.waveAngle;return u.candidate[e]+=(i-u.candidate[e])*0.03+(u.simScore[e]-0.5)*0.05,u.candidate[e]}case 9:{let i=b((180-u.spread)/180,-1,1),s=b((u.prediction[e]-180)/180,-1,1);return u.adaptAngle[e]=b(i*0.05*t-s*0.02,-0.09,0.09),u.adaptTwist[e]=b(i*0.08-s*0.03,-0.12,0.12),u.adaptCoupling[e]=b(0.03+Math.abs(i)*0.06,0,0.12),u.adaptAngle[e]}case 10:{let i=(u.weights[(e+12)%13]+u.weights[(e+1)%13])*0.5;return u.weights[e]+=(i-u.weights[e])*0.08*t,u.weights[e]}case 11:return u.syncOffset[e]=b((l.beat-0.5)*0.3+(u.weights[e]-u.weights[(e+1)%13])*0.1,-0.3,0.3),u.syncOffset[e];case 12:{let i=0;for(let s=0;s<l.particles.length;s+=997){let f=l.particles[s];if(!Number.isFinite(f.x)||!Number.isFinite(f.y)||f.x<0||f.x>4000||f.y<0||f.y>4000)i++}return u.faults=i,u.health=b(1-i/100,0,1),u.health}case 13:{if(u.health<0.9)return u.weights[e]=u.permanent[e],1;return 0}case 14:{if(e===11)return u.threat=b(u.faults/200+(u.health<0.95?0.2:0),0,1),u.veto=u.threat>0.6,u.threat;return u.threat}case 15:{let i=l.history.length?l.history[l.history.length-1]:0;return u.recognized[e]=Math.cos(Us(l.pattern.waveAngle,i)),u.recognized[e]}case 16:{if(e===12)return u.plan=u.threat>0.4?[14,13,12,6]:u.score<0.4?[8,19,21,4]:[0,11,4,9],u.plan.length;return 0}case 17:{if(e===4)u.budget=l.dt>0.032?Math.max(16,u.budget-2):Math.min(32,u.budget+1);return u.budget}case 18:return u.simScore[e]=b(1-Math.abs(Us(u.candidate[e],l.history.length?l.history[l.history.length-1]:0))/Math.PI,0,1),u.simScore[e];case 19:{let i=l.pattern.generation;return u.exploration[e]=u.candidate[e]+Math.sin(i*1.7+e*0.9)*0.6,u.exploration[e]}case 20:{let i=b(1-Math.abs(u.spread-180)/400,0,1);return u.score+=(i-u.score)*0.05,u.score}case 21:{if(e===12&&u.pending){let i=uh(l.pattern,l.history);if(u.simScore[12]>0.5)i.waveAngle+=(u.candidate[12]-i.waveAngle)*0.15;if(l.history.push(i.waveAngle),l.history.length>4)l.history.shift();u.pending=!1,l.setPattern(i)}return l.pattern.generation}default:return u.avgMs=r.calls?r.totalMs/r.calls:0,u.meta=b(1-u.avgMs/2,0,1),u.meta}}};return r}function sh(){let e=[];for(let n=0;n<13;n++)for(let t=0;t<23;t++)e.push(ih(n,t));return e}function ah(e,n,t,r,l,u){return{u:(e-t)/l,v:(n-r)/u}}function fh(e,n){let t=(e-0.68)/0.21,r=n/0.27;return t*t+r*r<=1}function ch(e,n){let t=(e-0.3)/0.29,r=(n-0.02)/0.38;return t*t+r*r<=1}function Hs(e,n){if(e>0.06||e<-0.9)return!1;let t=1-0.34*Math.max(0,-e-0.28),r=(e+0.35)/0.55,l=n/(0.4*t);return r*r+l*l<=1}var Jd=0;function dh(e,n){let t=1+Jd*0.22,r=(l,u,o,i,s)=>{let f=Math.cos(s),v=Math.sin(s),y=e-l,h=n-u,g=y*f+h*v,p=-y*v+h*f,z=i*t,Z=g>o*0.2?1-0.28*Math.max(0,(g-o*0.2)/(o*0.8)):1;return g/o*(g/o)+p/(z*Z)*(p/(z*Z))<=1};return r(0.06,-0.58,0.58,0.22,Math.PI+0.32)||r(-0.22,-0.6,0.3,0.11,Math.PI+0.48)}function ph(e,n){return e<=-0.84&&e>=-1.04&&Math.abs(n-(-e-0.84)*0.06)<=(e+1.04)*0.2+0.008}function mh(e,n){if(n<0.34||n>0.7)return!1;return[0.52,0.44,0.32,0.24,0.1,0.02].some((r)=>Math.abs(e-(r+(n-0.34)*0.14))<0.03)}function hh(e,n){return e>=0.78&&e<=0.9&&n>=0.1&&n<=0.26||e>=0.78&&e<=0.88&&n>=-0.24&&n<=-0.08||e>=0.84&&e<=0.94&&n>=0.26&&n<=0.4}function Rd(e,n){return fh(e,n)||ch(e,n)||Hs(e,n)||dh(e,n)||ph(e,n)||mh(e,n)||hh(e,n)}function vh(e,n){if(!Hs(e,n))return 0;if(e>-0.1)return 0;if(e>-0.21)return 1;if(e>-0.41)return 0;if(e>-0.52)return 1;if(e>-0.67)return 0;if(e>-0.79)return 1;return 0}function yh(e){let n=60/Ve.bpm,t=e%n;return Math.exp(-t*4.2)+0.38*Math.exp(-Math.max(0,t-0.22)*9)}function gh(e){if(Math.random()>0.46)return 0;let n=Math.random();for(let t=0;t<e.length;t++)if(n-=e[t].share,n<=0)return t+1;return e.length}function wh(e,n){let t=e/2,r=n*0.5,l=Math.min(e*0.495,660),u=Math.min(n*0.47,450),o=Qs(),i=(k,E)=>({x:t+k*l,y:r+E*u}),s=(k,E,L,W)=>{let Q=Math.sqrt(Math.random()),B=Math.random()*Math.PI*2;return{u:k+Math.cos(B)*Q*L,v:E+Math.sin(B)*Q*W}},f=()=>{if(Math.random()<0.14){let Q=[{u:0.6,v:-0.2},{u:0.68,v:-0.25},{u:0.76,v:-0.19}][Math.floor(Math.random()*3)],{x:B,y:K}=i(Q.u+(Math.random()-0.5)*0.022,Q.v+(Math.random()-0.5)*0.022);return{x:B,y:K,z:0.55+Math.random()*0.2,region:"head"}}let{u:k,v:E}=s(0.68,0,0.21,0.27),{x:L,y:W}=i(k,E);return{x:L,y:W,z:(Math.random()-0.5)*0.4,region:"head"}},v=()=>{let k=Math.random()<0.5?{cu:0.76,cv:-0.04,a:0.105,b:0.145}:{cu:0.73,cv:0.13,a:0.092,b:0.13},{u:E,v:L}=s(k.cu,k.cv,k.a,k.b),W=0.016,Q=0.0138,B=Math.round((L-k.cv)/0.0138),K=Math.abs(B)%2*0.5*0.016,R=Math.round((E-k.cu-K)/0.016)*0.016+K+(Math.random()-0.5)*0.005,x=B*0.0138+(Math.random()-0.5)*0.005,{x:J,y:le}=i(k.cu+R,k.cv+x);return{x:J,y:le,z:0.45+Math.random()*0.25,region:"eyes"}},y=()=>{let k=Math.random()<0.5?0:1,E=k===0?{x:0.8,y:-0.16}:{x:0.78,y:-0.1},L=k===0?{x:0.94,y:-0.38}:{x:0.9,y:-0.32},W=k===0?{x:1.04,y:-0.44}:{x:1,y:-0.36},Q=Math.random(),B,K;if(Q<0.45){let J=Q/0.45;B=E.x+(L.x-E.x)*J,K=E.y+(L.y-E.y)*J}else{let J=(Q-0.45)/0.55,le=Math.sin(J*Math.PI)*0.02;if(B=L.x+(W.x-L.x)*J,K=L.y+(W.y-L.y)*J+le,J>0.85)B+=(Math.random()-0.5)*0.01,K+=(Math.random()-0.5)*0.01}let{x:R,y:x}=i(B+(Math.random()-0.5)*0.011,K+(Math.random()-0.5)*0.011);return{x:R,y:x,z:0.25+Math.random()*0.25,region:"antennae"}},h=()=>{if(Math.random()<0.42){let{x:K,y:R}=i(0.86+Math.random()*0.09,0.27+Math.random()*0.15);return{x:K,y:R,z:0.35+Math.random()*0.2,region:"mandibles"}}let k=Math.random()<0.5,E=Math.random(),L=k?0.9-E*0.11-Math.sin(E*Math.PI)*0.015:0.88-E*0.1-Math.sin(E*Math.PI)*0.015,W=k?0.12+E*0.12+Math.sin(E*Math.PI)*0.02:-0.1-E*0.12-Math.sin(E*Math.PI)*0.02,{x:Q,y:B}=i(L+(Math.random()-0.5)*0.01,W+(Math.random()-0.5)*0.01);return{x:Q,y:B,z:0.35+Math.random()*0.2,region:"mandibles"}},g=()=>{if(Math.random()<0.38){let Q=Math.random()*Math.PI*2,B=0.3+Math.cos(Q)*0.29,K=0.02+Math.sin(Q)*0.38,R=Math.random()*0.085,x=B+Math.cos(Q)*R,J=K+Math.sin(Q)*R+(Math.random()-0.5)*0.014,{x:le,y:G}=i(x,J);return{x:le,y:G,z:(Math.random()-0.5)*0.5,region:"thorax"}}let{u:k,v:E}=s(0.3,0.02,0.29,0.38),{x:L,y:W}=i(k,E);return{x:L,y:W,z:(Math.random()-0.5)*0.5,region:"thorax"}},p=()=>{for(let L=0;L<60;L++){let W=0.06-Math.random()*0.96,Q=(Math.random()*2-1)*0.4;if(Hs(W,Q)){let{x:B,y:K}=i(W,Q),R=1-0.34*Math.max(0,-W-0.28);return{x:B,y:K,z:(Math.random()-0.5)*0.6*R,region:"abdomen"}}}let{x:k,y:E}=i(-0.35,0);return{x:k,y:E,z:0,region:"abdomen"}},z=[{cu:0.06,cv:-0.58,a:0.58,b:0.22,rot:Math.PI+0.32,fore:!0},{cu:-0.22,cv:-0.6,a:0.3,b:0.11,rot:Math.PI+0.48,fore:!1}],Z=()=>{let k=z[Math.floor(Math.random()*2)],E=Math.cos(k.rot),L=Math.sin(k.rot),W,Q;if(Math.random()<0.55){let J=Math.floor(Math.random()*4),le=Math.random(),G=J===0?{u:0.92,v:0.55}:J===1?{u:0.88,v:-0.3}:J===2?{u:0.55,v:0.85}:{u:0.35,v:-0.85};W=-0.85+(G.u+0.85)*le+(Math.random()-0.5)*0.025,Q=0+(G.v-0)*le+(Math.random()-0.5)*0.025,W*=k.a,Q*=k.b}else{let J=Math.sqrt(Math.random()),le=Math.random()*Math.PI*2;W=Math.cos(le)*J*k.a;let G=k.fore&&W>0?1-0.25*(W/k.a):1;Q=Math.sin(le)*J*k.b*G}let B=k.cu+W*E-Q*L,K=k.cv+W*L+Q*E,{x:R,y:x}=i(B,K);return{x:R,y:x,z:0.35+Math.random()*0.3,region:"wings"}},c=[0.52,0.44,0.32,0.24,0.1,0.02],_={head:f,eyes:v,antennae:y,mandibles:h,thorax:g,abdomen:p,wings:Z,legs:()=>{let k=Math.floor(Math.random()*6),E=c[k],L=k>=4,W=Math.random(),Q=E+0.14*W,B=0.34+0.36*W,K=Q,R=B,x=Math.random();if(L&&x<0.26){let G=Math.random()*Math.PI*2,ve=Math.sqrt(Math.random());K=E+0.07700000000000001+Math.cos(G)*ve*0.038-0.022,R=0.538+Math.sin(G)*ve*0.028}else if(x<0.32){let G=[0.22,0.5,0.78][Math.floor(Math.random()*3)],ve=E+0.14*G,A=0.34+0.36*G,rn=Math.random()*Math.PI*2,hn=Math.sqrt(Math.random())*0.03;K=ve+Math.cos(rn)*hn,R=A+Math.sin(rn)*hn}else K+=(Math.random()-0.5)*0.013,R+=(Math.random()-0.5)*0.013;let{x:J,y:le}=i(K,R);return{x:J,y:le,z:-0.15+(Math.random()-0.5)*0.3,region:"legs"}},stinger:()=>{let k=-0.84-Math.random()*0.2,E=(-k-0.84)*0.06,L=(k+1.04)*0.2+0.008,W=E+(Math.random()*2-1)*L,{x:Q,y:B}=i(k,W);return{x:Q,y:B,z:(Math.random()-0.5)*0.2,region:"stinger"}},core:()=>{let k=Math.pow(Math.random(),0.72),L=(Math.random()<0.5?0:Math.PI)+k*Math.PI*4.6+(Math.random()-0.5)*0.14,W=0.05+k*0.95,Q=0.016+(1-k)*0.026,B=0,K=0,R=B,x=K;for(let G=0;G<12;G++){if(R=B+Math.cos(L)*W*0.52+(Math.random()-0.5)*Q,x=K+Math.sin(L)*W*0.2+(Math.random()-0.5)*Q*0.7,Rd(R,x))break;W*=0.82,R=B+Math.cos(L)*W*0.52,x=K+Math.sin(L)*W*0.2}if(!Rd(R,x))R=B,x=K;let{x:J,y:le}=i(R,x);return{x:J,y:le,z:(Math.random()-0.5)*0.22,region:"core"}}},N=[];Object.keys(Zd).forEach((k)=>{for(let E=0;E<Zd[k];E++)N.push(_[k]())});for(let k=N.length-1;k>0;k--){let E=Math.floor(Math.random()*(k+1));[N[k],N[E]]=[N[E],N[k]]}let F=[],$=0;for(let k=0;k<13;k++)for(let E=0;E<Ds[k];E++){let L=N[$++],W=L.region==="core"?0:gh(o),Q=L.x,B=L.y,K=L.x+(k-6)*4.5,R=L.y+(k-6)*2.8;if(W>0){let G=o[W-1],ve=Math.random()*Math.PI*2,A=Math.sqrt(Math.random())*G.radius;Q=Math.cos(ve)*A,B=Math.sin(ve)*A*0.82,K=t+Q,R=r+B}let{u:x,v:J}=ah(L.x,L.y,t,r,l,u),le=F.length<Au.boostedPoints?Au.boostedStackPerPoint:Au.baseStackPerPoint;F.push({tx:Q,ty:B,x:K,y:R,z:L.z,region:L.region,layer:k,orbit:0.8+Math.random()*2.6,speed:0.5+Math.random()*1.1,phase:Math.random()*Math.PI*2,drift:Math.random()*Math.PI*2,learn:Math.random()*2-1,sync:(Math.random()-0.5)*0.4,band:0,stripe:L.region==="eyes"?1:vh(x,J),cluster:W})}return F}function Sh(e,n,t,r,l,u){let o=l.size,i=Math.sin(u*22+l.phase*7)*0.55;e.save(),e.translate(n,t),e.rotate(r);let s=l.color;if(l.kind==="lucy")s=`hsl(${((u*140+l.phase*57)%360+360)%360}, 100%, 62%)`;else if(l.kind==="prisma")s=`hsl(${((u*110+l.phase*57)%360+360)%360}, 100%, 60%)`;else if(l.kind==="baby")s="#000000";else if(l.kind==="lua")s="#0D1B4C";e.fillStyle="rgba(255,255,255,0.55)",e.save(),e.translate(-o*0.1,-o*0.55),e.rotate(-0.5+i*0.4),e.beginPath(),e.ellipse(0,-o*0.45,o*0.62,o*0.3,-0.4,0,Math.PI*2),e.fill(),e.restore(),e.save(),e.translate(o*0.15,-o*0.5),e.rotate(0.35+i*0.5),e.beginPath(),e.ellipse(0,-o*0.42,o*0.58,o*0.28,0.35,0,Math.PI*2),e.fill(),e.restore(),e.beginPath(),e.ellipse(0,0,o*0.95,o*0.58,0,0,Math.PI*2),e.fillStyle=s,e.fill(),e.beginPath(),e.arc(o*0.82,0,o*0.42,0,Math.PI*2),e.fill(),e.beginPath(),e.moveTo(-o*0.92,0),e.lineTo(-o*1.28,o*0.14),e.lineTo(-o*1.28,-o*0.14),e.closePath(),e.fill(),e.restore()}function js(e){let n=document.createElement("canvas");n.width=64,n.height=64;let t=n.getContext("2d"),r=t.createRadialGradient(32,32,0,32,32,32);return r.addColorStop(0,`rgba(${e},1)`),r.addColorStop(0.28,`rgba(${e},0.55)`),r.addColorStop(1,`rgba(${e},0)`),t.fillStyle=r,t.fillRect(0,0,64,64),n}var kh={head:0,eyes:1,antennae:2,mandibles:3,thorax:4,abdomen:5,wings:6,legs:7,stinger:8,core:9};function Eh(e,n,t){let r=e.length,l=n/2,u=t*0.5,o=Math.min(n*0.495,660),i=Math.min(t*0.47,450),s=new Float32Array(r),f=new Float32Array(r),v=new Float32Array(r),y=new Float32Array(r),h=new Float32Array(r),g=new Float32Array(r),p=new Float32Array(r),z=new Float32Array(r),Z=new Float32Array(r),c=new Float32Array(r),a=new Uint8Array(r),d=new Uint8Array(r),w=new Uint8Array(r),_=new Uint8Array(r),N=new Uint8Array(r),F=new Uint8Array(r),$=new Uint8Array(r),k=new Float32Array(r),E=new Float32Array(r);for(let C=0;C<r;C++){let H=e[C];s[C]=(H.tx-l)/o,f[C]=(H.ty-u)/i,v[C]=H.z,y[C]=H.tx/o,h[C]=H.ty/i,g[C]=H.orbit,p[C]=H.speed,z[C]=H.phase,Z[C]=H.drift,c[C]=H.sync,a[C]=H.layer,d[C]=H.stripe,w[C]=H.cluster,_[C]=kh[H.region]??0,F[C]=H.nanoboots===wl?1:0,$[C]=H.region==="core"?1:0;let V=Math.floor((Math.sin(H.phase*1.7+H.layer)+1)/2*4);if(V<0)V=0;else if(V>3)V=3;N[C]=V,k[C]=H.x,E[C]=H.y}let L=(C,H)=>{let V=C.slice().sort((ae,Ne)=>H(ae)-H(Ne)),kl=[],ct=0;while(ct<V.length){let ae=ct+1,Ne=H(V[ct]);while(ae<V.length&&H(V[ae])===Ne)ae++;kl.push({s:ct,e:ae,key:Ne}),ct=ae}return{order:Int32Array.from(V),groups:kl}},W=[],Q=[],B=[],K=[],R=[],x=[],J=[],le=[],G=[],ve=Qs().map(()=>[]);for(let C=0;C<r;C++){let H=w[C];if(H>0){ve[H-1].push(C);continue}W.push(C);let V=_[C];if(V===1||V===2||V===3||V===6||V===7||V===8||V===0||V===5)Q.push(C);if(V===1){if(B.push(C),C%29===0)K.push(C)}if(V===6){if(R.push(C),C%17===0)x.push(C)}if((V===4||V===5)&&C%43===0)J.push(C);if($[C])le.push(C);if(F[C])G.push(C)}let A=(C)=>(d[C]*13+a[C])*4+N[C],rn=L(W,A),hn=rn.groups.map((C)=>({s:C.s,e:C.e,stripe:Math.floor(C.key/52),layer:Math.floor(C.key%52/4),band:C.key%4})),ft=L(G,A),de=ft.groups.map((C)=>({s:C.s,e:C.e,stripe:Math.floor(C.key/52),layer:Math.floor(C.key%52/4),band:C.key%4})),Yu=L(le,(C)=>N[C]),hr=[],U=[];for(let C=0;C<ve.length;C++){let H=L(ve[C],(V)=>N[V]);hr.push(H.order),U.push(H.groups.map((V)=>({s:V.s,e:V.e,band:V.key})))}return{n:r,baseU:s,baseV:f,z:v,clOu:y,clOv:h,orbit:g,speed:p,phase:z,drift:Z,sync:c,layer:a,stripe:d,cluster:w,region:_,band:N,boosted:F,isCore:$,x:k,y:E,baseOrder:rn.order,baseGroups:hn,clusterOrders:hr,clusterGroups:U,spiralOrder:Yu.order,spiralGroups:Yu.groups.map((C)=>({s:C.s,e:C.e,band:C.key})),blackOrder:Int32Array.from(Q),eyeOrder:Int32Array.from(B),eyeHiOrder:Int32Array.from(K),wingOrder:Int32Array.from(R),wingVeinOrder:Int32Array.from(x),shineOrder:Int32Array.from(J),boostedOrder:ft.order,boostedGroups:de}}function Is(){let e=Te.useRef(null),n=Te.useRef([]),t=Te.useRef(null),r=Te.useRef(0),l=Te.useRef(Sl.map((g)=>g.phase)),u=Te.useRef(0),o=Te.useRef({generation:0,waveAngle:0.6,waveFreq:0.011,waveSpeed:0.9,twist:0.8,coupling:0.7,hueShift:0,spin:1}),i=Te.useRef([0.6]),s=Te.useRef(0),f=Te.useRef(new Float32Array(13)),v=Te.useRef(null);if(!v.current)v.current=sh();let y=Te.useRef(null);if(!y.current)y.current=lh();let h=Te.useRef(0);return Te.useEffect(()=>{let g=e.current;if(!g)return;let p=g.getContext("2d",{alpha:!1});if(!p)return;let z=1,Z=0,c=!0,a=0,d=!1,w=0;r.current=performance.now(),A1();let _=js("255,196,0"),N=js("255,157,0"),F=js("255,109,0"),$=()=>{let G=Math.floor(window.innerWidth*z),ve=Math.floor(window.innerHeight*z);g.width=G,g.height=ve,n.current=wh(G,ve),t.current=Eh(n.current,G,ve),p.fillStyle="#060402",p.fillRect(0,0,G,ve)};$(),window.addEventListener("resize",$);let k=new Float32Array(12),E=new Float32Array(12),L=new Float32Array(12),W=new Float32Array(12),Q=new Float32Array(12),B=new Float32Array(13),K=new Float32Array(13),R=new Float32Array(13),x=f.current,J=()=>{if(document.hidden)c=!1,w=performance.now(),cancelAnimationFrame(Z);else if(!c)c=!0,r.current+=performance.now()-w,u.current=0,a=0,Z=requestAnimationFrame(le)};document.addEventListener("visibilitychange",J);let le=(G)=>{if(!c)return;if(Z=requestAnimationFrame(le),G-a<15.5)return;if(d){d=!1,a=G;return}let ve=performance.now();a=G;let A=t.current;if(!A)return;let{width:rn,height:hn}=g,ft=(G-r.current)/1000,de=ft,hr=ft%22,U=y.current,C=v.current;if(hr<s.current)U.pending=!0;s.current=hr;let H=rn/2,V=hn*0.5,kl=b((180-U.spread)/180,-1,1),ct=yh(de);U.breath=1+0.028*(ct-0.5)+kl*0.02;let ae=Math.min(rn*0.495,660)*U.breath,Ne=Math.min(hn*0.47,450)*U.breath,qd=32,bu=de*(Math.PI*2/(qd*(60/Ve.bpm))),ln=Math.cos(bu),un=Math.sin(bu),Xd=60/Ve.bpm,El=de%Xd,Ee=Math.exp(-El*4.2)+0.38*Math.exp(-Math.max(0,El-0.22)*9),Ad=1+0.22*Ee;Jd=Ee;let vn=Math.max(0,Math.min(0.05,ft-u.current));u.current=ft,h.current+=1;let zl=h.current;if(zl%20===0){let m=(D)=>{if(D===14)return U.threat*25;if(D===13)return(1-U.health)*15+(1-U.health)*10;if(D===12)return(1-U.health)*15;if(D===21&&U.pending)return 40;if(D===8)return(1-U.score)*10;if(D===6&&U.veto)return 20;return 0},M=C.map((D)=>({e:D,score:D.priority+(U.plan.includes(D.kind)?18:0)+(D.core===12?6:0)+(D.core===11&&D.kind===14?12:0)+m(D.kind)+Math.min(40,(zl-D.lastRun)*0.8)}));M.sort((D,X)=>X.score-D.score);let j=M.slice(0,Math.max(1,Math.min(32,U.budget))),T={t:de,dt:vn,beat:Ee,frame:zl,particles:n.current,pattern:o.current,history:i.current,shared:U,setPattern:(D)=>{o.current=D,T.pattern=D}};for(let{e:D}of j){let X=performance.now();try{D.lastOutput=D.run(T)}catch{D.lastOutput=0}D.totalMs+=performance.now()-X,D.calls+=1,D.lastRun=zl}if(U.prevSpread=U.spread,o.current.generation!==he.geracao){if(he.geracao=o.current.generation,he.ultimaEvolucao=de,he.registrosAprendizagem.push({generation:o.current.generation,waveAngle:o.current.waveAngle,score:U.score,at:de}),he.registrosAprendizagem.length>40)he.registrosAprendizagem.splice(0,he.registrosAprendizagem.length-40);he.estados={living:U.living,score:U.score,health:U.health,threat:U.threat,generation:o.current.generation},b1()}let I=U.decision===2&&U.score>0.6&&!U.veto?1:0;U.transFactor+=(I-U.transFactor)*Math.min(1,vn*0.8*20),U.learnDelta*=0.985,U.living=oh(U)}let Mn=U.living,ue=o.current,Vs=0,Bs=0,Ks=0,Zs=0,eo=0,Rs=0;for(let m=0;m<13;m++)Vs+=U.adaptAngle[m],Bs+=U.adaptTwist[m],Ks+=U.adaptCoupling[m],Zs+=U.weights[m],eo+=U.reasoned[m],Rs+=U.syncOffset[m];let Yd=Rs/13;ue.waveAngle+=vn*0.045*ue.spin+Vs/13*vn*0.5;let bd=Mn==="defesa"?32:Mn==="processamento"?38:Mn==="criacao"?52:46;if(ue.hueShift=b(ue.hueShift+(bd-ue.hueShift)*Math.min(1,vn*1.2)+Zs/13*vn*0.4,-8,8),ue.twist=b(ue.twist+Bs/13*vn*0.2,-1.7,1.7),ue.coupling=b(ue.coupling+Ks/13*vn*0.1,0.35,1.45),eo>0)ue.waveFreq=b(eo/13,0.004,0.023);ue.waveSpeed=b(0.9+U.decision*0.1-U.threat*0.2,0.35,1.9);let Os=Math.cos(ue.waveAngle),Js=Math.sin(ue.waveAngle),ep=de*ue.waveSpeed,np=U.veto?0.55:1-U.threat*0.25,vr=Qs(),no=U.transFactor;for(let m=0;m<vr.length;m++){let M=vr[m],j=Math.cos(M.phase)*M.orbitR,T=Math.sin(M.phase)*M.orbitR;if(no>0.01){let we=m/vr.length*Math.PI*2+ue.waveAngle*0.3,Ue=0.3+0.06*Math.sin(ue.generation*1.3+m),yn=Math.cos(we)*Ue,gn=Math.sin(we)*Ue*0.62;j+=(yn-j)*no,T+=(gn-T)*no}let I=1;if(M.behavior==="pulse")I=1+0.28*Ee;else if(M.behavior==="alert")I=1+0.22*Math.exp(-El*5);W[m]=j,Q[m]=T,L[m]=I;let D=j*ln,X=1+0.18*(-j*un);k[m]=H+D*ae*X,E[m]=V+T*Ne*X}let tp=1-Math.exp(-ue.coupling*vn);for(let m=0;m<13;m++){let M=(x[(m+12)%13]+x[(m+1)%13])*0.5+Math.sin(de*0.32+m*0.9+ue.waveAngle)*22;x[m]+=(M-x[m])*tp*0.35}let Gs=1+0.07*Ee,xs=U.faults>0?Math.min(0.14,0.055+U.faults*0.002):0.055,qs=U.faults>0?Math.max(6,14-U.faults*0.2):14,{baseU:Xs,baseV:As,z:rp,clOu:lp,clOv:up,orbit:Ys,speed:op,phase:Cl,drift:bs,sync:ip,cluster:sp,isCore:ap,x:$e,y:De}=A;for(let m=0;m<A.n;m++){let M=sp[m],j,T;if(M>0){let pt=M-1;j=W[pt]+lp[m]*L[pt],T=Q[pt]+up[m]*L[pt]}else if(ap[m])j=Xs[m]*Gs,T=As[m]*Gs;else j=Xs[m],T=As[m];let I=rp[m],D=j*ln+I*un,X=1+0.18*(-j*un+I*ln),we=H+D*ae*X,Ue=V+T*Ne*X,yn=Math.sin((we-H)*Os*ue.waveFreq*6+(Ue-V)*Js*ue.waveFreq*6+ep+Cl[m])*np,gn=de*op[m]+Cl[m]+ip[m]+Yd,dt=(Math.cos(gn)*Ys[m]+Math.sin(de*0.37+bs[m])*1.4+Os*yn*3.4)/ae,Bn=(Math.sin(gn*1.25+Cl[m])*Ys[m]*0.7+Math.cos(de*0.29+bs[m])*1.4+Js*yn*3.4)/Ne,Pn=j+dt,Kn=T+Bn,gr=Pn*ln+I*un,Dt=1+0.18*(-Pn*un+I*ln),wn=H+gr*ae*Dt,Sn=V+Kn*Ne*Dt,Ut=wn-we,Wt=Sn-Ue,ra=Math.sqrt(Ut*Ut+Wt*Wt);if(ra>qs){let pt=qs/ra;wn=we+Ut*pt,Sn=Ue+Wt*pt}if(wn<0)wn=0;else if(wn>rn)wn=rn;if(Sn<0)Sn=0;else if(Sn>hn)Sn=hn;$e[m]+=(wn-$e[m])*xs,De[m]+=(Sn-De[m])*xs}p.fillStyle="rgba(6,4,2,0.20)",p.fillRect(0,0,rn,hn),p.globalCompositeOperation="lighter";for(let m=0;m<90;m++){let M=m*12.9898+Math.floor(de*2)*0.7,j=((M*0.37+de*0.22)%1+1)%1,T=-0.78+j*1.56,I=Math.sin(M*2.1+de*1.4)*(0.04+j*0.14)+Math.sin(de*3+m)*3/Ne,D=T*ln,X=1+0.18*(-T*un),we=H+D*ae*X,Ue=V+I*Ne*X,yn=(we-H)/ae,gn=(Ue-V)/Ne,dt=yn*yn+gn*gn;if(dt>1){let Kn=0.92/Math.sqrt(dt);we=H+yn*ae*Kn,Ue=V+gn*Ne*Kn}let Bn=1-j,Pn=ce*(1.6+Bn*1.8);p.globalAlpha=Math.max(0,Bn*(0.35+0.65*Ee)),p.fillStyle=`hsl(${Vn(44+m*0.4)}, 100%, ${78+Bn*20}%)`,p.fillRect(we,Ue,Pn,Pn)}p.globalAlpha=1;let _l=74+22*Ee,fp=U.veto,cp=U.swarmX,dp=U.swarmY;p.globalCompositeOperation="source-over",p.fillStyle="#000000",p.globalAlpha=0.95;{let m=A.blackOrder,M=ce*2.6,j=ce*0.8;for(let T=0;T<m.length;T++){let I=m[T];p.fillRect($e[I]-j,De[I]-j,M,M)}}p.globalAlpha=1,p.globalCompositeOperation="lighter";for(let m of A.baseGroups){let M=m.stripe===1?30+12*Ee:_l,j=Vn(38+m.layer*1.1+ue.hueShift+x[m.layer]*0.15+(m.band-1.5)*3);p.fillStyle=`hsl(${j}, 100%, ${M}%)`;let T=A.baseOrder;if(fp)for(let I=m.s;I<m.e;I++){let D=T[I],X=$e[D]-cp,we=De[D]-dp;if(X*X+we*we>102400)continue;p.fillRect($e[D],De[D],ce,ce)}else for(let I=m.s;I<m.e;I++){let D=T[I];p.fillRect($e[D],De[D],ce,ce)}}for(let m=0;m<vr.length;m++){let M=vr[m];if(M.behavior==="flicker"&&Math.sin(de*9+m*2.1)<-0.55)continue;let j=A.clusterOrders[m];for(let T of A.clusterGroups[m]){let I=Vn(M.hue+(T.band-1.5)*2);p.fillStyle=`hsl(${I}, 100%, ${_l}%)`;for(let D=T.s;D<T.e;D++){let X=j[D];p.fillRect($e[X],De[X],ce,ce)}}}{let m=Math.min(99,_l+18+6*Ee),M=A.spiralOrder,j=ce*1.35;for(let T of A.spiralGroups){let I=Vn(50+ue.hueShift+(T.band-1.5)*2);p.fillStyle=`hsl(${I}, 100%, ${m}%)`;for(let D=T.s;D<T.e;D++){let X=M[D];p.fillRect($e[X],De[X],j,j)}}}{let m=A.eyeOrder;p.fillStyle=`hsla(32, 28%, ${6+4*Ee}%, 0.92)`;let M=ce*1.8,j=ce*0.4;for(let T=0;T<m.length;T++){let I=m[T];p.fillRect($e[I]-j,De[I]-j,M,M)}}{let m=A.eyeHiOrder;p.fillStyle=`hsla(${Vn(50)}, 100%, 92%, ${0.25+0.55*Ee})`;let M=ce*1.2;for(let j=0;j<m.length;j++){let T=m[j];p.fillRect($e[T],De[T],M,M)}}{let m=A.wingOrder;p.fillStyle="hsla(48, 100%, 90%, 0.22)";let M=ce*1.6,j=ce*0.3;for(let T=0;T<m.length;T++){let I=m[T];p.fillRect($e[I]-j,De[I]-j,M,M)}}{let m=A.wingVeinOrder;p.fillStyle=`hsla(${Vn(44)}, 100%, ${72+20*Ee}%, 0.55)`;let M=ce*1.3;for(let j=0;j<m.length;j++){let T=m[j];p.fillRect($e[T],De[T],M,M)}}{let m=A.shineOrder;p.fillStyle=`hsla(${Vn(48)}, 100%, 94%, ${0.18+0.3*Ee})`;let M=ce*1.4;for(let j=0;j<m.length;j++){let T=m[j];p.fillRect($e[T],De[T],M,M)}}if(gl<2&&performance.now()-ve<=Tt.DRAW_BUDGET_MS){let m=Math.min(96,_l+10+6*Ee);for(let M of A.boostedGroups){let j=M.stripe===1?30+12*Ee:m,T=Vn(38+M.layer*1.1+ue.hueShift+x[M.layer]*0.15+(M.band-1.5)*3);p.fillStyle=`hsl(${T}, 100%, ${j}%)`;let I=A.boostedOrder;for(let D=M.s;D<M.e;D++){let X=I[D];p.fillRect($e[X],De[X],ce,ce)}}}{let m=Math.floor(de*7)%97;p.fillStyle=`hsl(${Vn(50)}, 100%, 96%)`;for(let M=m;M<A.n;M+=97){let j=Math.max(0,Math.sin(de*5.2+Cl[M]*3+M*0.13)),T=j*(0.35+0.65*Ee);if(T<=0.02)continue;let I=ce*(1.4+j*1.6);p.globalAlpha=T,p.fillRect($e[M]-(I-ce)/2,De[M]-(I-ce)/2,I,I)}p.globalAlpha=1}p.globalCompositeOperation="source-over";let pp=0.32*ln+0.1*un,mp=1+0.18*(-0.32*un+0.1*ln),ea=H+pp*ae*mp,na=V,yr=30*Ad,hp=Mn==="defesa"?F:Mn==="equilibrio"?_:N,vp=Mn==="defesa"?"255,109,0":Mn==="equilibrio"?"255,196,0":"255,157,0";p.drawImage(hp,ea-yr*3.2,na-yr*3.2,yr*6.4,yr*6.4),p.fillStyle=`rgb(${vp})`,p.beginPath(),p.arc(ea,na,yr*0.52,0,Math.PI*2),p.fill();let yp=0.1*ln,gp=1+0.18*(-0.1*un),to=H+yp*ae*gp,ro=V,wp=Mn==="equilibrio"?0.8:Mn==="defesa"?0.45:1.35;for(let m=0;m<13;m++){let M=Sl[m];l.current[m]+=M.speed*vn*(1+0.55*Ee)*wp;let j=l.current[m]+bu,T=ae*M.orbitRx,I=Ne*M.orbitRy,D=Math.cos(j)*T,X=Math.sin(j)*I,we=Math.cos(M.tilt),Ue=Math.sin(M.tilt),yn=D*we-X*Ue,gn=D*Ue+X*we,dt=yn/ae,Bn=1+0.18*(-dt*un+0.15*ln),Pn=to+(dt*ln+0.15*un)*ae*Bn,Kn=ro+gn*Bn,gr=(Pn-H)/ae,Dt=(Kn-V)/Ne,wn=gr*gr+Dt*Dt;if(wn>1){let Wt=0.92/Math.sqrt(wn);Pn=H+gr*ae*Wt,Kn=V+Dt*Ne*Wt}let Sn=-Math.sin(j)*T,Ut=Math.cos(j)*I;B[m]=Pn,K[m]=Kn,R[m]=Math.atan2(Sn*Ue+Ut*we,Sn*we-Ut*Ue)+(M.speed<0?Math.PI:0)}p.save(),p.globalCompositeOperation="lighter";let lo=1-Math.exp(-El*2.8);for(let m=0;m<13;m++){let M=to+(B[m]-to)*lo,j=ro+(K[m]-ro)*lo,T=Math.max(0,1-lo);p.globalAlpha=0.95*T,p.drawImage(_,M-9,j-9,18,18)}p.globalAlpha=1,p.restore();for(let m=0;m<13;m++){let M=0.72+0.28*Math.sin(l.current[m]);p.globalAlpha=M,Sh(p,B[m],K[m],R[m],Sl[m],de),p.globalAlpha=1}let ta=performance.now()-ve;if(mr=mr*0.9+ta*0.1,mr>Tt.DEGRADE_ABOVE_MS&&gl<Tt.MAX_LEVEL)gl+=1,mr=Tt.DEGRADE_ABOVE_MS;else if(mr<Tt.RECOVER_BELOW_MS&&gl>0)gl-=1,mr=Tt.RECOVER_BELOW_MS;if(ta>Tt.DRAW_BUDGET_MS)d=!0};return Z=requestAnimationFrame(le),()=>{c=!1,cancelAnimationFrame(Z),window.removeEventListener("resize",$),document.removeEventListener("visibilitychange",J)}},[]),jt("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"},className:"relative h-[100dvh] w-full overflow-x-clip bg-black",children:jt("canvas",{ref:e,className:"absolute inset-0 block h-full w-full"})})}xd.createRoot(document.getElementById("root")).render(jt(Gd.default.StrictMode,{children:jt(Is,{})}));
</script>
  <script data-metaai-external-links="1">(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){if(navigator.userActivation&&navigator.userActivation.isActive)parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>