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

.block {
  display: block;
}

.grid {
  display: grid;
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

.ring {
  --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);
  --tw-ring-shadow: var(--tw-ring-inset) 0 0 0 calc(3px + var(--tw-ring-offset-width)) var(--tw-ring-color);
  box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow, 0 0 #0000);
}

:root {
  --bg: #000000;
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
  
  <script type="module">var vd=Object.create;var{getPrototypeOf:hd,defineProperty:Lu,getOwnPropertyNames:yd}=Object;var gd=Object.prototype.hasOwnProperty;var jn=(e,n,t)=>{t=e!=null?vd(hd(e)):{};let r=n||!e||!e.__esModule?Lu(t,"default",{value:e,enumerable:!0}):t;for(let l of yd(e))if(!gd.call(r,l))Lu(r,l,{get:()=>e[l],enumerable:!0});return r};var Gr=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var wd=(e,n)=>{for(var t in n)Lu(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var Sd=(e,n)=>()=>(e&&(n=e(e=0)),n);var Kt=Gr((Ud)=>{var At=Symbol.for("react.element"),kd=Symbol.for("react.portal"),Ed=Symbol.for("react.fragment"),_d=Symbol.for("react.strict_mode"),Cd=Symbol.for("react.profiler"),Nd=Symbol.for("react.provider"),Pd=Symbol.for("react.context"),zd=Symbol.for("react.forward_ref"),Td=Symbol.for("react.suspense"),Ld=Symbol.for("react.memo"),Md=Symbol.for("react.lazy"),hs=Symbol.iterator;function Id(e){if(e===null||typeof e!=="object")return null;return e=hs&&e[hs]||e["@@iterator"],typeof e==="function"?e:null}var ws={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Ss=Object.assign,ks={};function st(e,n,t){this.props=e,this.context=n,this.refs=ks,this.updater=t||ws}st.prototype.isReactComponent={};st.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};st.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Es(){}Es.prototype=st.prototype;function Iu(e,n,t){this.props=e,this.context=n,this.refs=ks,this.updater=t||ws}var Fu=Iu.prototype=new Es;Fu.constructor=Iu;Ss(Fu,st.prototype);Fu.isPureReactComponent=!0;var ys=Array.isArray,_s=Object.prototype.hasOwnProperty,Ou={current:null},Cs={key:!0,ref:!0,__self:!0,__source:!0};function Ns(e,n,t){var r,l={},u=null,i=null;if(n!=null)for(r in n.ref!==void 0&&(i=n.ref),n.key!==void 0&&(u=""+n.key),n)_s.call(n,r)&&!Cs.hasOwnProperty(r)&&(l[r]=n[r]);var o=arguments.length-2;if(o===1)l.children=t;else if(1<o){for(var s=Array(o),f=0;f<o;f++)s[f]=arguments[f+2];l.children=s}if(e&&e.defaultProps)for(r in o=e.defaultProps,o)l[r]===void 0&&(l[r]=o[r]);return{$$typeof:At,type:e,key:u,ref:i,props:l,_owner:Ou.current}}function Fd(e,n){return{$$typeof:At,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function Du(e){return typeof e==="object"&&e!==null&&e.$$typeof===At}function Od(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var gs=/\/+/g;function Mu(e,n){return typeof e==="object"&&e!==null&&e.key!=null?Od(""+e.key):n.toString(36)}function Yr(e,n,t,r,l){var u=typeof e;if(u==="undefined"||u==="boolean")e=null;var i=!1;if(e===null)i=!0;else switch(u){case"string":case"number":i=!0;break;case"object":switch(e.$$typeof){case At:case kd:i=!0}}if(i)return i=e,l=l(i),e=r===""?"."+Mu(i,0):r,ys(l)?(t="",e!=null&&(t=e.replace(gs,"$&/")+"/"),Yr(l,n,t,"",function(f){return f})):l!=null&&(Du(l)&&(l=Fd(l,t+(!l.key||i&&i.key===l.key?"":(""+l.key).replace(gs,"$&/")+"/")+e)),n.push(l)),1;if(i=0,r=r===""?".":r+":",ys(e))for(var o=0;o<e.length;o++){u=e[o];var s=r+Mu(u,o);i+=Yr(u,n,t,s,l)}else if(s=Id(e),typeof s==="function")for(e=s.call(e),o=0;!(u=e.next()).done;)u=u.value,s=r+Mu(u,o++),i+=Yr(u,n,t,s,l);else if(u==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return i}function Zr(e,n,t){if(e==null)return e;var r=[],l=0;return Yr(e,r,"","",function(u){return n.call(t,u,l++)}),r}function Dd(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var pe={current:null},Xr={transition:null},jd={ReactCurrentDispatcher:pe,ReactCurrentBatchConfig:Xr,ReactCurrentOwner:Ou};function Ps(){throw Error("act(...) is not supported in production builds of React.")}Ud.Children={map:Zr,forEach:function(e,n,t){Zr(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return Zr(e,function(){n++}),n},toArray:function(e){return Zr(e,function(n){return n})||[]},only:function(e){if(!Du(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};Ud.Component=st;Ud.Fragment=Ed;Ud.Profiler=Cd;Ud.PureComponent=Iu;Ud.StrictMode=_d;Ud.Suspense=Td;Ud.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=jd;Ud.act=Ps;Ud.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Ss({},e.props),l=e.key,u=e.ref,i=e._owner;if(n!=null){if(n.ref!==void 0&&(u=n.ref,i=Ou.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var o=e.type.defaultProps;for(s in n)_s.call(n,s)&&!Cs.hasOwnProperty(s)&&(r[s]=n[s]===void 0&&o!==void 0?o[s]:n[s])}var s=arguments.length-2;if(s===1)r.children=t;else if(1<s){o=Array(s);for(var f=0;f<s;f++)o[f]=arguments[f+2];r.children=o}return{$$typeof:At,type:e.type,key:l,ref:u,props:r,_owner:i}};Ud.createContext=function(e){return e={$$typeof:Pd,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Nd,_context:e},e.Consumer=e};Ud.createElement=Ns;Ud.createFactory=function(e){var n=Ns.bind(null,e);return n.type=e,n};Ud.createRef=function(){return{current:null}};Ud.forwardRef=function(e){return{$$typeof:zd,render:e}};Ud.isValidElement=Du;Ud.lazy=function(e){return{$$typeof:Md,_payload:{_status:-1,_result:e},_init:Dd}};Ud.memo=function(e,n){return{$$typeof:Ld,type:e,compare:n===void 0?null:n}};Ud.startTransition=function(e){var n=Xr.transition;Xr.transition={};try{e()}finally{Xr.transition=n}};Ud.unstable_act=Ps;Ud.useCallback=function(e,n){return pe.current.useCallback(e,n)};Ud.useContext=function(e){return pe.current.useContext(e)};Ud.useDebugValue=function(){};Ud.useDeferredValue=function(e){return pe.current.useDeferredValue(e)};Ud.useEffect=function(e,n){return pe.current.useEffect(e,n)};Ud.useId=function(){return pe.current.useId()};Ud.useImperativeHandle=function(e,n,t){return pe.current.useImperativeHandle(e,n,t)};Ud.useInsertionEffect=function(e,n){return pe.current.useInsertionEffect(e,n)};Ud.useLayoutEffect=function(e,n){return pe.current.useLayoutEffect(e,n)};Ud.useMemo=function(e,n){return pe.current.useMemo(e,n)};Ud.useReducer=function(e,n,t){return pe.current.useReducer(e,n,t)};Ud.useRef=function(e){return pe.current.useRef(e)};Ud.useState=function(e){return pe.current.useState(e)};Ud.useSyncExternalStore=function(e,n,t){return pe.current.useSyncExternalStore(e,n,t)};Ud.useTransition=function(){return pe.current.useTransition()};Ud.version="18.3.1"});var Os=Gr((Sp)=>{function Uu(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Jr(l,n))e[r]=n,e[t]=l,t=r;else break e}}function Ve(e){return e.length===0?null:e[0]}function el(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,u=l>>>1;r<u;){var i=2*(r+1)-1,o=e[i],s=i+1,f=e[s];if(0>Jr(o,t))s<l&&0>Jr(f,o)?(e[r]=f,e[s]=t,r=s):(e[r]=o,e[i]=t,r=i);else if(s<l&&0>Jr(f,t))e[r]=f,e[s]=t,r=s;else break e}}return n}function Jr(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")Ru=performance,Sp.unstable_now=function(){return Ru.now()};else xr=Date,Vu=xr.now(),Sp.unstable_now=function(){return xr.now()-Vu};var Ru,xr,Vu,Ge=[],cn=[],wp=1,Me=null,oe=3,nl=!1,Un=!1,Zt=!1,Ts=typeof setTimeout==="function"?setTimeout:null,Ls=typeof clearTimeout==="function"?clearTimeout:null,zs=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function $u(e){for(var n=Ve(cn);n!==null;){if(n.callback===null)el(cn);else if(n.startTime<=e)el(cn),n.sortIndex=n.expirationTime,Uu(Ge,n);else break;n=Ve(cn)}}function Wu(e){if(Zt=!1,$u(e),!Un)if(Ve(Ge)!==null)Un=!0,Bu(Qu);else{var n=Ve(cn);n!==null&&Au(Wu,n.startTime-e)}}function Qu(e,n){Un=!1,Zt&&(Zt=!1,Ls(Yt),Yt=-1),nl=!0;var t=oe;try{$u(n);for(Me=Ve(Ge);Me!==null&&(!(Me.expirationTime>n)||e&&!Fs());){var r=Me.callback;if(typeof r==="function"){Me.callback=null,oe=Me.priorityLevel;var l=r(Me.expirationTime<=n);n=Sp.unstable_now(),typeof l==="function"?Me.callback=l:Me===Ve(Ge)&&el(Ge),$u(n)}else el(Ge);Me=Ve(Ge)}if(Me!==null)var u=!0;else{var i=Ve(cn);i!==null&&Au(Wu,i.startTime-n),u=!1}return u}finally{Me=null,oe=t,nl=!1}}var tl=!1,qr=null,Yt=-1,Ms=5,Is=-1;function Fs(){return Sp.unstable_now()-Is<Ms?!1:!0}function ju(){if(qr!==null){var e=Sp.unstable_now();Is=e;var n=!0;try{n=qr(!0,e)}finally{n?Gt():(tl=!1,qr=null)}}else tl=!1}var Gt;if(typeof zs==="function")Gt=function(){zs(ju)};else if(typeof MessageChannel<"u")br=new MessageChannel,Hu=br.port2,br.port1.onmessage=ju,Gt=function(){Hu.postMessage(null)};else Gt=function(){Ts(ju,0)};var br,Hu;function Bu(e){qr=e,tl||(tl=!0,Gt())}function Au(e,n){Yt=Ts(function(){e(Sp.unstable_now())},n)}Sp.unstable_IdlePriority=5;Sp.unstable_ImmediatePriority=1;Sp.unstable_LowPriority=4;Sp.unstable_NormalPriority=3;Sp.unstable_Profiling=null;Sp.unstable_UserBlockingPriority=2;Sp.unstable_cancelCallback=function(e){e.callback=null};Sp.unstable_continueExecution=function(){Un||nl||(Un=!0,Bu(Qu))};Sp.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Ms=0<e?Math.floor(1000/e):5};Sp.unstable_getCurrentPriorityLevel=function(){return oe};Sp.unstable_getFirstCallbackNode=function(){return Ve(Ge)};Sp.unstable_next=function(e){switch(oe){case 1:case 2:case 3:var n=3;break;default:n=oe}var t=oe;oe=n;try{return e()}finally{oe=t}};Sp.unstable_pauseExecution=function(){};Sp.unstable_requestPaint=function(){};Sp.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=oe;oe=e;try{return n()}finally{oe=t}};Sp.unstable_scheduleCallback=function(e,n,t){var r=Sp.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:wp++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,Uu(cn,e),Ve(Ge)===null&&e===Ve(cn)&&(Zt?(Ls(Yt),Yt=-1):Zt=!0,Au(Wu,t-r))):(e.sortIndex=l,Uu(Ge,e),Un||nl||(Un=!0,Bu(Qu))),e};Sp.unstable_shouldYield=Fs;Sp.unstable_wrapCallback=function(e){var n=oe;return function(){var t=oe;oe=n;try{return e.apply(this,arguments)}finally{oe=t}}}});var xo={};wd(xo,{version:()=>Yc,unstable_renderSubtreeIntoContainer:()=>Zc,unstable_batchedUpdates:()=>Gc,unmountComponentAtNode:()=>Kc,render:()=>Ac,hydrateRoot:()=>Bc,hydrate:()=>Qc,flushSync:()=>Wc,findDOMNode:()=>Hc,createRoot:()=>$c,createPortal:()=>Vc,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>Rc});function w(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Jn(e,n){Mt(e,n),Mt(e+"Capture",n)}function Mt(e,n){wr[e]=n;for(e=0;e<n.length;e++)$a.add(n[e])}function Hp(e){if(di.call(js,e))return!0;if(di.call(Ds,e))return!1;if($p.test(e))return js[e]=!0;return Ds[e]=!0,!1}function Wp(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function Qp(e,n,t,r){if(n===null||typeof n>"u"||Wp(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function he(e,n,t,r,l,u,i){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=u,this.removeEmptyString=i}function oo(e){return e[1].toUpperCase()}function so(e,n,t,r){var l=ie.hasOwnProperty(n)?ie[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")Qp(n,t,l,r)&&(t=null),r||l===null?Hp(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Xt(e){if(e===null||typeof e!=="object")return null;return e=Us&&e[Us]||e["@@iterator"],typeof e==="function"?e:null}function tr(e){if(Ku===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);Ku=n&&n[1]||""}return`
`+Ku+e}function Zu(e,n){if(!e||Gu)return"";Gu=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(f){var r=f}Reflect.construct(e,[],n)}else{try{n.call()}catch(f){r=f}e.call(n.prototype)}else{try{throw Error()}catch(f){r=f}e()}}catch(f){if(f&&r&&typeof f.stack==="string"){for(var l=f.stack.split(`
`),u=r.stack.split(`
`),i=l.length-1,o=u.length-1;1<=i&&0<=o&&l[i]!==u[o];)o--;for(;1<=i&&0<=o;i--,o--)if(l[i]!==u[o]){if(i!==1||o!==1)do if(i--,o--,0>o||l[i]!==u[o]){var s=`
`+l[i].replace(" at new "," at ");return e.displayName&&s.includes("<anonymous>")&&(s=s.replace("<anonymous>",e.displayName)),s}while(1<=i&&0<=o);break}}}finally{Gu=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?tr(e):""}function Bp(e){switch(e.tag){case 5:return tr(e.type);case 16:return tr("Lazy");case 13:return tr("Suspense");case 19:return tr("SuspenseList");case 0:case 2:case 15:return e=Zu(e.type,!1),e;case 11:return e=Zu(e.type.render,!1),e;case 1:return e=Zu(e.type,!0),e;default:return""}}function hi(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case pt:return"Fragment";case dt:return"Portal";case pi:return"Profiler";case ao:return"StrictMode";case mi:return"Suspense";case vi:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case Wa:return(e.displayName||"Context")+".Consumer";case Ha:return(e._context.displayName||"Context")+".Provider";case fo:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case co:return n=e.displayName||null,n!==null?n:hi(e.type)||"Memo";case pn:n=e._payload,e=e._init;try{return hi(e(n))}catch(t){}}return null}function Ap(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return hi(n);case 8:return n===ao?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function zn(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function Ba(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function Kp(e){var n=Ba(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:u}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(i){r=""+i,u.call(this,i)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(i){r=""+i},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function ll(e){e._valueTracker||(e._valueTracker=Kp(e))}function Aa(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=Ba(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function Ll(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function yi(e,n){var t=n.checked;return B({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function Rs(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=zn(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function Ka(e,n){n=n.checked,n!=null&&so(e,"checked",n,!1)}function gi(e,n){Ka(e,n);var t=zn(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?wi(e,n.type,t):n.hasOwnProperty("defaultValue")&&wi(e,n.type,zn(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function Vs(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function wi(e,n,t){if(n!=="number"||Ll(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function Ct(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+zn(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function Si(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(w(91));return B({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function $s(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(w(92));if(rr(t)){if(1<t.length)throw Error(w(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:zn(t)}}function Ga(e,n){var t=zn(n.value),r=zn(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function Hs(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function Za(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function ki(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?Za(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function Sr(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function Xa(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||fr.hasOwnProperty(e)&&fr[e]?(""+n).trim():n+"px"}function Ja(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=Xa(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function Ei(e,n){if(n){if(Zp[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(w(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(w(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(w(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(w(62))}}function _i(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function po(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function Ws(e){if(e=Vr(e)){if(typeof Ni!=="function")throw Error(w(280));var n=e.stateNode;n&&(n=ru(n),Ni(e.stateNode,e.type,n))}}function xa(e){Nt?Pt?Pt.push(e):Pt=[e]:Nt=e}function qa(){if(Nt){var e=Nt,n=Pt;if(Pt=Nt=null,Ws(e),n)for(e=0;e<n.length;e++)Ws(n[e])}}function ba(e,n){return e(n)}function ef(){}function nf(e,n,t){if(Yu)return e(n,t);Yu=!0;try{return ba(e,n,t)}finally{if(Yu=!1,Nt!==null||Pt!==null)ef(),qa()}}function kr(e,n){var t=e.stateNode;if(t===null)return null;var r=ru(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(w(231,n,typeof t));return t}function Yp(e,n,t,r,l,u,i,o,s){var f=Array.prototype.slice.call(arguments,3);try{n.apply(t,f)}catch(h){this.onError(h)}}function Jp(e,n,t,r,l,u,i,o,s){cr=!1,Ml=null,Yp.apply(Xp,arguments)}function xp(e,n,t,r,l,u,i,o,s){if(Jp.apply(this,arguments),cr){if(cr){var f=Ml;cr=!1,Ml=null}else throw Error(w(198));Il||(Il=!0,zi=f)}}function xn(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function tf(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function Qs(e){if(xn(e)!==e)throw Error(w(188))}function qp(e){var n=e.alternate;if(!n){if(n=xn(e),n===null)throw Error(w(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var u=l.alternate;if(u===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===u.child){for(u=l.child;u;){if(u===t)return Qs(l),e;if(u===r)return Qs(l),n;u=u.sibling}throw Error(w(188))}if(t.return!==r.return)t=l,r=u;else{for(var i=!1,o=l.child;o;){if(o===t){i=!0,t=l,r=u;break}if(o===r){i=!0,r=l,t=u;break}o=o.sibling}if(!i){for(o=u.child;o;){if(o===t){i=!0,t=u,r=l;break}if(o===r){i=!0,r=u,t=l;break}o=o.sibling}if(!i)throw Error(w(189))}}if(t.alternate!==r)throw Error(w(190))}if(t.tag!==3)throw Error(w(188));return t.stateNode.current===t?e:n}function rf(e){return e=qp(e),e!==null?lf(e):null}function lf(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=lf(e);if(n!==null)return n;e=e.sibling}return null}function r0(e){if(Je&&typeof Je.onCommitFiberRoot==="function")try{Je.onCommitFiberRoot(bl,e,void 0,(e.current.flags&128)===128)}catch(n){}}function i0(e){return e>>>=0,e===0?32:31-(l0(e)/u0|0)|0}function lr(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function Ol(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,u=e.pingedLanes,i=t&268435455;if(i!==0){var o=i&~l;o!==0?r=lr(o):(u&=i,u!==0&&(r=lr(u)))}else i=t&~l,i!==0?r=lr(i):u!==0&&(r=lr(u));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,u=n&-n,l>=u||l===16&&(u&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-Be(n),l=1<<t,r|=e[t],n&=~l;return r}function o0(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function s0(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:u}=e;0<u;){var i=31-Be(u),o=1<<i,s=l[i];if(s===-1){if((o&t)===0||(o&r)!==0)l[i]=o0(o,n)}else s<=n&&(e.expiredLanes|=o);u&=~o}}function Ti(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function af(){var e=il;return il<<=1,(il&4194240)===0&&(il=64),e}function Xu(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function Ur(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-Be(n),e[n]=t}function a0(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-Be(t),u=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~u}}function vo(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-Be(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function ff(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function As(e,n){switch(e){case"focusin":case"focusout":wn=null;break;case"dragenter":case"dragleave":Sn=null;break;case"mouseover":case"mouseout":kn=null;break;case"pointerover":case"pointerout":Er.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":_r.delete(n.pointerId)}}function Jt(e,n,t,r,l,u){if(e===null||e.nativeEvent!==u)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:u,targetContainers:[l]},n!==null&&(n=Vr(n),n!==null&&ho(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function c0(e,n,t,r,l){switch(n){case"focusin":return wn=Jt(wn,e,n,t,r,l),!0;case"dragenter":return Sn=Jt(Sn,e,n,t,r,l),!0;case"mouseover":return kn=Jt(kn,e,n,t,r,l),!0;case"pointerover":var u=l.pointerId;return Er.set(u,Jt(Er.get(u)||null,e,n,t,r,l)),!0;case"gotpointercapture":return u=l.pointerId,_r.set(u,Jt(_r.get(u)||null,e,n,t,r,l)),!0}return!1}function vf(e){var n=Hn(e.target);if(n!==null){var t=xn(n);if(t!==null){if(n=t.tag,n===13){if(n=tf(t),n!==null){e.blockedOn=n,mf(e.priority,function(){df(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function gl(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=Mi(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);Ci=r,t.target.dispatchEvent(r),Ci=null}else return n=Vr(t),n!==null&&ho(n),e.blockedOn=t,!1;n.shift()}return!0}function Ks(e,n,t){gl(e)&&t.delete(n)}function d0(){Li=!1,wn!==null&&gl(wn)&&(wn=null),Sn!==null&&gl(Sn)&&(Sn=null),kn!==null&&gl(kn)&&(kn=null),Er.forEach(Ks),_r.forEach(Ks)}function xt(e,n){e.blockedOn===n&&(e.blockedOn=null,Li||(Li=!0,H.unstable_scheduleCallback(H.unstable_NormalPriority,d0)))}function Cr(e){function n(l){return xt(l,e)}if(0<sl.length){xt(sl[0],e);for(var t=1;t<sl.length;t++){var r=sl[t];r.blockedOn===e&&(r.blockedOn=null)}}wn!==null&&xt(wn,e),Sn!==null&&xt(Sn,e),kn!==null&&xt(kn,e),Er.forEach(n),_r.forEach(n);for(t=0;t<vn.length;t++)r=vn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<vn.length&&(t=vn[0],t.blockedOn===null);)vf(t),t.blockedOn===null&&vn.shift()}function p0(e,n,t,r){var l=D,u=zt.transition;zt.transition=null;try{D=1,yo(e,n,t,r)}finally{D=l,zt.transition=u}}function m0(e,n,t,r){var l=D,u=zt.transition;zt.transition=null;try{D=4,yo(e,n,t,r)}finally{D=l,zt.transition=u}}function yo(e,n,t,r){if(Dl){var l=Mi(e,n,t,r);if(l===null)ni(e,n,r,jl,t),As(e,r);else if(c0(l,e,n,t,r))r.stopPropagation();else if(As(e,r),n&4&&-1<f0.indexOf(e)){for(;l!==null;){var u=Vr(l);if(u!==null&&cf(u),u=Mi(e,n,t,r),u===null&&ni(e,n,r,jl,t),u===l)break;l=u}l!==null&&r.stopPropagation()}else ni(e,n,r,null,t)}}function Mi(e,n,t,r){if(jl=null,e=po(r),e=Hn(e),e!==null)if(n=xn(e),n===null)e=null;else if(t=n.tag,t===13){if(e=tf(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return jl=e,null}function hf(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(n0()){case mo:return 1;case of:return 4;case Fl:case t0:return 16;case sf:return 536870912;default:return 16}default:return 16}}function yf(){if(wl)return wl;var e,n=go,t=n.length,r,l="value"in yn?yn.value:yn.textContent,u=l.length;for(e=0;e<t&&n[e]===l[e];e++);var i=t-e;for(r=1;r<=i&&n[t-r]===l[u-r];r++);return wl=l.slice(e,1<r?1-r:void 0)}function Sl(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function al(){return!0}function Gs(){return!1}function Te(e){function n(t,r,l,u,i){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=u,this.target=i,this.currentTarget=null;for(var o in e)e.hasOwnProperty(o)&&(t=e[o],this[o]=t?t(u):u[o]);return this.isDefaultPrevented=(u.defaultPrevented!=null?u.defaultPrevented:u.returnValue===!1)?al:Gs,this.isPropagationStopped=Gs,this}return B(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=al)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=al)},persist:function(){},isPersistent:al}),n}function z0(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=P0[e])?!!n[e]:!1}function So(){return z0}function wf(e,n){switch(e){case"keyup":return R0.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Sf(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function $0(e,n){switch(e){case"compositionend":return Sf(n);case"keypress":if(n.which!==32)return null;return xs=!0,Js;case"textInput":return e=n.data,e===Js&&xs?null:e;default:return null}}function H0(e,n){if(mt)return e==="compositionend"||!ko&&wf(e,n)?(e=yf(),wl=go=yn=null,mt=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return gf&&n.locale!=="ko"?null:n.data;default:return null}}function qs(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!W0[e.type]:n==="textarea"?!0:!1}function kf(e,n,t,r){xa(r),n=Ul(n,"onChange"),0<n.length&&(t=new wo("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function Q0(e){Ff(e,0)}function nu(e){var n=yt(e);if(Aa(n))return e}function B0(e,n){if(e==="change")return n}function bs(){pr&&(pr.detachEvent("onpropertychange",_f),Nr=pr=null)}function _f(e){if(e.propertyName==="value"&&nu(Nr)){var n=[];kf(n,Nr,e,po(e)),nf(Q0,n)}}function A0(e,n,t){e==="focusin"?(bs(),pr=n,Nr=t,pr.attachEvent("onpropertychange",_f)):e==="focusout"&&bs()}function K0(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return nu(Nr)}function G0(e,n){if(e==="click")return nu(n)}function Z0(e,n){if(e==="input"||e==="change")return nu(n)}function Y0(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function Pr(e,n){if(Ke(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!di.call(n,l)||!Ke(e[l],n[l]))return!1}return!0}function ea(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function na(e,n){var t=ea(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=ea(t)}}function Cf(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Cf(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function Nf(){for(var e=window,n=Ll();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=Ll(e.document)}return n}function Eo(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function X0(e){var n=Nf(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Cf(t.ownerDocument.documentElement,t)){if(r!==null&&Eo(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,u=Math.min(r.start,l);r=r.end===void 0?u:Math.min(r.end,l),!e.extend&&u>r&&(l=r,r=u,u=l),l=na(t,u);var i=na(t,r);l&&i&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==i.node||e.focusOffset!==i.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),u>r?(e.addRange(n),e.extend(i.node,i.offset)):(n.setEnd(i.node,i.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function ta(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;Fi||vt==null||vt!==Ll(r)||(r=vt,("selectionStart"in r)&&Eo(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),mr&&Pr(mr,r)||(mr=r,r=Ul(Ii,"onSelect"),0<r.length&&(n=new wo("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=vt)))}function fl(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function tu(e){if(bu[e])return bu[e];if(!ht[e])return e;var n=ht[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Pf)return bu[e]=n[t];return e}function Ln(e,n){If.set(e,n),Jn(n,[e])}function la(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,xp(r,n,void 0,e),e.currentTarget=null}function Ff(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var u=void 0;if(n)for(var i=r.length-1;0<=i;i--){var o=r[i],s=o.instance,f=o.currentTarget;if(o=o.listener,s!==u&&l.isPropagationStopped())break e;la(l,o,f),u=s}else for(i=0;i<r.length;i++){if(o=r[i],s=o.instance,f=o.currentTarget,o=o.listener,s!==u&&l.isPropagationStopped())break e;la(l,o,f),u=s}}}if(Il)throw e=zi,Il=!1,zi=null,e}function R(e,n){var t=n[$i];t===void 0&&(t=n[$i]=new Set);var r=e+"__bubble";t.has(r)||(Of(n,e,2,!1),t.add(r))}function ei(e,n,t){var r=0;n&&(r|=4),Of(t,e,r,n)}function zr(e){if(!e[cl]){e[cl]=!0,$a.forEach(function(t){t!=="selectionchange"&&(x0.has(t)||ei(t,!1,e),ei(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[cl]||(n[cl]=!0,ei("selectionchange",!1,n))}}function Of(e,n,t,r){switch(hf(n)){case 1:var l=p0;break;case 4:l=m0;break;default:l=yo}t=l.bind(null,n,t,e),l=void 0,!Pi||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function ni(e,n,t,r,l){var u=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var i=r.tag;if(i===3||i===4){var o=r.stateNode.containerInfo;if(o===l||o.nodeType===8&&o.parentNode===l)break;if(i===4)for(i=r.return;i!==null;){var s=i.tag;if(s===3||s===4){if(s=i.stateNode.containerInfo,s===l||s.nodeType===8&&s.parentNode===l)return}i=i.return}for(;o!==null;){if(i=Hn(o),i===null)return;if(s=i.tag,s===5||s===6){r=u=i;continue e}o=o.parentNode}}r=r.return}nf(function(){var f=u,h=po(t),m=[];e:{var p=If.get(e);if(p!==void 0){var g=wo,C=e;switch(e){case"keypress":if(Sl(t)===0)break e;case"keydown":case"keyup":g=L0;break;case"focusin":C="focus",g=qu;break;case"focusout":C="blur",g=qu;break;case"beforeblur":case"afterblur":g=qu;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":g=Zs;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":g=y0;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":g=F0;break;case zf:case Tf:case Lf:g=S0;break;case Mf:g=D0;break;case"scroll":g=v0;break;case"wheel":g=U0;break;case"copy":case"cut":case"paste":g=E0;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":g=Xs}var k=(n&4)!==0,S=!k&&e==="scroll",c=k?p!==null?p+"Capture":null:p;k=[];for(var a=f,d;a!==null;){d=a;var y=d.stateNode;if(d.tag===5&&y!==null&&(d=y,c!==null&&(y=kr(a,c),y!=null&&k.push(Tr(a,y,d)))),S)break;a=a.return}0<k.length&&(p=new g(p,C,null,t,h),m.push({event:p,listeners:k}))}}if((n&7)===0){e:{if(p=e==="mouseover"||e==="pointerover",g=e==="mouseout"||e==="pointerout",p&&t!==Ci&&(C=t.relatedTarget||t.fromElement)&&(Hn(C)||C[on]))break e;if(g||p){if(p=h.window===h?h:(p=h.ownerDocument)?p.defaultView||p.parentWindow:window,g){if(C=t.relatedTarget||t.toElement,g=f,C=C?Hn(C):null,C!==null&&(S=xn(C),C!==S||C.tag!==5&&C.tag!==6))C=null}else g=null,C=f;if(g!==C){if(k=Zs,y="onMouseLeave",c="onMouseEnter",a="mouse",e==="pointerout"||e==="pointerover")k=Xs,y="onPointerLeave",c="onPointerEnter",a="pointer";if(S=g==null?p:yt(g),d=C==null?p:yt(C),p=new k(y,a+"leave",g,t,h),p.target=S,p.relatedTarget=d,y=null,Hn(h)===f&&(k=new k(c,a+"enter",C,t,h),k.target=d,k.relatedTarget=S,y=k),S=y,g&&C)n:{k=g,c=C,a=0;for(d=k;d;d=ft(d))a++;d=0;for(y=c;y;y=ft(y))d++;for(;0<a-d;)k=ft(k),a--;for(;0<d-a;)c=ft(c),d--;for(;a--;){if(k===c||c!==null&&k===c.alternate)break n;k=ft(k),c=ft(c)}k=null}else k=null;g!==null&&ua(m,p,g,k,!1),C!==null&&S!==null&&ua(m,S,C,k,!0)}}}e:{if(p=f?yt(f):window,g=p.nodeName&&p.nodeName.toLowerCase(),g==="select"||g==="input"&&p.type==="file")var N=B0;else if(qs(p))if(Ef)N=Z0;else{N=K0;var T=A0}else(g=p.nodeName)&&g.toLowerCase()==="input"&&(p.type==="checkbox"||p.type==="radio")&&(N=G0);if(N&&(N=N(e,f))){kf(m,N,t,h);break e}T&&T(e,p,f),e==="focusout"&&(T=p._wrapperState)&&T.controlled&&p.type==="number"&&wi(p,"number",p.value)}switch(T=f?yt(f):window,e){case"focusin":if(qs(T)||T.contentEditable==="true")vt=T,Ii=f,mr=null;break;case"focusout":mr=Ii=vt=null;break;case"mousedown":Fi=!0;break;case"contextmenu":case"mouseup":case"dragend":Fi=!1,ta(m,t,h);break;case"selectionchange":if(J0)break;case"keydown":case"keyup":ta(m,t,h)}var z;if(ko)e:{switch(e){case"compositionstart":var _="onCompositionStart";break e;case"compositionend":_="onCompositionEnd";break e;case"compositionupdate":_="onCompositionUpdate";break e}_=void 0}else mt?wf(e,t)&&(_="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(_="onCompositionStart");if(_&&(gf&&t.locale!=="ko"&&(mt||_!=="onCompositionStart"?_==="onCompositionEnd"&&mt&&(z=yf()):(yn=h,go=("value"in yn)?yn.value:yn.textContent,mt=!0)),T=Ul(f,_),0<T.length&&(_=new Ys(_,e,null,t,h),m.push({event:_,listeners:T}),z?_.data=z:(z=Sf(t),z!==null&&(_.data=z)))),z=V0?$0(e,t):H0(e,t))f=Ul(f,"onBeforeInput"),0<f.length&&(h=new Ys("onBeforeInput","beforeinput",null,t,h),m.push({event:h,listeners:f}),h.data=z)}Ff(m,n)})}function Tr(e,n,t){return{instance:e,listener:n,currentTarget:t}}function Ul(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,u=l.stateNode;l.tag===5&&u!==null&&(l=u,u=kr(e,t),u!=null&&r.unshift(Tr(e,u,l)),u=kr(e,n),u!=null&&r.push(Tr(e,u,l))),e=e.return}return r}function ft(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function ua(e,n,t,r,l){for(var u=n._reactName,i=[];t!==null&&t!==r;){var o=t,s=o.alternate,f=o.stateNode;if(s!==null&&s===r)break;o.tag===5&&f!==null&&(o=f,l?(s=kr(t,u),s!=null&&i.unshift(Tr(t,s,o))):l||(s=kr(t,u),s!=null&&i.push(Tr(t,s,o)))),t=t.return}i.length!==0&&e.push({event:n,listeners:i})}function ia(e){return(typeof e==="string"?e:""+e).replace(q0,`
`).replace(b0,"")}function dl(e,n,t){if(n=ia(n),ia(e)!==n&&t)throw Error(w(425))}function Rl(){}function Ri(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function tm(e){setTimeout(function(){throw e})}function ti(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),Cr(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);Cr(n)}function En(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function sa(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function Hn(e){var n=e[Xe];if(n)return n;for(var t=e.parentNode;t;){if(n=t[on]||t[Xe]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=sa(e);e!==null;){if(t=e[Xe])return t;e=sa(e)}return n}e=t,t=e.parentNode}return null}function Vr(e){return e=e[Xe]||e[on],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function yt(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(w(33))}function ru(e){return e[Lr]||null}function Mn(e){return{current:e}}function V(e){0>gt||(e.current=Hi[gt],Hi[gt]=null,gt--)}function U(e,n){gt++,Hi[gt]=e.current,e.current=n}function It(e,n){var t=e.type.contextTypes;if(!t)return Tn;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},u;for(u in t)l[u]=n[u];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function ke(e){return e=e.childContextTypes,e!==null&&e!==void 0}function Vl(){V(Se),V(ce)}function aa(e,n,t){if(ce.current!==Tn)throw Error(w(168));U(ce,n),U(Se,t)}function Df(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(w(108,Ap(e)||"Unknown",l));return B({},t,r)}function $l(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Tn,Kn=ce.current,U(ce,e),U(Se,Se.current),!0}function fa(e,n,t){var r=e.stateNode;if(!r)throw Error(w(169));t?(e=Df(e,n,Kn),r.__reactInternalMemoizedMergedChildContext=e,V(Se),V(ce),U(ce,e)):V(Se),U(Se,t)}function jf(e){nn===null?nn=[e]:nn.push(e)}function um(e){lu=!0,jf(e)}function In(){if(!ri&&nn!==null){ri=!0;var e=0,n=D;try{var t=nn;for(D=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}nn=null,lu=!1}catch(l){throw nn!==null&&(nn=nn.slice(e+1)),uf(mo,In),l}finally{D=n,ri=!1}}return null}function Vn(e,n){wt[St++]=Wl,wt[St++]=Hl,Hl=e,Wl=n}function Uf(e,n,t){Ie[Fe++]=tn,Ie[Fe++]=rn,Ie[Fe++]=Gn,Gn=e;var r=tn;e=rn;var l=32-Be(r)-1;r&=~(1<<l),t+=1;var u=32-Be(n)+l;if(30<u){var i=l-l%5;u=(r&(1<<i)-1).toString(32),r>>=i,l-=i,tn=1<<32-Be(n)+l|t<<l|r,rn=u+e}else tn=1<<u|t<<l|r,rn=e}function _o(e){e.return!==null&&(Vn(e,1),Uf(e,1,0))}function Co(e){for(;e===Hl;)Hl=wt[--St],wt[St]=null,Wl=wt[--St],wt[St]=null;for(;e===Gn;)Gn=Ie[--Fe],Ie[Fe]=null,rn=Ie[--Fe],Ie[Fe]=null,tn=Ie[--Fe],Ie[Fe]=null}function Rf(e,n){var t=Oe(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function ca(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,ze=e,Pe=En(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,ze=e,Pe=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=Gn!==null?{id:tn,overflow:rn}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=Oe(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,ze=e,Pe=null,!0):!1;default:return!1}}function Wi(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Qi(e){if($){var n=Pe;if(n){var t=n;if(!ca(e,n)){if(Wi(e))throw Error(w(418));n=En(t.nextSibling);var r=ze;n&&ca(e,n)?Rf(r,t):(e.flags=e.flags&-4097|2,$=!1,ze=e)}}else{if(Wi(e))throw Error(w(418));e.flags=e.flags&-4097|2,$=!1,ze=e}}}function da(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;ze=e}function pl(e){if(e!==ze)return!1;if(!$)return da(e),$=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!Ri(e.type,e.memoizedProps)),n&&(n=Pe)){if(Wi(e))throw Vf(),Error(w(418));for(;n;)Rf(e,n),n=En(n.nextSibling)}if(da(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(w(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){Pe=En(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}Pe=null}}else Pe=ze?En(e.stateNode.nextSibling):null;return!0}function Vf(){for(var e=Pe;e;)e=En(e.nextSibling)}function Ft(){Pe=ze=null,$=!1}function No(e){Qe===null?Qe=[e]:Qe.push(e)}function bt(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(w(309));var r=t.stateNode}if(!r)throw Error(w(147,e));var l=r,u=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===u)return n.ref;return n=function(i){var o=l.refs;i===null?delete o[u]:o[u]=i},n._stringRef=u,n}if(typeof e!=="string")throw Error(w(284));if(!t._owner)throw Error(w(290,e))}return e}function ml(e,n){throw e=Object.prototype.toString.call(n),Error(w(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function pa(e){var n=e._init;return n(e._payload)}function $f(e){function n(c,a){if(e){var d=c.deletions;d===null?(c.deletions=[a],c.flags|=16):d.push(a)}}function t(c,a){if(!e)return null;for(;a!==null;)n(c,a),a=a.sibling;return null}function r(c,a){for(c=new Map;a!==null;)a.key!==null?c.set(a.key,a):c.set(a.index,a),a=a.sibling;return c}function l(c,a){return c=Pn(c,a),c.index=0,c.sibling=null,c}function u(c,a,d){if(c.index=d,!e)return c.flags|=1048576,a;if(d=c.alternate,d!==null)return d=d.index,d<a?(c.flags|=2,a):d;return c.flags|=2,a}function i(c){return e&&c.alternate===null&&(c.flags|=2),c}function o(c,a,d,y){if(a===null||a.tag!==6)return a=fi(d,c.mode,y),a.return=c,a;return a=l(a,d),a.return=c,a}function s(c,a,d,y){var N=d.type;if(N===pt)return h(c,a,d.props.children,y,d.key);if(a!==null&&(a.elementType===N||typeof N==="object"&&N!==null&&N.$$typeof===pn&&pa(N)===a.type))return y=l(a,d.props),y.ref=bt(c,a,d),y.return=c,y;return y=Tl(d.type,d.key,d.props,null,c.mode,y),y.ref=bt(c,a,d),y.return=c,y}function f(c,a,d,y){if(a===null||a.tag!==4||a.stateNode.containerInfo!==d.containerInfo||a.stateNode.implementation!==d.implementation)return a=ci(d,c.mode,y),a.return=c,a;return a=l(a,d.children||[]),a.return=c,a}function h(c,a,d,y,N){if(a===null||a.tag!==7)return a=An(d,c.mode,y,N),a.return=c,a;return a=l(a,d),a.return=c,a}function m(c,a,d){if(typeof a==="string"&&a!==""||typeof a==="number")return a=fi(""+a,c.mode,d),a.return=c,a;if(typeof a==="object"&&a!==null){switch(a.$$typeof){case rl:return d=Tl(a.type,a.key,a.props,null,c.mode,d),d.ref=bt(c,null,a),d.return=c,d;case dt:return a=ci(a,c.mode,d),a.return=c,a;case pn:var y=a._init;return m(c,y(a._payload),d)}if(rr(a)||Xt(a))return a=An(a,c.mode,d,null),a.return=c,a;ml(c,a)}return null}function p(c,a,d,y){var N=a!==null?a.key:null;if(typeof d==="string"&&d!==""||typeof d==="number")return N!==null?null:o(c,a,""+d,y);if(typeof d==="object"&&d!==null){switch(d.$$typeof){case rl:return d.key===N?s(c,a,d,y):null;case dt:return d.key===N?f(c,a,d,y):null;case pn:return N=d._init,p(c,a,N(d._payload),y)}if(rr(d)||Xt(d))return N!==null?null:h(c,a,d,y,null);ml(c,d)}return null}function g(c,a,d,y,N){if(typeof y==="string"&&y!==""||typeof y==="number")return c=c.get(d)||null,o(a,c,""+y,N);if(typeof y==="object"&&y!==null){switch(y.$$typeof){case rl:return c=c.get(y.key===null?d:y.key)||null,s(a,c,y,N);case dt:return c=c.get(y.key===null?d:y.key)||null,f(a,c,y,N);case pn:var T=y._init;return g(c,a,d,T(y._payload),N)}if(rr(y)||Xt(y))return c=c.get(d)||null,h(a,c,y,N,null);ml(a,y)}return null}function C(c,a,d,y){for(var N=null,T=null,z=a,_=a=0,X=null;z!==null&&_<d.length;_++){z.index>_?(X=z,z=null):X=z.sibling;var M=p(c,z,d[_],y);if(M===null){z===null&&(z=X);break}e&&z&&M.alternate===null&&n(c,z),a=u(M,a,_),T===null?N=M:T.sibling=M,T=M,z=X}if(_===d.length)return t(c,z),$&&Vn(c,_),N;if(z===null){for(;_<d.length;_++)z=m(c,d[_],y),z!==null&&(a=u(z,a,_),T===null?N=z:T.sibling=z,T=z);return $&&Vn(c,_),N}for(z=r(c,z);_<d.length;_++)X=g(z,c,_,d[_],y),X!==null&&(e&&X.alternate!==null&&z.delete(X.key===null?_:X.key),a=u(X,a,_),T===null?N=X:T.sibling=X,T=X);return e&&z.forEach(function(O){return n(c,O)}),$&&Vn(c,_),N}function k(c,a,d,y){var N=Xt(d);if(typeof N!=="function")throw Error(w(150));if(d=N.call(d),d==null)throw Error(w(151));for(var T=N=null,z=a,_=a=0,X=null,M=d.next();z!==null&&!M.done;_++,M=d.next()){z.index>_?(X=z,z=null):X=z.sibling;var O=p(c,z,M.value,y);if(O===null){z===null&&(z=X);break}e&&z&&O.alternate===null&&n(c,z),a=u(O,a,_),T===null?N=O:T.sibling=O,T=O,z=X}if(M.done)return t(c,z),$&&Vn(c,_),N;if(z===null){for(;!M.done;_++,M=d.next())M=m(c,M.value,y),M!==null&&(a=u(M,a,_),T===null?N=M:T.sibling=M,T=M);return $&&Vn(c,_),N}for(z=r(c,z);!M.done;_++,M=d.next())M=g(z,c,_,M.value,y),M!==null&&(e&&M.alternate!==null&&z.delete(M.key===null?_:M.key),a=u(M,a,_),T===null?N=M:T.sibling=M,T=M);return e&&z.forEach(function(yu){return n(c,yu)}),$&&Vn(c,_),N}function S(c,a,d,y){if(typeof d==="object"&&d!==null&&d.type===pt&&d.key===null&&(d=d.props.children),typeof d==="object"&&d!==null){switch(d.$$typeof){case rl:e:{for(var N=d.key,T=a;T!==null;){if(T.key===N){if(N=d.type,N===pt){if(T.tag===7){t(c,T.sibling),a=l(T,d.props.children),a.return=c,c=a;break e}}else if(T.elementType===N||typeof N==="object"&&N!==null&&N.$$typeof===pn&&pa(N)===T.type){t(c,T.sibling),a=l(T,d.props),a.ref=bt(c,T,d),a.return=c,c=a;break e}t(c,T);break}else n(c,T);T=T.sibling}d.type===pt?(a=An(d.props.children,c.mode,y,d.key),a.return=c,c=a):(y=Tl(d.type,d.key,d.props,null,c.mode,y),y.ref=bt(c,a,d),y.return=c,c=y)}return i(c);case dt:e:{for(T=d.key;a!==null;){if(a.key===T)if(a.tag===4&&a.stateNode.containerInfo===d.containerInfo&&a.stateNode.implementation===d.implementation){t(c,a.sibling),a=l(a,d.children||[]),a.return=c,c=a;break e}else{t(c,a);break}else n(c,a);a=a.sibling}a=ci(d,c.mode,y),a.return=c,c=a}return i(c);case pn:return T=d._init,S(c,a,T(d._payload),y)}if(rr(d))return C(c,a,d,y);if(Xt(d))return k(c,a,d,y);ml(c,d)}return typeof d==="string"&&d!==""||typeof d==="number"?(d=""+d,a!==null&&a.tag===6?(t(c,a.sibling),a=l(a,d),a.return=c,c=a):(t(c,a),a=fi(d,c.mode,y),a.return=c,c=a),i(c)):t(c,a)}return S}function zo(){Po=kt=Bl=null}function To(e){var n=Ql.current;V(Ql),e._currentValue=n}function Bi(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function Tt(e,n){Bl=e,Po=kt=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(we=!0),e.firstContext=null)}function je(e){var n=e._currentValue;if(Po!==e)if(e={context:e,memoizedValue:n,next:null},kt===null){if(Bl===null)throw Error(w(308));kt=e,Bl.dependencies={lanes:0,firstContext:e}}else kt=kt.next=e;return n}function Lo(e){Wn===null?Wn=[e]:Wn.push(e)}function Wf(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,Lo(n)):(t.next=l.next,l.next=t),n.interleaved=t,sn(e,r)}function sn(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function Mo(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Qf(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function ln(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function _n(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(F&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,sn(e,t)}return l=r.interleaved,l===null?(n.next=n,Lo(r)):(n.next=l.next,l.next=n),r.interleaved=n,sn(e,t)}function El(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,vo(e,t)}}function ma(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,u=null;if(t=t.firstBaseUpdate,t!==null){do{var i={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};u===null?l=u=i:u=u.next=i,t=t.next}while(t!==null);u===null?l=u=n:u=u.next=n}else l=u=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:u,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function Al(e,n,t,r){var l=e.updateQueue;mn=!1;var{firstBaseUpdate:u,lastBaseUpdate:i}=l,o=l.shared.pending;if(o!==null){l.shared.pending=null;var s=o,f=s.next;s.next=null,i===null?u=f:i.next=f,i=s;var h=e.alternate;h!==null&&(h=h.updateQueue,o=h.lastBaseUpdate,o!==i&&(o===null?h.firstBaseUpdate=f:o.next=f,h.lastBaseUpdate=s))}if(u!==null){var m=l.baseState;i=0,h=f=s=null,o=u;do{var{lane:p,eventTime:g}=o;if((r&p)===p){h!==null&&(h=h.next={eventTime:g,lane:0,tag:o.tag,payload:o.payload,callback:o.callback,next:null});e:{var C=e,k=o;switch(p=n,g=t,k.tag){case 1:if(C=k.payload,typeof C==="function"){m=C.call(g,m,p);break e}m=C;break e;case 3:C.flags=C.flags&-65537|128;case 0:if(C=k.payload,p=typeof C==="function"?C.call(g,m,p):C,p===null||p===void 0)break e;m=B({},m,p);break e;case 2:mn=!0}}o.callback!==null&&o.lane!==0&&(e.flags|=64,p=l.effects,p===null?l.effects=[o]:p.push(o))}else g={eventTime:g,lane:p,tag:o.tag,payload:o.payload,callback:o.callback,next:null},h===null?(f=h=g,s=m):h=h.next=g,i|=p;if(o=o.next,o===null)if(o=l.shared.pending,o===null)break;else p=o,o=p.next,p.next=null,l.lastBaseUpdate=p,l.shared.pending=null}while(1);if(h===null&&(s=m),l.baseState=s,l.firstBaseUpdate=f,l.lastBaseUpdate=h,n=l.shared.interleaved,n!==null){l=n;do i|=l.lane,l=l.next;while(l!==n)}else u===null&&(l.shared.lanes=0);Yn|=i,e.lanes=i,e.memoizedState=m}}function va(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(w(191,l));l.call(r)}}}function Qn(e){if(e===$r)throw Error(w(174));return e}function Io(e,n){switch(U(Ir,n),U(Mr,e),U(xe,$r),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:ki(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=ki(n,e)}V(xe),U(xe,n)}function Dt(){V(xe),V(Mr),V(Ir)}function Bf(e){Qn(Ir.current);var n=Qn(xe.current),t=ki(n,e.type);n!==t&&(U(Mr,e),U(xe,t))}function Fo(e){Mr.current===e&&(V(xe),V(Mr))}function Kl(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function Oo(){for(var e=0;e<li.length;e++)li[e]._workInProgressVersionPrimary=null;li.length=0}function se(){throw Error(w(321))}function Do(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!Ke(e[t],n[t]))return!1;return!0}function jo(e,n,t,r,l,u){if(Zn=u,Q=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,_l.current=e===null||e.memoizedState===null?cm:dm,e=t(r,l),vr){u=0;do{if(vr=!1,Fr=0,25<=u)throw Error(w(301));u+=1,ne=x=null,n.updateQueue=null,_l.current=pm,e=t(r,l)}while(vr)}if(_l.current=Zl,n=x!==null&&x.next!==null,Zn=0,ne=x=Q=null,Gl=!1,n)throw Error(w(300));return e}function Uo(){var e=Fr!==0;return Fr=0,e}function Ye(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return ne===null?Q.memoizedState=ne=e:ne=ne.next=e,ne}function Ue(){if(x===null){var e=Q.alternate;e=e!==null?e.memoizedState:null}else e=x.next;var n=ne===null?Q.memoizedState:ne.next;if(n!==null)ne=n,x=e;else{if(e===null)throw Error(w(310));x=e,e={memoizedState:x.memoizedState,baseState:x.baseState,baseQueue:x.baseQueue,queue:x.queue,next:null},ne===null?Q.memoizedState=ne=e:ne=ne.next=e}return ne}function Or(e,n){return typeof n==="function"?n(e):n}function ii(e){var n=Ue(),t=n.queue;if(t===null)throw Error(w(311));t.lastRenderedReducer=e;var r=x,l=r.baseQueue,u=t.pending;if(u!==null){if(l!==null){var i=l.next;l.next=u.next,u.next=i}r.baseQueue=l=u,t.pending=null}if(l!==null){u=l.next,r=r.baseState;var o=i=null,s=null,f=u;do{var h=f.lane;if((Zn&h)===h)s!==null&&(s=s.next={lane:0,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null}),r=f.hasEagerState?f.eagerState:e(r,f.action);else{var m={lane:h,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null};s===null?(o=s=m,i=r):s=s.next=m,Q.lanes|=h,Yn|=h}f=f.next}while(f!==null&&f!==u);s===null?i=r:s.next=o,Ke(r,n.memoizedState)||(we=!0),n.memoizedState=r,n.baseState=i,n.baseQueue=s,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do u=l.lane,Q.lanes|=u,Yn|=u,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function oi(e){var n=Ue(),t=n.queue;if(t===null)throw Error(w(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,u=n.memoizedState;if(l!==null){t.pending=null;var i=l=l.next;do u=e(u,i.action),i=i.next;while(i!==l);Ke(u,n.memoizedState)||(we=!0),n.memoizedState=u,n.baseQueue===null&&(n.baseState=u),t.lastRenderedState=u}return[u,r]}function Af(){}function Kf(e,n){var t=Q,r=Ue(),l=n(),u=!Ke(r.memoizedState,l);if(u&&(r.memoizedState=l,we=!0),r=r.queue,Ro(Yf.bind(null,t,r,e),[e]),r.getSnapshot!==n||u||ne!==null&&ne.memoizedState.tag&1){if(t.flags|=2048,Dr(9,Zf.bind(null,t,r,l,n),void 0,null),te===null)throw Error(w(349));(Zn&30)!==0||Gf(t,n,l)}return l}function Gf(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=Q.updateQueue,n===null?(n={lastEffect:null,stores:null},Q.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function Zf(e,n,t,r){n.value=t,n.getSnapshot=r,Xf(n)&&Jf(e)}function Yf(e,n,t){return t(function(){Xf(n)&&Jf(e)})}function Xf(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!Ke(e,t)}catch(r){return!0}}function Jf(e){var n=sn(e,1);n!==null&&Ae(n,e,1,-1)}function ha(e){var n=Ye();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:Or,lastRenderedState:e},n.queue=e,e=e.dispatch=fm.bind(null,Q,e),[n.memoizedState,e]}function Dr(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=Q.updateQueue,n===null?(n={lastEffect:null,stores:null},Q.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function xf(){return Ue().memoizedState}function Cl(e,n,t,r){var l=Ye();Q.flags|=e,l.memoizedState=Dr(1|n,t,void 0,r===void 0?null:r)}function uu(e,n,t,r){var l=Ue();r=r===void 0?null:r;var u=void 0;if(x!==null){var i=x.memoizedState;if(u=i.destroy,r!==null&&Do(r,i.deps)){l.memoizedState=Dr(n,t,u,r);return}}Q.flags|=e,l.memoizedState=Dr(1|n,t,u,r)}function ya(e,n){return Cl(8390656,8,e,n)}function Ro(e,n){return uu(2048,8,e,n)}function qf(e,n){return uu(4,2,e,n)}function bf(e,n){return uu(4,4,e,n)}function ec(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function nc(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,uu(4,4,ec.bind(null,n,e),t)}function Vo(){}function tc(e,n){var t=Ue();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Do(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function rc(e,n){var t=Ue();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&Do(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function lc(e,n,t){if((Zn&21)===0)return e.baseState&&(e.baseState=!1,we=!0),e.memoizedState=t;return Ke(t,n)||(t=af(),Q.lanes|=t,Yn|=t,e.baseState=!0),n}function sm(e,n){var t=D;D=t!==0&&4>t?t:4,e(!0);var r=ui.transition;ui.transition={};try{e(!1),n()}finally{D=t,ui.transition=r}}function uc(){return Ue().memoizedState}function am(e,n,t){var r=Nn(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},ic(e))oc(n,t);else if(t=Wf(e,n,t,r),t!==null){var l=ve();Ae(t,e,r,l),sc(t,n,r)}}function fm(e,n,t){var r=Nn(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(ic(e))oc(n,l);else{var u=e.alternate;if(e.lanes===0&&(u===null||u.lanes===0)&&(u=n.lastRenderedReducer,u!==null))try{var i=n.lastRenderedState,o=u(i,t);if(l.hasEagerState=!0,l.eagerState=o,Ke(o,i)){var s=n.interleaved;s===null?(l.next=l,Lo(n)):(l.next=s.next,s.next=l),n.interleaved=l;return}}catch(f){}finally{}t=Wf(e,n,l,r),t!==null&&(l=ve(),Ae(t,e,r,l),sc(t,n,r))}}function ic(e){var n=e.alternate;return e===Q||n!==null&&n===Q}function oc(e,n){vr=Gl=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function sc(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,vo(e,t)}}function He(e,n){if(e&&e.defaultProps){n=B({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function Ai(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:B({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function ga(e,n,t,r,l,u,i){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,u,i):n.prototype&&n.prototype.isPureReactComponent?!Pr(t,r)||!Pr(l,u):!0}function ac(e,n,t){var r=!1,l=Tn,u=n.contextType;return typeof u==="object"&&u!==null?u=je(u):(l=ke(n)?Kn:ce.current,r=n.contextTypes,u=(r=r!==null&&r!==void 0)?It(e,l):Tn),n=new n(t,u),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=iu,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=u),n}function wa(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&iu.enqueueReplaceState(n,n.state,null)}function Ki(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},Mo(e);var u=n.contextType;typeof u==="object"&&u!==null?l.context=je(u):(u=ke(n)?Kn:ce.current,l.context=It(e,u)),l.state=e.memoizedState,u=n.getDerivedStateFromProps,typeof u==="function"&&(Ai(e,n,u,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&iu.enqueueReplaceState(l,l.state,null),Al(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function jt(e,n){try{var t="",r=n;do t+=Bp(r),r=r.return;while(r);var l=t}catch(u){l=`
Error generating stack: `+u.message+`
`+u.stack}return{value:e,source:n,stack:l,digest:null}}function si(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function Gi(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function fc(e,n,t){t=ln(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Xl||(Xl=!0,to=r),Gi(e,n)},t}function cc(e,n,t){t=ln(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){Gi(e,n)}}var u=e.stateNode;return u!==null&&typeof u.componentDidCatch==="function"&&(t.callback=function(){Gi(e,n),typeof r!=="function"&&(Cn===null?Cn=new Set([this]):Cn.add(this));var i=n.stack;this.componentDidCatch(n.value,{componentStack:i!==null?i:""})}),t}function Sa(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new mm;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=Tm.bind(null,e,n,t),n.then(e,e))}function ka(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Ea(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=ln(-1,1),n.tag=2,_n(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function me(e,n,t,r){n.child=e===null?Hf(n,null,t,r):Ot(n,e.child,t,r)}function _a(e,n,t,r,l){t=t.render;var u=n.ref;if(Tt(n,l),r=jo(e,n,t,r,u,l),t=Uo(),e!==null&&!we)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,an(e,n,l);return $&&t&&_o(n),n.flags|=1,me(e,n,r,l),n.child}function Ca(e,n,t,r,l){if(e===null){var u=t.type;if(typeof u==="function"&&!Go(u)&&u.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=u,dc(e,n,u,r,l);return e=Tl(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(u=e.child,(e.lanes&l)===0){var i=u.memoizedProps;if(t=t.compare,t=t!==null?t:Pr,t(i,r)&&e.ref===n.ref)return an(e,n,l)}return n.flags|=1,e=Pn(u,r),e.ref=n.ref,e.return=n,n.child=e}function dc(e,n,t,r,l){if(e!==null){var u=e.memoizedProps;if(Pr(u,r)&&e.ref===n.ref)if(we=!1,n.pendingProps=r=u,(e.lanes&l)!==0)(e.flags&131072)!==0&&(we=!0);else return n.lanes=e.lanes,an(e,n,l)}return Zi(e,n,t,r,l)}function pc(e,n,t){var r=n.pendingProps,l=r.children,u=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},U(_t,Ne),Ne|=t;else{if((t&1073741824)===0)return e=u!==null?u.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,U(_t,Ne),Ne|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=u!==null?u.baseLanes:t,U(_t,Ne),Ne|=r}else u!==null?(r=u.baseLanes|t,n.memoizedState=null):r=t,U(_t,Ne),Ne|=r;return me(e,n,l,t),n.child}function mc(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function Zi(e,n,t,r,l){var u=ke(t)?Kn:ce.current;if(u=It(n,u),Tt(n,l),t=jo(e,n,t,r,u,l),r=Uo(),e!==null&&!we)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,an(e,n,l);return $&&r&&_o(n),n.flags|=1,me(e,n,t,l),n.child}function Na(e,n,t,r,l){if(ke(t)){var u=!0;$l(n)}else u=!1;if(Tt(n,l),n.stateNode===null)Nl(e,n),ac(n,t,r),Ki(n,t,r,l),r=!0;else if(e===null){var{stateNode:i,memoizedProps:o}=n;i.props=o;var s=i.context,f=t.contextType;typeof f==="object"&&f!==null?f=je(f):(f=ke(t)?Kn:ce.current,f=It(n,f));var h=t.getDerivedStateFromProps,m=typeof h==="function"||typeof i.getSnapshotBeforeUpdate==="function";m||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==r||s!==f)&&wa(n,i,r,f),mn=!1;var p=n.memoizedState;i.state=p,Al(n,r,i,l),s=n.memoizedState,o!==r||p!==s||Se.current||mn?(typeof h==="function"&&(Ai(n,t,h,r),s=n.memoizedState),(o=mn||ga(n,t,o,r,p,s,f))?(m||typeof i.UNSAFE_componentWillMount!=="function"&&typeof i.componentWillMount!=="function"||(typeof i.componentWillMount==="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==="function"&&i.UNSAFE_componentWillMount()),typeof i.componentDidMount==="function"&&(n.flags|=4194308)):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=s),i.props=r,i.state=s,i.context=f,r=o):(typeof i.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{i=n.stateNode,Qf(e,n),o=n.memoizedProps,f=n.type===n.elementType?o:He(n.type,o),i.props=f,m=n.pendingProps,p=i.context,s=t.contextType,typeof s==="object"&&s!==null?s=je(s):(s=ke(t)?Kn:ce.current,s=It(n,s));var g=t.getDerivedStateFromProps;(h=typeof g==="function"||typeof i.getSnapshotBeforeUpdate==="function")||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(o!==m||p!==s)&&wa(n,i,r,s),mn=!1,p=n.memoizedState,i.state=p,Al(n,r,i,l);var C=n.memoizedState;o!==m||p!==C||Se.current||mn?(typeof g==="function"&&(Ai(n,t,g,r),C=n.memoizedState),(f=mn||ga(n,t,f,r,p,C,s)||!1)?(h||typeof i.UNSAFE_componentWillUpdate!=="function"&&typeof i.componentWillUpdate!=="function"||(typeof i.componentWillUpdate==="function"&&i.componentWillUpdate(r,C,s),typeof i.UNSAFE_componentWillUpdate==="function"&&i.UNSAFE_componentWillUpdate(r,C,s)),typeof i.componentDidUpdate==="function"&&(n.flags|=4),typeof i.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&p===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&p===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=C),i.props=r,i.state=C,i.context=s,r=f):(typeof i.componentDidUpdate!=="function"||o===e.memoizedProps&&p===e.memoizedState||(n.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||o===e.memoizedProps&&p===e.memoizedState||(n.flags|=1024),r=!1)}return Yi(e,n,t,r,u,l)}function Yi(e,n,t,r,l,u){mc(e,n);var i=(n.flags&128)!==0;if(!r&&!i)return l&&fa(n,t,!1),an(e,n,u);r=n.stateNode,vm.current=n;var o=i&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&i?(n.child=Ot(n,e.child,null,u),n.child=Ot(n,null,o,u)):me(e,n,o,u),n.memoizedState=r.state,l&&fa(n,t,!0),n.child}function vc(e){var n=e.stateNode;n.pendingContext?aa(e,n.pendingContext,n.pendingContext!==n.context):n.context&&aa(e,n.context,!1),Io(e,n.containerInfo)}function Pa(e,n,t,r,l){return Ft(),No(l),n.flags|=256,me(e,n,t,r),n.child}function Ji(e){return{baseLanes:e,cachePool:null,transitions:null}}function hc(e,n,t){var r=n.pendingProps,l=W.current,u=!1,i=(n.flags&128)!==0,o;if((o=i)||(o=e!==null&&e.memoizedState===null?!1:(l&2)!==0),o)u=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(U(W,l&1),e===null){if(Qi(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return i=r.children,e=r.fallback,u?(r=n.mode,u=n.child,i={mode:"hidden",children:i},(r&1)===0&&u!==null?(u.childLanes=0,u.pendingProps=i):u=au(i,r,0,null),e=An(e,r,t,null),u.return=n,e.return=n,u.sibling=e,n.child=u,n.child.memoizedState=Ji(t),n.memoizedState=Xi,e):$o(n,i)}if(l=e.memoizedState,l!==null&&(o=l.dehydrated,o!==null))return hm(e,n,i,r,o,l,t);if(u){u=r.fallback,i=n.mode,l=e.child,o=l.sibling;var s={mode:"hidden",children:r.children};return(i&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=s,n.deletions=null):(r=Pn(l,s),r.subtreeFlags=l.subtreeFlags&14680064),o!==null?u=Pn(o,u):(u=An(u,i,t,null),u.flags|=2),u.return=n,r.return=n,r.sibling=u,n.child=r,r=u,u=n.child,i=e.child.memoizedState,i=i===null?Ji(t):{baseLanes:i.baseLanes|t,cachePool:null,transitions:i.transitions},u.memoizedState=i,u.childLanes=e.childLanes&~t,n.memoizedState=Xi,r}return u=e.child,e=u.sibling,r=Pn(u,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function $o(e,n){return n=au({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function vl(e,n,t,r){return r!==null&&No(r),Ot(n,e.child,null,t),e=$o(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function hm(e,n,t,r,l,u,i){if(t){if(n.flags&256)return n.flags&=-257,r=si(Error(w(422))),vl(e,n,i,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return u=r.fallback,l=n.mode,r=au({mode:"visible",children:r.children},l,0,null),u=An(u,l,i,null),u.flags|=2,r.return=n,u.return=n,r.sibling=u,n.child=r,(n.mode&1)!==0&&Ot(n,e.child,null,i),n.child.memoizedState=Ji(i),n.memoizedState=Xi,u}if((n.mode&1)===0)return vl(e,n,i,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var o=r.dgst;return r=o,u=Error(w(419)),r=si(u,r,void 0),vl(e,n,i,r)}if(o=(i&e.childLanes)!==0,we||o){if(r=te,r!==null){switch(i&-i){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|i))!==0?0:l,l!==0&&l!==u.retryLane&&(u.retryLane=l,sn(e,l),Ae(r,e,l,-1))}return Ko(),r=si(Error(w(421))),vl(e,n,i,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=Lm.bind(null,e),l._reactRetry=n,null;return e=u.treeContext,Pe=En(l.nextSibling),ze=n,$=!0,Qe=null,e!==null&&(Ie[Fe++]=tn,Ie[Fe++]=rn,Ie[Fe++]=Gn,tn=e.id,rn=e.overflow,Gn=n),n=$o(n,r.children),n.flags|=4096,n}function za(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),Bi(e.return,n,t)}function ai(e,n,t,r,l){var u=e.memoizedState;u===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(u.isBackwards=n,u.rendering=null,u.renderingStartTime=0,u.last=r,u.tail=t,u.tailMode=l)}function yc(e,n,t){var r=n.pendingProps,l=r.revealOrder,u=r.tail;if(me(e,n,r.children,t),r=W.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&za(e,t,n);else if(e.tag===19)za(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(U(W,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&Kl(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),ai(n,!1,l,t,u);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&Kl(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}ai(n,!0,t,null,u);break;case"together":ai(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function Nl(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function an(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Yn|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(w(153));if(n.child!==null){e=n.child,t=Pn(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=Pn(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function ym(e,n,t){switch(n.tag){case 3:vc(n),Ft();break;case 5:Bf(n);break;case 1:ke(n.type)&&$l(n);break;case 4:Io(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;U(Ql,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return U(W,W.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return hc(e,n,t);return U(W,W.current&1),e=an(e,n,t),e!==null?e.sibling:null}U(W,W.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return yc(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),U(W,W.current),r)break;else return null;case 22:case 23:return n.lanes=0,pc(e,n,t)}return an(e,n,t)}function er(e,n){if(!$)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function ae(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function gm(e,n,t){var r=n.pendingProps;switch(Co(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ae(n),null;case 1:return ke(n.type)&&Vl(),ae(n),null;case 3:if(r=n.stateNode,Dt(),V(Se),V(ce),Oo(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)pl(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Qe!==null&&(uo(Qe),Qe=null));return xi(e,n),ae(n),null;case 5:Fo(n);var l=Qn(Ir.current);if(t=n.type,e!==null&&n.stateNode!=null)wc(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(w(166));return ae(n),null}if(e=Qn(xe.current),pl(n)){r=n.stateNode,t=n.type;var u=n.memoizedProps;switch(r[Xe]=n,r[Lr]=u,e=(n.mode&1)!==0,t){case"dialog":R("cancel",r),R("close",r);break;case"iframe":case"object":case"embed":R("load",r);break;case"video":case"audio":for(l=0;l<ar.length;l++)R(ar[l],r);break;case"source":R("error",r);break;case"img":case"image":case"link":R("error",r),R("load",r);break;case"details":R("toggle",r);break;case"input":Rs(r,u),R("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!u.multiple},R("invalid",r);break;case"textarea":$s(r,u),R("invalid",r)}Ei(t,u),l=null;for(var i in u)if(u.hasOwnProperty(i)){var o=u[i];i==="children"?typeof o==="string"?r.textContent!==o&&(u.suppressHydrationWarning!==!0&&dl(r.textContent,o,e),l=["children",o]):typeof o==="number"&&r.textContent!==""+o&&(u.suppressHydrationWarning!==!0&&dl(r.textContent,o,e),l=["children",""+o]):wr.hasOwnProperty(i)&&o!=null&&i==="onScroll"&&R("scroll",r)}switch(t){case"input":ll(r),Vs(r,u,!0);break;case"textarea":ll(r),Hs(r);break;case"select":case"option":break;default:typeof u.onClick==="function"&&(r.onclick=Rl)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{i=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=Za(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=i.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=i.createElement(t,{is:r.is}):(e=i.createElement(t),t==="select"&&(i=e,r.multiple?i.multiple=!0:r.size&&(i.size=r.size))):e=i.createElementNS(e,t),e[Xe]=n,e[Lr]=r,gc(e,n,!1,!1),n.stateNode=e;e:{switch(i=_i(t,r),t){case"dialog":R("cancel",e),R("close",e),l=r;break;case"iframe":case"object":case"embed":R("load",e),l=r;break;case"video":case"audio":for(l=0;l<ar.length;l++)R(ar[l],e);l=r;break;case"source":R("error",e),l=r;break;case"img":case"image":case"link":R("error",e),R("load",e),l=r;break;case"details":R("toggle",e),l=r;break;case"input":Rs(e,r),l=yi(e,r),R("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=B({},r,{value:void 0}),R("invalid",e);break;case"textarea":$s(e,r),l=Si(e,r),R("invalid",e);break;default:l=r}Ei(t,l),o=l;for(u in o)if(o.hasOwnProperty(u)){var s=o[u];u==="style"?Ja(e,s):u==="dangerouslySetInnerHTML"?(s=s?s.__html:void 0,s!=null&&Ya(e,s)):u==="children"?typeof s==="string"?(t!=="textarea"||s!=="")&&Sr(e,s):typeof s==="number"&&Sr(e,""+s):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(wr.hasOwnProperty(u)?s!=null&&u==="onScroll"&&R("scroll",e):s!=null&&so(e,u,s,i))}switch(t){case"input":ll(e),Vs(e,r,!1);break;case"textarea":ll(e),Hs(e);break;case"option":r.value!=null&&e.setAttribute("value",""+zn(r.value));break;case"select":e.multiple=!!r.multiple,u=r.value,u!=null?Ct(e,!!r.multiple,u,!1):r.defaultValue!=null&&Ct(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Rl)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return ae(n),null;case 6:if(e&&n.stateNode!=null)Sc(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(w(166));if(t=Qn(Ir.current),Qn(xe.current),pl(n)){if(r=n.stateNode,t=n.memoizedProps,r[Xe]=n,u=r.nodeValue!==t){if(e=ze,e!==null)switch(e.tag){case 3:dl(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&dl(r.nodeValue,t,(e.mode&1)!==0)}}u&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[Xe]=n,n.stateNode=r}return ae(n),null;case 13:if(V(W),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if($&&Pe!==null&&(n.mode&1)!==0&&(n.flags&128)===0)Vf(),Ft(),n.flags|=98560,u=!1;else if(u=pl(n),r!==null&&r.dehydrated!==null){if(e===null){if(!u)throw Error(w(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(w(317));u[Xe]=n}else Ft(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;ae(n),u=!1}else Qe!==null&&(uo(Qe),Qe=null),u=!0;if(!u)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(W.current&1)!==0?q===0&&(q=3):Ko())),n.updateQueue!==null&&(n.flags|=4),ae(n),null;case 4:return Dt(),xi(e,n),e===null&&zr(n.stateNode.containerInfo),ae(n),null;case 10:return To(n.type._context),ae(n),null;case 17:return ke(n.type)&&Vl(),ae(n),null;case 19:if(V(W),u=n.memoizedState,u===null)return ae(n),null;if(r=(n.flags&128)!==0,i=u.rendering,i===null)if(r)er(u,!1);else{if(q!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(i=Kl(e),i!==null){n.flags|=128,er(u,!1),r=i.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)u=t,e=r,u.flags&=14680066,i=u.alternate,i===null?(u.childLanes=0,u.lanes=e,u.child=null,u.subtreeFlags=0,u.memoizedProps=null,u.memoizedState=null,u.updateQueue=null,u.dependencies=null,u.stateNode=null):(u.childLanes=i.childLanes,u.lanes=i.lanes,u.child=i.child,u.subtreeFlags=0,u.deletions=null,u.memoizedProps=i.memoizedProps,u.memoizedState=i.memoizedState,u.updateQueue=i.updateQueue,u.type=i.type,e=i.dependencies,u.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return U(W,W.current&1|2),n.child}e=e.sibling}u.tail!==null&&G()>Ut&&(n.flags|=128,r=!0,er(u,!1),n.lanes=4194304)}else{if(!r)if(e=Kl(i),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),er(u,!0),u.tail===null&&u.tailMode==="hidden"&&!i.alternate&&!$)return ae(n),null}else 2*G()-u.renderingStartTime>Ut&&t!==1073741824&&(n.flags|=128,r=!0,er(u,!1),n.lanes=4194304);u.isBackwards?(i.sibling=n.child,n.child=i):(t=u.last,t!==null?t.sibling=i:n.child=i,u.last=i)}if(u.tail!==null)return n=u.tail,u.rendering=n,u.tail=n.sibling,u.renderingStartTime=G(),n.sibling=null,t=W.current,U(W,r?t&1|2:t&1),n;return ae(n),null;case 22:case 23:return Ao(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(Ne&1073741824)!==0&&(ae(n),n.subtreeFlags&6&&(n.flags|=8192)):ae(n),null;case 24:return null;case 25:return null}throw Error(w(156,n.tag))}function wm(e,n){switch(Co(n),n.tag){case 1:return ke(n.type)&&Vl(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return Dt(),V(Se),V(ce),Oo(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return Fo(n),null;case 13:if(V(W),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(w(340));Ft()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return V(W),null;case 4:return Dt(),null;case 10:return To(n.type._context),null;case 22:case 23:return Ao(),null;case 24:return null;default:return null}}function Et(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){A(e,n,r)}else t.current=null}function qi(e,n,t){try{t()}catch(r){A(e,n,r)}}function km(e,n){if(ji=Dl,e=Nf(),Eo(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:u}=r;r=r.focusOffset;try{t.nodeType,u.nodeType}catch(y){t=null;break e}var i=0,o=-1,s=-1,f=0,h=0,m=e,p=null;n:for(;;){for(var g;;){if(m!==t||l!==0&&m.nodeType!==3||(o=i+l),m!==u||r!==0&&m.nodeType!==3||(s=i+r),m.nodeType===3&&(i+=m.nodeValue.length),(g=m.firstChild)===null)break;p=m,m=g}for(;;){if(m===e)break n;if(p===t&&++f===l&&(o=i),p===u&&++h===r&&(s=i),(g=m.nextSibling)!==null)break;m=p,p=m.parentNode}m=g}t=o===-1||s===-1?null:{start:o,end:s}}else t=null}t=t||{start:0,end:0}}else t=null;Ui={focusedElem:e,selectionRange:t},Dl=!1;for(P=n;P!==null;)if(n=P,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,P=e;else for(;P!==null;){n=P;try{var C=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(C!==null){var{memoizedProps:k,memoizedState:S}=C,c=n.stateNode,a=c.getSnapshotBeforeUpdate(n.elementType===n.type?k:He(n.type,k),S);c.__reactInternalSnapshotBeforeUpdate=a}break;case 3:var d=n.stateNode.containerInfo;d.nodeType===1?d.textContent="":d.nodeType===9&&d.documentElement&&d.removeChild(d.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(w(163))}}catch(y){A(n,n.return,y)}if(e=n.sibling,e!==null){e.return=n.return,P=e;break}P=n.return}return C=Ta,Ta=!1,C}function hr(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var u=l.destroy;l.destroy=void 0,u!==void 0&&qi(n,t,u)}l=l.next}while(l!==r)}}function ou(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function bi(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function kc(e){var n=e.alternate;n!==null&&(e.alternate=null,kc(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[Xe],delete n[Lr],delete n[$i],delete n[rm],delete n[lm])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Ec(e){return e.tag===5||e.tag===3||e.tag===4}function La(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Ec(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function eo(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Rl));else if(r!==4&&(e=e.child,e!==null))for(eo(e,n,t),e=e.sibling;e!==null;)eo(e,n,t),e=e.sibling}function no(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(no(e,n,t),e=e.sibling;e!==null;)no(e,n,t),e=e.sibling}function dn(e,n,t){for(t=t.child;t!==null;)_c(e,n,t),t=t.sibling}function _c(e,n,t){if(Je&&typeof Je.onCommitFiberUnmount==="function")try{Je.onCommitFiberUnmount(bl,t)}catch(o){}switch(t.tag){case 5:fe||Et(t,n);case 6:var r=le,l=We;le=null,dn(e,n,t),le=r,We=l,le!==null&&(We?(e=le,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):le.removeChild(t.stateNode));break;case 18:le!==null&&(We?(e=le,t=t.stateNode,e.nodeType===8?ti(e.parentNode,t):e.nodeType===1&&ti(e,t),Cr(e)):ti(le,t.stateNode));break;case 4:r=le,l=We,le=t.stateNode.containerInfo,We=!0,dn(e,n,t),le=r,We=l;break;case 0:case 11:case 14:case 15:if(!fe&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var u=l,i=u.destroy;u=u.tag,i!==void 0&&((u&2)!==0?qi(t,n,i):(u&4)!==0&&qi(t,n,i)),l=l.next}while(l!==r)}dn(e,n,t);break;case 1:if(!fe&&(Et(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(o){A(t,n,o)}dn(e,n,t);break;case 21:dn(e,n,t);break;case 22:t.mode&1?(fe=(r=fe)||t.memoizedState!==null,dn(e,n,t),fe=r):dn(e,n,t);break;default:dn(e,n,t)}}function Ma(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new Sm),n.forEach(function(r){var l=Mm.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function $e(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var u=e,i=n,o=i;e:for(;o!==null;){switch(o.tag){case 5:le=o.stateNode,We=!1;break e;case 3:le=o.stateNode.containerInfo,We=!0;break e;case 4:le=o.stateNode.containerInfo,We=!0;break e}o=o.return}if(le===null)throw Error(w(160));_c(u,i,l),le=null,We=!1;var s=l.alternate;s!==null&&(s.return=null),l.return=null}catch(f){A(l,n,f)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Cc(n,e),n=n.sibling}function Cc(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if($e(n,e),Ze(e),r&4){try{hr(3,e,e.return),ou(3,e)}catch(k){A(e,e.return,k)}try{hr(5,e,e.return)}catch(k){A(e,e.return,k)}}break;case 1:$e(n,e),Ze(e),r&512&&t!==null&&Et(t,t.return);break;case 5:if($e(n,e),Ze(e),r&512&&t!==null&&Et(t,t.return),e.flags&32){var l=e.stateNode;try{Sr(l,"")}catch(k){A(e,e.return,k)}}if(r&4&&(l=e.stateNode,l!=null)){var u=e.memoizedProps,i=t!==null?t.memoizedProps:u,o=e.type,s=e.updateQueue;if(e.updateQueue=null,s!==null)try{o==="input"&&u.type==="radio"&&u.name!=null&&Ka(l,u),_i(o,i);var f=_i(o,u);for(i=0;i<s.length;i+=2){var h=s[i],m=s[i+1];h==="style"?Ja(l,m):h==="dangerouslySetInnerHTML"?Ya(l,m):h==="children"?Sr(l,m):so(l,h,m,f)}switch(o){case"input":gi(l,u);break;case"textarea":Ga(l,u);break;case"select":var p=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!u.multiple;var g=u.value;g!=null?Ct(l,!!u.multiple,g,!1):p!==!!u.multiple&&(u.defaultValue!=null?Ct(l,!!u.multiple,u.defaultValue,!0):Ct(l,!!u.multiple,u.multiple?[]:"",!1))}l[Lr]=u}catch(k){A(e,e.return,k)}}break;case 6:if($e(n,e),Ze(e),r&4){if(e.stateNode===null)throw Error(w(162));l=e.stateNode,u=e.memoizedProps;try{l.nodeValue=u}catch(k){A(e,e.return,k)}}break;case 3:if($e(n,e),Ze(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{Cr(n.containerInfo)}catch(k){A(e,e.return,k)}break;case 4:$e(n,e),Ze(e);break;case 13:$e(n,e),Ze(e),l=e.child,l.flags&8192&&(u=l.memoizedState!==null,l.stateNode.isHidden=u,!u||l.alternate!==null&&l.alternate.memoizedState!==null||(Qo=G())),r&4&&Ma(e);break;case 22:if(h=t!==null&&t.memoizedState!==null,e.mode&1?(fe=(f=fe)||h,$e(n,e),fe=f):$e(n,e),Ze(e),r&8192){if(f=e.memoizedState!==null,(e.stateNode.isHidden=f)&&!h&&(e.mode&1)!==0)for(P=e,h=e.child;h!==null;){for(m=P=h;P!==null;){switch(p=P,g=p.child,p.tag){case 0:case 11:case 14:case 15:hr(4,p,p.return);break;case 1:Et(p,p.return);var C=p.stateNode;if(typeof C.componentWillUnmount==="function"){r=p,t=p.return;try{n=r,C.props=n.memoizedProps,C.state=n.memoizedState,C.componentWillUnmount()}catch(k){A(r,t,k)}}break;case 5:Et(p,p.return);break;case 22:if(p.memoizedState!==null){Fa(m);continue}}g!==null?(g.return=p,P=g):Fa(m)}h=h.sibling}e:for(h=null,m=e;;){if(m.tag===5){if(h===null){h=m;try{l=m.stateNode,f?(u=l.style,typeof u.setProperty==="function"?u.setProperty("display","none","important"):u.display="none"):(o=m.stateNode,s=m.memoizedProps.style,i=s!==void 0&&s!==null&&s.hasOwnProperty("display")?s.display:null,o.style.display=Xa("display",i))}catch(k){A(e,e.return,k)}}}else if(m.tag===6){if(h===null)try{m.stateNode.nodeValue=f?"":m.memoizedProps}catch(k){A(e,e.return,k)}}else if((m.tag!==22&&m.tag!==23||m.memoizedState===null||m===e)&&m.child!==null){m.child.return=m,m=m.child;continue}if(m===e)break e;for(;m.sibling===null;){if(m.return===null||m.return===e)break e;h===m&&(h=null),m=m.return}h===m&&(h=null),m.sibling.return=m.return,m=m.sibling}}break;case 19:$e(n,e),Ze(e),r&4&&Ma(e);break;case 21:break;default:$e(n,e),Ze(e)}}function Ze(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Ec(t)){var r=t;break e}t=t.return}throw Error(w(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(Sr(l,""),r.flags&=-33);var u=La(e);no(e,u,l);break;case 3:case 4:var i=r.stateNode.containerInfo,o=La(e);eo(e,o,i);break;default:throw Error(w(161))}}catch(s){A(e,e.return,s)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function Em(e,n,t){P=e,Nc(e,n,t)}function Nc(e,n,t){for(var r=(e.mode&1)!==0;P!==null;){var l=P,u=l.child;if(l.tag===22&&r){var i=l.memoizedState!==null||hl;if(!i){var o=l.alternate,s=o!==null&&o.memoizedState!==null||fe;o=hl;var f=fe;if(hl=i,(fe=s)&&!f)for(P=l;P!==null;)i=P,s=i.child,i.tag===22&&i.memoizedState!==null?Oa(l):s!==null?(s.return=i,P=s):Oa(l);for(;u!==null;)P=u,Nc(u,n,t),u=u.sibling;P=l,hl=o,fe=f}Ia(e,n,t)}else(l.subtreeFlags&8772)!==0&&u!==null?(u.return=l,P=u):Ia(e,n,t)}}function Ia(e){for(;P!==null;){var n=P;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:fe||ou(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!fe)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:He(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var u=n.updateQueue;u!==null&&va(n,u,r);break;case 3:var i=n.updateQueue;if(i!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}va(n,i,t)}break;case 5:var o=n.stateNode;if(t===null&&n.flags&4){t=o;var s=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":s.autoFocus&&t.focus();break;case"img":s.src&&(t.src=s.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var f=n.alternate;if(f!==null){var h=f.memoizedState;if(h!==null){var m=h.dehydrated;m!==null&&Cr(m)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(w(163))}fe||n.flags&512&&bi(n)}catch(p){A(n,n.return,p)}}if(n===e){P=null;break}if(t=n.sibling,t!==null){t.return=n.return,P=t;break}P=n.return}}function Fa(e){for(;P!==null;){var n=P;if(n===e){P=null;break}var t=n.sibling;if(t!==null){t.return=n.return,P=t;break}P=n.return}}function Oa(e){for(;P!==null;){var n=P;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{ou(4,n)}catch(s){A(n,t,s)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(s){A(n,l,s)}}var u=n.return;try{bi(n)}catch(s){A(n,u,s)}break;case 5:var i=n.return;try{bi(n)}catch(s){A(n,i,s)}}}catch(s){A(n,n.return,s)}if(n===e){P=null;break}var o=n.sibling;if(o!==null){o.return=n.return,P=o;break}P=n.return}}function ve(){return(F&6)!==0?G():Pl!==-1?Pl:Pl=G()}function Nn(e){if((e.mode&1)===0)return 1;if((F&2)!==0&&ue!==0)return ue&-ue;if(im.transition!==null)return zl===0&&(zl=af()),zl;if(e=D,e!==0)return e;return e=window.event,e=e===void 0?16:hf(e.type),e}function Ae(e,n,t,r){if(50<gr)throw gr=0,ro=null,Error(w(185));if(Ur(e,t,r),(F&2)===0||e!==te)e===te&&((F&2)===0&&(su|=t),q===4&&hn(e,ue)),Ee(e,r),t===1&&F===0&&(n.mode&1)===0&&(Ut=G()+500,lu&&In())}function Ee(e,n){var t=e.callbackNode;s0(e,n);var r=Ol(e,e===te?ue:0);if(r===0)t!==null&&Bs(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&Bs(t),n===1)e.tag===0?um(Da.bind(null,e)):jf(Da.bind(null,e)),nm(function(){(F&6)===0&&In()}),t=null;else{switch(ff(r)){case 1:t=mo;break;case 4:t=of;break;case 16:t=Fl;break;case 536870912:t=sf;break;default:t=Fl}t=Oc(t,Pc.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function Pc(e,n){if(Pl=-1,zl=0,(F&6)!==0)throw Error(w(327));var t=e.callbackNode;if(Lt()&&e.callbackNode!==t)return null;var r=Ol(e,e===te?ue:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=xl(e,r);else{n=r;var l=F;F|=2;var u=Tc();if(te!==e||ue!==n)en=null,Ut=G()+500,Bn(e,n);do try{Pm();break}catch(o){zc(e,o)}while(1);zo(),Yl.current=u,F=l,Y!==null?n=0:(te=null,ue=0,n=q)}if(n!==0){if(n===2&&(l=Ti(e),l!==0&&(r=l,n=lo(e,l))),n===1)throw t=jr,Bn(e,0),hn(e,r),Ee(e,G()),t;if(n===6)hn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!Cm(l)&&(n=xl(e,r),n===2&&(u=Ti(e),u!==0&&(r=u,n=lo(e,u))),n===1))throw t=jr,Bn(e,0),hn(e,r),Ee(e,G()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(w(345));case 2:$n(e,ge,en);break;case 3:if(hn(e,r),(r&130023424)===r&&(n=Qo+500-G(),10<n)){if(Ol(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){ve(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=Vi($n.bind(null,e,ge,en),n);break}$n(e,ge,en);break;case 4:if(hn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var i=31-Be(r);u=1<<i,i=n[i],i>l&&(l=i),r&=~u}if(r=l,r=G()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*_m(r/1960))-r,10<r){e.timeoutHandle=Vi($n.bind(null,e,ge,en),r);break}$n(e,ge,en);break;case 5:$n(e,ge,en);break;default:throw Error(w(329))}}}return Ee(e,G()),e.callbackNode===t?Pc.bind(null,e):null}function lo(e,n){var t=yr;return e.current.memoizedState.isDehydrated&&(Bn(e,n).flags|=256),e=xl(e,n),e!==2&&(n=ge,ge=t,n!==null&&uo(n)),e}function uo(e){ge===null?ge=e:ge.push.apply(ge,e)}function Cm(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],u=l.getSnapshot;l=l.value;try{if(!Ke(u(),l))return!1}catch(i){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function hn(e,n){n&=~Wo,n&=~su,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-Be(n),r=1<<t;e[t]=-1,n&=~r}}function Da(e){if((F&6)!==0)throw Error(w(327));Lt();var n=Ol(e,0);if((n&1)===0)return Ee(e,G()),null;var t=xl(e,n);if(e.tag!==0&&t===2){var r=Ti(e);r!==0&&(n=r,t=lo(e,r))}if(t===1)throw t=jr,Bn(e,0),hn(e,n),Ee(e,G()),t;if(t===6)throw Error(w(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,$n(e,ge,en),Ee(e,G()),null}function Bo(e,n){var t=F;F|=1;try{return e(n)}finally{F=t,F===0&&(Ut=G()+500,lu&&In())}}function Xn(e){gn!==null&&gn.tag===0&&(F&6)===0&&Lt();var n=F;F|=1;var t=De.transition,r=D;try{if(De.transition=null,D=1,e)return e()}finally{D=r,De.transition=t,F=n,(F&6)===0&&In()}}function Ao(){Ne=_t.current,V(_t)}function Bn(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,em(t)),Y!==null)for(t=Y.return;t!==null;){var r=t;switch(Co(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&Vl();break;case 3:Dt(),V(Se),V(ce),Oo();break;case 5:Fo(r);break;case 4:Dt();break;case 13:V(W);break;case 19:V(W);break;case 10:To(r.type._context);break;case 22:case 23:Ao()}t=t.return}if(te=e,Y=e=Pn(e.current,null),ue=Ne=n,q=0,jr=null,Wo=su=Yn=0,ge=yr=null,Wn!==null){for(n=0;n<Wn.length;n++)if(t=Wn[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,u=t.pending;if(u!==null){var i=u.next;u.next=l,r.next=i}t.pending=r}Wn=null}return e}function zc(e,n){do{var t=Y;try{if(zo(),_l.current=Zl,Gl){for(var r=Q.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}Gl=!1}if(Zn=0,ne=x=Q=null,vr=!1,Fr=0,Ho.current=null,t===null||t.return===null){q=1,jr=n,Y=null;break}e:{var u=e,i=t.return,o=t,s=n;if(n=ue,o.flags|=32768,s!==null&&typeof s==="object"&&typeof s.then==="function"){var f=s,h=o,m=h.tag;if((h.mode&1)===0&&(m===0||m===11||m===15)){var p=h.alternate;p?(h.updateQueue=p.updateQueue,h.memoizedState=p.memoizedState,h.lanes=p.lanes):(h.updateQueue=null,h.memoizedState=null)}var g=ka(i);if(g!==null){g.flags&=-257,Ea(g,i,o,u,n),g.mode&1&&Sa(u,f,n),n=g,s=f;var C=n.updateQueue;if(C===null){var k=new Set;k.add(s),n.updateQueue=k}else C.add(s);break e}else{if((n&1)===0){Sa(u,f,n),Ko();break e}s=Error(w(426))}}else if($&&o.mode&1){var S=ka(i);if(S!==null){(S.flags&65536)===0&&(S.flags|=256),Ea(S,i,o,u,n),No(jt(s,o));break e}}u=s=jt(s,o),q!==4&&(q=2),yr===null?yr=[u]:yr.push(u),u=i;do{switch(u.tag){case 3:u.flags|=65536,n&=-n,u.lanes|=n;var c=fc(u,s,n);ma(u,c);break e;case 1:o=s;var{type:a,stateNode:d}=u;if((u.flags&128)===0&&(typeof a.getDerivedStateFromError==="function"||d!==null&&typeof d.componentDidCatch==="function"&&(Cn===null||!Cn.has(d)))){u.flags|=65536,n&=-n,u.lanes|=n;var y=cc(u,o,n);ma(u,y);break e}}u=u.return}while(u!==null)}Mc(t)}catch(N){n=N,Y===t&&t!==null&&(Y=t=t.return);continue}break}while(1)}function Tc(){var e=Yl.current;return Yl.current=Zl,e===null?Zl:e}function Ko(){if(q===0||q===3||q===2)q=4;te===null||(Yn&268435455)===0&&(su&268435455)===0||hn(te,ue)}function xl(e,n){var t=F;F|=2;var r=Tc();if(te!==e||ue!==n)en=null,Bn(e,n);do try{Nm();break}catch(l){zc(e,l)}while(1);if(zo(),F=t,Yl.current=r,Y!==null)throw Error(w(261));return te=null,ue=0,q}function Nm(){for(;Y!==null;)Lc(Y)}function Pm(){for(;Y!==null&&!bp();)Lc(Y)}function Lc(e){var n=Fc(e.alternate,e,Ne);e.memoizedProps=e.pendingProps,n===null?Mc(e):Y=n,Ho.current=null}function Mc(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=gm(t,n,Ne),t!==null){Y=t;return}}else{if(t=wm(t,n),t!==null){t.flags&=32767,Y=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{q=6,Y=null;return}}if(n=n.sibling,n!==null){Y=n;return}Y=n=e}while(n!==null);q===0&&(q=5)}function $n(e,n,t){var r=D,l=De.transition;try{De.transition=null,D=1,zm(e,n,t,r)}finally{De.transition=l,D=r}return null}function zm(e,n,t,r){do Lt();while(gn!==null);if((F&6)!==0)throw Error(w(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(w(177));e.callbackNode=null,e.callbackPriority=0;var u=t.lanes|t.childLanes;if(a0(e,u),e===te&&(Y=te=null,ue=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||yl||(yl=!0,Oc(Fl,function(){return Lt(),null})),u=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||u){u=De.transition,De.transition=null;var i=D;D=1;var o=F;F|=4,Ho.current=null,km(e,t),Cc(t,e),X0(Ui),Dl=!!ji,Ui=ji=null,e.current=t,Em(t,e,l),e0(),F=o,D=i,De.transition=u}else e.current=t;if(yl&&(yl=!1,gn=e,Jl=l),u=e.pendingLanes,u===0&&(Cn=null),r0(t.stateNode,r),Ee(e,G()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Xl)throw Xl=!1,e=to,to=null,e;return(Jl&1)!==0&&e.tag!==0&&Lt(),u=e.pendingLanes,(u&1)!==0?e===ro?gr++:(gr=0,ro=e):gr=0,In(),null}function Lt(){if(gn!==null){var e=ff(Jl),n=De.transition,t=D;try{if(De.transition=null,D=16>e?16:e,gn===null)var r=!1;else{if(e=gn,gn=null,Jl=0,(F&6)!==0)throw Error(w(331));var l=F;F|=4;for(P=e.current;P!==null;){var u=P,i=u.child;if((P.flags&16)!==0){var o=u.deletions;if(o!==null){for(var s=0;s<o.length;s++){var f=o[s];for(P=f;P!==null;){var h=P;switch(h.tag){case 0:case 11:case 15:hr(8,h,u)}var m=h.child;if(m!==null)m.return=h,P=m;else for(;P!==null;){h=P;var{sibling:p,return:g}=h;if(kc(h),h===f){P=null;break}if(p!==null){p.return=g,P=p;break}P=g}}}var C=u.alternate;if(C!==null){var k=C.child;if(k!==null){C.child=null;do{var S=k.sibling;k.sibling=null,k=S}while(k!==null)}}P=u}}if((u.subtreeFlags&2064)!==0&&i!==null)i.return=u,P=i;else e:for(;P!==null;){if(u=P,(u.flags&2048)!==0)switch(u.tag){case 0:case 11:case 15:hr(9,u,u.return)}var c=u.sibling;if(c!==null){c.return=u.return,P=c;break e}P=u.return}}var a=e.current;for(P=a;P!==null;){i=P;var d=i.child;if((i.subtreeFlags&2064)!==0&&d!==null)d.return=i,P=d;else e:for(i=a;P!==null;){if(o=P,(o.flags&2048)!==0)try{switch(o.tag){case 0:case 11:case 15:ou(9,o)}}catch(N){A(o,o.return,N)}if(o===i){P=null;break e}var y=o.sibling;if(y!==null){y.return=o.return,P=y;break e}P=o.return}}if(F=l,In(),Je&&typeof Je.onPostCommitFiberRoot==="function")try{Je.onPostCommitFiberRoot(bl,e)}catch(N){}r=!0}return r}finally{D=t,De.transition=n}}return!1}function ja(e,n,t){n=jt(t,n),n=fc(e,n,1),e=_n(e,n,1),n=ve(),e!==null&&(Ur(e,1,n),Ee(e,n))}function A(e,n,t){if(e.tag===3)ja(e,e,t);else for(;n!==null;){if(n.tag===3){ja(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(Cn===null||!Cn.has(r))){e=jt(t,e),e=cc(n,e,1),n=_n(n,e,1),e=ve(),n!==null&&(Ur(n,1,e),Ee(n,e));break}}n=n.return}}function Tm(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=ve(),e.pingedLanes|=e.suspendedLanes&t,te===e&&(ue&t)===t&&(q===4||q===3&&(ue&130023424)===ue&&500>G()-Qo?Bn(e,0):Wo|=t),Ee(e,n)}function Ic(e,n){n===0&&((e.mode&1)===0?n=1:(n=ol,ol<<=1,(ol&130023424)===0&&(ol=4194304)));var t=ve();e=sn(e,n),e!==null&&(Ur(e,n,t),Ee(e,t))}function Lm(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),Ic(e,t)}function Mm(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(w(314))}r!==null&&r.delete(n),Ic(e,t)}function Oc(e,n){return uf(e,n)}function Im(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Oe(e,n,t,r){return new Im(e,n,t,r)}function Go(e){return e=e.prototype,!(!e||!e.isReactComponent)}function Fm(e){if(typeof e==="function")return Go(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===fo)return 11;if(e===co)return 14}return 2}function Pn(e,n){var t=e.alternate;return t===null?(t=Oe(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function Tl(e,n,t,r,l,u){var i=2;if(r=e,typeof e==="function")Go(e)&&(i=1);else if(typeof e==="string")i=5;else e:switch(e){case pt:return An(t.children,l,u,n);case ao:i=8,l|=8;break;case pi:return e=Oe(12,t,n,l|2),e.elementType=pi,e.lanes=u,e;case mi:return e=Oe(13,t,n,l),e.elementType=mi,e.lanes=u,e;case vi:return e=Oe(19,t,n,l),e.elementType=vi,e.lanes=u,e;case Qa:return au(t,l,u,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case Ha:i=10;break e;case Wa:i=9;break e;case fo:i=11;break e;case co:i=14;break e;case pn:i=16,r=null;break e}throw Error(w(130,e==null?e:typeof e,""))}return n=Oe(i,t,n,l),n.elementType=e,n.type=r,n.lanes=u,n}function An(e,n,t,r){return e=Oe(7,e,r,n),e.lanes=t,e}function au(e,n,t,r){return e=Oe(22,e,r,n),e.elementType=Qa,e.lanes=t,e.stateNode={isHidden:!1},e}function fi(e,n,t){return e=Oe(6,e,null,n),e.lanes=t,e}function ci(e,n,t){return n=Oe(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function Om(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Xu(0),this.expirationTimes=Xu(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Xu(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function Zo(e,n,t,r,l,u,i,o,s){return e=new Om(e,n,t,o,s),n===1?(n=1,u===!0&&(n|=8)):n=0,u=Oe(3,null,null,n),e.current=u,u.stateNode=e,u.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},Mo(u),e}function Dm(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:dt,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function Dc(e){if(!e)return Tn;e=e._reactInternals;e:{if(xn(e)!==e||e.tag!==1)throw Error(w(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(ke(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(w(171))}if(e.tag===1){var t=e.type;if(ke(t))return Df(e,t,n)}return n}function jc(e,n,t,r,l,u,i,o,s){return e=Zo(t,r,!0,e,l,u,i,o,s),e.context=Dc(null),t=e.current,r=ve(),l=Nn(t),u=ln(r,l),u.callback=n!==void 0&&n!==null?n:null,_n(t,u,l),e.current.lanes=l,Ur(e,l,r),Ee(e,r),e}function fu(e,n,t,r){var l=n.current,u=ve(),i=Nn(l);return t=Dc(t),n.context===null?n.context=t:n.pendingContext=t,n=ln(u,i),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=_n(l,n,i),e!==null&&(Ae(e,l,i,u),El(e,l,i)),i}function ql(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function Ua(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function Yo(e,n){Ua(e,n),(e=e.alternate)&&Ua(e,n)}function jm(){return null}function Xo(e){this._internalRoot=e}function cu(e){this._internalRoot=e}function Jo(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function du(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function Ra(){}function Um(e,n,t,r,l){if(l){if(typeof r==="function"){var u=r;r=function(){var f=ql(i);u.call(f)}}var i=jc(n,r,e,0,null,!1,!1,"",Ra);return e._reactRootContainer=i,e[on]=i.current,zr(e.nodeType===8?e.parentNode:e),Xn(),i}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var o=r;r=function(){var f=ql(s);o.call(f)}}var s=Zo(e,0,!1,null,null,!1,!1,"",Ra);return e._reactRootContainer=s,e[on]=s.current,zr(e.nodeType===8?e.parentNode:e),Xn(function(){fu(n,s,t,r)}),s}function pu(e,n,t,r,l){var u=t._reactRootContainer;if(u){var i=u;if(typeof l==="function"){var o=l;l=function(){var s=ql(i);o.call(s)}}fu(n,i,e,l)}else i=Um(t,n,e,l,r);return ql(i)}var Va,H,$a,wr,un,di,$p,Ds,js,ie,io,fn,rl,dt,pt,ao,pi,Ha,Wa,fo,mi,vi,co,pn,Qa,Us,B,Ku,Gu=!1,rr,ul,Ya,fr,Gp,Zp,Ci=null,Ni=null,Nt=null,Pt=null,Yu=!1,Pi=!1,Rn,cr=!1,Ml=null,Il=!1,zi=null,Xp,uf,Bs,bp,e0,G,n0,mo,of,Fl,t0,sf,bl=null,Je=null,Be,l0,u0,il=64,ol=4194304,D=0,cf,ho,df,pf,mf,Li=!1,sl,wn=null,Sn=null,kn=null,Er,_r,vn,f0,zt,Dl=!0,jl=null,yn=null,go=null,wl=null,Rt,wo,Rr,v0,Ju,xu,qt,eu,Zs,h0,y0,g0,qu,w0,S0,k0,E0,_0,Ys,C0,N0,P0,T0,L0,M0,Xs,I0,F0,O0,D0,j0,U0,R0,ko,dr=null,V0,gf,Js,xs=!1,mt=!1,W0,pr=null,Nr=null,Ef=!1,ur,ir,kl,Ke,J0,vt=null,Ii=null,mr=null,Fi=!1,ht,bu,Pf,zf,Tf,Lf,Mf,If,ra,sr,Oi,Di,or,ar,x0,cl,q0,b0,ji=null,Ui=null,Vi,em,oa,nm,Vt,Xe,Lr,on,$i,rm,lm,Hi,gt=-1,Tn,ce,Se,Kn,nn=null,lu=!1,ri=!1,wt,St=0,Hl=null,Wl=0,Ie,Fe=0,Gn=null,tn=1,rn="",ze=null,Pe=null,$=!1,Qe=null,im,Ot,Hf,Ql,Bl=null,kt=null,Po=null,Wn=null,mn=!1,$r,xe,Mr,Ir,W,li,_l,ui,Zn=0,Q=null,x=null,ne=null,Gl=!1,vr=!1,Fr=0,om=0,Zl,cm,dm,pm,iu,mm,vm,we=!1,Xi,gc,xi,wc,Sc,hl=!1,fe=!1,Sm,P=null,Ta=!1,le=null,We=!1,_m,Yl,Ho,De,F=0,te=null,Y=null,ue=0,Ne=0,_t,q=0,jr=null,Yn=0,su=0,Wo=0,yr=null,ge=null,Qo=0,Ut=1/0,en=null,Xl=!1,to=null,Cn=null,yl=!1,gn=null,Jl=0,gr=0,ro=null,Pl=-1,zl=0,Fc,Uc,Rm,nr,Vm,ct,Rc,Vc=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Jo(n))throw Error(w(200));return Dm(e,n,null,t)},$c=function(e,n){if(!Jo(e))throw Error(w(299));var t=!1,r="",l=Uc;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=Zo(e,1,!1,null,null,t,!1,r,l),e[on]=n.current,zr(e.nodeType===8?e.parentNode:e),new Xo(n)},Hc=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(w(188));throw e=Object.keys(e).join(","),Error(w(268,e))}return e=rf(n),e=e===null?null:e.stateNode,e},Wc=function(e){return Xn(e)},Qc=function(e,n,t){if(!du(n))throw Error(w(200));return pu(null,e,n,!0,t)},Bc=function(e,n,t){if(!Jo(e))throw Error(w(405));var r=t!=null&&t.hydratedSources||null,l=!1,u="",i=Uc;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(u=t.identifierPrefix),t.onRecoverableError!==void 0&&(i=t.onRecoverableError)),n=jc(n,null,e,1,t!=null?t:null,l,!1,u,i),e[on]=n.current,zr(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new cu(n)},Ac=function(e,n,t){if(!du(n))throw Error(w(200));return pu(null,e,n,!1,t)},Kc=function(e){if(!du(e))throw Error(w(40));return e._reactRootContainer?(Xn(function(){pu(null,null,e,!1,function(){e._reactRootContainer=null,e[on]=null})}),!0):!1},Gc,Zc=function(e,n,t,r){if(!du(t))throw Error(w(200));if(e==null||e._reactInternals===void 0)throw Error(w(38));return pu(e,n,t,!1,r)},Yc="18.3.1-next-f1338f8080-20240426";var Xc=Sd(()=>{Va=jn(Kt(),1),H=jn(Os(),1);$a=new Set,wr={};un=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),di=Object.prototype.hasOwnProperty,$p=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,Ds={},js={};ie={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){ie[e]=new he(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];ie[n]=new he(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){ie[e]=new he(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){ie[e]=new he(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){ie[e]=new he(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){ie[e]=new he(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){ie[e]=new he(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){ie[e]=new he(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){ie[e]=new he(e,5,!1,e.toLowerCase(),null,!1,!1)});io=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(io,oo);ie[n]=new he(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(io,oo);ie[n]=new he(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(io,oo);ie[n]=new he(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){ie[e]=new he(e,1,!1,e.toLowerCase(),null,!1,!1)});ie.xlinkHref=new he("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){ie[e]=new he(e,1,!1,e.toLowerCase(),null,!0,!0)});fn=Va.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,rl=Symbol.for("react.element"),dt=Symbol.for("react.portal"),pt=Symbol.for("react.fragment"),ao=Symbol.for("react.strict_mode"),pi=Symbol.for("react.profiler"),Ha=Symbol.for("react.provider"),Wa=Symbol.for("react.context"),fo=Symbol.for("react.forward_ref"),mi=Symbol.for("react.suspense"),vi=Symbol.for("react.suspense_list"),co=Symbol.for("react.memo"),pn=Symbol.for("react.lazy"),Qa=Symbol.for("react.offscreen"),Us=Symbol.iterator;B=Object.assign;rr=Array.isArray;Ya=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{ul=ul||document.createElement("div"),ul.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=ul.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});fr={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},Gp=["Webkit","ms","Moz","O"];Object.keys(fr).forEach(function(e){Gp.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),fr[n]=fr[e]})});Zp=B({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(un)try{Rn={},Object.defineProperty(Rn,"passive",{get:function(){Pi=!0}}),window.addEventListener("test",Rn,Rn),window.removeEventListener("test",Rn,Rn)}catch(e){Pi=!1}Xp={onError:function(e){cr=!0,Ml=e}};uf=H.unstable_scheduleCallback,Bs=H.unstable_cancelCallback,bp=H.unstable_shouldYield,e0=H.unstable_requestPaint,G=H.unstable_now,n0=H.unstable_getCurrentPriorityLevel,mo=H.unstable_ImmediatePriority,of=H.unstable_UserBlockingPriority,Fl=H.unstable_NormalPriority,t0=H.unstable_LowPriority,sf=H.unstable_IdlePriority;Be=Math.clz32?Math.clz32:i0,l0=Math.log,u0=Math.LN2;sl=[],Er=new Map,_r=new Map,vn=[],f0="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");zt=fn.ReactCurrentBatchConfig;Rt={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},wo=Te(Rt),Rr=B({},Rt,{view:0,detail:0}),v0=Te(Rr),eu=B({},Rr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:So,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==qt&&(qt&&e.type==="mousemove"?(Ju=e.screenX-qt.screenX,xu=e.screenY-qt.screenY):xu=Ju=0,qt=e),Ju},movementY:function(e){return"movementY"in e?e.movementY:xu}}),Zs=Te(eu),h0=B({},eu,{dataTransfer:0}),y0=Te(h0),g0=B({},Rr,{relatedTarget:0}),qu=Te(g0),w0=B({},Rt,{animationName:0,elapsedTime:0,pseudoElement:0}),S0=Te(w0),k0=B({},Rt,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),E0=Te(k0),_0=B({},Rt,{data:0}),Ys=Te(_0),C0={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},N0={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},P0={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};T0=B({},Rr,{key:function(e){if(e.key){var n=C0[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=Sl(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?N0[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:So,charCode:function(e){return e.type==="keypress"?Sl(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Sl(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),L0=Te(T0),M0=B({},eu,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Xs=Te(M0),I0=B({},Rr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:So}),F0=Te(I0),O0=B({},Rt,{propertyName:0,elapsedTime:0,pseudoElement:0}),D0=Te(O0),j0=B({},eu,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),U0=Te(j0),R0=[9,13,27,32],ko=un&&"CompositionEvent"in window;un&&"documentMode"in document&&(dr=document.documentMode);V0=un&&"TextEvent"in window&&!dr,gf=un&&(!ko||dr&&8<dr&&11>=dr),Js=String.fromCharCode(32);W0={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(un){if(un){if(ir="oninput"in document,!ir)kl=document.createElement("div"),kl.setAttribute("oninput","return;"),ir=typeof kl.oninput==="function";ur=ir}else ur=!1;Ef=ur&&(!document.documentMode||9<document.documentMode)}Ke=typeof Object.is==="function"?Object.is:Y0;J0=un&&"documentMode"in document&&11>=document.documentMode;ht={animationend:fl("Animation","AnimationEnd"),animationiteration:fl("Animation","AnimationIteration"),animationstart:fl("Animation","AnimationStart"),transitionend:fl("Transition","TransitionEnd")},bu={},Pf={};un&&(Pf=document.createElement("div").style,("AnimationEvent"in window)||(delete ht.animationend.animation,delete ht.animationiteration.animation,delete ht.animationstart.animation),("TransitionEvent"in window)||delete ht.transitionend.transition);zf=tu("animationend"),Tf=tu("animationiteration"),Lf=tu("animationstart"),Mf=tu("transitionend"),If=new Map,ra="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(or=0;or<ra.length;or++)sr=ra[or],Oi=sr.toLowerCase(),Di=sr[0].toUpperCase()+sr.slice(1),Ln(Oi,"on"+Di);Ln(zf,"onAnimationEnd");Ln(Tf,"onAnimationIteration");Ln(Lf,"onAnimationStart");Ln("dblclick","onDoubleClick");Ln("focusin","onFocus");Ln("focusout","onBlur");Ln(Mf,"onTransitionEnd");Mt("onMouseEnter",["mouseout","mouseover"]);Mt("onMouseLeave",["mouseout","mouseover"]);Mt("onPointerEnter",["pointerout","pointerover"]);Mt("onPointerLeave",["pointerout","pointerover"]);Jn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Jn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Jn("onBeforeInput",["compositionend","keypress","textInput","paste"]);Jn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Jn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Jn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));ar="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),x0=new Set("cancel close invalid load scroll toggle".split(" ").concat(ar));cl="_reactListening"+Math.random().toString(36).slice(2);q0=/\r\n?/g,b0=/\u0000|\uFFFD/g;Vi=typeof setTimeout==="function"?setTimeout:void 0,em=typeof clearTimeout==="function"?clearTimeout:void 0,oa=typeof Promise==="function"?Promise:void 0,nm=typeof queueMicrotask==="function"?queueMicrotask:typeof oa<"u"?function(e){return oa.resolve(null).then(e).catch(tm)}:Vi;Vt=Math.random().toString(36).slice(2),Xe="__reactFiber$"+Vt,Lr="__reactProps$"+Vt,on="__reactContainer$"+Vt,$i="__reactEvents$"+Vt,rm="__reactListeners$"+Vt,lm="__reactHandles$"+Vt;Hi=[];Tn={},ce=Mn(Tn),Se=Mn(!1),Kn=Tn;wt=[],Ie=[];im=fn.ReactCurrentBatchConfig;Ot=$f(!0),Hf=$f(!1),Ql=Mn(null);$r={},xe=Mn($r),Mr=Mn($r),Ir=Mn($r);W=Mn(0);li=[];_l=fn.ReactCurrentDispatcher,ui=fn.ReactCurrentBatchConfig;Zl={readContext:je,useCallback:se,useContext:se,useEffect:se,useImperativeHandle:se,useInsertionEffect:se,useLayoutEffect:se,useMemo:se,useReducer:se,useRef:se,useState:se,useDebugValue:se,useDeferredValue:se,useTransition:se,useMutableSource:se,useSyncExternalStore:se,useId:se,unstable_isNewReconciler:!1},cm={readContext:je,useCallback:function(e,n){return Ye().memoizedState=[e,n===void 0?null:n],e},useContext:je,useEffect:ya,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,Cl(4194308,4,ec.bind(null,n,e),t)},useLayoutEffect:function(e,n){return Cl(4194308,4,e,n)},useInsertionEffect:function(e,n){return Cl(4,2,e,n)},useMemo:function(e,n){var t=Ye();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=Ye();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=am.bind(null,Q,e),[r.memoizedState,e]},useRef:function(e){var n=Ye();return e={current:e},n.memoizedState=e},useState:ha,useDebugValue:Vo,useDeferredValue:function(e){return Ye().memoizedState=e},useTransition:function(){var e=ha(!1),n=e[0];return e=sm.bind(null,e[1]),Ye().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=Q,l=Ye();if($){if(t===void 0)throw Error(w(407));t=t()}else{if(t=n(),te===null)throw Error(w(349));(Zn&30)!==0||Gf(r,n,t)}l.memoizedState=t;var u={value:t,getSnapshot:n};return l.queue=u,ya(Yf.bind(null,r,u,e),[e]),r.flags|=2048,Dr(9,Zf.bind(null,r,u,t,n),void 0,null),t},useId:function(){var e=Ye(),n=te.identifierPrefix;if($){var t=rn,r=tn;t=(r&~(1<<32-Be(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=Fr++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=om++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},dm={readContext:je,useCallback:tc,useContext:je,useEffect:Ro,useImperativeHandle:nc,useInsertionEffect:qf,useLayoutEffect:bf,useMemo:rc,useReducer:ii,useRef:xf,useState:function(){return ii(Or)},useDebugValue:Vo,useDeferredValue:function(e){var n=Ue();return lc(n,x.memoizedState,e)},useTransition:function(){var e=ii(Or)[0],n=Ue().memoizedState;return[e,n]},useMutableSource:Af,useSyncExternalStore:Kf,useId:uc,unstable_isNewReconciler:!1},pm={readContext:je,useCallback:tc,useContext:je,useEffect:Ro,useImperativeHandle:nc,useInsertionEffect:qf,useLayoutEffect:bf,useMemo:rc,useReducer:oi,useRef:xf,useState:function(){return oi(Or)},useDebugValue:Vo,useDeferredValue:function(e){var n=Ue();return x===null?n.memoizedState=e:lc(n,x.memoizedState,e)},useTransition:function(){var e=oi(Or)[0],n=Ue().memoizedState;return[e,n]},useMutableSource:Af,useSyncExternalStore:Kf,useId:uc,unstable_isNewReconciler:!1};iu={isMounted:function(e){return(e=e._reactInternals)?xn(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=ve(),l=Nn(e),u=ln(r,l);u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=_n(e,u,l),n!==null&&(Ae(n,e,l,r),El(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=ve(),l=Nn(e),u=ln(r,l);u.tag=1,u.payload=n,t!==void 0&&t!==null&&(u.callback=t),n=_n(e,u,l),n!==null&&(Ae(n,e,l,r),El(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=ve(),r=Nn(e),l=ln(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=_n(e,l,r),n!==null&&(Ae(n,e,r,t),El(n,e,r))}};mm=typeof WeakMap==="function"?WeakMap:Map;vm=fn.ReactCurrentOwner;Xi={dehydrated:null,treeContext:null,retryLane:0};gc=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};xi=function(){};wc=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Qn(xe.current);var u=null;switch(t){case"input":l=yi(e,l),r=yi(e,r),u=[];break;case"select":l=B({},l,{value:void 0}),r=B({},r,{value:void 0}),u=[];break;case"textarea":l=Si(e,l),r=Si(e,r),u=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Rl)}Ei(t,r);var i;t=null;for(f in l)if(!r.hasOwnProperty(f)&&l.hasOwnProperty(f)&&l[f]!=null)if(f==="style"){var o=l[f];for(i in o)o.hasOwnProperty(i)&&(t||(t={}),t[i]="")}else f!=="dangerouslySetInnerHTML"&&f!=="children"&&f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&f!=="autoFocus"&&(wr.hasOwnProperty(f)?u||(u=[]):(u=u||[]).push(f,null));for(f in r){var s=r[f];if(o=l!=null?l[f]:void 0,r.hasOwnProperty(f)&&s!==o&&(s!=null||o!=null))if(f==="style")if(o){for(i in o)!o.hasOwnProperty(i)||s&&s.hasOwnProperty(i)||(t||(t={}),t[i]="");for(i in s)s.hasOwnProperty(i)&&o[i]!==s[i]&&(t||(t={}),t[i]=s[i])}else t||(u||(u=[]),u.push(f,t)),t=s;else f==="dangerouslySetInnerHTML"?(s=s?s.__html:void 0,o=o?o.__html:void 0,s!=null&&o!==s&&(u=u||[]).push(f,s)):f==="children"?typeof s!=="string"&&typeof s!=="number"||(u=u||[]).push(f,""+s):f!=="suppressContentEditableWarning"&&f!=="suppressHydrationWarning"&&(wr.hasOwnProperty(f)?(s!=null&&f==="onScroll"&&R("scroll",e),u||o===s||(u=[])):(u=u||[]).push(f,s))}t&&(u=u||[]).push("style",t);var f=u;if(n.updateQueue=f)n.flags|=4}};Sc=function(e,n,t,r){t!==r&&(n.flags|=4)};Sm=typeof WeakSet==="function"?WeakSet:Set;_m=Math.ceil,Yl=fn.ReactCurrentDispatcher,Ho=fn.ReactCurrentOwner,De=fn.ReactCurrentBatchConfig,_t=Mn(0);Fc=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||Se.current)we=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return we=!1,ym(e,n,t);we=(e.flags&131072)!==0?!0:!1}else we=!1,$&&(n.flags&1048576)!==0&&Uf(n,Wl,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;Nl(e,n),e=n.pendingProps;var l=It(n,ce.current);Tt(n,t),l=jo(null,n,r,e,l,t);var u=Uo();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,ke(r)?(u=!0,$l(n)):u=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,Mo(n),l.updater=iu,n.stateNode=l,l._reactInternals=n,Ki(n,r,e,t),n=Yi(null,n,r,!0,u,t)):(n.tag=0,$&&u&&_o(n),me(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(Nl(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=Fm(r),e=He(r,e),l){case 0:n=Zi(null,n,r,e,t);break e;case 1:n=Na(null,n,r,e,t);break e;case 11:n=_a(null,n,r,e,t);break e;case 14:n=Ca(null,n,r,He(r.type,e),t);break e}throw Error(w(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:He(r,l),Zi(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:He(r,l),Na(e,n,r,l,t);case 3:e:{if(vc(n),e===null)throw Error(w(387));r=n.pendingProps,u=n.memoizedState,l=u.element,Qf(e,n),Al(n,r,null,t);var i=n.memoizedState;if(r=i.element,u.isDehydrated)if(u={element:r,isDehydrated:!1,cache:i.cache,pendingSuspenseBoundaries:i.pendingSuspenseBoundaries,transitions:i.transitions},n.updateQueue.baseState=u,n.memoizedState=u,n.flags&256){l=jt(Error(w(423)),n),n=Pa(e,n,r,t,l);break e}else if(r!==l){l=jt(Error(w(424)),n),n=Pa(e,n,r,t,l);break e}else for(Pe=En(n.stateNode.containerInfo.firstChild),ze=n,$=!0,Qe=null,t=Hf(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(Ft(),r===l){n=an(e,n,t);break e}me(e,n,r,t)}n=n.child}return n;case 5:return Bf(n),e===null&&Qi(n),r=n.type,l=n.pendingProps,u=e!==null?e.memoizedProps:null,i=l.children,Ri(r,l)?i=null:u!==null&&Ri(r,u)&&(n.flags|=32),mc(e,n),me(e,n,i,t),n.child;case 6:return e===null&&Qi(n),null;case 13:return hc(e,n,t);case 4:return Io(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=Ot(n,null,r,t):me(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:He(r,l),_a(e,n,r,l,t);case 7:return me(e,n,n.pendingProps,t),n.child;case 8:return me(e,n,n.pendingProps.children,t),n.child;case 12:return me(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,u=n.memoizedProps,i=l.value,U(Ql,r._currentValue),r._currentValue=i,u!==null)if(Ke(u.value,i)){if(u.children===l.children&&!Se.current){n=an(e,n,t);break e}}else for(u=n.child,u!==null&&(u.return=n);u!==null;){var o=u.dependencies;if(o!==null){i=u.child;for(var s=o.firstContext;s!==null;){if(s.context===r){if(u.tag===1){s=ln(-1,t&-t),s.tag=2;var f=u.updateQueue;if(f!==null){f=f.shared;var h=f.pending;h===null?s.next=s:(s.next=h.next,h.next=s),f.pending=s}}u.lanes|=t,s=u.alternate,s!==null&&(s.lanes|=t),Bi(u.return,t,n),o.lanes|=t;break}s=s.next}}else if(u.tag===10)i=u.type===n.type?null:u.child;else if(u.tag===18){if(i=u.return,i===null)throw Error(w(341));i.lanes|=t,o=i.alternate,o!==null&&(o.lanes|=t),Bi(i,t,n),i=u.sibling}else i=u.child;if(i!==null)i.return=u;else for(i=u;i!==null;){if(i===n){i=null;break}if(u=i.sibling,u!==null){u.return=i.return,i=u;break}i=i.return}u=i}me(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,Tt(n,t),l=je(l),r=r(l),n.flags|=1,me(e,n,r,t),n.child;case 14:return r=n.type,l=He(r,n.pendingProps),l=He(r.type,l),Ca(e,n,r,l,t);case 15:return dc(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:He(r,l),Nl(e,n),n.tag=1,ke(r)?(e=!0,$l(n)):e=!1,Tt(n,t),ac(n,r,l),Ki(n,r,l,t),Yi(null,n,r,!0,e,t);case 19:return yc(e,n,t);case 22:return pc(e,n,t)}throw Error(w(156,n.tag))};Uc=typeof reportError==="function"?reportError:function(e){console.error(e)};cu.prototype.render=Xo.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(w(409));fu(e,n,null,null)};cu.prototype.unmount=Xo.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Xn(function(){fu(null,e,null,null)}),n[on]=null}};cu.prototype.unstable_scheduleHydration=function(e){if(e){var n=pf();e={blockedOn:null,target:e,priority:n};for(var t=0;t<vn.length&&n!==0&&n<vn[t].priority;t++);vn.splice(t,0,e),t===0&&vf(e)}};cf=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=lr(n.pendingLanes);t!==0&&(vo(n,t|1),Ee(n,G()),(F&6)===0&&(Ut=G()+500,In()))}break;case 13:Xn(function(){var r=sn(e,1);if(r!==null){var l=ve();Ae(r,e,1,l)}}),Yo(e,1)}};ho=function(e){if(e.tag===13){var n=sn(e,134217728);if(n!==null){var t=ve();Ae(n,e,134217728,t)}Yo(e,134217728)}};df=function(e){if(e.tag===13){var n=Nn(e),t=sn(e,n);if(t!==null){var r=ve();Ae(t,e,n,r)}Yo(e,n)}};pf=function(){return D};mf=function(e,n){var t=D;try{return D=e,n()}finally{D=t}};Ni=function(e,n,t){switch(n){case"input":if(gi(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=ru(r);if(!l)throw Error(w(90));Aa(r),gi(r,l)}}}break;case"textarea":Ga(e,t);break;case"select":n=t.value,n!=null&&Ct(e,!!t.multiple,n,!1)}};ba=Bo;ef=Xn;Rm={usingClientEntryPoint:!1,Events:[Vr,yt,ru,xa,qa,Bo]},nr={findFiberByHostInstance:Hn,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},Vm={bundleType:nr.bundleType,version:nr.version,rendererPackageName:nr.rendererPackageName,rendererConfig:nr.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:fn.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=rf(e),e===null?null:e.stateNode},findFiberByHostInstance:nr.findFiberByHostInstance||jm,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(ct=__REACT_DEVTOOLS_GLOBAL_HOOK__,!ct.isDisabled&&ct.supportsFiber)try{bl=ct.inject(Vm),Je=ct}catch(e){}}Rc=Rm,Gc=Bo});var qc=Gr((av,xc)=>{Xc();function Jc(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Jc)}catch(e){console.error(e)}}Jc(),xc.exports=xo});var bc=Gr((Hm)=>{var Hr=jn(qc(),1);Hm.createRoot=Hr.createRoot,Hm.hydrateRoot=Hr.hydrateRoot;var $m});var rd=jn(Kt(),1),ld=jn(bc(),1);var re=jn(Kt(),1);var ed=jn(Kt(),1),Wm=Symbol.for("react.element");var Qm=Object.prototype.hasOwnProperty,Bm=ed.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,Am={key:!0,ref:!0,__self:!0,__source:!0};function Km(e,n,t){var r,l={},u=null,i=null;t!==void 0&&(u=""+t),n.key!==void 0&&(u=""+n.key),n.ref!==void 0&&(i=n.ref);for(r in n)Qm.call(n,r)&&!Am.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:Wm,type:e,key:u,ref:i,props:l,_owner:Bm.current}}var qn=Km;var Gm=60000,Zm=0.013,mu=Math.max(0.65,Zm*50),vu=Array.from({length:13},(e,n)=>n<5?4616:4615),Ym=(()=>{let e=[],n=0;for(let t=0;t<vu.length;t++)e.push(n),n+=vu[t];return e})(),Xm=[{hue:199,share:0.11,radius:46,orbitR:0.42,speed:0.31,phase:0,behavior:"wave",keyword:"quantum"},{hue:48,share:0.08,radius:38,orbitR:0.5,speed:0.62,phase:1.1,behavior:"marquee",keyword:"marquee"},{hue:145,share:0.08,radius:42,orbitR:0.36,speed:0.27,phase:2.2,behavior:"float",keyword:"particle"},{hue:145,share:0.08,radius:36,orbitR:0.3,speed:0.44,phase:3.3,behavior:"pulse",keyword:"live"},{hue:342,share:0.09,radius:40,orbitR:0.44,speed:0.38,phase:4.1,behavior:"ecg",keyword:"ecg"},{hue:271,share:0.09,radius:48,orbitR:0.46,speed:0.35,phase:5,behavior:"bounce",keyword:"stage"},{hue:145,share:0.08,radius:44,orbitR:0.38,speed:0.24,phase:0.7,behavior:"sentinel",keyword:"guardian"},{hue:300,share:0.08,radius:40,orbitR:0.48,speed:0.52,phase:1.9,behavior:"dance",keyword:"doll"},{hue:199,share:0.08,radius:42,orbitR:0.4,speed:0.58,phase:2.8,behavior:"battle",keyword:"game"},{hue:199,share:0.08,radius:46,orbitR:0.52,speed:0.33,phase:3.9,behavior:"flicker",keyword:"holo"},{hue:48,share:0.07,radius:34,orbitR:0.34,speed:0.66,phase:4.7,behavior:"jump",keyword:"meme"},{hue:342,share:0.08,radius:36,orbitR:0.28,speed:0.48,phase:5.6,behavior:"alert",keyword:"alert"}],qo=null;function ns(){if(!qo)qo=Xm;return qo}var nd=[{color:"#FFC400",kind:"normal",orbitRx:1.28,orbitRy:1.32,speed:0.42,phase:0,tilt:0.12,size:11},{color:"#FF6D00",kind:"normal",orbitRx:1.42,orbitRy:1.18,speed:-0.36,phase:0.9,tilt:-0.22,size:10},{color:"#0D1B4C",kind:"lua",orbitRx:1.55,orbitRy:1.45,speed:0.3,phase:1.7,tilt:0.35,size:11},{color:"#FF4FA3",kind:"normal",orbitRx:1.35,orbitRy:1.55,speed:-0.48,phase:2.4,tilt:-0.1,size:10},{color:"#E60000",kind:"normal",orbitRx:1.65,orbitRy:1.3,speed:0.38,phase:3.1,tilt:0.55,size:10},{color:"#00A651",kind:"normal",orbitRx:1.48,orbitRy:1.62,speed:-0.33,phase:3.8,tilt:-0.45,size:11},{color:"#9B7ED9",kind:"normal",orbitRx:1.72,orbitRy:1.48,speed:0.28,phase:4.5,tilt:0.2,size:10},{color:"#8A8A8A",kind:"normal",orbitRx:1.38,orbitRy:1.4,speed:-0.44,phase:5.2,tilt:-0.3,size:9},{color:"#7B2FF7",kind:"normal",orbitRx:1.58,orbitRy:1.7,speed:0.34,phase:5.9,tilt:0.65,size:11},{color:"#9E9E9E",kind:"normal",orbitRx:1.8,orbitRy:1.35,speed:-0.26,phase:0.5,tilt:-0.55,size:9},{color:"#D4AF37",kind:"normal",orbitRx:1.45,orbitRy:1.78,speed:0.4,phase:2,tilt:0.05,size:10},{color:"#C64BFF",kind:"lucy",orbitRx:1.68,orbitRy:1.62,speed:-0.38,phase:4,tilt:0.4,size:11},{color:"#000000",kind:"baby",orbitRx:1.52,orbitRy:1.52,speed:0.46,phase:1.2,tilt:-0.18,size:10}],Jm=["MEL","VIVA","LUA","FLOR","FAÍSCA","ECO","LIA","BIT","PRISMA","NOVA","AURA","LUCY","BABY"],xm=[[4,8,1],[9,6,17],[3,2,7],[8,19,21],[17,5,18],[0,15,1],[10,11,1],[5,16,20],[0,15,8],[4,19,21],[9,12,22],[14,12,13],[6,10,11]],bo=[{id:"percepcao",base:20},{id:"atencao",base:18},{id:"memoria-imediata",base:15},{id:"memoria-permanente",base:14},{id:"aprendizagem",base:17},{id:"raciocinio",base:16},{id:"decisao",base:17},{id:"predicao",base:15},{id:"criatividade",base:14},{id:"adaptacao",base:18},{id:"comunicacao",base:17},{id:"sincronizacao",base:19},{id:"autodiagnostico",base:13},{id:"recuperacao",base:12},{id:"seguranca",base:16},{id:"reconhecimento",base:14},{id:"planejamento",base:15},{id:"otimizacao",base:16},{id:"simulacao",base:13},{id:"exploracao",base:13},{id:"avaliacao",base:15},{id:"evolucao",base:14},{id:"metacognicao",base:12}];function qm(){return{swarmX:0,swarmY:0,spread:180,prevSpread:180,attentionX:0,attentionY:0,recent:new Float32Array(32),recentIdx:0,weights:new Float32Array(13),permanent:new Float32Array(13),adaptAngle:new Float32Array(13),adaptTwist:new Float32Array(13),adaptCoupling:new Float32Array(13),syncOffset:new Float32Array(13),reasoned:new Float32Array(13),localDecision:new Float32Array(13),prediction:new Float32Array(13),candidate:new Float32Array(13),simScore:new Float32Array(13),exploration:new Float32Array(13),recognized:new Float32Array(13),score:0.5,health:1,threat:0,veto:!1,decision:1,plan:[0,11,4,9],budget:24,pending:!1,avgMs:0,meta:1,faults:0}}function de(e,n,t){return Math.max(n,Math.min(t,e))}function $t(e,n){let t=e-n;while(t>Math.PI)t-=Math.PI*2;while(t<-Math.PI)t+=Math.PI*2;return t}function bm(e,n){let t=Math.random()<0.18?-e.spin:e.spin,r=e.waveAngle+(Math.random()-0.5)*1.5+0.42*t,l=0;while(l++<8&&n.some((u)=>Math.abs($t(r,u))<0.38))r+=0.55*t;return{generation:e.generation+1,waveAngle:r,waveFreq:de(e.waveFreq+(Math.random()-0.5)*0.007,0.004,0.023),waveSpeed:de(e.waveSpeed+(Math.random()-0.5)*0.8,0.35,1.9),twist:de(e.twist+(Math.random()-0.5)*1,-1.7,1.7),coupling:de(e.coupling+(Math.random()-0.5)*0.4,0.35,1.45),hueShift:(e.hueShift+38+Math.random()*95)%360,spin:t}}function ev(e,n){let t=xm[e].includes(n)?1.8:1,r={id:`${Jm[e]}:${bo[n].id}`,core:e,kind:n,kindId:bo[n].id,priority:bo[n].base+(t>1?3:0),calls:0,lastRun:-1000,totalMs:0,lastOutput:0,run:(l)=>{let{shared:u,t:i}=l;switch(n){case 0:{let o=0,s=0,f=0;for(let g=0;g<l.particles.length;g+=53)o+=l.particles[g].x,s+=l.particles[g].y,f++;let h=f?o/f:0,m=f?s/f:0,p=0;for(let g=0;g<l.particles.length;g+=211)p+=Math.hypot(l.particles[g].x-h,l.particles[g].y-m);return p=f?p/Math.max(1,Math.floor(l.particles.length/211)):180,u.swarmX=h,u.swarmY=m,u.spread=p,p}case 1:return u.attentionX+=(u.swarmX-u.attentionX)*0.2,u.attentionY+=(u.swarmY-u.attentionY)*0.2,Math.hypot(u.swarmX-u.attentionX,u.swarmY-u.attentionY);case 2:return u.recent[u.recentIdx%32]=l.beat*100+u.spread,u.recentIdx+=1,u.recentIdx;case 3:return u.permanent[e]+=(u.weights[e]-u.permanent[e])*0.05,u.permanent[e];case 4:return u.weights[e]=de(u.weights[e]+(Math.sin(i*0.3+e)-u.weights[e])*0.01*t+(u.candidate[e]-u.weights[e])*0.004,-1,1),u.weights[e];case 5:return u.reasoned[e]=de(0.011+Math.sin(i*0.2+e)*0.004+u.threat*0.002,0.004,0.023),u.reasoned[e];case 6:{let o=u.veto?0:u.score>0.55?2:1;if(e===12)u.decision=o;else u.localDecision[e]=o;return o}case 7:return u.prediction[e]=u.spread+(u.spread-u.prevSpread)*2,u.prediction[e];case 8:return u.candidate[e]+=(Math.random()-0.5)*0.6,u.candidate[e];case 9:return u.adaptAngle[e]=Math.sin(i*0.4+e*0.9)*0.05*t,u.adaptTwist[e]=Math.sin(i*0.3+e)*0.08,u.adaptCoupling[e]=Math.sin(i*0.23+e*1.3)*0.06,u.adaptAngle[e];case 10:{let o=(u.weights[(e+12)%13]+u.weights[(e+1)%13])*0.5;return u.weights[e]+=(o-u.weights[e])*0.08*t,u.weights[e]}case 11:return u.syncOffset[e]=Math.sin(i*0.5+e*0.7)*0.3,u.syncOffset[e];case 12:{let o=0;for(let s=0;s<l.particles.length;s+=997){let f=l.particles[s];if(!Number.isFinite(f.x)||!Number.isFinite(f.y))o++}return u.faults=o,u.health=de(1-o/100,0,1),u.health}case 13:{if(u.health<0.9)return u.weights[e]=u.permanent[e],1;return 0}case 14:{if(e===11)return u.threat=de(u.faults/200+(u.health<0.95?0.2:0),0,1),u.veto=u.threat>0.6,u.threat;return u.threat}case 15:{let o=l.history.length?l.history[l.history.length-1]:0;return u.recognized[e]=Math.cos($t(l.pattern.waveAngle,o)),u.recognized[e]}case 16:{if(e===12)return u.plan=u.threat>0.4?[14,13,12,6]:u.score<0.4?[8,19,21,4]:[0,11,4,9],u.plan.length;return 0}case 17:{if(e===4)u.budget=l.dt>0.032?Math.max(16,u.budget-2):Math.min(32,u.budget+1);return u.budget}case 18:return u.simScore[e]=de(1-Math.abs($t(u.candidate[e],l.history.length?l.history[l.history.length-1]:0))/Math.PI,0,1),u.simScore[e];case 19:return u.exploration[e]=u.candidate[e]+(Math.random()-0.5)*1.2,u.exploration[e];case 20:{let o=de(1-Math.abs(u.spread-180)/400,0,1);return u.score+=(o-u.score)*0.05,u.score}case 21:{if(e===12&&u.pending){let o=bm(l.pattern,l.history);if(u.simScore[12]>0.5)o.waveAngle+=(u.candidate[12]-o.waveAngle)*0.15;if(l.history.push(o.waveAngle),l.history.length>4)l.history.shift();u.pending=!1,l.setPattern(o)}return l.pattern.generation}default:{let o=0,s=0;return u.avgMs=r.calls?r.totalMs/r.calls:0,u.meta=de(1-u.avgMs/2,0,1),o+=u.avgMs,s+=1,u.meta}}}};return r}function nv(){let e=[];for(let n=0;n<13;n++)for(let t=0;t<23;t++)e.push(ev(n,t));return e}function ts(e){let n=0.22*Math.exp(-Math.pow($t(e,-Math.PI/2)/0.34,2)),t=0.05*Math.exp(-Math.pow($t(e,Math.PI/2)/0.42,2));return 1+0.035*Math.sin(7*e)+0.02*Math.sin(13*e+1.5)-n-t}function hu(e,n,t,r,l,u){let i=(e-t)/l,o=(n-r)/u,s=Math.atan2(o,i);return Math.hypot(i,o)<=ts(s)}function tv(e){if(Math.random()>0.46)return 0;let n=Math.random();for(let t=0;t<e.length;t++)if(n-=e[t].share,n<=0)return t+1;return e.length}function rv(e,n){let t=e/2,r=n*0.52,l=Math.min(e*0.36,430),u=Math.min(n*0.33,300),i=ns(),o=[],s=()=>{let m=Math.random();if(m<0.13){let p=r-u*0.88+Math.random()*u*1.76;return{x:t+Math.sin(p*0.022)*7+(Math.random()-0.5)*10,y:p}}if(m<0.31){let p=Math.random()<0.5?-1:1,g=t+p*l*0.46,C=r+u*0.04;for(let k=0;k<12;k++){let S=0.16+Math.floor(Math.random()*5)*0.18+Math.random()*0.05,c=Math.random()*Math.PI*2,a=1+0.09*Math.sin(5*c+S*9),d=g+Math.cos(c)*S*l*0.94*a,y=C+Math.sin(c)*S*u*0.94*a;if(hu(d,y,t,r,l,u))return{x:d,y}}}for(let p=0;p<24;p++){let g=Math.random()*Math.PI*2,k=(0.35+0.65*Math.sqrt(Math.random()))*ts(g)*0.995,S=t+Math.cos(g)*k*l,c=r+Math.sin(g)*k*u;if(hu(S,c,t,r,l,u))return{x:S,y:c}}return{x:t,y:r}},f=[];for(let m=0;m<Gm;m++)f.push(s());for(let m=f.length-1;m>0;m--){let p=Math.floor(Math.random()*(m+1));[f[m],f[p]]=[f[p],f[m]]}let h=0;for(let m=0;m<13;m++)for(let p=0;p<vu[m];p++){let g=f[h++],C=tv(i),k=g.x,S=g.y,c=g.x+(m-6)*4.5,a=g.y+(m-6)*2.8;if(C>0){let d=i[C-1],y=Math.random()*Math.PI*2,N=Math.sqrt(Math.random())*d.radius;k=Math.cos(y)*N,S=Math.sin(y)*N*0.82,c=t+k,a=r+S}o.push({tx:k,ty:S,x:c,y:a,layer:m,orbit:0.8+Math.random()*2.6,speed:0.5+Math.random()*1.1,phase:Math.random()*Math.PI*2,drift:Math.random()*Math.PI*2,learn:Math.random()*2-1,sync:(Math.random()-0.5)*0.4,band:0,cluster:C})}return o}function td(e){let n=Math.max(0,Math.min(1,e));return n*n*(3-2*n)}function es(e,n,t){return e+(n-e)*t}function lv(e,n,t,r,l,u){let i=l.size,o=Math.sin(u*22+l.phase*7)*0.55;e.save(),e.translate(n,t),e.rotate(r);let{color:s,color:f}=l;if(l.kind==="lucy"){let h=0.5+0.5*Math.sin(u*2.2+l.phase),m=Math.round(es(198,255,h)),p=Math.round(es(75,79,h)),g=Math.round(es(255,163,h));s=`rgb(${m},${p},${g})`,f=s}else if(l.kind==="baby")s="#000000",f="#00E676";else if(l.kind==="lua")s="#0D1B4C",f="#ffffff";if(e.shadowColor=f,e.shadowBlur=l.kind==="baby"?16:13,e.fillStyle="rgba(255,255,255,0.55)",e.strokeStyle="rgba(255,255,255,0.35)",e.lineWidth=0.7,e.save(),e.translate(-i*0.1,-i*0.55),e.rotate(-0.5+o*0.4),e.beginPath(),e.ellipse(0,-i*0.45,i*0.62,i*0.3,-0.4,0,Math.PI*2),e.fill(),e.restore(),e.save(),e.translate(i*0.15,-i*0.5),e.rotate(0.35+o*0.5),e.beginPath(),e.ellipse(0,-i*0.42,i*0.58,i*0.28,0.35,0,Math.PI*2),e.fill(),e.restore(),e.beginPath(),e.ellipse(0,0,i*0.95,i*0.58,0,0,Math.PI*2),e.fillStyle=s,e.fill(),l.kind==="lua")e.shadowBlur=0,e.strokeStyle="rgba(255,255,255,0.95)",e.lineWidth=1.4,e.stroke();else if(l.kind==="baby")e.strokeStyle="#00E676",e.lineWidth=1.6,e.stroke();else e.shadowBlur=0,e.strokeStyle="rgba(0,0,0,0.25)",e.lineWidth=0.6,e.stroke();if(e.shadowColor=f,e.shadowBlur=l.kind==="baby"?10:8,e.beginPath(),e.arc(i*0.82,0,i*0.42,0,Math.PI*2),e.fillStyle=s,e.fill(),l.kind==="lua")e.shadowBlur=0,e.strokeStyle="rgba(255,255,255,0.95)",e.lineWidth=1.2,e.stroke();else if(l.kind==="baby")e.strokeStyle="#00E676",e.lineWidth=1.4,e.stroke();if(e.shadowBlur=0,e.beginPath(),e.moveTo(-i*0.92,0),e.lineTo(-i*1.28,i*0.14),e.lineTo(-i*1.28,-i*0.14),e.closePath(),e.fillStyle=s,e.fill(),l.kind==="baby")e.strokeStyle="#00E676",e.lineWidth=1.1,e.stroke();else if(l.kind==="lua")e.strokeStyle="rgba(255,255,255,0.9)",e.lineWidth=1,e.stroke();e.strokeStyle=l.kind==="baby"?"#00E676":"rgba(255,255,255,0.85)",e.lineWidth=0.9,e.beginPath(),e.moveTo(i*1.05,-i*0.18),e.quadraticCurveTo(i*1.35,-i*0.55,i*1.55,-i*0.62),e.moveTo(i*1.05,i*0.18),e.quadraticCurveTo(i*1.35,i*0.55,i*1.55,i*0.62),e.stroke(),e.restore()}function rs(){let e=re.useRef(null),n=re.useRef([]),t=re.useRef([]),r=re.useRef(0),l=re.useRef(0),u=re.useRef(nd.map((k)=>k.phase)),i=re.useRef(0),o=re.useRef({generation:0,waveAngle:0.6,waveFreq:0.011,waveSpeed:0.9,twist:0.8,coupling:0.7,hueShift:0,spin:1}),s=re.useRef([0.6]),f=re.useRef(0),h=re.useRef(new Float32Array(13)),m=re.useRef(null);if(!m.current)m.current=nv();let p=re.useRef(null);if(!p.current)p.current=qm();let g=re.useRef(0),C=re.useRef({cols:0,rows:0,sin:new Float32Array(0),cos:new Float32Array(0),learn:new Float32Array(0),count:new Float32Array(0)});return re.useEffect(()=>{let k=e.current;if(!k)return;let S=k.getContext("2d");if(!S)return;let c=0;l.current=performance.now(),r.current=0;let a=()=>{let{innerWidth:y,innerHeight:N}=window;k.width=y,k.height=N,n.current=rv(y,N);let T=ns().map(()=>[]);n.current.forEach((z,_)=>{if(z.cluster>0)T[z.cluster-1].push(_)}),t.current=T,S.fillStyle="#000",S.fillRect(0,0,y,N)};a(),window.addEventListener("resize",a);let d=(y)=>{let{width:N,height:T}=k,z=(y-l.current)/1000,_=z,X=22,M=z%22,O=p.current,yu=m.current;if(M<f.current)O.pending=!0;f.current=M;let bn;if(M<1)bn=0;else if(M<9)bn=td((M-1)/8);else if(M<20)bn=1;else bn=1-td((M-20)/2);if(M>=22)r.current=z;let b=N/2,J=T*0.52,Fn=Math.min(N*0.36,430),qe=Math.min(T*0.33,300);S.fillStyle="rgba(0,0,0,0.20)",S.fillRect(0,0,N,T),S.beginPath();for(let v=0;v<=180;v++){let E=v/180*Math.PI*2-Math.PI,L=ts(E),I=b+Math.cos(E)*L*Fn,j=J+Math.sin(E)*L*qe;if(v===0)S.moveTo(I,j);else S.lineTo(I,j)}S.closePath(),S.strokeStyle="rgba(255,255,255,0.10)",S.lineWidth=1,S.stroke(),S.beginPath();for(let v=J-qe*0.88;v<=J+qe*0.88;v+=8){let E=b+Math.sin(v*0.022)*7;if(v===J-qe*0.88)S.moveTo(E,v);else S.lineTo(E,v)}S.strokeStyle="rgba(0,0,0,0.55)",S.lineWidth=7,S.stroke();let be=Math.max(0,Math.min(0.05,z-i.current));i.current=z;let Ht=_%2,et=Math.exp(-Ht*4.2)+0.38*Math.exp(-Math.max(0,Ht-0.22)*9),ud=1+0.22*et;g.current+=1;let gu=g.current,id=(v)=>{if(v===14)return O.threat*25;if(v===13)return(1-O.health)*15+(1-O.health)*10;if(v===12)return(1-O.health)*15;if(v===21&&O.pending)return 40;if(v===8)return(1-O.score)*10;if(v===6&&O.veto)return 20;return 0},ls=yu.map((v)=>({e:v,score:v.priority+(O.plan.includes(v.kind)?18:0)+(v.core===12?6:0)+(v.core===11&&v.kind===14?12:0)+id(v.kind)+Math.min(40,(gu-v.lastRun)*0.8)}));ls.sort((v,E)=>E.score-v.score);let od=ls.slice(0,Math.max(1,Math.min(32,O.budget))),us={t:_,dt:be,beat:et,frame:gu,particles:n.current,pattern:o.current,history:s.current,shared:O,setPattern:(v)=>{o.current=v,us.pattern=v}};for(let{e:v}of od){let E=performance.now();try{v.lastOutput=v.run(us)}catch{v.lastOutput=0}v.totalMs+=performance.now()-E,v.calls+=1,v.lastRun=gu}O.prevSpread=O.spread;let ee=o.current,is=0,os=0,ss=0,as=0,wu=0,fs=0;for(let v=0;v<13;v++)is+=O.adaptAngle[v],os+=O.adaptTwist[v],ss+=O.adaptCoupling[v],as+=O.weights[v],wu+=O.reasoned[v],fs+=O.syncOffset[v];let sd=fs/13;if(ee.waveAngle+=be*0.045*ee.spin+is/13*be*0.5,ee.hueShift=(ee.hueShift+be*1.1+as/13*be*2)%360,ee.twist=de(ee.twist+os/13*be*0.2,-1.7,1.7),ee.coupling=de(ee.coupling+ss/13*be*0.1,0.35,1.45),wu>0)ee.waveFreq=de(wu/13,0.004,0.023);ee.waveSpeed=de(0.9+O.decision*0.1-O.threat*0.2,0.35,1.9);let cs=Math.cos(ee.waveAngle),ds=Math.sin(ee.waveAngle),ps=_*ee.waveSpeed,Su=1-Math.exp(-ee.coupling*be),ad=O.veto?0.55:1-O.threat*0.25,nt=n.current,ku=ns(),fd=ku.map((v)=>{let E=_*v.speed+v.phase,L=b+Math.cos(E)*Fn*v.orbitR,I=J+Math.sin(E*1.15)*qe*v.orbitR,j=1;if(v.behavior==="wave")I+=Math.sin(_*2+v.phase)*18;else if(v.behavior==="marquee")L=b+Math.sin(_*0.5+v.phase)*Fn*0.52;else if(v.behavior==="float")I+=Math.sin(_*0.8+v.phase)*12;else if(v.behavior==="pulse")j=1+0.28*et;else if(v.behavior==="ecg")L+=Math.exp(-Ht*6)*24;else if(v.behavior==="bounce")I-=Math.abs(Math.sin(_*3.2+v.phase))*22;else if(v.behavior==="sentinel")L+=Math.cos(_*0.4+v.phase)*10,I+=Math.sin(_*0.4+v.phase)*10;else if(v.behavior==="dance")L+=Math.cos(_*1.4+v.phase)*20,I+=Math.sin(_*2.1+v.phase)*16;else if(v.behavior==="battle")L+=Math.cos(_*2.4+v.phase)*26,I+=Math.sin(_*2.4+v.phase)*22;else if(v.behavior==="flicker")I+=Math.sin(_*1.1+v.phase)*10+(Math.random()-0.5)*3;else if(v.behavior==="jump")I-=Math.max(0,Math.sin(_*4+v.phase))*26;else if(v.behavior==="alert")j=1+0.22*Math.exp(-Ht*5);return{x:L,y:I,scale:j}}),tt=28,_e=Math.max(1,Math.ceil(N/tt)),Re=Math.max(1,Math.ceil(T/tt)),Z=C.current;if(Z.cols!==_e||Z.rows!==Re)Z.cols=_e,Z.rows=Re,Z.sin=new Float32Array(_e*Re),Z.cos=new Float32Array(_e*Re),Z.learn=new Float32Array(_e*Re),Z.count=new Float32Array(_e*Re);else Z.sin.fill(0),Z.cos.fill(0),Z.learn.fill(0),Z.count.fill(0);for(let v=0;v<nt.length;v++){let E=nt[v],L=Math.floor(E.x/tt),I=Math.floor(E.y/tt);if(L<0)L=0;else if(L>=_e)L=_e-1;if(I<0)I=0;else if(I>=Re)I=Re-1;let j=I*_e+L,K=E.phase+E.sync;Z.sin[j]+=Math.sin(K),Z.cos[j]+=Math.cos(K),Z.learn[j]+=E.learn,Z.count[j]+=1}let Wr=h.current,Eu=[0,0,0,0,0,0,0,0,0,0,0,0,0];for(let v=0;v<13;v++)Eu[v]=Wr[v];for(let v=0;v<13;v++){let E=Eu[(v+12)%13],L=Eu[(v+1)%13],I=(E+L)*0.5+Math.sin(_*0.32+v*0.9+ee.waveAngle)*22;Wr[v]+=(I-Wr[v])*Su*0.35}S.globalCompositeOperation="lighter";for(let v=0;v<nt.length;v++){let E=nt[v],L=Math.floor(E.x/tt),I=Math.floor(E.y/tt);if(L<0)L=0;else if(L>=_e)L=_e-1;if(I<0)I=0;else if(I>=Re)I=Re-1;let j=0,K=0,ye=0,Le=0;for(let Ce=-1;Ce<=1;Ce++){let Bt=I+Ce;if(Bt<0||Bt>=Re)continue;for(let zu=-1;zu<=1;zu++){let Tu=L+zu;if(Tu<0||Tu>=_e)continue;let Kr=Bt*_e+Tu;j+=Z.sin[Kr],K+=Z.cos[Kr],ye+=Z.learn[Kr],Le+=Z.count[Kr]}}if(Le>0){let Ce=ye/Le;E.learn+=(Ce-E.learn)*Su*0.55;let Bt=Math.atan2(j,K);E.sync+=$t(Bt,E.phase+E.sync)*Su*0.55}let On=(E.layer-6)*4.5*(1-bn),Br=(E.layer-6)*2.8*(1-bn),rt,lt;if(E.cluster>0){let Ce=fd[E.cluster-1];rt=Ce.x+E.tx*Ce.scale+On,lt=Ce.y+E.ty*Ce.scale+Br}else rt=E.tx+On,lt=E.ty+Br;let Ar=rt-b,Wt=lt-J,Qt=Math.atan2(Wt,Ar),ut=(Math.sin((Ar*cs+Wt*ds)*ee.waveFreq*6+ps+ee.twist*Qt)*0.72+Math.sin(ps*0.6+Qt*2+E.learn)*0.28)*ad;E.learn=de(E.learn+ut*0.0016,-1,1);let Pu=ut*0.75+E.learn*0.5,Dn=Math.floor((Pu+1.25)/2.5*4);if(Dn<0)Dn=0;else if(Dn>3)Dn=3;E.band=Dn;let vs=_*E.speed+E.phase+E.sync+sd,cd=Math.cos(vs)*E.orbit+Math.sin(_*0.37+E.drift)*1.4+cs*ut*3.4,dd=Math.sin(vs*1.25+E.phase)*E.orbit*0.7+Math.cos(_*0.29+E.drift)*1.4+ds*ut*3.4,it=rt+cd,ot=lt+dd,pd=(it-b)/Fn,md=(ot-J)/qe;if(Math.hypot(pd,md)>0.78&&!hu(it,ot,b,J,Fn,qe)){for(let Ce=0;Ce<8;Ce++)if(it=b+(it-b)*0.9,ot=J+(ot-J)*0.9,hu(it,ot,b,J,Fn,qe))break}E.x+=(it-E.x)*0.055,E.y+=(ot-E.y)*0.055}let ms=62+26*et;for(let v=0;v<4;v++)for(let E=0;E<13;E++){let L=(E*27.692307692307693+_*9+ee.hueShift+Wr[E]+(v-1.5)*22)%360;S.fillStyle=`hsl(${L<0?L+360:L}, 100%, ${ms}%)`;let I=Ym[E],j=I+vu[E];for(let K=I;K<j;K++){let ye=nt[K];if(ye.band===v&&ye.cluster===0)S.fillRect(ye.x,ye.y,mu,mu)}}for(let v=0;v<4;v++)for(let E=0;E<ku.length;E++){let L=ku[E];if(L.behavior==="flicker"&&Math.sin(_*9+E*2.1)<-0.55)continue;let j=(L.hue+_*9+(v-1.5)*14)%360;S.fillStyle=`hsl(${j<0?j+360:j}, 100%, ${ms}%)`;let K=t.current[E]||[];for(let ye=0;ye<K.length;ye++){let Le=nt[K[ye]];if(Le.band===v)S.fillRect(Le.x,Le.y,mu,mu)}}S.globalCompositeOperation="source-over";let _u=30*ud,Qr=S.createRadialGradient(b,J,0,b,J,_u*3.2);Qr.addColorStop(0,"rgba(0,255,136,1)"),Qr.addColorStop(0.28,"rgba(0,255,136,0.55)"),Qr.addColorStop(1,"rgba(0,255,136,0)"),S.fillStyle=Qr,S.beginPath(),S.arc(b,J,_u*3.2,0,Math.PI*2),S.fill(),S.fillStyle="#00ff88",S.beginPath(),S.arc(b,J,_u*0.52,0,Math.PI*2),S.fill();let Cu=nd.map((v,E)=>{u.current[E]+=v.speed*be*(1+0.55*et);let L=u.current[E],I=Fn*v.orbitRx,j=qe*v.orbitRy,K=Math.cos(L)*I,ye=Math.sin(L)*j,Le=Math.cos(v.tilt),On=Math.sin(v.tilt),Br=K*Le-ye*On,rt=K*On+ye*Le,lt=b+Br,Ar=J+rt,Wt=-Math.sin(L)*I,Qt=Math.cos(L)*j,ut=Wt*Le-Qt*On,Pu=Wt*On+Qt*Le,Dn=Math.atan2(Pu,ut)+(v.speed<0?Math.PI:0);return{bee:v,angle:L,bx:lt,by:Ar,heading:Dn}});S.save(),S.globalCompositeOperation="lighter",S.lineWidth=0.6;for(let{bx:v,by:E}of Cu)S.beginPath(),S.moveTo(b,J),S.lineTo(v,E),S.strokeStyle=`rgba(0,255,136,${0.035+0.11*et})`,S.stroke();let Nu=1-Math.exp(-Ht*2.8);for(let{bx:v,by:E}of Cu){let L=b+(v-b)*Nu,I=J+(E-J)*Nu,j=Math.max(0,1-Nu),K=S.createRadialGradient(L,I,0,L,I,9);K.addColorStop(0,`rgba(0,255,136,${0.95*j})`),K.addColorStop(1,"rgba(0,255,136,0)"),S.fillStyle=K,S.beginPath(),S.arc(L,I,9,0,Math.PI*2),S.fill()}S.restore();for(let{bee:v,angle:E,bx:L,by:I,heading:j}of Cu){let K=0.72+0.28*Math.sin(E);S.globalAlpha=K,lv(S,L,I,j,v,_),S.globalAlpha=1}c=requestAnimationFrame(d)};return c=requestAnimationFrame(d),()=>{cancelAnimationFrame(c),window.removeEventListener("resize",a)}},[]),qn("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"},className:"relative h-[100dvh] w-full overflow-x-clip bg-black",children:qn("canvas",{ref:e,className:"absolute inset-0 block h-full w-full"})})}ld.createRoot(document.getElementById("root")).render(qn(rd.default.StrictMode,{children:qn(rs,{})}));
</script>
  <script data-metaai-external-links="1">(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){if(navigator.userActivation&&navigator.userActivation.isActive)parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>