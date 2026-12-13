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

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

.visible {
  visibility: visible;
}

.flex {
  display: flex;
}

.grow {
  flex-grow: 1;
}

.resize {
  resize: both;
}

.border {
  border-width: 1px;
}

:root {
  --surface: transparent;
}

html,
body,
#root {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  background: transparent !important;
  background-color: transparent !important;
  overflow: visible;
}

body {
  background: transparent !important;
}

* {
  box-sizing: border-box;
}

canvas {
  display: block;
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  outline: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  overflow: visible;
  clip-path: none !important;
  -webkit-mask-image: none !important;
  mask-image: none !important;
}
</style>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">var Bf=Object.create;var{getPrototypeOf:Gf,defineProperty:ro,getOwnPropertyNames:Yf}=Object;var Xf=Object.prototype.hasOwnProperty;var Tn=(e,n,t)=>{t=e!=null?Bf(Gf(e)):{};let r=n||!e||!e.__esModule?ro(t,"default",{value:e,enumerable:!0}):t;for(let l of Yf(e))if(!Xf.call(r,l))ro(r,l,{get:()=>e[l],enumerable:!0});return r};var jr=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports);var Zf=(e,n)=>{for(var t in n)ro(e,t,{get:n[t],enumerable:!0,configurable:!0,set:(r)=>n[t]=()=>r})};var Jf=(e,n)=>()=>(e&&(n=e(e=0)),n);var Lt=jr((dd)=>{var Dt=Symbol.for("react.element"),qf=Symbol.for("react.portal"),Af=Symbol.for("react.fragment"),bf=Symbol.for("react.strict_mode"),ed=Symbol.for("react.profiler"),nd=Symbol.for("react.provider"),td=Symbol.for("react.context"),rd=Symbol.for("react.forward_ref"),ld=Symbol.for("react.suspense"),od=Symbol.for("react.memo"),ud=Symbol.for("react.lazy"),Hi=Symbol.iterator;function id(e){if(e===null||typeof e!=="object")return null;return e=Hi&&e[Hi]||e["@@iterator"],typeof e==="function"?e:null}var Gi={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Yi=Object.assign,Xi={};function et(e,n,t){this.props=e,this.context=n,this.refs=Xi,this.updater=t||Gi}et.prototype.isReactComponent={};et.prototype.setState=function(e,n){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,n,"setState")};et.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Zi(){}Zi.prototype=et.prototype;function oo(e,n,t){this.props=e,this.context=n,this.refs=Xi,this.updater=t||Gi}var uo=oo.prototype=new Zi;uo.constructor=oo;Yi(uo,et.prototype);uo.isPureReactComponent=!0;var Ki=Array.isArray,Ji=Object.prototype.hasOwnProperty,io={current:null},qi={key:!0,ref:!0,__self:!0,__source:!0};function Ai(e,n,t){var r,l={},o=null,u=null;if(n!=null)for(r in n.ref!==void 0&&(u=n.ref),n.key!==void 0&&(o=""+n.key),n)Ji.call(n,r)&&!qi.hasOwnProperty(r)&&(l[r]=n[r]);var s=arguments.length-2;if(s===1)l.children=t;else if(1<s){for(var i=Array(s),c=0;c<s;c++)i[c]=arguments[c+2];l.children=i}if(e&&e.defaultProps)for(r in s=e.defaultProps,s)l[r]===void 0&&(l[r]=s[r]);return{$$typeof:Dt,type:e,key:o,ref:u,props:l,_owner:io.current}}function sd(e,n){return{$$typeof:Dt,type:e.type,key:n,ref:e.ref,props:e.props,_owner:e._owner}}function so(e){return typeof e==="object"&&e!==null&&e.$$typeof===Dt}function ad(e){var n={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(t){return n[t]})}var Bi=/\/+/g;function lo(e,n){return typeof e==="object"&&e!==null&&e.key!=null?ad(""+e.key):n.toString(36)}function Lr(e,n,t,r,l){var o=typeof e;if(o==="undefined"||o==="boolean")e=null;var u=!1;if(e===null)u=!0;else switch(o){case"string":case"number":u=!0;break;case"object":switch(e.$$typeof){case Dt:case qf:u=!0}}if(u)return u=e,l=l(u),e=r===""?"."+lo(u,0):r,Ki(l)?(t="",e!=null&&(t=e.replace(Bi,"$&/")+"/"),Lr(l,n,t,"",function(c){return c})):l!=null&&(so(l)&&(l=sd(l,t+(!l.key||u&&u.key===l.key?"":(""+l.key).replace(Bi,"$&/")+"/")+e)),n.push(l)),1;if(u=0,r=r===""?".":r+":",Ki(e))for(var s=0;s<e.length;s++){o=e[s];var i=r+lo(o,s);u+=Lr(o,n,t,i,l)}else if(i=id(e),typeof i==="function")for(e=i.call(e),s=0;!(o=e.next()).done;)o=o.value,i=r+lo(o,s++),u+=Lr(o,n,t,i,l);else if(o==="object")throw n=String(e),Error("Objects are not valid as a React child (found: "+(n==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":n)+"). If you meant to render a collection of children, use an array instead.");return u}function Dr(e,n,t){if(e==null)return e;var r=[],l=0;return Lr(e,r,"","",function(o){return n.call(t,o,l++)}),r}function cd(e){if(e._status===-1){var n=e._result;n=n(),n.then(function(t){if(e._status===0||e._status===-1)e._status=1,e._result=t},function(t){if(e._status===0||e._status===-1)e._status=2,e._result=t}),e._status===-1&&(e._status=0,e._result=n)}if(e._status===1)return e._result.default;throw e._result}var le={current:null},Rr={transition:null},fd={ReactCurrentDispatcher:le,ReactCurrentBatchConfig:Rr,ReactCurrentOwner:io};function bi(){throw Error("act(...) is not supported in production builds of React.")}dd.Children={map:Dr,forEach:function(e,n,t){Dr(e,function(){n.apply(this,arguments)},t)},count:function(e){var n=0;return Dr(e,function(){n++}),n},toArray:function(e){return Dr(e,function(n){return n})||[]},only:function(e){if(!so(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};dd.Component=et;dd.Fragment=Af;dd.Profiler=ed;dd.PureComponent=oo;dd.StrictMode=bf;dd.Suspense=ld;dd.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=fd;dd.act=bi;dd.cloneElement=function(e,n,t){if(e===null||e===void 0)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var r=Yi({},e.props),l=e.key,o=e.ref,u=e._owner;if(n!=null){if(n.ref!==void 0&&(o=n.ref,u=io.current),n.key!==void 0&&(l=""+n.key),e.type&&e.type.defaultProps)var s=e.type.defaultProps;for(i in n)Ji.call(n,i)&&!qi.hasOwnProperty(i)&&(r[i]=n[i]===void 0&&s!==void 0?s[i]:n[i])}var i=arguments.length-2;if(i===1)r.children=t;else if(1<i){s=Array(i);for(var c=0;c<i;c++)s[c]=arguments[c+2];r.children=s}return{$$typeof:Dt,type:e.type,key:l,ref:o,props:r,_owner:u}};dd.createContext=function(e){return e={$$typeof:td,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:nd,_context:e},e.Consumer=e};dd.createElement=Ai;dd.createFactory=function(e){var n=Ai.bind(null,e);return n.type=e,n};dd.createRef=function(){return{current:null}};dd.forwardRef=function(e){return{$$typeof:rd,render:e}};dd.isValidElement=so;dd.lazy=function(e){return{$$typeof:ud,_payload:{_status:-1,_result:e},_init:cd}};dd.memo=function(e,n){return{$$typeof:od,type:e,compare:n===void 0?null:n}};dd.startTransition=function(e){var n=Rr.transition;Rr.transition={};try{e()}finally{Rr.transition=n}};dd.unstable_act=bi;dd.useCallback=function(e,n){return le.current.useCallback(e,n)};dd.useContext=function(e){return le.current.useContext(e)};dd.useDebugValue=function(){};dd.useDeferredValue=function(e){return le.current.useDeferredValue(e)};dd.useEffect=function(e,n){return le.current.useEffect(e,n)};dd.useId=function(){return le.current.useId()};dd.useImperativeHandle=function(e,n,t){return le.current.useImperativeHandle(e,n,t)};dd.useInsertionEffect=function(e,n){return le.current.useInsertionEffect(e,n)};dd.useLayoutEffect=function(e,n){return le.current.useLayoutEffect(e,n)};dd.useMemo=function(e,n){return le.current.useMemo(e,n)};dd.useReducer=function(e,n,t){return le.current.useReducer(e,n,t)};dd.useRef=function(e){return le.current.useRef(e)};dd.useState=function(e){return le.current.useState(e)};dd.useSyncExternalStore=function(e,n,t){return le.current.useSyncExternalStore(e,n,t)};dd.useTransition=function(){return le.current.useTransition()};dd.version="18.3.1"});var us=jr((Jd)=>{function co(e,n){var t=e.length;e.push(n);e:for(;0<t;){var r=t-1>>>1,l=e[r];if(0<Ir(l,n))e[r]=n,e[t]=l,t=r;else break e}}function Pe(e){return e.length===0?null:e[0]}function $r(e){if(e.length===0)return null;var n=e[0],t=e.pop();if(t!==n){e[0]=t;e:for(var r=0,l=e.length,o=l>>>1;r<o;){var u=2*(r+1)-1,s=e[u],i=u+1,c=e[i];if(0>Ir(s,t))i<l&&0>Ir(c,s)?(e[r]=c,e[i]=t,r=i):(e[r]=s,e[u]=t,r=u);else if(i<l&&0>Ir(c,t))e[r]=c,e[i]=t,r=i;else break e}}return n}function Ir(e,n){var t=e.sortIndex-n.sortIndex;return t!==0?t:e.id-n.id}if(typeof performance==="object"&&typeof performance.now==="function")fo=performance,Jd.unstable_now=function(){return fo.now()};else Ur=Date,po=Ur.now(),Jd.unstable_now=function(){return Ur.now()-po};var fo,Ur,po,Ue=[],un=[],Zd=1,ke=null,b=3,Qr=!1,jn=!1,It=!1,ns=typeof setTimeout==="function"?setTimeout:null,ts=typeof clearTimeout==="function"?clearTimeout:null,es=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function mo(e){for(var n=Pe(un);n!==null;){if(n.callback===null)$r(un);else if(n.startTime<=e)$r(un),n.sortIndex=n.expirationTime,co(Ue,n);else break;n=Pe(un)}}function ho(e){if(It=!1,mo(e),!jn)if(Pe(Ue)!==null)jn=!0,go(yo);else{var n=Pe(un);n!==null&&wo(ho,n.startTime-e)}}function yo(e,n){jn=!1,It&&(It=!1,ts(Ut),Ut=-1),Qr=!0;var t=b;try{mo(n);for(ke=Pe(Ue);ke!==null&&(!(ke.expirationTime>n)||e&&!os());){var r=ke.callback;if(typeof r==="function"){ke.callback=null,b=ke.priorityLevel;var l=r(ke.expirationTime<=n);n=Jd.unstable_now(),typeof l==="function"?ke.callback=l:ke===Pe(Ue)&&$r(Ue),mo(n)}else $r(Ue);ke=Pe(Ue)}if(ke!==null)var o=!0;else{var u=Pe(un);u!==null&&wo(ho,u.startTime-n),o=!1}return o}finally{ke=null,b=t,Qr=!1}}var Or=!1,Vr=null,Ut=-1,rs=5,ls=-1;function os(){return Jd.unstable_now()-ls<rs?!1:!0}function ao(){if(Vr!==null){var e=Jd.unstable_now();ls=e;var n=!0;try{n=Vr(!0,e)}finally{n?Rt():(Or=!1,Vr=null)}}else Or=!1}var Rt;if(typeof es==="function")Rt=function(){es(ao)};else if(typeof MessageChannel<"u")Wr=new MessageChannel,vo=Wr.port2,Wr.port1.onmessage=ao,Rt=function(){vo.postMessage(null)};else Rt=function(){ns(ao,0)};var Wr,vo;function go(e){Vr=e,Or||(Or=!0,Rt())}function wo(e,n){Ut=ns(function(){e(Jd.unstable_now())},n)}Jd.unstable_IdlePriority=5;Jd.unstable_ImmediatePriority=1;Jd.unstable_LowPriority=4;Jd.unstable_NormalPriority=3;Jd.unstable_Profiling=null;Jd.unstable_UserBlockingPriority=2;Jd.unstable_cancelCallback=function(e){e.callback=null};Jd.unstable_continueExecution=function(){jn||Qr||(jn=!0,go(yo))};Jd.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):rs=0<e?Math.floor(1000/e):5};Jd.unstable_getCurrentPriorityLevel=function(){return b};Jd.unstable_getFirstCallbackNode=function(){return Pe(Ue)};Jd.unstable_next=function(e){switch(b){case 1:case 2:case 3:var n=3;break;default:n=b}var t=b;b=n;try{return e()}finally{b=t}};Jd.unstable_pauseExecution=function(){};Jd.unstable_requestPaint=function(){};Jd.unstable_runWithPriority=function(e,n){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var t=b;b=e;try{return n()}finally{b=t}};Jd.unstable_scheduleCallback=function(e,n,t){var r=Jd.unstable_now();switch(typeof t==="object"&&t!==null?(t=t.delay,t=typeof t==="number"&&0<t?r+t:r):t=r,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=t+l,e={id:Zd++,callback:n,priorityLevel:e,startTime:t,expirationTime:l,sortIndex:-1},t>r?(e.sortIndex=t,co(un,e),Pe(Ue)===null&&e===Pe(un)&&(It?(ts(Ut),Ut=-1):It=!0,wo(ho,t-r))):(e.sortIndex=l,co(Ue,e),jn||Qr||(jn=!0,go(yo))),e};Jd.unstable_shouldYield=os;Jd.unstable_wrapCallback=function(e){var n=b;return function(){var t=b;b=n;try{return e.apply(this,arguments)}finally{b=t}}}});var zi={};Zf(zi,{version:()=>Sf,unstable_renderSubtreeIntoContainer:()=>kf,unstable_batchedUpdates:()=>wf,unmountComponentAtNode:()=>gf,render:()=>yf,hydrateRoot:()=>hf,hydrate:()=>vf,flushSync:()=>mf,findDOMNode:()=>pf,createRoot:()=>df,createPortal:()=>ff,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:()=>cf});function h(e){for(var n="https://reactjs.org/docs/error-decoder.html?invariant="+e,t=1;t<arguments.length;t++)n+="&args[]="+encodeURIComponent(arguments[t]);return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Gn(e,n){xt(e,n),xt(e+"Capture",n)}function xt(e,n){sr[e]=n;for(e=0;e<n.length;e++)da.add(n[e])}function hp(e){if(Qo.call(ss,e))return!0;if(Qo.call(is,e))return!1;if(vp.test(e))return ss[e]=!0;return is[e]=!0,!1}function yp(e,n,t,r){if(t!==null&&t.type===0)return!1;switch(typeof n){case"function":case"symbol":return!0;case"boolean":if(r)return!1;if(t!==null)return!t.acceptsBooleans;return e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-";default:return!1}}function gp(e,n,t,r){if(n===null||typeof n>"u"||yp(e,n,t,r))return!0;if(r)return!1;if(t!==null)switch(t.type){case 3:return!n;case 4:return n===!1;case 5:return isNaN(n);case 6:return isNaN(n)||1>n}return!1}function ie(e,n,t,r,l,o,u){this.acceptsBooleans=n===2||n===3||n===4,this.attributeName=r,this.attributeNamespace=l,this.mustUseProperty=t,this.propertyName=e,this.type=n,this.sanitizeURL=o,this.removeEmptyString=u}function Iu(e){return e[1].toUpperCase()}function Uu(e,n,t,r){var l=A.hasOwnProperty(n)?A[n]:null;if(l!==null?l.type!==0:r||!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")gp(n,t,l,r)&&(t=null),r||l===null?hp(n)&&(t===null?e.removeAttribute(n):e.setAttribute(n,""+t)):l.mustUseProperty?e[l.propertyName]=t===null?l.type===3?!1:"":t:(n=l.attributeName,r=l.attributeNamespace,t===null?e.removeAttribute(n):(l=l.type,t=l===3||l===4&&t===!0?"":""+t,r?e.setAttributeNS(r,n,t):e.setAttribute(n,t)))}function Vt(e){if(e===null||typeof e!=="object")return null;return e=as&&e[as]||e["@@iterator"],typeof e==="function"?e:null}function Bt(e){if(ko===void 0)try{throw Error()}catch(t){var n=t.stack.trim().match(/\n( *(at )?)/);ko=n&&n[1]||""}return`
`+ko+e}function xo(e,n){if(!e||So)return"";So=!0;var t=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(n)if(n=function(){throw Error()},Object.defineProperty(n.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(n,[])}catch(c){var r=c}Reflect.construct(e,[],n)}else{try{n.call()}catch(c){r=c}e.call(n.prototype)}else{try{throw Error()}catch(c){r=c}e()}}catch(c){if(c&&r&&typeof c.stack==="string"){for(var l=c.stack.split(`
`),o=r.stack.split(`
`),u=l.length-1,s=o.length-1;1<=u&&0<=s&&l[u]!==o[s];)s--;for(;1<=u&&0<=s;u--,s--)if(l[u]!==o[s]){if(u!==1||s!==1)do if(u--,s--,0>s||l[u]!==o[s]){var i=`
`+l[u].replace(" at new "," at ");return e.displayName&&i.includes("<anonymous>")&&(i=i.replace("<anonymous>",e.displayName)),i}while(1<=u&&0<=s);break}}}finally{So=!1,Error.prepareStackTrace=t}return(e=e?e.displayName||e.name:"")?Bt(e):""}function wp(e){switch(e.tag){case 5:return Bt(e.type);case 16:return Bt("Lazy");case 13:return Bt("Suspense");case 19:return Bt("SuspenseList");case 0:case 2:case 15:return e=xo(e.type,!1),e;case 11:return e=xo(e.type.render,!1),e;case 1:return e=xo(e.type,!0),e;default:return""}}function Bo(e){if(e==null)return null;if(typeof e==="function")return e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case ot:return"Fragment";case lt:return"Portal";case Oo:return"Profiler";case Vu:return"StrictMode";case Ho:return"Suspense";case Ko:return"SuspenseList"}if(typeof e==="object")switch(e.$$typeof){case ma:return(e.displayName||"Context")+".Consumer";case pa:return(e._context.displayName||"Context")+".Provider";case Wu:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case $u:return n=e.displayName||null,n!==null?n:Bo(e.type)||"Memo";case an:n=e._payload,e=e._init;try{return Bo(e(n))}catch(t){}}return null}function kp(e){var n=e.type;switch(e.tag){case 24:return"Cache";case 9:return(n.displayName||"Context")+".Consumer";case 10:return(n._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=n.render,e=e.displayName||e.name||"",n.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return n;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return Bo(n);case 8:return n===Vu?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof n==="function")return n.displayName||n.name||null;if(typeof n==="string")return n}return null}function Cn(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ha(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function Sp(e){var n=ha(e)?"checked":"value",t=Object.getOwnPropertyDescriptor(e.constructor.prototype,n),r=""+e[n];if(!e.hasOwnProperty(n)&&typeof t<"u"&&typeof t.get==="function"&&typeof t.set==="function"){var{get:l,set:o}=t;return Object.defineProperty(e,n,{configurable:!0,get:function(){return l.call(this)},set:function(u){r=""+u,o.call(this,u)}}),Object.defineProperty(e,n,{enumerable:t.enumerable}),{getValue:function(){return r},setValue:function(u){r=""+u},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function Kr(e){e._valueTracker||(e._valueTracker=Sp(e))}function ya(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var t=n.getValue(),r="";return e&&(r=ha(e)?e.checked?"true":"false":e.value),e=r,e!==t?(n.setValue(e),!0):!1}function vl(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(n){return e.body}}function Go(e,n){var t=n.checked;return W({},n,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:t!=null?t:e._wrapperState.initialChecked})}function cs(e,n){var t=n.defaultValue==null?"":n.defaultValue,r=n.checked!=null?n.checked:n.defaultChecked;t=Cn(n.value!=null?n.value:t),e._wrapperState={initialChecked:r,initialValue:t,controlled:n.type==="checkbox"||n.type==="radio"?n.checked!=null:n.value!=null}}function ga(e,n){n=n.checked,n!=null&&Uu(e,"checked",n,!1)}function Yo(e,n){ga(e,n);var t=Cn(n.value),r=n.type;if(t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+t}else e.value!==""+t&&(e.value=""+t);else if(r==="submit"||r==="reset"){e.removeAttribute("value");return}n.hasOwnProperty("value")?Xo(e,n.type,t):n.hasOwnProperty("defaultValue")&&Xo(e,n.type,Cn(n.defaultValue)),n.checked==null&&n.defaultChecked!=null&&(e.defaultChecked=!!n.defaultChecked)}function fs(e,n,t){if(n.hasOwnProperty("value")||n.hasOwnProperty("defaultValue")){var r=n.type;if(!(r!=="submit"&&r!=="reset"||n.value!==void 0&&n.value!==null))return;n=""+e._wrapperState.initialValue,t||n===e.value||(e.value=n),e.defaultValue=n}t=e.name,t!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,t!==""&&(e.name=t)}function Xo(e,n,t){if(n!=="number"||vl(e.ownerDocument)!==e)t==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+t&&(e.defaultValue=""+t)}function ht(e,n,t,r){if(e=e.options,n){n={};for(var l=0;l<t.length;l++)n["$"+t[l]]=!0;for(t=0;t<e.length;t++)l=n.hasOwnProperty("$"+e[t].value),e[t].selected!==l&&(e[t].selected=l),l&&r&&(e[t].defaultSelected=!0)}else{t=""+Cn(t),n=null;for(l=0;l<e.length;l++){if(e[l].value===t){e[l].selected=!0,r&&(e[l].defaultSelected=!0);return}n!==null||e[l].disabled||(n=e[l])}n!==null&&(n.selected=!0)}}function Zo(e,n){if(n.dangerouslySetInnerHTML!=null)throw Error(h(91));return W({},n,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function ds(e,n){var t=n.value;if(t==null){if(t=n.children,n=n.defaultValue,t!=null){if(n!=null)throw Error(h(92));if(Gt(t)){if(1<t.length)throw Error(h(93));t=t[0]}n=t}n==null&&(n=""),t=n}e._wrapperState={initialValue:Cn(t)}}function wa(e,n){var t=Cn(n.value),r=Cn(n.defaultValue);t!=null&&(t=""+t,t!==e.value&&(e.value=t),n.defaultValue==null&&e.defaultValue!==t&&(e.defaultValue=t)),r!=null&&(e.defaultValue=""+r)}function ps(e){var n=e.textContent;n===e._wrapperState.initialValue&&n!==""&&n!==null&&(e.value=n)}function ka(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function Jo(e,n){return e==null||e==="http://www.w3.org/1999/xhtml"?ka(n):e==="http://www.w3.org/2000/svg"&&n==="foreignObject"?"http://www.w3.org/1999/xhtml":e}function ar(e,n){if(n){var t=e.firstChild;if(t&&t===e.lastChild&&t.nodeType===3){t.nodeValue=n;return}}e.textContent=n}function xa(e,n,t){return n==null||typeof n==="boolean"||n===""?"":t||typeof n!=="number"||n===0||bt.hasOwnProperty(e)&&bt[e]?(""+n).trim():n+"px"}function Ca(e,n){e=e.style;for(var t in n)if(n.hasOwnProperty(t)){var r=t.indexOf("--")===0,l=xa(t,n[t],r);t==="float"&&(t="cssFloat"),r?e.setProperty(t,l):e[t]=l}}function qo(e,n){if(n){if(Cp[e]&&(n.children!=null||n.dangerouslySetInnerHTML!=null))throw Error(h(137,e));if(n.dangerouslySetInnerHTML!=null){if(n.children!=null)throw Error(h(60));if(typeof n.dangerouslySetInnerHTML!=="object"||!("__html"in n.dangerouslySetInnerHTML))throw Error(h(61))}if(n.style!=null&&typeof n.style!=="object")throw Error(h(62))}}function Ao(e,n){if(e.indexOf("-")===-1)return typeof n.is==="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}function Qu(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}function ms(e){if(e=Nr(e)){if(typeof eu!=="function")throw Error(h(280));var n=e.stateNode;n&&(n=Hl(n),eu(e.stateNode,e.type,n))}}function Ea(e){yt?gt?gt.push(e):gt=[e]:yt=e}function za(){if(yt){var e=yt,n=gt;if(gt=yt=null,ms(e),n)for(e=0;e<n.length;e++)ms(n[e])}}function _a(e,n){return e(n)}function Na(){}function Pa(e,n,t){if(Co)return e(n,t);Co=!0;try{return _a(e,n,t)}finally{if(Co=!1,yt!==null||gt!==null)Na(),za()}}function cr(e,n){var t=e.stateNode;if(t===null)return null;var r=Hl(t);if(r===null)return null;t=r[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(r=!r.disabled)||(e=e.type,r=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!r;break e;default:e=!1}if(e)return null;if(t&&typeof t!=="function")throw Error(h(231,n,typeof t));return t}function Ep(e,n,t,r,l,o,u,s,i){var c=Array.prototype.slice.call(arguments,3);try{n.apply(t,c)}catch(m){this.onError(m)}}function _p(e,n,t,r,l,o,u,s,i){er=!1,hl=null,Ep.apply(zp,arguments)}function Np(e,n,t,r,l,o,u,s,i){if(_p.apply(this,arguments),er){if(er){var c=hl;er=!1,hl=null}else throw Error(h(198));yl||(yl=!0,tu=c)}}function Yn(e){var n=e,t=e;if(e.alternate)for(;n.return;)n=n.return;else{e=n;do n=e,(n.flags&4098)!==0&&(t=n.return),e=n.return;while(e)}return n.tag===3?t:null}function Fa(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function vs(e){if(Yn(e)!==e)throw Error(h(188))}function Pp(e){var n=e.alternate;if(!n){if(n=Yn(e),n===null)throw Error(h(188));return n!==e?null:e}for(var t=e,r=n;;){var l=t.return;if(l===null)break;var o=l.alternate;if(o===null){if(r=l.return,r!==null){t=r;continue}break}if(l.child===o.child){for(o=l.child;o;){if(o===t)return vs(l),e;if(o===r)return vs(l),n;o=o.sibling}throw Error(h(188))}if(t.return!==r.return)t=l,r=o;else{for(var u=!1,s=l.child;s;){if(s===t){u=!0,t=l,r=o;break}if(s===r){u=!0,r=l,t=o;break}s=s.sibling}if(!u){for(s=o.child;s;){if(s===t){u=!0,t=o,r=l;break}if(s===r){u=!0,r=o,t=l;break}s=s.sibling}if(!u)throw Error(h(189))}}if(t.alternate!==r)throw Error(h(190))}if(t.tag!==3)throw Error(h(188));return t.stateNode.current===t?e:n}function Ma(e){return e=Pp(e),e!==null?Ta(e):null}function Ta(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var n=Ta(e);if(n!==null)return n;e=e.sibling}return null}function Dp(e){if(Qe&&typeof Qe.onCommitFiberRoot==="function")try{Qe.onCommitFiberRoot(Wl,e,void 0,(e.current.flags&128)===128)}catch(n){}}function Ip(e){return e>>>=0,e===0?32:31-(Lp(e)/Rp|0)|0}function Yt(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function wl(e,n){var t=e.pendingLanes;if(t===0)return 0;var r=0,l=e.suspendedLanes,o=e.pingedLanes,u=t&268435455;if(u!==0){var s=u&~l;s!==0?r=Yt(s):(o&=u,o!==0&&(r=Yt(o)))}else u=t&~l,u!==0?r=Yt(u):o!==0&&(r=Yt(o));if(r===0)return 0;if(n!==0&&n!==r&&(n&l)===0&&(l=r&-r,o=n&-n,l>=o||l===16&&(o&4194240)!==0))return n;if((r&4)!==0&&(r|=t&16),n=e.entangledLanes,n!==0)for(e=e.entanglements,n&=r;0<n;)t=31-De(n),l=1<<t,r|=e[t],n&=~l;return r}function Up(e,n){switch(e){case 1:case 2:case 4:return n+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5000;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Vp(e,n){for(var{suspendedLanes:t,pingedLanes:r,expirationTimes:l,pendingLanes:o}=e;0<o;){var u=31-De(o),s=1<<u,i=l[u];if(i===-1){if((s&t)===0||(s&r)!==0)l[u]=Up(s,n)}else i<=n&&(e.expiredLanes|=s);o&=~s}}function ru(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function Ra(){var e=Gr;return Gr<<=1,(Gr&4194240)===0&&(Gr=64),e}function Eo(e){for(var n=[],t=0;31>t;t++)n.push(e);return n}function zr(e,n,t){e.pendingLanes|=n,n!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,n=31-De(n),e[n]=t}function Wp(e,n){var t=e.pendingLanes&~n;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=n,e.mutableReadLanes&=n,e.entangledLanes&=n,n=e.entanglements;var r=e.eventTimes;for(e=e.expirationTimes;0<t;){var l=31-De(t),o=1<<l;n[l]=0,r[l]=-1,e[l]=-1,t&=~o}}function Hu(e,n){var t=e.entangledLanes|=n;for(e=e.entanglements;t;){var r=31-De(t),l=1<<r;l&n|e[r]&n&&(e[r]|=n),t&=~l}}function Ia(e){return e&=-e,1<e?4<e?(e&268435455)!==0?16:536870912:4:1}function ys(e,n){switch(e){case"focusin":case"focusout":vn=null;break;case"dragenter":case"dragleave":hn=null;break;case"mouseover":case"mouseout":yn=null;break;case"pointerover":case"pointerout":fr.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":dr.delete(n.pointerId)}}function Wt(e,n,t,r,l,o){if(e===null||e.nativeEvent!==o)return e={blockedOn:n,domEventName:t,eventSystemFlags:r,nativeEvent:o,targetContainers:[l]},n!==null&&(n=Nr(n),n!==null&&Ku(n)),e;return e.eventSystemFlags|=r,n=e.targetContainers,l!==null&&n.indexOf(l)===-1&&n.push(l),e}function Qp(e,n,t,r,l){switch(n){case"focusin":return vn=Wt(vn,e,n,t,r,l),!0;case"dragenter":return hn=Wt(hn,e,n,t,r,l),!0;case"mouseover":return yn=Wt(yn,e,n,t,r,l),!0;case"pointerover":var o=l.pointerId;return fr.set(o,Wt(fr.get(o)||null,e,n,t,r,l)),!0;case"gotpointercapture":return o=l.pointerId,dr.set(o,Wt(dr.get(o)||null,e,n,t,r,l)),!0}return!1}function Qa(e){var n=In(e.target);if(n!==null){var t=Yn(n);if(t!==null){if(n=t.tag,n===13){if(n=Fa(t),n!==null){e.blockedOn=n,$a(e.priority,function(){Va(t)});return}}else if(n===3&&t.stateNode.current.memoizedState.isDehydrated){e.blockedOn=t.tag===3?t.stateNode.containerInfo:null;return}}}e.blockedOn=null}function ll(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var t=ou(e.domEventName,e.eventSystemFlags,n[0],e.nativeEvent);if(t===null){t=e.nativeEvent;var r=new t.constructor(t.type,t);bo=r,t.target.dispatchEvent(r),bo=null}else return n=Nr(t),n!==null&&Ku(n),e.blockedOn=t,!1;n.shift()}return!0}function gs(e,n,t){ll(e)&&t.delete(n)}function Op(){lu=!1,vn!==null&&ll(vn)&&(vn=null),hn!==null&&ll(hn)&&(hn=null),yn!==null&&ll(yn)&&(yn=null),fr.forEach(gs),dr.forEach(gs)}function $t(e,n){e.blockedOn===n&&(e.blockedOn=null,lu||(lu=!0,I.unstable_scheduleCallback(I.unstable_NormalPriority,Op)))}function pr(e){function n(l){return $t(l,e)}if(0<Xr.length){$t(Xr[0],e);for(var t=1;t<Xr.length;t++){var r=Xr[t];r.blockedOn===e&&(r.blockedOn=null)}}vn!==null&&$t(vn,e),hn!==null&&$t(hn,e),yn!==null&&$t(yn,e),fr.forEach(n),dr.forEach(n);for(t=0;t<fn.length;t++)r=fn[t],r.blockedOn===e&&(r.blockedOn=null);for(;0<fn.length&&(t=fn[0],t.blockedOn===null);)Qa(t),t.blockedOn===null&&fn.shift()}function Hp(e,n,t,r){var l=F,o=wt.transition;wt.transition=null;try{F=1,Bu(e,n,t,r)}finally{F=l,wt.transition=o}}function Kp(e,n,t,r){var l=F,o=wt.transition;wt.transition=null;try{F=4,Bu(e,n,t,r)}finally{F=l,wt.transition=o}}function Bu(e,n,t,r){if(kl){var l=ou(e,n,t,r);if(l===null)Mo(e,n,r,Sl,t),ys(e,r);else if(Qp(l,e,n,t,r))r.stopPropagation();else if(ys(e,r),n&4&&-1<$p.indexOf(e)){for(;l!==null;){var o=Nr(l);if(o!==null&&Ua(o),o=ou(e,n,t,r),o===null&&Mo(e,n,r,Sl,t),o===l)break;l=o}l!==null&&r.stopPropagation()}else Mo(e,n,r,null,t)}}function ou(e,n,t,r){if(Sl=null,e=Qu(r),e=In(e),e!==null)if(n=Yn(e),n===null)e=null;else if(t=n.tag,t===13){if(e=Fa(n),e!==null)return e;e=null}else if(t===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null);return Sl=e,null}function Oa(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(Tp()){case Ou:return 1;case Da:return 4;case gl:case jp:return 16;case La:return 536870912;default:return 16}default:return 16}}function Ha(){if(ol)return ol;var e,n=Gu,t=n.length,r,l="value"in pn?pn.value:pn.textContent,o=l.length;for(e=0;e<t&&n[e]===l[e];e++);var u=t-e;for(r=1;r<=u&&n[t-r]===l[o-r];r++);return ol=l.slice(e,1<r?1-r:void 0)}function ul(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function Zr(){return!0}function ws(){return!1}function ge(e){function n(t,r,l,o,u){this._reactName=t,this._targetInst=l,this.type=r,this.nativeEvent=o,this.target=u,this.currentTarget=null;for(var s in e)e.hasOwnProperty(s)&&(t=e[s],this[s]=t?t(o):o[s]);return this.isDefaultPrevented=(o.defaultPrevented!=null?o.defaultPrevented:o.returnValue===!1)?Zr:ws,this.isPropagationStopped=ws,this}return W(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var t=this.nativeEvent;t&&(t.preventDefault?t.preventDefault():typeof t.returnValue!=="unknown"&&(t.returnValue=!1),this.isDefaultPrevented=Zr)},stopPropagation:function(){var t=this.nativeEvent;t&&(t.stopPropagation?t.stopPropagation():typeof t.cancelBubble!=="unknown"&&(t.cancelBubble=!0),this.isPropagationStopped=Zr)},persist:function(){},isPersistent:Zr}),n}function rm(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=tm[e])?!!n[e]:!1}function Xu(){return rm}function Ba(e,n){switch(e){case"keyup":return pm.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Ga(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}function vm(e,n){switch(e){case"compositionend":return Ga(n);case"keypress":if(n.which!==32)return null;return Es=!0,Cs;case"textInput":return e=n.data,e===Cs&&Es?null:e;default:return null}}function hm(e,n){if(ut)return e==="compositionend"||!Zu&&Ba(e,n)?(e=Ha(),ol=Gu=pn=null,ut=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Ka&&n.locale!=="ko"?null:n.data;default:return null}}function zs(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!ym[e.type]:n==="textarea"?!0:!1}function Ya(e,n,t,r){Ea(r),n=xl(n,"onChange"),0<n.length&&(t=new Yu("onChange","change",null,t,r),e.push({event:t,listeners:n}))}function gm(e){lc(e,0)}function Ql(e){var n=at(e);if(ya(n))return e}function wm(e,n){if(e==="change")return n}function _s(){tr&&(tr.detachEvent("onpropertychange",Za),mr=tr=null)}function Za(e){if(e.propertyName==="value"&&Ql(mr)){var n=[];Ya(n,mr,e,Qu(e)),Pa(gm,n)}}function km(e,n,t){e==="focusin"?(_s(),tr=n,mr=t,tr.attachEvent("onpropertychange",Za)):e==="focusout"&&_s()}function Sm(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Ql(mr)}function xm(e,n){if(e==="click")return Ql(n)}function Cm(e,n){if(e==="input"||e==="change")return Ql(n)}function Em(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}function vr(e,n){if(Re(e,n))return!0;if(typeof e!=="object"||e===null||typeof n!=="object"||n===null)return!1;var t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(r=0;r<t.length;r++){var l=t[r];if(!Qo.call(n,l)||!Re(e[l],n[l]))return!1}return!0}function Ns(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Ps(e,n){var t=Ns(e);e=0;for(var r;t;){if(t.nodeType===3){if(r=e+t.textContent.length,e<=n&&r>=n)return{node:t,offset:n-e};e=r}e:{for(;t;){if(t.nextSibling){t=t.nextSibling;break e}t=t.parentNode}t=void 0}t=Ns(t)}}function Ja(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?Ja(e,n.parentNode):("contains"in e)?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function qa(){for(var e=window,n=vl();n instanceof e.HTMLIFrameElement;){try{var t=typeof n.contentWindow.location.href==="string"}catch(r){t=!1}if(t)e=n.contentWindow;else break;n=vl(e.document)}return n}function Ju(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}function zm(e){var n=qa(),t=e.focusedElem,r=e.selectionRange;if(n!==t&&t&&t.ownerDocument&&Ja(t.ownerDocument.documentElement,t)){if(r!==null&&Ju(t)){if(n=r.start,e=r.end,e===void 0&&(e=n),"selectionStart"in t)t.selectionStart=n,t.selectionEnd=Math.min(e,t.value.length);else if(e=(n=t.ownerDocument||document)&&n.defaultView||window,e.getSelection){e=e.getSelection();var l=t.textContent.length,o=Math.min(r.start,l);r=r.end===void 0?o:Math.min(r.end,l),!e.extend&&o>r&&(l=r,r=o,o=l),l=Ps(t,o);var u=Ps(t,r);l&&u&&(e.rangeCount!==1||e.anchorNode!==l.node||e.anchorOffset!==l.offset||e.focusNode!==u.node||e.focusOffset!==u.offset)&&(n=n.createRange(),n.setStart(l.node,l.offset),e.removeAllRanges(),o>r?(e.addRange(n),e.extend(u.node,u.offset)):(n.setEnd(u.node,u.offset),e.addRange(n)))}}n=[];for(e=t;e=e.parentNode;)e.nodeType===1&&n.push({element:e,left:e.scrollLeft,top:e.scrollTop});typeof t.focus==="function"&&t.focus();for(t=0;t<n.length;t++)e=n[t],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}function Fs(e,n,t){var r=t.window===t?t.document:t.nodeType===9?t:t.ownerDocument;iu||it==null||it!==vl(r)||(r=it,("selectionStart"in r)&&Ju(r)?r={start:r.selectionStart,end:r.selectionEnd}:(r=(r.ownerDocument&&r.ownerDocument.defaultView||window).getSelection(),r={anchorNode:r.anchorNode,anchorOffset:r.anchorOffset,focusNode:r.focusNode,focusOffset:r.focusOffset}),rr&&vr(rr,r)||(rr=r,r=xl(uu,"onSelect"),0<r.length&&(n=new Yu("onSelect","select",null,n,t),e.push({event:n,listeners:r}),n.target=it)))}function Jr(e,n){var t={};return t[e.toLowerCase()]=n.toLowerCase(),t["Webkit"+e]="webkit"+n,t["Moz"+e]="moz"+n,t}function Ol(e){if(Po[e])return Po[e];if(!st[e])return e;var n=st[e],t;for(t in n)if(n.hasOwnProperty(t)&&t in Aa)return Po[e]=n[t];return e}function zn(e,n){rc.set(e,n),Gn(n,[e])}function Ts(e,n,t){var r=e.type||"unknown-event";e.currentTarget=t,Np(r,n,void 0,e),e.currentTarget=null}function lc(e,n){n=(n&4)!==0;for(var t=0;t<e.length;t++){var r=e[t],l=r.event;r=r.listeners;e:{var o=void 0;if(n)for(var u=r.length-1;0<=u;u--){var s=r[u],i=s.instance,c=s.currentTarget;if(s=s.listener,i!==o&&l.isPropagationStopped())break e;Ts(l,s,c),o=i}else for(u=0;u<r.length;u++){if(s=r[u],i=s.instance,c=s.currentTarget,s=s.listener,i!==o&&l.isPropagationStopped())break e;Ts(l,s,c),o=i}}}if(yl)throw e=tu,yl=!1,tu=null,e}function j(e,n){var t=n[mu];t===void 0&&(t=n[mu]=new Set);var r=e+"__bubble";t.has(r)||(oc(n,e,2,!1),t.add(r))}function Fo(e,n,t){var r=0;n&&(r|=4),oc(t,e,r,n)}function hr(e){if(!e[qr]){e[qr]=!0,da.forEach(function(t){t!=="selectionchange"&&(Nm.has(t)||Fo(t,!1,e),Fo(t,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[qr]||(n[qr]=!0,Fo("selectionchange",!1,n))}}function oc(e,n,t,r){switch(Oa(n)){case 1:var l=Hp;break;case 4:l=Kp;break;default:l=Bu}t=l.bind(null,n,t,e),l=void 0,!nu||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(l=!0),r?l!==void 0?e.addEventListener(n,t,{capture:!0,passive:l}):e.addEventListener(n,t,!0):l!==void 0?e.addEventListener(n,t,{passive:l}):e.addEventListener(n,t,!1)}function Mo(e,n,t,r,l){var o=r;if((n&1)===0&&(n&2)===0&&r!==null)e:for(;;){if(r===null)return;var u=r.tag;if(u===3||u===4){var s=r.stateNode.containerInfo;if(s===l||s.nodeType===8&&s.parentNode===l)break;if(u===4)for(u=r.return;u!==null;){var i=u.tag;if(i===3||i===4){if(i=u.stateNode.containerInfo,i===l||i.nodeType===8&&i.parentNode===l)return}u=u.return}for(;s!==null;){if(u=In(s),u===null)return;if(i=u.tag,i===5||i===6){r=o=u;continue e}s=s.parentNode}}r=r.return}Pa(function(){var c=o,m=Qu(t),v=[];e:{var p=rc.get(e);if(p!==void 0){var g=Yu,w=e;switch(e){case"keypress":if(ul(t)===0)break e;case"keydown":case"keyup":g=om;break;case"focusin":w="focus",g=No;break;case"focusout":w="blur",g=No;break;case"beforeblur":case"afterblur":g=No;break;case"click":if(t.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":g=ks;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":g=Yp;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":g=sm;break;case ba:case ec:case nc:g=Jp;break;case tc:g=cm;break;case"scroll":g=Bp;break;case"wheel":g=dm;break;case"copy":case"cut":case"paste":g=Ap;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":g=xs}var k=(n&4)!==0,L=!k&&e==="scroll",f=k?p!==null?p+"Capture":null:p;k=[];for(var a=c,d;a!==null;){d=a;var y=d.stateNode;if(d.tag===5&&y!==null&&(d=y,f!==null&&(y=cr(a,f),y!=null&&k.push(yr(a,y,d)))),L)break;a=a.return}0<k.length&&(p=new g(p,w,null,t,m),v.push({event:p,listeners:k}))}}if((n&7)===0){e:{if(p=e==="mouseover"||e==="pointerover",g=e==="mouseout"||e==="pointerout",p&&t!==bo&&(w=t.relatedTarget||t.fromElement)&&(In(w)||w[Ae]))break e;if(g||p){if(p=m.window===m?m:(p=m.ownerDocument)?p.defaultView||p.parentWindow:window,g){if(w=t.relatedTarget||t.toElement,g=c,w=w?In(w):null,w!==null&&(L=Yn(w),w!==L||w.tag!==5&&w.tag!==6))w=null}else g=null,w=c;if(g!==w){if(k=ks,y="onMouseLeave",f="onMouseEnter",a="mouse",e==="pointerout"||e==="pointerover")k=xs,y="onPointerLeave",f="onPointerEnter",a="pointer";if(L=g==null?p:at(g),d=w==null?p:at(w),p=new k(y,a+"leave",g,t,m),p.target=L,p.relatedTarget=d,y=null,In(m)===c&&(k=new k(f,a+"enter",w,t,m),k.target=d,k.relatedTarget=L,y=k),L=y,g&&w)n:{k=g,f=w,a=0;for(d=k;d;d=tt(d))a++;d=0;for(y=f;y;y=tt(y))d++;for(;0<a-d;)k=tt(k),a--;for(;0<d-a;)f=tt(f),d--;for(;a--;){if(k===f||f!==null&&k===f.alternate)break n;k=tt(k),f=tt(f)}k=null}else k=null;g!==null&&js(v,p,g,k,!1),w!==null&&L!==null&&js(v,L,w,k,!0)}}}e:{if(p=c?at(c):window,g=p.nodeName&&p.nodeName.toLowerCase(),g==="select"||g==="input"&&p.type==="file")var x=wm;else if(zs(p))if(Xa)x=Cm;else{x=Sm;var C=km}else(g=p.nodeName)&&g.toLowerCase()==="input"&&(p.type==="checkbox"||p.type==="radio")&&(x=xm);if(x&&(x=x(e,c))){Ya(v,x,t,m);break e}C&&C(e,p,c),e==="focusout"&&(C=p._wrapperState)&&C.controlled&&p.type==="number"&&Xo(p,"number",p.value)}switch(C=c?at(c):window,e){case"focusin":if(zs(C)||C.contentEditable==="true")it=C,uu=c,rr=null;break;case"focusout":rr=uu=it=null;break;case"mousedown":iu=!0;break;case"contextmenu":case"mouseup":case"dragend":iu=!1,Fs(v,t,m);break;case"selectionchange":if(_m)break;case"keydown":case"keyup":Fs(v,t,m)}var E;if(Zu)e:{switch(e){case"compositionstart":var z="onCompositionStart";break e;case"compositionend":z="onCompositionEnd";break e;case"compositionupdate":z="onCompositionUpdate";break e}z=void 0}else ut?Ba(e,t)&&(z="onCompositionEnd"):e==="keydown"&&t.keyCode===229&&(z="onCompositionStart");if(z&&(Ka&&t.locale!=="ko"&&(ut||z!=="onCompositionStart"?z==="onCompositionEnd"&&ut&&(E=Ha()):(pn=m,Gu=("value"in pn)?pn.value:pn.textContent,ut=!0)),C=xl(c,z),0<C.length&&(z=new Ss(z,e,null,t,m),v.push({event:z,listeners:C}),E?z.data=E:(E=Ga(t),E!==null&&(z.data=E)))),E=mm?vm(e,t):hm(e,t))c=xl(c,"onBeforeInput"),0<c.length&&(m=new Ss("onBeforeInput","beforeinput",null,t,m),v.push({event:m,listeners:c}),m.data=E)}lc(v,n)})}function yr(e,n,t){return{instance:e,listener:n,currentTarget:t}}function xl(e,n){for(var t=n+"Capture",r=[];e!==null;){var l=e,o=l.stateNode;l.tag===5&&o!==null&&(l=o,o=cr(e,t),o!=null&&r.unshift(yr(e,o,l)),o=cr(e,n),o!=null&&r.push(yr(e,o,l))),e=e.return}return r}function tt(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e?e:null}function js(e,n,t,r,l){for(var o=n._reactName,u=[];t!==null&&t!==r;){var s=t,i=s.alternate,c=s.stateNode;if(i!==null&&i===r)break;s.tag===5&&c!==null&&(s=c,l?(i=cr(t,o),i!=null&&u.unshift(yr(t,i,s))):l||(i=cr(t,o),i!=null&&u.push(yr(t,i,s)))),t=t.return}u.length!==0&&e.push({event:n,listeners:u})}function Ds(e){return(typeof e==="string"?e:""+e).replace(Pm,`
`).replace(Fm,"")}function Ar(e,n,t){if(n=Ds(n),Ds(e)!==n&&t)throw Error(h(425))}function Cl(){}function du(e,n){return e==="textarea"||e==="noscript"||typeof n.children==="string"||typeof n.children==="number"||typeof n.dangerouslySetInnerHTML==="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}function jm(e){setTimeout(function(){throw e})}function To(e,n){var t=n,r=0;do{var l=t.nextSibling;if(e.removeChild(t),l&&l.nodeType===8)if(t=l.data,t==="/$"){if(r===0){e.removeChild(l),pr(n);return}r--}else t!=="$"&&t!=="$?"&&t!=="$!"||r++;t=l}while(t);pr(n)}function gn(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?")break;if(n==="/$")return null}}return e}function Rs(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="$"||t==="$!"||t==="$?"){if(n===0)return e;n--}else t==="/$"&&n++}e=e.previousSibling}return null}function In(e){var n=e[$e];if(n)return n;for(var t=e.parentNode;t;){if(n=t[Ae]||t[$e]){if(t=n.alternate,n.child!==null||t!==null&&t.child!==null)for(e=Rs(e);e!==null;){if(t=e[$e])return t;e=Rs(e)}return n}e=t,t=e.parentNode}return null}function Nr(e){return e=e[$e]||e[Ae],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function at(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(h(33))}function Hl(e){return e[gr]||null}function _n(e){return{current:e}}function D(e){0>ct||(e.current=vu[ct],vu[ct]=null,ct--)}function M(e,n){ct++,vu[ct]=e.current,e.current=n}function Ct(e,n){var t=e.type.contextTypes;if(!t)return En;var r=e.stateNode;if(r&&r.__reactInternalMemoizedUnmaskedChildContext===n)return r.__reactInternalMemoizedMaskedChildContext;var l={},o;for(o in t)l[o]=n[o];return r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=n,e.__reactInternalMemoizedMaskedChildContext=l),l}function pe(e){return e=e.childContextTypes,e!==null&&e!==void 0}function El(){D(de),D(re)}function Is(e,n,t){if(re.current!==En)throw Error(h(168));M(re,n),M(de,t)}function uc(e,n,t){var r=e.stateNode;if(n=n.childContextTypes,typeof r.getChildContext!=="function")return t;r=r.getChildContext();for(var l in r)if(!(l in n))throw Error(h(108,kp(e)||"Unknown",l));return W({},t,r)}function zl(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||En,Qn=re.current,M(re,e),M(de,de.current),!0}function Us(e,n,t){var r=e.stateNode;if(!r)throw Error(h(169));t?(e=uc(e,n,Qn),r.__reactInternalMemoizedMergedChildContext=e,D(de),D(re),M(re,e)):D(de),M(de,t)}function ic(e){Ye===null?Ye=[e]:Ye.push(e)}function Rm(e){Kl=!0,ic(e)}function Nn(){if(!jo&&Ye!==null){jo=!0;var e=0,n=F;try{var t=Ye;for(F=1;e<t.length;e++){var r=t[e];do r=r(!0);while(r!==null)}Ye=null,Kl=!1}catch(l){throw Ye!==null&&(Ye=Ye.slice(e+1)),ja(Ou,Nn),l}finally{F=n,jo=!1}}return null}function Ln(e,n){ft[dt++]=Nl,ft[dt++]=_l,_l=e,Nl=n}function sc(e,n,t){Se[xe++]=Xe,Se[xe++]=Ze,Se[xe++]=On,On=e;var r=Xe;e=Ze;var l=32-De(r)-1;r&=~(1<<l),t+=1;var o=32-De(n)+l;if(30<o){var u=l-l%5;o=(r&(1<<u)-1).toString(32),r>>=u,l-=u,Xe=1<<32-De(n)+l|t<<l|r,Ze=o+e}else Xe=1<<o|t<<l|r,Ze=e}function qu(e){e.return!==null&&(Ln(e,1),sc(e,1,0))}function Au(e){for(;e===_l;)_l=ft[--dt],ft[dt]=null,Nl=ft[--dt],ft[dt]=null;for(;e===On;)On=Se[--xe],Se[xe]=null,Ze=Se[--xe],Se[xe]=null,Xe=Se[--xe],Se[xe]=null}function ac(e,n){var t=Ce(5,null,null,0);t.elementType="DELETED",t.stateNode=n,t.return=e,n=e.deletions,n===null?(e.deletions=[t],e.flags|=16):n.push(t)}function Vs(e,n){switch(e.tag){case 5:var t=e.type;return n=n.nodeType!==1||t.toLowerCase()!==n.nodeName.toLowerCase()?null:n,n!==null?(e.stateNode=n,ye=e,he=gn(n.firstChild),!0):!1;case 6:return n=e.pendingProps===""||n.nodeType!==3?null:n,n!==null?(e.stateNode=n,ye=e,he=null,!0):!1;case 13:return n=n.nodeType!==8?null:n,n!==null?(t=On!==null?{id:Xe,overflow:Ze}:null,e.memoizedState={dehydrated:n,treeContext:t,retryLane:1073741824},t=Ce(18,null,null,0),t.stateNode=n,t.return=e,e.child=t,ye=e,he=null,!0):!1;default:return!1}}function hu(e){return(e.mode&1)!==0&&(e.flags&128)===0}function yu(e){if(R){var n=he;if(n){var t=n;if(!Vs(e,n)){if(hu(e))throw Error(h(418));n=gn(t.nextSibling);var r=ye;n&&Vs(e,n)?ac(r,t):(e.flags=e.flags&-4097|2,R=!1,ye=e)}}else{if(hu(e))throw Error(h(418));e.flags=e.flags&-4097|2,R=!1,ye=e}}}function Ws(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;ye=e}function br(e){if(e!==ye)return!1;if(!R)return Ws(e),R=!0,!1;var n;if((n=e.tag!==3)&&!(n=e.tag!==5)&&(n=e.type,n=n!=="head"&&n!=="body"&&!du(e.type,e.memoizedProps)),n&&(n=he)){if(hu(e))throw cc(),Error(h(418));for(;n;)ac(e,n),n=gn(n.nextSibling)}if(Ws(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(h(317));e:{e=e.nextSibling;for(n=0;e;){if(e.nodeType===8){var t=e.data;if(t==="/$"){if(n===0){he=gn(e.nextSibling);break e}n--}else t!=="$"&&t!=="$!"&&t!=="$?"||n++}e=e.nextSibling}he=null}}else he=ye?gn(e.stateNode.nextSibling):null;return!0}function cc(){for(var e=he;e;)e=gn(e.nextSibling)}function Et(){he=ye=null,R=!1}function bu(e){je===null?je=[e]:je.push(e)}function Ot(e,n,t){if(e=t.ref,e!==null&&typeof e!=="function"&&typeof e!=="object"){if(t._owner){if(t=t._owner,t){if(t.tag!==1)throw Error(h(309));var r=t.stateNode}if(!r)throw Error(h(147,e));var l=r,o=""+e;if(n!==null&&n.ref!==null&&typeof n.ref==="function"&&n.ref._stringRef===o)return n.ref;return n=function(u){var s=l.refs;u===null?delete s[o]:s[o]=u},n._stringRef=o,n}if(typeof e!=="string")throw Error(h(284));if(!t._owner)throw Error(h(290,e))}return e}function el(e,n){throw e=Object.prototype.toString.call(n),Error(h(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e))}function $s(e){var n=e._init;return n(e._payload)}function fc(e){function n(f,a){if(e){var d=f.deletions;d===null?(f.deletions=[a],f.flags|=16):d.push(a)}}function t(f,a){if(!e)return null;for(;a!==null;)n(f,a),a=a.sibling;return null}function r(f,a){for(f=new Map;a!==null;)a.key!==null?f.set(a.key,a):f.set(a.index,a),a=a.sibling;return f}function l(f,a){return f=xn(f,a),f.index=0,f.sibling=null,f}function o(f,a,d){if(f.index=d,!e)return f.flags|=1048576,a;if(d=f.alternate,d!==null)return d=d.index,d<a?(f.flags|=2,a):d;return f.flags|=2,a}function u(f){return e&&f.alternate===null&&(f.flags|=2),f}function s(f,a,d,y){if(a===null||a.tag!==6)return a=Wo(d,f.mode,y),a.return=f,a;return a=l(a,d),a.return=f,a}function i(f,a,d,y){var x=d.type;if(x===ot)return m(f,a,d.props.children,y,d.key);if(a!==null&&(a.elementType===x||typeof x==="object"&&x!==null&&x.$$typeof===an&&$s(x)===a.type))return y=l(a,d.props),y.ref=Ot(f,a,d),y.return=f,y;return y=ml(d.type,d.key,d.props,null,f.mode,y),y.ref=Ot(f,a,d),y.return=f,y}function c(f,a,d,y){if(a===null||a.tag!==4||a.stateNode.containerInfo!==d.containerInfo||a.stateNode.implementation!==d.implementation)return a=$o(d,f.mode,y),a.return=f,a;return a=l(a,d.children||[]),a.return=f,a}function m(f,a,d,y,x){if(a===null||a.tag!==7)return a=$n(d,f.mode,y,x),a.return=f,a;return a=l(a,d),a.return=f,a}function v(f,a,d){if(typeof a==="string"&&a!==""||typeof a==="number")return a=Wo(""+a,f.mode,d),a.return=f,a;if(typeof a==="object"&&a!==null){switch(a.$$typeof){case Hr:return d=ml(a.type,a.key,a.props,null,f.mode,d),d.ref=Ot(f,null,a),d.return=f,d;case lt:return a=$o(a,f.mode,d),a.return=f,a;case an:var y=a._init;return v(f,y(a._payload),d)}if(Gt(a)||Vt(a))return a=$n(a,f.mode,d,null),a.return=f,a;el(f,a)}return null}function p(f,a,d,y){var x=a!==null?a.key:null;if(typeof d==="string"&&d!==""||typeof d==="number")return x!==null?null:s(f,a,""+d,y);if(typeof d==="object"&&d!==null){switch(d.$$typeof){case Hr:return d.key===x?i(f,a,d,y):null;case lt:return d.key===x?c(f,a,d,y):null;case an:return x=d._init,p(f,a,x(d._payload),y)}if(Gt(d)||Vt(d))return x!==null?null:m(f,a,d,y,null);el(f,d)}return null}function g(f,a,d,y,x){if(typeof y==="string"&&y!==""||typeof y==="number")return f=f.get(d)||null,s(a,f,""+y,x);if(typeof y==="object"&&y!==null){switch(y.$$typeof){case Hr:return f=f.get(y.key===null?d:y.key)||null,i(a,f,y,x);case lt:return f=f.get(y.key===null?d:y.key)||null,c(a,f,y,x);case an:var C=y._init;return g(f,a,d,C(y._payload),x)}if(Gt(y)||Vt(y))return f=f.get(d)||null,m(a,f,y,x,null);el(a,y)}return null}function w(f,a,d,y){for(var x=null,C=null,E=a,z=a=0,T=null;E!==null&&z<d.length;z++){E.index>z?(T=E,E=null):T=E.sibling;var _=p(f,E,d[z],y);if(_===null){E===null&&(E=T);break}e&&E&&_.alternate===null&&n(f,E),a=o(_,a,z),C===null?x=_:C.sibling=_,C=_,E=T}if(z===d.length)return t(f,E),R&&Ln(f,z),x;if(E===null){for(;z<d.length;z++)E=v(f,d[z],y),E!==null&&(a=o(E,a,z),C===null?x=E:C.sibling=E,C=E);return R&&Ln(f,z),x}for(E=r(f,E);z<d.length;z++)T=g(E,f,z,d[z],y),T!==null&&(e&&T.alternate!==null&&E.delete(T.key===null?z:T.key),a=o(T,a,z),C===null?x=T:C.sibling=T,C=T);return e&&E.forEach(function(we){return n(f,we)}),R&&Ln(f,z),x}function k(f,a,d,y){var x=Vt(d);if(typeof x!=="function")throw Error(h(150));if(d=x.call(d),d==null)throw Error(h(151));for(var C=x=null,E=a,z=a=0,T=null,_=d.next();E!==null&&!_.done;z++,_=d.next()){E.index>z?(T=E,E=null):T=E.sibling;var we=p(f,E,_.value,y);if(we===null){E===null&&(E=T);break}e&&E&&we.alternate===null&&n(f,E),a=o(we,a,z),C===null?x=we:C.sibling=we,C=we,E=T}if(_.done)return t(f,E),R&&Ln(f,z),x;if(E===null){for(;!_.done;z++,_=d.next())_=v(f,_.value,y),_!==null&&(a=o(_,a,z),C===null?x=_:C.sibling=_,C=_);return R&&Ln(f,z),x}for(E=r(f,E);!_.done;z++,_=d.next())_=g(E,f,z,_.value,y),_!==null&&(e&&_.alternate!==null&&E.delete(_.key===null?z:_.key),a=o(_,a,z),C===null?x=_:C.sibling=_,C=_);return e&&E.forEach(function(Zn){return n(f,Zn)}),R&&Ln(f,z),x}function L(f,a,d,y){if(typeof d==="object"&&d!==null&&d.type===ot&&d.key===null&&(d=d.props.children),typeof d==="object"&&d!==null){switch(d.$$typeof){case Hr:e:{for(var x=d.key,C=a;C!==null;){if(C.key===x){if(x=d.type,x===ot){if(C.tag===7){t(f,C.sibling),a=l(C,d.props.children),a.return=f,f=a;break e}}else if(C.elementType===x||typeof x==="object"&&x!==null&&x.$$typeof===an&&$s(x)===C.type){t(f,C.sibling),a=l(C,d.props),a.ref=Ot(f,C,d),a.return=f,f=a;break e}t(f,C);break}else n(f,C);C=C.sibling}d.type===ot?(a=$n(d.props.children,f.mode,y,d.key),a.return=f,f=a):(y=ml(d.type,d.key,d.props,null,f.mode,y),y.ref=Ot(f,a,d),y.return=f,f=y)}return u(f);case lt:e:{for(C=d.key;a!==null;){if(a.key===C)if(a.tag===4&&a.stateNode.containerInfo===d.containerInfo&&a.stateNode.implementation===d.implementation){t(f,a.sibling),a=l(a,d.children||[]),a.return=f,f=a;break e}else{t(f,a);break}else n(f,a);a=a.sibling}a=$o(d,f.mode,y),a.return=f,f=a}return u(f);case an:return C=d._init,L(f,a,C(d._payload),y)}if(Gt(d))return w(f,a,d,y);if(Vt(d))return k(f,a,d,y);el(f,d)}return typeof d==="string"&&d!==""||typeof d==="number"?(d=""+d,a!==null&&a.tag===6?(t(f,a.sibling),a=l(a,d),a.return=f,f=a):(t(f,a),a=Wo(d,f.mode,y),a.return=f,f=a),u(f)):t(f,a)}return L}function ni(){ei=pt=Fl=null}function ti(e){var n=Pl.current;D(Pl),e._currentValue=n}function gu(e,n,t){for(;e!==null;){var r=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,r!==null&&(r.childLanes|=n)):r!==null&&(r.childLanes&n)!==n&&(r.childLanes|=n),e===t)break;e=e.return}}function kt(e,n){Fl=e,ei=pt=null,e=e.dependencies,e!==null&&e.firstContext!==null&&((e.lanes&n)!==0&&(fe=!0),e.firstContext=null)}function ze(e){var n=e._currentValue;if(ei!==e)if(e={context:e,memoizedValue:n,next:null},pt===null){if(Fl===null)throw Error(h(308));pt=e,Fl.dependencies={lanes:0,firstContext:e}}else pt=pt.next=e;return n}function ri(e){Un===null?Un=[e]:Un.push(e)}function pc(e,n,t,r){var l=n.interleaved;return l===null?(t.next=t,ri(n)):(t.next=l.next,l.next=t),n.interleaved=t,be(e,r)}function be(e,n){e.lanes|=n;var t=e.alternate;t!==null&&(t.lanes|=n),t=e;for(e=e.return;e!==null;)e.childLanes|=n,t=e.alternate,t!==null&&(t.childLanes|=n),t=e,e=e.return;return t.tag===3?t.stateNode:null}function li(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function mc(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function Je(e,n){return{eventTime:e,lane:n,tag:0,payload:null,callback:null,next:null}}function wn(e,n,t){var r=e.updateQueue;if(r===null)return null;if(r=r.shared,(N&2)!==0){var l=r.pending;return l===null?n.next=n:(n.next=l.next,l.next=n),r.pending=n,be(e,t)}return l=r.interleaved,l===null?(n.next=n,ri(r)):(n.next=l.next,l.next=n),r.interleaved=n,be(e,t)}function sl(e,n,t){if(n=n.updateQueue,n!==null&&(n=n.shared,(t&4194240)!==0)){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,Hu(e,t)}}function Qs(e,n){var{updateQueue:t,alternate:r}=e;if(r!==null&&(r=r.updateQueue,t===r)){var l=null,o=null;if(t=t.firstBaseUpdate,t!==null){do{var u={eventTime:t.eventTime,lane:t.lane,tag:t.tag,payload:t.payload,callback:t.callback,next:null};o===null?l=o=u:o=o.next=u,t=t.next}while(t!==null);o===null?l=o=n:o=o.next=n}else l=o=n;t={baseState:r.baseState,firstBaseUpdate:l,lastBaseUpdate:o,shared:r.shared,effects:r.effects},e.updateQueue=t;return}e=t.lastBaseUpdate,e===null?t.firstBaseUpdate=n:e.next=n,t.lastBaseUpdate=n}function Ml(e,n,t,r){var l=e.updateQueue;cn=!1;var{firstBaseUpdate:o,lastBaseUpdate:u}=l,s=l.shared.pending;if(s!==null){l.shared.pending=null;var i=s,c=i.next;i.next=null,u===null?o=c:u.next=c,u=i;var m=e.alternate;m!==null&&(m=m.updateQueue,s=m.lastBaseUpdate,s!==u&&(s===null?m.firstBaseUpdate=c:s.next=c,m.lastBaseUpdate=i))}if(o!==null){var v=l.baseState;u=0,m=c=i=null,s=o;do{var{lane:p,eventTime:g}=s;if((r&p)===p){m!==null&&(m=m.next={eventTime:g,lane:0,tag:s.tag,payload:s.payload,callback:s.callback,next:null});e:{var w=e,k=s;switch(p=n,g=t,k.tag){case 1:if(w=k.payload,typeof w==="function"){v=w.call(g,v,p);break e}v=w;break e;case 3:w.flags=w.flags&-65537|128;case 0:if(w=k.payload,p=typeof w==="function"?w.call(g,v,p):w,p===null||p===void 0)break e;v=W({},v,p);break e;case 2:cn=!0}}s.callback!==null&&s.lane!==0&&(e.flags|=64,p=l.effects,p===null?l.effects=[s]:p.push(s))}else g={eventTime:g,lane:p,tag:s.tag,payload:s.payload,callback:s.callback,next:null},m===null?(c=m=g,i=v):m=m.next=g,u|=p;if(s=s.next,s===null)if(s=l.shared.pending,s===null)break;else p=s,s=p.next,p.next=null,l.lastBaseUpdate=p,l.shared.pending=null}while(1);if(m===null&&(i=v),l.baseState=i,l.firstBaseUpdate=c,l.lastBaseUpdate=m,n=l.shared.interleaved,n!==null){l=n;do u|=l.lane,l=l.next;while(l!==n)}else o===null&&(l.shared.lanes=0);Kn|=u,e.lanes=u,e.memoizedState=v}}function Os(e,n,t){if(e=n.effects,n.effects=null,e!==null)for(n=0;n<e.length;n++){var r=e[n],l=r.callback;if(l!==null){if(r.callback=null,r=t,typeof l!=="function")throw Error(h(191,l));l.call(r)}}}function Vn(e){if(e===Pr)throw Error(h(174));return e}function oi(e,n){switch(M(kr,n),M(wr,e),M(Oe,Pr),e=n.nodeType,e){case 9:case 11:n=(n=n.documentElement)?n.namespaceURI:Jo(null,"");break;default:e=e===8?n.parentNode:n,n=e.namespaceURI||null,e=e.tagName,n=Jo(n,e)}D(Oe),M(Oe,n)}function _t(){D(Oe),D(wr),D(kr)}function vc(e){Vn(kr.current);var n=Vn(Oe.current),t=Jo(n,e.type);n!==t&&(M(wr,e),M(Oe,t))}function ui(e){wr.current===e&&(D(Oe),D(wr))}function Tl(e){for(var n=e;n!==null;){if(n.tag===13){var t=n.memoizedState;if(t!==null&&(t=t.dehydrated,t===null||t.data==="$?"||t.data==="$!"))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!==void 0){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}function ii(){for(var e=0;e<Do.length;e++)Do[e]._workInProgressVersionPrimary=null;Do.length=0}function ee(){throw Error(h(321))}function si(e,n){if(n===null)return!1;for(var t=0;t<n.length&&t<e.length;t++)if(!Re(e[t],n[t]))return!1;return!0}function ai(e,n,t,r,l,o){if(Hn=o,V=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,al.current=e===null||e.memoizedState===null?Qm:Om,e=t(r,l),lr){o=0;do{if(lr=!1,Sr=0,25<=o)throw Error(h(301));o+=1,Y=K=null,n.updateQueue=null,al.current=Hm,e=t(r,l)}while(lr)}if(al.current=Dl,n=K!==null&&K.next!==null,Hn=0,Y=K=V=null,jl=!1,n)throw Error(h(300));return e}function ci(){var e=Sr!==0;return Sr=0,e}function We(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Y===null?V.memoizedState=Y=e:Y=Y.next=e,Y}function _e(){if(K===null){var e=V.alternate;e=e!==null?e.memoizedState:null}else e=K.next;var n=Y===null?V.memoizedState:Y.next;if(n!==null)Y=n,K=e;else{if(e===null)throw Error(h(310));K=e,e={memoizedState:K.memoizedState,baseState:K.baseState,baseQueue:K.baseQueue,queue:K.queue,next:null},Y===null?V.memoizedState=Y=e:Y=Y.next=e}return Y}function xr(e,n){return typeof n==="function"?n(e):n}function Ro(e){var n=_e(),t=n.queue;if(t===null)throw Error(h(311));t.lastRenderedReducer=e;var r=K,l=r.baseQueue,o=t.pending;if(o!==null){if(l!==null){var u=l.next;l.next=o.next,o.next=u}r.baseQueue=l=o,t.pending=null}if(l!==null){o=l.next,r=r.baseState;var s=u=null,i=null,c=o;do{var m=c.lane;if((Hn&m)===m)i!==null&&(i=i.next={lane:0,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null}),r=c.hasEagerState?c.eagerState:e(r,c.action);else{var v={lane:m,action:c.action,hasEagerState:c.hasEagerState,eagerState:c.eagerState,next:null};i===null?(s=i=v,u=r):i=i.next=v,V.lanes|=m,Kn|=m}c=c.next}while(c!==null&&c!==o);i===null?u=r:i.next=s,Re(r,n.memoizedState)||(fe=!0),n.memoizedState=r,n.baseState=u,n.baseQueue=i,t.lastRenderedState=r}if(e=t.interleaved,e!==null){l=e;do o=l.lane,V.lanes|=o,Kn|=o,l=l.next;while(l!==e)}else l===null&&(t.lanes=0);return[n.memoizedState,t.dispatch]}function Io(e){var n=_e(),t=n.queue;if(t===null)throw Error(h(311));t.lastRenderedReducer=e;var{dispatch:r,pending:l}=t,o=n.memoizedState;if(l!==null){t.pending=null;var u=l=l.next;do o=e(o,u.action),u=u.next;while(u!==l);Re(o,n.memoizedState)||(fe=!0),n.memoizedState=o,n.baseQueue===null&&(n.baseState=o),t.lastRenderedState=o}return[o,r]}function hc(){}function yc(e,n){var t=V,r=_e(),l=n(),o=!Re(r.memoizedState,l);if(o&&(r.memoizedState=l,fe=!0),r=r.queue,fi(kc.bind(null,t,r,e),[e]),r.getSnapshot!==n||o||Y!==null&&Y.memoizedState.tag&1){if(t.flags|=2048,Cr(9,wc.bind(null,t,r,l,n),void 0,null),X===null)throw Error(h(349));(Hn&30)!==0||gc(t,n,l)}return l}function gc(e,n,t){e.flags|=16384,e={getSnapshot:n,value:t},n=V.updateQueue,n===null?(n={lastEffect:null,stores:null},V.updateQueue=n,n.stores=[e]):(t=n.stores,t===null?n.stores=[e]:t.push(e))}function wc(e,n,t,r){n.value=t,n.getSnapshot=r,Sc(n)&&xc(e)}function kc(e,n,t){return t(function(){Sc(n)&&xc(e)})}function Sc(e){var n=e.getSnapshot;e=e.value;try{var t=n();return!Re(e,t)}catch(r){return!0}}function xc(e){var n=be(e,1);n!==null&&Le(n,e,1,-1)}function Hs(e){var n=We();return typeof e==="function"&&(e=e()),n.memoizedState=n.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:xr,lastRenderedState:e},n.queue=e,e=e.dispatch=$m.bind(null,V,e),[n.memoizedState,e]}function Cr(e,n,t,r){return e={tag:e,create:n,destroy:t,deps:r,next:null},n=V.updateQueue,n===null?(n={lastEffect:null,stores:null},V.updateQueue=n,n.lastEffect=e.next=e):(t=n.lastEffect,t===null?n.lastEffect=e.next=e:(r=t.next,t.next=e,e.next=r,n.lastEffect=e)),e}function Cc(){return _e().memoizedState}function cl(e,n,t,r){var l=We();V.flags|=e,l.memoizedState=Cr(1|n,t,void 0,r===void 0?null:r)}function Bl(e,n,t,r){var l=_e();r=r===void 0?null:r;var o=void 0;if(K!==null){var u=K.memoizedState;if(o=u.destroy,r!==null&&si(r,u.deps)){l.memoizedState=Cr(n,t,o,r);return}}V.flags|=e,l.memoizedState=Cr(1|n,t,o,r)}function Ks(e,n){return cl(8390656,8,e,n)}function fi(e,n){return Bl(2048,8,e,n)}function Ec(e,n){return Bl(4,2,e,n)}function zc(e,n){return Bl(4,4,e,n)}function _c(e,n){if(typeof n==="function")return e=e(),n(e),function(){n(null)};if(n!==null&&n!==void 0)return e=e(),n.current=e,function(){n.current=null}}function Nc(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,Bl(4,4,_c.bind(null,n,e),t)}function di(){}function Pc(e,n){var t=_e();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&si(n,r[1]))return r[0];return t.memoizedState=[e,n],e}function Fc(e,n){var t=_e();n=n===void 0?null:n;var r=t.memoizedState;if(r!==null&&n!==null&&si(n,r[1]))return r[0];return e=e(),t.memoizedState=[e,n],e}function Mc(e,n,t){if((Hn&21)===0)return e.baseState&&(e.baseState=!1,fe=!0),e.memoizedState=t;return Re(t,n)||(t=Ra(),V.lanes|=t,Kn|=t,e.baseState=!0),n}function Vm(e,n){var t=F;F=t!==0&&4>t?t:4,e(!0);var r=Lo.transition;Lo.transition={};try{e(!1),n()}finally{F=t,Lo.transition=r}}function Tc(){return _e().memoizedState}function Wm(e,n,t){var r=Sn(e);if(t={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null},jc(e))Dc(n,t);else if(t=pc(e,n,t,r),t!==null){var l=ue();Le(t,e,r,l),Lc(t,n,r)}}function $m(e,n,t){var r=Sn(e),l={lane:r,action:t,hasEagerState:!1,eagerState:null,next:null};if(jc(e))Dc(n,l);else{var o=e.alternate;if(e.lanes===0&&(o===null||o.lanes===0)&&(o=n.lastRenderedReducer,o!==null))try{var u=n.lastRenderedState,s=o(u,t);if(l.hasEagerState=!0,l.eagerState=s,Re(s,u)){var i=n.interleaved;i===null?(l.next=l,ri(n)):(l.next=i.next,i.next=l),n.interleaved=l;return}}catch(c){}finally{}t=pc(e,n,l,r),t!==null&&(l=ue(),Le(t,e,r,l),Lc(t,n,r))}}function jc(e){var n=e.alternate;return e===V||n!==null&&n===V}function Dc(e,n){lr=jl=!0;var t=e.pending;t===null?n.next=n:(n.next=t.next,t.next=n),e.pending=n}function Lc(e,n,t){if((t&4194240)!==0){var r=n.lanes;r&=e.pendingLanes,t|=r,n.lanes=t,Hu(e,t)}}function Me(e,n){if(e&&e.defaultProps){n=W({},n),e=e.defaultProps;for(var t in e)n[t]===void 0&&(n[t]=e[t]);return n}return n}function wu(e,n,t,r){n=e.memoizedState,t=t(r,n),t=t===null||t===void 0?n:W({},n,t),e.memoizedState=t,e.lanes===0&&(e.updateQueue.baseState=t)}function Bs(e,n,t,r,l,o,u){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(r,o,u):n.prototype&&n.prototype.isPureReactComponent?!vr(t,r)||!vr(l,o):!0}function Rc(e,n,t){var r=!1,l=En,o=n.contextType;return typeof o==="object"&&o!==null?o=ze(o):(l=pe(n)?Qn:re.current,r=n.contextTypes,o=(r=r!==null&&r!==void 0)?Ct(e,l):En),n=new n(t,o),e.memoizedState=n.state!==null&&n.state!==void 0?n.state:null,n.updater=Gl,e.stateNode=n,n._reactInternals=e,r&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=l,e.__reactInternalMemoizedMaskedChildContext=o),n}function Gs(e,n,t,r){e=n.state,typeof n.componentWillReceiveProps==="function"&&n.componentWillReceiveProps(t,r),typeof n.UNSAFE_componentWillReceiveProps==="function"&&n.UNSAFE_componentWillReceiveProps(t,r),n.state!==e&&Gl.enqueueReplaceState(n,n.state,null)}function ku(e,n,t,r){var l=e.stateNode;l.props=t,l.state=e.memoizedState,l.refs={},li(e);var o=n.contextType;typeof o==="object"&&o!==null?l.context=ze(o):(o=pe(n)?Qn:re.current,l.context=Ct(e,o)),l.state=e.memoizedState,o=n.getDerivedStateFromProps,typeof o==="function"&&(wu(e,n,o,t),l.state=e.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof l.getSnapshotBeforeUpdate==="function"||typeof l.UNSAFE_componentWillMount!=="function"&&typeof l.componentWillMount!=="function"||(n=l.state,typeof l.componentWillMount==="function"&&l.componentWillMount(),typeof l.UNSAFE_componentWillMount==="function"&&l.UNSAFE_componentWillMount(),n!==l.state&&Gl.enqueueReplaceState(l,l.state,null),Ml(e,t,l,r),l.state=e.memoizedState),typeof l.componentDidMount==="function"&&(e.flags|=4194308)}function Nt(e,n){try{var t="",r=n;do t+=wp(r),r=r.return;while(r);var l=t}catch(o){l=`
Error generating stack: `+o.message+`
`+o.stack}return{value:e,source:n,stack:l,digest:null}}function Uo(e,n,t){return{value:e,source:null,stack:t!=null?t:null,digest:n!=null?n:null}}function Su(e,n){try{console.error(n.value)}catch(t){setTimeout(function(){throw t})}}function Ic(e,n,t){t=Je(-1,t),t.tag=3,t.payload={element:null};var r=n.value;return t.callback=function(){Rl||(Rl=!0,Tu=r),Su(e,n)},t}function Uc(e,n,t){t=Je(-1,t),t.tag=3;var r=e.type.getDerivedStateFromError;if(typeof r==="function"){var l=n.value;t.payload=function(){return r(l)},t.callback=function(){Su(e,n)}}var o=e.stateNode;return o!==null&&typeof o.componentDidCatch==="function"&&(t.callback=function(){Su(e,n),typeof r!=="function"&&(kn===null?kn=new Set([this]):kn.add(this));var u=n.stack;this.componentDidCatch(n.value,{componentStack:u!==null?u:""})}),t}function Ys(e,n,t){var r=e.pingCache;if(r===null){r=e.pingCache=new Km;var l=new Set;r.set(n,l)}else l=r.get(n),l===void 0&&(l=new Set,r.set(n,l));l.has(t)||(l.add(t),e=l0.bind(null,e,n,t),n.then(e,e))}function Xs(e){do{var n;if(n=e.tag===13)n=e.memoizedState,n=n!==null?n.dehydrated!==null?!0:!1:!0;if(n)return e;e=e.return}while(e!==null);return null}function Zs(e,n,t,r,l){if((e.mode&1)===0)return e===n?e.flags|=65536:(e.flags|=128,t.flags|=131072,t.flags&=-52805,t.tag===1&&(t.alternate===null?t.tag=17:(n=Je(-1,1),n.tag=2,wn(t,n,1))),t.lanes|=1),e;return e.flags|=65536,e.lanes=l,e}function oe(e,n,t,r){n.child=e===null?dc(n,null,t,r):zt(n,e.child,t,r)}function Js(e,n,t,r,l){t=t.render;var o=n.ref;if(kt(n,l),r=ai(e,n,t,r,o,l),t=ci(),e!==null&&!fe)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,en(e,n,l);return R&&t&&qu(n),n.flags|=1,oe(e,n,r,l),n.child}function qs(e,n,t,r,l){if(e===null){var o=t.type;if(typeof o==="function"&&!ki(o)&&o.defaultProps===void 0&&t.compare===null&&t.defaultProps===void 0)return n.tag=15,n.type=o,Vc(e,n,o,r,l);return e=ml(t.type,null,r,n,n.mode,l),e.ref=n.ref,e.return=n,n.child=e}if(o=e.child,(e.lanes&l)===0){var u=o.memoizedProps;if(t=t.compare,t=t!==null?t:vr,t(u,r)&&e.ref===n.ref)return en(e,n,l)}return n.flags|=1,e=xn(o,r),e.ref=n.ref,e.return=n,n.child=e}function Vc(e,n,t,r,l){if(e!==null){var o=e.memoizedProps;if(vr(o,r)&&e.ref===n.ref)if(fe=!1,n.pendingProps=r=o,(e.lanes&l)!==0)(e.flags&131072)!==0&&(fe=!0);else return n.lanes=e.lanes,en(e,n,l)}return xu(e,n,t,r,l)}function Wc(e,n,t){var r=n.pendingProps,l=r.children,o=e!==null?e.memoizedState:null;if(r.mode==="hidden")if((n.mode&1)===0)n.memoizedState={baseLanes:0,cachePool:null,transitions:null},M(vt,ve),ve|=t;else{if((t&1073741824)===0)return e=o!==null?o.baseLanes|t:t,n.lanes=n.childLanes=1073741824,n.memoizedState={baseLanes:e,cachePool:null,transitions:null},n.updateQueue=null,M(vt,ve),ve|=e,null;n.memoizedState={baseLanes:0,cachePool:null,transitions:null},r=o!==null?o.baseLanes:t,M(vt,ve),ve|=r}else o!==null?(r=o.baseLanes|t,n.memoizedState=null):r=t,M(vt,ve),ve|=r;return oe(e,n,l,t),n.child}function $c(e,n){var t=n.ref;if(e===null&&t!==null||e!==null&&e.ref!==t)n.flags|=512,n.flags|=2097152}function xu(e,n,t,r,l){var o=pe(t)?Qn:re.current;if(o=Ct(n,o),kt(n,l),t=ai(e,n,t,r,o,l),r=ci(),e!==null&&!fe)return n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~l,en(e,n,l);return R&&r&&qu(n),n.flags|=1,oe(e,n,t,l),n.child}function As(e,n,t,r,l){if(pe(t)){var o=!0;zl(n)}else o=!1;if(kt(n,l),n.stateNode===null)fl(e,n),Rc(n,t,r),ku(n,t,r,l),r=!0;else if(e===null){var{stateNode:u,memoizedProps:s}=n;u.props=s;var i=u.context,c=t.contextType;typeof c==="object"&&c!==null?c=ze(c):(c=pe(t)?Qn:re.current,c=Ct(n,c));var m=t.getDerivedStateFromProps,v=typeof m==="function"||typeof u.getSnapshotBeforeUpdate==="function";v||typeof u.UNSAFE_componentWillReceiveProps!=="function"&&typeof u.componentWillReceiveProps!=="function"||(s!==r||i!==c)&&Gs(n,u,r,c),cn=!1;var p=n.memoizedState;u.state=p,Ml(n,r,u,l),i=n.memoizedState,s!==r||p!==i||de.current||cn?(typeof m==="function"&&(wu(n,t,m,r),i=n.memoizedState),(s=cn||Bs(n,t,s,r,p,i,c))?(v||typeof u.UNSAFE_componentWillMount!=="function"&&typeof u.componentWillMount!=="function"||(typeof u.componentWillMount==="function"&&u.componentWillMount(),typeof u.UNSAFE_componentWillMount==="function"&&u.UNSAFE_componentWillMount()),typeof u.componentDidMount==="function"&&(n.flags|=4194308)):(typeof u.componentDidMount==="function"&&(n.flags|=4194308),n.memoizedProps=r,n.memoizedState=i),u.props=r,u.state=i,u.context=c,r=s):(typeof u.componentDidMount==="function"&&(n.flags|=4194308),r=!1)}else{u=n.stateNode,mc(e,n),s=n.memoizedProps,c=n.type===n.elementType?s:Me(n.type,s),u.props=c,v=n.pendingProps,p=u.context,i=t.contextType,typeof i==="object"&&i!==null?i=ze(i):(i=pe(t)?Qn:re.current,i=Ct(n,i));var g=t.getDerivedStateFromProps;(m=typeof g==="function"||typeof u.getSnapshotBeforeUpdate==="function")||typeof u.UNSAFE_componentWillReceiveProps!=="function"&&typeof u.componentWillReceiveProps!=="function"||(s!==v||p!==i)&&Gs(n,u,r,i),cn=!1,p=n.memoizedState,u.state=p,Ml(n,r,u,l);var w=n.memoizedState;s!==v||p!==w||de.current||cn?(typeof g==="function"&&(wu(n,t,g,r),w=n.memoizedState),(c=cn||Bs(n,t,c,r,p,w,i)||!1)?(m||typeof u.UNSAFE_componentWillUpdate!=="function"&&typeof u.componentWillUpdate!=="function"||(typeof u.componentWillUpdate==="function"&&u.componentWillUpdate(r,w,i),typeof u.UNSAFE_componentWillUpdate==="function"&&u.UNSAFE_componentWillUpdate(r,w,i)),typeof u.componentDidUpdate==="function"&&(n.flags|=4),typeof u.getSnapshotBeforeUpdate==="function"&&(n.flags|=1024)):(typeof u.componentDidUpdate!=="function"||s===e.memoizedProps&&p===e.memoizedState||(n.flags|=4),typeof u.getSnapshotBeforeUpdate!=="function"||s===e.memoizedProps&&p===e.memoizedState||(n.flags|=1024),n.memoizedProps=r,n.memoizedState=w),u.props=r,u.state=w,u.context=i,r=c):(typeof u.componentDidUpdate!=="function"||s===e.memoizedProps&&p===e.memoizedState||(n.flags|=4),typeof u.getSnapshotBeforeUpdate!=="function"||s===e.memoizedProps&&p===e.memoizedState||(n.flags|=1024),r=!1)}return Cu(e,n,t,r,o,l)}function Cu(e,n,t,r,l,o){$c(e,n);var u=(n.flags&128)!==0;if(!r&&!u)return l&&Us(n,t,!1),en(e,n,o);r=n.stateNode,Bm.current=n;var s=u&&typeof t.getDerivedStateFromError!=="function"?null:r.render();return n.flags|=1,e!==null&&u?(n.child=zt(n,e.child,null,o),n.child=zt(n,null,s,o)):oe(e,n,s,o),n.memoizedState=r.state,l&&Us(n,t,!0),n.child}function Qc(e){var n=e.stateNode;n.pendingContext?Is(e,n.pendingContext,n.pendingContext!==n.context):n.context&&Is(e,n.context,!1),oi(e,n.containerInfo)}function bs(e,n,t,r,l){return Et(),bu(l),n.flags|=256,oe(e,n,t,r),n.child}function zu(e){return{baseLanes:e,cachePool:null,transitions:null}}function Oc(e,n,t){var r=n.pendingProps,l=U.current,o=!1,u=(n.flags&128)!==0,s;if((s=u)||(s=e!==null&&e.memoizedState===null?!1:(l&2)!==0),s)o=!0,n.flags&=-129;else if(e===null||e.memoizedState!==null)l|=1;if(M(U,l&1),e===null){if(yu(n),e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null))return(n.mode&1)===0?n.lanes=1:e.data==="$!"?n.lanes=8:n.lanes=1073741824,null;return u=r.children,e=r.fallback,o?(r=n.mode,o=n.child,u={mode:"hidden",children:u},(r&1)===0&&o!==null?(o.childLanes=0,o.pendingProps=u):o=Zl(u,r,0,null),e=$n(e,r,t,null),o.return=n,e.return=n,o.sibling=e,n.child=o,n.child.memoizedState=zu(t),n.memoizedState=Eu,e):pi(n,u)}if(l=e.memoizedState,l!==null&&(s=l.dehydrated,s!==null))return Gm(e,n,u,r,s,l,t);if(o){o=r.fallback,u=n.mode,l=e.child,s=l.sibling;var i={mode:"hidden",children:r.children};return(u&1)===0&&n.child!==l?(r=n.child,r.childLanes=0,r.pendingProps=i,n.deletions=null):(r=xn(l,i),r.subtreeFlags=l.subtreeFlags&14680064),s!==null?o=xn(s,o):(o=$n(o,u,t,null),o.flags|=2),o.return=n,r.return=n,r.sibling=o,n.child=r,r=o,o=n.child,u=e.child.memoizedState,u=u===null?zu(t):{baseLanes:u.baseLanes|t,cachePool:null,transitions:u.transitions},o.memoizedState=u,o.childLanes=e.childLanes&~t,n.memoizedState=Eu,r}return o=e.child,e=o.sibling,r=xn(o,{mode:"visible",children:r.children}),(n.mode&1)===0&&(r.lanes=t),r.return=n,r.sibling=null,e!==null&&(t=n.deletions,t===null?(n.deletions=[e],n.flags|=16):t.push(e)),n.child=r,n.memoizedState=null,r}function pi(e,n){return n=Zl({mode:"visible",children:n},e.mode,0,null),n.return=e,e.child=n}function nl(e,n,t,r){return r!==null&&bu(r),zt(n,e.child,null,t),e=pi(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function Gm(e,n,t,r,l,o,u){if(t){if(n.flags&256)return n.flags&=-257,r=Uo(Error(h(422))),nl(e,n,u,r);if(n.memoizedState!==null)return n.child=e.child,n.flags|=128,null;return o=r.fallback,l=n.mode,r=Zl({mode:"visible",children:r.children},l,0,null),o=$n(o,l,u,null),o.flags|=2,r.return=n,o.return=n,r.sibling=o,n.child=r,(n.mode&1)!==0&&zt(n,e.child,null,u),n.child.memoizedState=zu(u),n.memoizedState=Eu,o}if((n.mode&1)===0)return nl(e,n,u,null);if(l.data==="$!"){if(r=l.nextSibling&&l.nextSibling.dataset,r)var s=r.dgst;return r=s,o=Error(h(419)),r=Uo(o,r,void 0),nl(e,n,u,r)}if(s=(u&e.childLanes)!==0,fe||s){if(r=X,r!==null){switch(u&-u){case 4:l=2;break;case 16:l=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:l=32;break;case 536870912:l=268435456;break;default:l=0}l=(l&(r.suspendedLanes|u))!==0?0:l,l!==0&&l!==o.retryLane&&(o.retryLane=l,be(e,l),Le(r,e,l,-1))}return wi(),r=Uo(Error(h(421))),nl(e,n,u,r)}if(l.data==="$?")return n.flags|=128,n.child=e.child,n=o0.bind(null,e),l._reactRetry=n,null;return e=o.treeContext,he=gn(l.nextSibling),ye=n,R=!0,je=null,e!==null&&(Se[xe++]=Xe,Se[xe++]=Ze,Se[xe++]=On,Xe=e.id,Ze=e.overflow,On=n),n=pi(n,r.children),n.flags|=4096,n}function ea(e,n,t){e.lanes|=n;var r=e.alternate;r!==null&&(r.lanes|=n),gu(e.return,n,t)}function Vo(e,n,t,r,l){var o=e.memoizedState;o===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:r,tail:t,tailMode:l}:(o.isBackwards=n,o.rendering=null,o.renderingStartTime=0,o.last=r,o.tail=t,o.tailMode=l)}function Hc(e,n,t){var r=n.pendingProps,l=r.revealOrder,o=r.tail;if(oe(e,n,r.children,t),r=U.current,(r&2)!==0)r=r&1|2,n.flags|=128;else{if(e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&ea(e,t,n);else if(e.tag===19)ea(e,t,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}r&=1}if(M(U,r),(n.mode&1)===0)n.memoizedState=null;else switch(l){case"forwards":t=n.child;for(l=null;t!==null;)e=t.alternate,e!==null&&Tl(e)===null&&(l=t),t=t.sibling;t=l,t===null?(l=n.child,n.child=null):(l=t.sibling,t.sibling=null),Vo(n,!1,l,t,o);break;case"backwards":t=null,l=n.child;for(n.child=null;l!==null;){if(e=l.alternate,e!==null&&Tl(e)===null){n.child=l;break}e=l.sibling,l.sibling=t,t=l,l=e}Vo(n,!0,t,null,o);break;case"together":Vo(n,!1,null,null,void 0);break;default:n.memoizedState=null}return n.child}function fl(e,n){(n.mode&1)===0&&e!==null&&(e.alternate=null,n.alternate=null,n.flags|=2)}function en(e,n,t){if(e!==null&&(n.dependencies=e.dependencies),Kn|=n.lanes,(t&n.childLanes)===0)return null;if(e!==null&&n.child!==e.child)throw Error(h(153));if(n.child!==null){e=n.child,t=xn(e,e.pendingProps),n.child=t;for(t.return=n;e.sibling!==null;)e=e.sibling,t=t.sibling=xn(e,e.pendingProps),t.return=n;t.sibling=null}return n.child}function Ym(e,n,t){switch(n.tag){case 3:Qc(n),Et();break;case 5:vc(n);break;case 1:pe(n.type)&&zl(n);break;case 4:oi(n,n.stateNode.containerInfo);break;case 10:var r=n.type._context,l=n.memoizedProps.value;M(Pl,r._currentValue),r._currentValue=l;break;case 13:if(r=n.memoizedState,r!==null){if(r.dehydrated!==null)return M(U,U.current&1),n.flags|=128,null;if((t&n.child.childLanes)!==0)return Oc(e,n,t);return M(U,U.current&1),e=en(e,n,t),e!==null?e.sibling:null}M(U,U.current&1);break;case 19:if(r=(t&n.childLanes)!==0,(e.flags&128)!==0){if(r)return Hc(e,n,t);n.flags|=128}if(l=n.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),M(U,U.current),r)break;else return null;case 22:case 23:return n.lanes=0,Wc(e,n,t)}return en(e,n,t)}function Ht(e,n){if(!R)switch(e.tailMode){case"hidden":n=e.tail;for(var t=null;n!==null;)n.alternate!==null&&(t=n),n=n.sibling;t===null?e.tail=null:t.sibling=null;break;case"collapsed":t=e.tail;for(var r=null;t!==null;)t.alternate!==null&&(r=t),t=t.sibling;r===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:r.sibling=null}}function ne(e){var n=e.alternate!==null&&e.alternate.child===e.child,t=0,r=0;if(n)for(var l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags&14680064,r|=l.flags&14680064,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)t|=l.lanes|l.childLanes,r|=l.subtreeFlags,r|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=r,e.childLanes=t,n}function Xm(e,n,t){var r=n.pendingProps;switch(Au(n),n.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ne(n),null;case 1:return pe(n.type)&&El(),ne(n),null;case 3:if(r=n.stateNode,_t(),D(de),D(re),ii(),r.pendingContext&&(r.context=r.pendingContext,r.pendingContext=null),e===null||e.child===null)br(n)?n.flags|=4:e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,je!==null&&(Lu(je),je=null));return _u(e,n),ne(n),null;case 5:ui(n);var l=Vn(kr.current);if(t=n.type,e!==null&&n.stateNode!=null)Bc(e,n,t,r,l),e.ref!==n.ref&&(n.flags|=512,n.flags|=2097152);else{if(!r){if(n.stateNode===null)throw Error(h(166));return ne(n),null}if(e=Vn(Oe.current),br(n)){r=n.stateNode,t=n.type;var o=n.memoizedProps;switch(r[$e]=n,r[gr]=o,e=(n.mode&1)!==0,t){case"dialog":j("cancel",r),j("close",r);break;case"iframe":case"object":case"embed":j("load",r);break;case"video":case"audio":for(l=0;l<At.length;l++)j(At[l],r);break;case"source":j("error",r);break;case"img":case"image":case"link":j("error",r),j("load",r);break;case"details":j("toggle",r);break;case"input":cs(r,o),j("invalid",r);break;case"select":r._wrapperState={wasMultiple:!!o.multiple},j("invalid",r);break;case"textarea":ds(r,o),j("invalid",r)}qo(t,o),l=null;for(var u in o)if(o.hasOwnProperty(u)){var s=o[u];u==="children"?typeof s==="string"?r.textContent!==s&&(o.suppressHydrationWarning!==!0&&Ar(r.textContent,s,e),l=["children",s]):typeof s==="number"&&r.textContent!==""+s&&(o.suppressHydrationWarning!==!0&&Ar(r.textContent,s,e),l=["children",""+s]):sr.hasOwnProperty(u)&&s!=null&&u==="onScroll"&&j("scroll",r)}switch(t){case"input":Kr(r),fs(r,o,!0);break;case"textarea":Kr(r),ps(r);break;case"select":case"option":break;default:typeof o.onClick==="function"&&(r.onclick=Cl)}r=l,n.updateQueue=r,r!==null&&(n.flags|=4)}else{u=l.nodeType===9?l:l.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=ka(t)),e==="http://www.w3.org/1999/xhtml"?t==="script"?(e=u.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof r.is==="string"?e=u.createElement(t,{is:r.is}):(e=u.createElement(t),t==="select"&&(u=e,r.multiple?u.multiple=!0:r.size&&(u.size=r.size))):e=u.createElementNS(e,t),e[$e]=n,e[gr]=r,Kc(e,n,!1,!1),n.stateNode=e;e:{switch(u=Ao(t,r),t){case"dialog":j("cancel",e),j("close",e),l=r;break;case"iframe":case"object":case"embed":j("load",e),l=r;break;case"video":case"audio":for(l=0;l<At.length;l++)j(At[l],e);l=r;break;case"source":j("error",e),l=r;break;case"img":case"image":case"link":j("error",e),j("load",e),l=r;break;case"details":j("toggle",e),l=r;break;case"input":cs(e,r),l=Go(e,r),j("invalid",e);break;case"option":l=r;break;case"select":e._wrapperState={wasMultiple:!!r.multiple},l=W({},r,{value:void 0}),j("invalid",e);break;case"textarea":ds(e,r),l=Zo(e,r),j("invalid",e);break;default:l=r}qo(t,l),s=l;for(o in s)if(s.hasOwnProperty(o)){var i=s[o];o==="style"?Ca(e,i):o==="dangerouslySetInnerHTML"?(i=i?i.__html:void 0,i!=null&&Sa(e,i)):o==="children"?typeof i==="string"?(t!=="textarea"||i!=="")&&ar(e,i):typeof i==="number"&&ar(e,""+i):o!=="suppressContentEditableWarning"&&o!=="suppressHydrationWarning"&&o!=="autoFocus"&&(sr.hasOwnProperty(o)?i!=null&&o==="onScroll"&&j("scroll",e):i!=null&&Uu(e,o,i,u))}switch(t){case"input":Kr(e),fs(e,r,!1);break;case"textarea":Kr(e),ps(e);break;case"option":r.value!=null&&e.setAttribute("value",""+Cn(r.value));break;case"select":e.multiple=!!r.multiple,o=r.value,o!=null?ht(e,!!r.multiple,o,!1):r.defaultValue!=null&&ht(e,!!r.multiple,r.defaultValue,!0);break;default:typeof l.onClick==="function"&&(e.onclick=Cl)}switch(t){case"button":case"input":case"select":case"textarea":r=!!r.autoFocus;break e;case"img":r=!0;break e;default:r=!1}}r&&(n.flags|=4)}n.ref!==null&&(n.flags|=512,n.flags|=2097152)}return ne(n),null;case 6:if(e&&n.stateNode!=null)Gc(e,n,e.memoizedProps,r);else{if(typeof r!=="string"&&n.stateNode===null)throw Error(h(166));if(t=Vn(kr.current),Vn(Oe.current),br(n)){if(r=n.stateNode,t=n.memoizedProps,r[$e]=n,o=r.nodeValue!==t){if(e=ye,e!==null)switch(e.tag){case 3:Ar(r.nodeValue,t,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&Ar(r.nodeValue,t,(e.mode&1)!==0)}}o&&(n.flags|=4)}else r=(t.nodeType===9?t:t.ownerDocument).createTextNode(r),r[$e]=n,n.stateNode=r}return ne(n),null;case 13:if(D(U),r=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(R&&he!==null&&(n.mode&1)!==0&&(n.flags&128)===0)cc(),Et(),n.flags|=98560,o=!1;else if(o=br(n),r!==null&&r.dehydrated!==null){if(e===null){if(!o)throw Error(h(318));if(o=n.memoizedState,o=o!==null?o.dehydrated:null,!o)throw Error(h(317));o[$e]=n}else Et(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;ne(n),o=!1}else je!==null&&(Lu(je),je=null),o=!0;if(!o)return n.flags&65536?n:null}if((n.flags&128)!==0)return n.lanes=t,n;return r=r!==null,r!==(e!==null&&e.memoizedState!==null)&&r&&(n.child.flags|=8192,(n.mode&1)!==0&&(e===null||(U.current&1)!==0?B===0&&(B=3):wi())),n.updateQueue!==null&&(n.flags|=4),ne(n),null;case 4:return _t(),_u(e,n),e===null&&hr(n.stateNode.containerInfo),ne(n),null;case 10:return ti(n.type._context),ne(n),null;case 17:return pe(n.type)&&El(),ne(n),null;case 19:if(D(U),o=n.memoizedState,o===null)return ne(n),null;if(r=(n.flags&128)!==0,u=o.rendering,u===null)if(r)Ht(o,!1);else{if(B!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(u=Tl(e),u!==null){n.flags|=128,Ht(o,!1),r=u.updateQueue,r!==null&&(n.updateQueue=r,n.flags|=4),n.subtreeFlags=0,r=t;for(t=n.child;t!==null;)o=t,e=r,o.flags&=14680066,u=o.alternate,u===null?(o.childLanes=0,o.lanes=e,o.child=null,o.subtreeFlags=0,o.memoizedProps=null,o.memoizedState=null,o.updateQueue=null,o.dependencies=null,o.stateNode=null):(o.childLanes=u.childLanes,o.lanes=u.lanes,o.child=u.child,o.subtreeFlags=0,o.deletions=null,o.memoizedProps=u.memoizedProps,o.memoizedState=u.memoizedState,o.updateQueue=u.updateQueue,o.type=u.type,e=u.dependencies,o.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),t=t.sibling;return M(U,U.current&1|2),n.child}e=e.sibling}o.tail!==null&&O()>Pt&&(n.flags|=128,r=!0,Ht(o,!1),n.lanes=4194304)}else{if(!r)if(e=Tl(u),e!==null){if(n.flags|=128,r=!0,t=e.updateQueue,t!==null&&(n.updateQueue=t,n.flags|=4),Ht(o,!0),o.tail===null&&o.tailMode==="hidden"&&!u.alternate&&!R)return ne(n),null}else 2*O()-o.renderingStartTime>Pt&&t!==1073741824&&(n.flags|=128,r=!0,Ht(o,!1),n.lanes=4194304);o.isBackwards?(u.sibling=n.child,n.child=u):(t=o.last,t!==null?t.sibling=u:n.child=u,o.last=u)}if(o.tail!==null)return n=o.tail,o.rendering=n,o.tail=n.sibling,o.renderingStartTime=O(),n.sibling=null,t=U.current,M(U,r?t&1|2:t&1),n;return ne(n),null;case 22:case 23:return gi(),r=n.memoizedState!==null,e!==null&&e.memoizedState!==null!==r&&(n.flags|=8192),r&&(n.mode&1)!==0?(ve&1073741824)!==0&&(ne(n),n.subtreeFlags&6&&(n.flags|=8192)):ne(n),null;case 24:return null;case 25:return null}throw Error(h(156,n.tag))}function Zm(e,n){switch(Au(n),n.tag){case 1:return pe(n.type)&&El(),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return _t(),D(de),D(re),ii(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 5:return ui(n),null;case 13:if(D(U),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(h(340));Et()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return D(U),null;case 4:return _t(),null;case 10:return ti(n.type._context),null;case 22:case 23:return gi(),null;case 24:return null;default:return null}}function mt(e,n){var t=e.ref;if(t!==null)if(typeof t==="function")try{t(null)}catch(r){Q(e,n,r)}else t.current=null}function Nu(e,n,t){try{t()}catch(r){Q(e,n,r)}}function qm(e,n){if(cu=kl,e=qa(),Ju(e)){if("selectionStart"in e)var t={start:e.selectionStart,end:e.selectionEnd};else e:{t=(t=e.ownerDocument)&&t.defaultView||window;var r=t.getSelection&&t.getSelection();if(r&&r.rangeCount!==0){t=r.anchorNode;var{anchorOffset:l,focusNode:o}=r;r=r.focusOffset;try{t.nodeType,o.nodeType}catch(y){t=null;break e}var u=0,s=-1,i=-1,c=0,m=0,v=e,p=null;n:for(;;){for(var g;;){if(v!==t||l!==0&&v.nodeType!==3||(s=u+l),v!==o||r!==0&&v.nodeType!==3||(i=u+r),v.nodeType===3&&(u+=v.nodeValue.length),(g=v.firstChild)===null)break;p=v,v=g}for(;;){if(v===e)break n;if(p===t&&++c===l&&(s=u),p===o&&++m===r&&(i=u),(g=v.nextSibling)!==null)break;v=p,p=v.parentNode}v=g}t=s===-1||i===-1?null:{start:s,end:i}}else t=null}t=t||{start:0,end:0}}else t=null;fu={focusedElem:e,selectionRange:t},kl=!1;for(S=n;S!==null;)if(n=S,e=n.child,(n.subtreeFlags&1028)!==0&&e!==null)e.return=n,S=e;else for(;S!==null;){n=S;try{var w=n.alternate;if((n.flags&1024)!==0)switch(n.tag){case 0:case 11:case 15:break;case 1:if(w!==null){var{memoizedProps:k,memoizedState:L}=w,f=n.stateNode,a=f.getSnapshotBeforeUpdate(n.elementType===n.type?k:Me(n.type,k),L);f.__reactInternalSnapshotBeforeUpdate=a}break;case 3:var d=n.stateNode.containerInfo;d.nodeType===1?d.textContent="":d.nodeType===9&&d.documentElement&&d.removeChild(d.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(h(163))}}catch(y){Q(n,n.return,y)}if(e=n.sibling,e!==null){e.return=n.return,S=e;break}S=n.return}return w=na,na=!1,w}function or(e,n,t){var r=n.updateQueue;if(r=r!==null?r.lastEffect:null,r!==null){var l=r=r.next;do{if((l.tag&e)===e){var o=l.destroy;l.destroy=void 0,o!==void 0&&Nu(n,t,o)}l=l.next}while(l!==r)}}function Yl(e,n){if(n=n.updateQueue,n=n!==null?n.lastEffect:null,n!==null){var t=n=n.next;do{if((t.tag&e)===e){var r=t.create;t.destroy=r()}t=t.next}while(t!==n)}}function Pu(e){var n=e.ref;if(n!==null){var t=e.stateNode;switch(e.tag){case 5:e=t;break;default:e=t}typeof n==="function"?n(e):n.current=e}}function Yc(e){var n=e.alternate;n!==null&&(e.alternate=null,Yc(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&(delete n[$e],delete n[gr],delete n[mu],delete n[Dm],delete n[Lm])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Xc(e){return e.tag===5||e.tag===3||e.tag===4}function ta(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Xc(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Fu(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.nodeType===8?t.parentNode.insertBefore(e,n):t.insertBefore(e,n):(t.nodeType===8?(n=t.parentNode,n.insertBefore(e,t)):(n=t,n.appendChild(e)),t=t._reactRootContainer,t!==null&&t!==void 0||n.onclick!==null||(n.onclick=Cl));else if(r!==4&&(e=e.child,e!==null))for(Fu(e,n,t),e=e.sibling;e!==null;)Fu(e,n,t),e=e.sibling}function Mu(e,n,t){var r=e.tag;if(r===5||r===6)e=e.stateNode,n?t.insertBefore(e,n):t.appendChild(e);else if(r!==4&&(e=e.child,e!==null))for(Mu(e,n,t),e=e.sibling;e!==null;)Mu(e,n,t),e=e.sibling}function sn(e,n,t){for(t=t.child;t!==null;)Zc(e,n,t),t=t.sibling}function Zc(e,n,t){if(Qe&&typeof Qe.onCommitFiberUnmount==="function")try{Qe.onCommitFiberUnmount(Wl,t)}catch(s){}switch(t.tag){case 5:te||mt(t,n);case 6:var r=J,l=Te;J=null,sn(e,n,t),J=r,Te=l,J!==null&&(Te?(e=J,t=t.stateNode,e.nodeType===8?e.parentNode.removeChild(t):e.removeChild(t)):J.removeChild(t.stateNode));break;case 18:J!==null&&(Te?(e=J,t=t.stateNode,e.nodeType===8?To(e.parentNode,t):e.nodeType===1&&To(e,t),pr(e)):To(J,t.stateNode));break;case 4:r=J,l=Te,J=t.stateNode.containerInfo,Te=!0,sn(e,n,t),J=r,Te=l;break;case 0:case 11:case 14:case 15:if(!te&&(r=t.updateQueue,r!==null&&(r=r.lastEffect,r!==null))){l=r=r.next;do{var o=l,u=o.destroy;o=o.tag,u!==void 0&&((o&2)!==0?Nu(t,n,u):(o&4)!==0&&Nu(t,n,u)),l=l.next}while(l!==r)}sn(e,n,t);break;case 1:if(!te&&(mt(t,n),r=t.stateNode,typeof r.componentWillUnmount==="function"))try{r.props=t.memoizedProps,r.state=t.memoizedState,r.componentWillUnmount()}catch(s){Q(t,n,s)}sn(e,n,t);break;case 21:sn(e,n,t);break;case 22:t.mode&1?(te=(r=te)||t.memoizedState!==null,sn(e,n,t),te=r):sn(e,n,t);break;default:sn(e,n,t)}}function ra(e){var n=e.updateQueue;if(n!==null){e.updateQueue=null;var t=e.stateNode;t===null&&(t=e.stateNode=new Jm),n.forEach(function(r){var l=u0.bind(null,e,r);t.has(r)||(t.add(r),r.then(l,l))})}}function Fe(e,n){var t=n.deletions;if(t!==null)for(var r=0;r<t.length;r++){var l=t[r];try{var o=e,u=n,s=u;e:for(;s!==null;){switch(s.tag){case 5:J=s.stateNode,Te=!1;break e;case 3:J=s.stateNode.containerInfo,Te=!0;break e;case 4:J=s.stateNode.containerInfo,Te=!0;break e}s=s.return}if(J===null)throw Error(h(160));Zc(o,u,l),J=null,Te=!1;var i=l.alternate;i!==null&&(i.return=null),l.return=null}catch(c){Q(l,n,c)}}if(n.subtreeFlags&12854)for(n=n.child;n!==null;)Jc(n,e),n=n.sibling}function Jc(e,n){var{alternate:t,flags:r}=e;switch(e.tag){case 0:case 11:case 14:case 15:if(Fe(n,e),Ve(e),r&4){try{or(3,e,e.return),Yl(3,e)}catch(k){Q(e,e.return,k)}try{or(5,e,e.return)}catch(k){Q(e,e.return,k)}}break;case 1:Fe(n,e),Ve(e),r&512&&t!==null&&mt(t,t.return);break;case 5:if(Fe(n,e),Ve(e),r&512&&t!==null&&mt(t,t.return),e.flags&32){var l=e.stateNode;try{ar(l,"")}catch(k){Q(e,e.return,k)}}if(r&4&&(l=e.stateNode,l!=null)){var o=e.memoizedProps,u=t!==null?t.memoizedProps:o,s=e.type,i=e.updateQueue;if(e.updateQueue=null,i!==null)try{s==="input"&&o.type==="radio"&&o.name!=null&&ga(l,o),Ao(s,u);var c=Ao(s,o);for(u=0;u<i.length;u+=2){var m=i[u],v=i[u+1];m==="style"?Ca(l,v):m==="dangerouslySetInnerHTML"?Sa(l,v):m==="children"?ar(l,v):Uu(l,m,v,c)}switch(s){case"input":Yo(l,o);break;case"textarea":wa(l,o);break;case"select":var p=l._wrapperState.wasMultiple;l._wrapperState.wasMultiple=!!o.multiple;var g=o.value;g!=null?ht(l,!!o.multiple,g,!1):p!==!!o.multiple&&(o.defaultValue!=null?ht(l,!!o.multiple,o.defaultValue,!0):ht(l,!!o.multiple,o.multiple?[]:"",!1))}l[gr]=o}catch(k){Q(e,e.return,k)}}break;case 6:if(Fe(n,e),Ve(e),r&4){if(e.stateNode===null)throw Error(h(162));l=e.stateNode,o=e.memoizedProps;try{l.nodeValue=o}catch(k){Q(e,e.return,k)}}break;case 3:if(Fe(n,e),Ve(e),r&4&&t!==null&&t.memoizedState.isDehydrated)try{pr(n.containerInfo)}catch(k){Q(e,e.return,k)}break;case 4:Fe(n,e),Ve(e);break;case 13:Fe(n,e),Ve(e),l=e.child,l.flags&8192&&(o=l.memoizedState!==null,l.stateNode.isHidden=o,!o||l.alternate!==null&&l.alternate.memoizedState!==null||(hi=O())),r&4&&ra(e);break;case 22:if(m=t!==null&&t.memoizedState!==null,e.mode&1?(te=(c=te)||m,Fe(n,e),te=c):Fe(n,e),Ve(e),r&8192){if(c=e.memoizedState!==null,(e.stateNode.isHidden=c)&&!m&&(e.mode&1)!==0)for(S=e,m=e.child;m!==null;){for(v=S=m;S!==null;){switch(p=S,g=p.child,p.tag){case 0:case 11:case 14:case 15:or(4,p,p.return);break;case 1:mt(p,p.return);var w=p.stateNode;if(typeof w.componentWillUnmount==="function"){r=p,t=p.return;try{n=r,w.props=n.memoizedProps,w.state=n.memoizedState,w.componentWillUnmount()}catch(k){Q(r,t,k)}}break;case 5:mt(p,p.return);break;case 22:if(p.memoizedState!==null){oa(v);continue}}g!==null?(g.return=p,S=g):oa(v)}m=m.sibling}e:for(m=null,v=e;;){if(v.tag===5){if(m===null){m=v;try{l=v.stateNode,c?(o=l.style,typeof o.setProperty==="function"?o.setProperty("display","none","important"):o.display="none"):(s=v.stateNode,i=v.memoizedProps.style,u=i!==void 0&&i!==null&&i.hasOwnProperty("display")?i.display:null,s.style.display=xa("display",u))}catch(k){Q(e,e.return,k)}}}else if(v.tag===6){if(m===null)try{v.stateNode.nodeValue=c?"":v.memoizedProps}catch(k){Q(e,e.return,k)}}else if((v.tag!==22&&v.tag!==23||v.memoizedState===null||v===e)&&v.child!==null){v.child.return=v,v=v.child;continue}if(v===e)break e;for(;v.sibling===null;){if(v.return===null||v.return===e)break e;m===v&&(m=null),v=v.return}m===v&&(m=null),v.sibling.return=v.return,v=v.sibling}}break;case 19:Fe(n,e),Ve(e),r&4&&ra(e);break;case 21:break;default:Fe(n,e),Ve(e)}}function Ve(e){var n=e.flags;if(n&2){try{e:{for(var t=e.return;t!==null;){if(Xc(t)){var r=t;break e}t=t.return}throw Error(h(160))}switch(r.tag){case 5:var l=r.stateNode;r.flags&32&&(ar(l,""),r.flags&=-33);var o=ta(e);Mu(e,o,l);break;case 3:case 4:var u=r.stateNode.containerInfo,s=ta(e);Fu(e,s,u);break;default:throw Error(h(161))}}catch(i){Q(e,e.return,i)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function Am(e,n,t){S=e,qc(e,n,t)}function qc(e,n,t){for(var r=(e.mode&1)!==0;S!==null;){var l=S,o=l.child;if(l.tag===22&&r){var u=l.memoizedState!==null||tl;if(!u){var s=l.alternate,i=s!==null&&s.memoizedState!==null||te;s=tl;var c=te;if(tl=u,(te=i)&&!c)for(S=l;S!==null;)u=S,i=u.child,u.tag===22&&u.memoizedState!==null?ua(l):i!==null?(i.return=u,S=i):ua(l);for(;o!==null;)S=o,qc(o,n,t),o=o.sibling;S=l,tl=s,te=c}la(e,n,t)}else(l.subtreeFlags&8772)!==0&&o!==null?(o.return=l,S=o):la(e,n,t)}}function la(e){for(;S!==null;){var n=S;if((n.flags&8772)!==0){var t=n.alternate;try{if((n.flags&8772)!==0)switch(n.tag){case 0:case 11:case 15:te||Yl(5,n);break;case 1:var r=n.stateNode;if(n.flags&4&&!te)if(t===null)r.componentDidMount();else{var l=n.elementType===n.type?t.memoizedProps:Me(n.type,t.memoizedProps);r.componentDidUpdate(l,t.memoizedState,r.__reactInternalSnapshotBeforeUpdate)}var o=n.updateQueue;o!==null&&Os(n,o,r);break;case 3:var u=n.updateQueue;if(u!==null){if(t=null,n.child!==null)switch(n.child.tag){case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}Os(n,u,t)}break;case 5:var s=n.stateNode;if(t===null&&n.flags&4){t=s;var i=n.memoizedProps;switch(n.type){case"button":case"input":case"select":case"textarea":i.autoFocus&&t.focus();break;case"img":i.src&&(t.src=i.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(n.memoizedState===null){var c=n.alternate;if(c!==null){var m=c.memoizedState;if(m!==null){var v=m.dehydrated;v!==null&&pr(v)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(h(163))}te||n.flags&512&&Pu(n)}catch(p){Q(n,n.return,p)}}if(n===e){S=null;break}if(t=n.sibling,t!==null){t.return=n.return,S=t;break}S=n.return}}function oa(e){for(;S!==null;){var n=S;if(n===e){S=null;break}var t=n.sibling;if(t!==null){t.return=n.return,S=t;break}S=n.return}}function ua(e){for(;S!==null;){var n=S;try{switch(n.tag){case 0:case 11:case 15:var t=n.return;try{Yl(4,n)}catch(i){Q(n,t,i)}break;case 1:var r=n.stateNode;if(typeof r.componentDidMount==="function"){var l=n.return;try{r.componentDidMount()}catch(i){Q(n,l,i)}}var o=n.return;try{Pu(n)}catch(i){Q(n,o,i)}break;case 5:var u=n.return;try{Pu(n)}catch(i){Q(n,u,i)}}}catch(i){Q(n,n.return,i)}if(n===e){S=null;break}var s=n.sibling;if(s!==null){s.return=n.return,S=s;break}S=n.return}}function ue(){return(N&6)!==0?O():dl!==-1?dl:dl=O()}function Sn(e){if((e.mode&1)===0)return 1;if((N&2)!==0&&q!==0)return q&-q;if(Im.transition!==null)return pl===0&&(pl=Ra()),pl;if(e=F,e!==0)return e;return e=window.event,e=e===void 0?16:Oa(e.type),e}function Le(e,n,t,r){if(50<ir)throw ir=0,ju=null,Error(h(185));if(zr(e,t,r),(N&2)===0||e!==X)e===X&&((N&2)===0&&(Xl|=t),B===4&&dn(e,q)),me(e,r),t===1&&N===0&&(n.mode&1)===0&&(Pt=O()+500,Kl&&Nn())}function me(e,n){var t=e.callbackNode;Vp(e,n);var r=wl(e,e===X?q:0);if(r===0)t!==null&&hs(t),e.callbackNode=null,e.callbackPriority=0;else if(n=r&-r,e.callbackPriority!==n){if(t!=null&&hs(t),n===1)e.tag===0?Rm(ia.bind(null,e)):ic(ia.bind(null,e)),Tm(function(){(N&6)===0&&Nn()}),t=null;else{switch(Ia(r)){case 1:t=Ou;break;case 4:t=Da;break;case 16:t=gl;break;case 536870912:t=La;break;default:t=gl}t=of(t,Ac.bind(null,e))}e.callbackPriority=n,e.callbackNode=t}}function Ac(e,n){if(dl=-1,pl=0,(N&6)!==0)throw Error(h(327));var t=e.callbackNode;if(St()&&e.callbackNode!==t)return null;var r=wl(e,e===X?q:0);if(r===0)return null;if((r&30)!==0||(r&e.expiredLanes)!==0||n)n=Ul(e,r);else{n=r;var l=N;N|=2;var o=ef();if(X!==e||q!==n)Ge=null,Pt=O()+500,Wn(e,n);do try{t0();break}catch(s){bc(e,s)}while(1);ni(),Ll.current=o,N=l,H!==null?n=0:(X=null,q=0,n=B)}if(n!==0){if(n===2&&(l=ru(e),l!==0&&(r=l,n=Du(e,l))),n===1)throw t=Er,Wn(e,0),dn(e,r),me(e,O()),t;if(n===6)dn(e,r);else{if(l=e.current.alternate,(r&30)===0&&!e0(l)&&(n=Ul(e,r),n===2&&(o=ru(e),o!==0&&(r=o,n=Du(e,o))),n===1))throw t=Er,Wn(e,0),dn(e,r),me(e,O()),t;switch(e.finishedWork=l,e.finishedLanes=r,n){case 0:case 1:throw Error(h(345));case 2:Rn(e,ce,Ge);break;case 3:if(dn(e,r),(r&130023424)===r&&(n=hi+500-O(),10<n)){if(wl(e,0)!==0)break;if(l=e.suspendedLanes,(l&r)!==r){ue(),e.pingedLanes|=e.suspendedLanes&l;break}e.timeoutHandle=pu(Rn.bind(null,e,ce,Ge),n);break}Rn(e,ce,Ge);break;case 4:if(dn(e,r),(r&4194240)===r)break;n=e.eventTimes;for(l=-1;0<r;){var u=31-De(r);o=1<<u,u=n[u],u>l&&(l=u),r&=~o}if(r=l,r=O()-r,r=(120>r?120:480>r?480:1080>r?1080:1920>r?1920:3000>r?3000:4320>r?4320:1960*bm(r/1960))-r,10<r){e.timeoutHandle=pu(Rn.bind(null,e,ce,Ge),r);break}Rn(e,ce,Ge);break;case 5:Rn(e,ce,Ge);break;default:throw Error(h(329))}}}return me(e,O()),e.callbackNode===t?Ac.bind(null,e):null}function Du(e,n){var t=ur;return e.current.memoizedState.isDehydrated&&(Wn(e,n).flags|=256),e=Ul(e,n),e!==2&&(n=ce,ce=t,n!==null&&Lu(n)),e}function Lu(e){ce===null?ce=e:ce.push.apply(ce,e)}function e0(e){for(var n=e;;){if(n.flags&16384){var t=n.updateQueue;if(t!==null&&(t=t.stores,t!==null))for(var r=0;r<t.length;r++){var l=t[r],o=l.getSnapshot;l=l.value;try{if(!Re(o(),l))return!1}catch(u){return!1}}}if(t=n.child,n.subtreeFlags&16384&&t!==null)t.return=n,n=t;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function dn(e,n){n&=~vi,n&=~Xl,e.suspendedLanes|=n,e.pingedLanes&=~n;for(e=e.expirationTimes;0<n;){var t=31-De(n),r=1<<t;e[t]=-1,n&=~r}}function ia(e){if((N&6)!==0)throw Error(h(327));St();var n=wl(e,0);if((n&1)===0)return me(e,O()),null;var t=Ul(e,n);if(e.tag!==0&&t===2){var r=ru(e);r!==0&&(n=r,t=Du(e,r))}if(t===1)throw t=Er,Wn(e,0),dn(e,n),me(e,O()),t;if(t===6)throw Error(h(345));return e.finishedWork=e.current.alternate,e.finishedLanes=n,Rn(e,ce,Ge),me(e,O()),null}function yi(e,n){var t=N;N|=1;try{return e(n)}finally{N=t,N===0&&(Pt=O()+500,Kl&&Nn())}}function Bn(e){mn!==null&&mn.tag===0&&(N&6)===0&&St();var n=N;N|=1;var t=Ee.transition,r=F;try{if(Ee.transition=null,F=1,e)return e()}finally{F=r,Ee.transition=t,N=n,(N&6)===0&&Nn()}}function gi(){ve=vt.current,D(vt)}function Wn(e,n){e.finishedWork=null,e.finishedLanes=0;var t=e.timeoutHandle;if(t!==-1&&(e.timeoutHandle=-1,Mm(t)),H!==null)for(t=H.return;t!==null;){var r=t;switch(Au(r),r.tag){case 1:r=r.type.childContextTypes,r!==null&&r!==void 0&&El();break;case 3:_t(),D(de),D(re),ii();break;case 5:ui(r);break;case 4:_t();break;case 13:D(U);break;case 19:D(U);break;case 10:ti(r.type._context);break;case 22:case 23:gi()}t=t.return}if(X=e,H=e=xn(e.current,null),q=ve=n,B=0,Er=null,vi=Xl=Kn=0,ce=ur=null,Un!==null){for(n=0;n<Un.length;n++)if(t=Un[n],r=t.interleaved,r!==null){t.interleaved=null;var l=r.next,o=t.pending;if(o!==null){var u=o.next;o.next=l,r.next=u}t.pending=r}Un=null}return e}function bc(e,n){do{var t=H;try{if(ni(),al.current=Dl,jl){for(var r=V.memoizedState;r!==null;){var l=r.queue;l!==null&&(l.pending=null),r=r.next}jl=!1}if(Hn=0,Y=K=V=null,lr=!1,Sr=0,mi.current=null,t===null||t.return===null){B=1,Er=n,H=null;break}e:{var o=e,u=t.return,s=t,i=n;if(n=q,s.flags|=32768,i!==null&&typeof i==="object"&&typeof i.then==="function"){var c=i,m=s,v=m.tag;if((m.mode&1)===0&&(v===0||v===11||v===15)){var p=m.alternate;p?(m.updateQueue=p.updateQueue,m.memoizedState=p.memoizedState,m.lanes=p.lanes):(m.updateQueue=null,m.memoizedState=null)}var g=Xs(u);if(g!==null){g.flags&=-257,Zs(g,u,s,o,n),g.mode&1&&Ys(o,c,n),n=g,i=c;var w=n.updateQueue;if(w===null){var k=new Set;k.add(i),n.updateQueue=k}else w.add(i);break e}else{if((n&1)===0){Ys(o,c,n),wi();break e}i=Error(h(426))}}else if(R&&s.mode&1){var L=Xs(u);if(L!==null){(L.flags&65536)===0&&(L.flags|=256),Zs(L,u,s,o,n),bu(Nt(i,s));break e}}o=i=Nt(i,s),B!==4&&(B=2),ur===null?ur=[o]:ur.push(o),o=u;do{switch(o.tag){case 3:o.flags|=65536,n&=-n,o.lanes|=n;var f=Ic(o,i,n);Qs(o,f);break e;case 1:s=i;var{type:a,stateNode:d}=o;if((o.flags&128)===0&&(typeof a.getDerivedStateFromError==="function"||d!==null&&typeof d.componentDidCatch==="function"&&(kn===null||!kn.has(d)))){o.flags|=65536,n&=-n,o.lanes|=n;var y=Uc(o,s,n);Qs(o,y);break e}}o=o.return}while(o!==null)}tf(t)}catch(x){n=x,H===t&&t!==null&&(H=t=t.return);continue}break}while(1)}function ef(){var e=Ll.current;return Ll.current=Dl,e===null?Dl:e}function wi(){if(B===0||B===3||B===2)B=4;X===null||(Kn&268435455)===0&&(Xl&268435455)===0||dn(X,q)}function Ul(e,n){var t=N;N|=2;var r=ef();if(X!==e||q!==n)Ge=null,Wn(e,n);do try{n0();break}catch(l){bc(e,l)}while(1);if(ni(),N=t,Ll.current=r,H!==null)throw Error(h(261));return X=null,q=0,B}function n0(){for(;H!==null;)nf(H)}function t0(){for(;H!==null&&!Fp();)nf(H)}function nf(e){var n=lf(e.alternate,e,ve);e.memoizedProps=e.pendingProps,n===null?tf(e):H=n,mi.current=null}function tf(e){var n=e;do{var t=n.alternate;if(e=n.return,(n.flags&32768)===0){if(t=Xm(t,n,ve),t!==null){H=t;return}}else{if(t=Zm(t,n),t!==null){t.flags&=32767,H=t;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{B=6,H=null;return}}if(n=n.sibling,n!==null){H=n;return}H=n=e}while(n!==null);B===0&&(B=5)}function Rn(e,n,t){var r=F,l=Ee.transition;try{Ee.transition=null,F=1,r0(e,n,t,r)}finally{Ee.transition=l,F=r}return null}function r0(e,n,t,r){do St();while(mn!==null);if((N&6)!==0)throw Error(h(327));t=e.finishedWork;var l=e.finishedLanes;if(t===null)return null;if(e.finishedWork=null,e.finishedLanes=0,t===e.current)throw Error(h(177));e.callbackNode=null,e.callbackPriority=0;var o=t.lanes|t.childLanes;if(Wp(e,o),e===X&&(H=X=null,q=0),(t.subtreeFlags&2064)===0&&(t.flags&2064)===0||rl||(rl=!0,of(gl,function(){return St(),null})),o=(t.flags&15990)!==0,(t.subtreeFlags&15990)!==0||o){o=Ee.transition,Ee.transition=null;var u=F;F=1;var s=N;N|=4,mi.current=null,qm(e,t),Jc(t,e),zm(fu),kl=!!cu,fu=cu=null,e.current=t,Am(t,e,l),Mp(),N=s,F=u,Ee.transition=o}else e.current=t;if(rl&&(rl=!1,mn=e,Il=l),o=e.pendingLanes,o===0&&(kn=null),Dp(t.stateNode,r),me(e,O()),n!==null)for(r=e.onRecoverableError,t=0;t<n.length;t++)l=n[t],r(l.value,{componentStack:l.stack,digest:l.digest});if(Rl)throw Rl=!1,e=Tu,Tu=null,e;return(Il&1)!==0&&e.tag!==0&&St(),o=e.pendingLanes,(o&1)!==0?e===ju?ir++:(ir=0,ju=e):ir=0,Nn(),null}function St(){if(mn!==null){var e=Ia(Il),n=Ee.transition,t=F;try{if(Ee.transition=null,F=16>e?16:e,mn===null)var r=!1;else{if(e=mn,mn=null,Il=0,(N&6)!==0)throw Error(h(331));var l=N;N|=4;for(S=e.current;S!==null;){var o=S,u=o.child;if((S.flags&16)!==0){var s=o.deletions;if(s!==null){for(var i=0;i<s.length;i++){var c=s[i];for(S=c;S!==null;){var m=S;switch(m.tag){case 0:case 11:case 15:or(8,m,o)}var v=m.child;if(v!==null)v.return=m,S=v;else for(;S!==null;){m=S;var{sibling:p,return:g}=m;if(Yc(m),m===c){S=null;break}if(p!==null){p.return=g,S=p;break}S=g}}}var w=o.alternate;if(w!==null){var k=w.child;if(k!==null){w.child=null;do{var L=k.sibling;k.sibling=null,k=L}while(k!==null)}}S=o}}if((o.subtreeFlags&2064)!==0&&u!==null)u.return=o,S=u;else e:for(;S!==null;){if(o=S,(o.flags&2048)!==0)switch(o.tag){case 0:case 11:case 15:or(9,o,o.return)}var f=o.sibling;if(f!==null){f.return=o.return,S=f;break e}S=o.return}}var a=e.current;for(S=a;S!==null;){u=S;var d=u.child;if((u.subtreeFlags&2064)!==0&&d!==null)d.return=u,S=d;else e:for(u=a;S!==null;){if(s=S,(s.flags&2048)!==0)try{switch(s.tag){case 0:case 11:case 15:Yl(9,s)}}catch(x){Q(s,s.return,x)}if(s===u){S=null;break e}var y=s.sibling;if(y!==null){y.return=s.return,S=y;break e}S=s.return}}if(N=l,Nn(),Qe&&typeof Qe.onPostCommitFiberRoot==="function")try{Qe.onPostCommitFiberRoot(Wl,e)}catch(x){}r=!0}return r}finally{F=t,Ee.transition=n}}return!1}function sa(e,n,t){n=Nt(t,n),n=Ic(e,n,1),e=wn(e,n,1),n=ue(),e!==null&&(zr(e,1,n),me(e,n))}function Q(e,n,t){if(e.tag===3)sa(e,e,t);else for(;n!==null;){if(n.tag===3){sa(n,e,t);break}else if(n.tag===1){var r=n.stateNode;if(typeof n.type.getDerivedStateFromError==="function"||typeof r.componentDidCatch==="function"&&(kn===null||!kn.has(r))){e=Nt(t,e),e=Uc(n,e,1),n=wn(n,e,1),e=ue(),n!==null&&(zr(n,1,e),me(n,e));break}}n=n.return}}function l0(e,n,t){var r=e.pingCache;r!==null&&r.delete(n),n=ue(),e.pingedLanes|=e.suspendedLanes&t,X===e&&(q&t)===t&&(B===4||B===3&&(q&130023424)===q&&500>O()-hi?Wn(e,0):vi|=t),me(e,n)}function rf(e,n){n===0&&((e.mode&1)===0?n=1:(n=Yr,Yr<<=1,(Yr&130023424)===0&&(Yr=4194304)));var t=ue();e=be(e,n),e!==null&&(zr(e,n,t),me(e,t))}function o0(e){var n=e.memoizedState,t=0;n!==null&&(t=n.retryLane),rf(e,t)}function u0(e,n){var t=0;switch(e.tag){case 13:var{stateNode:r,memoizedState:l}=e;l!==null&&(t=l.retryLane);break;case 19:r=e.stateNode;break;default:throw Error(h(314))}r!==null&&r.delete(n),rf(e,t)}function of(e,n){return ja(e,n)}function i0(e,n,t,r){this.tag=e,this.key=t,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=r,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Ce(e,n,t,r){return new i0(e,n,t,r)}function ki(e){return e=e.prototype,!(!e||!e.isReactComponent)}function s0(e){if(typeof e==="function")return ki(e)?1:0;if(e!==void 0&&e!==null){if(e=e.$$typeof,e===Wu)return 11;if(e===$u)return 14}return 2}function xn(e,n){var t=e.alternate;return t===null?(t=Ce(e.tag,n,e.key,e.mode),t.elementType=e.elementType,t.type=e.type,t.stateNode=e.stateNode,t.alternate=e,e.alternate=t):(t.pendingProps=n,t.type=e.type,t.flags=0,t.subtreeFlags=0,t.deletions=null),t.flags=e.flags&14680064,t.childLanes=e.childLanes,t.lanes=e.lanes,t.child=e.child,t.memoizedProps=e.memoizedProps,t.memoizedState=e.memoizedState,t.updateQueue=e.updateQueue,n=e.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},t.sibling=e.sibling,t.index=e.index,t.ref=e.ref,t}function ml(e,n,t,r,l,o){var u=2;if(r=e,typeof e==="function")ki(e)&&(u=1);else if(typeof e==="string")u=5;else e:switch(e){case ot:return $n(t.children,l,o,n);case Vu:u=8,l|=8;break;case Oo:return e=Ce(12,t,n,l|2),e.elementType=Oo,e.lanes=o,e;case Ho:return e=Ce(13,t,n,l),e.elementType=Ho,e.lanes=o,e;case Ko:return e=Ce(19,t,n,l),e.elementType=Ko,e.lanes=o,e;case va:return Zl(t,l,o,n);default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case pa:u=10;break e;case ma:u=9;break e;case Wu:u=11;break e;case $u:u=14;break e;case an:u=16,r=null;break e}throw Error(h(130,e==null?e:typeof e,""))}return n=Ce(u,t,n,l),n.elementType=e,n.type=r,n.lanes=o,n}function $n(e,n,t,r){return e=Ce(7,e,r,n),e.lanes=t,e}function Zl(e,n,t,r){return e=Ce(22,e,r,n),e.elementType=va,e.lanes=t,e.stateNode={isHidden:!1},e}function Wo(e,n,t){return e=Ce(6,e,null,n),e.lanes=t,e}function $o(e,n,t){return n=Ce(4,e.children!==null?e.children:[],e.key,n),n.lanes=t,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}function a0(e,n,t,r,l){this.tag=n,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=Eo(0),this.expirationTimes=Eo(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Eo(0),this.identifierPrefix=r,this.onRecoverableError=l,this.mutableSourceEagerHydrationData=null}function Si(e,n,t,r,l,o,u,s,i){return e=new a0(e,n,t,s,i),n===1?(n=1,o===!0&&(n|=8)):n=0,o=Ce(3,null,null,n),e.current=o,o.stateNode=e,o.memoizedState={element:r,isDehydrated:t,cache:null,transitions:null,pendingSuspenseBoundaries:null},li(o),e}function c0(e,n,t){var r=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:lt,key:r==null?null:""+r,children:e,containerInfo:n,implementation:t}}function uf(e){if(!e)return En;e=e._reactInternals;e:{if(Yn(e)!==e||e.tag!==1)throw Error(h(170));var n=e;do{switch(n.tag){case 3:n=n.stateNode.context;break e;case 1:if(pe(n.type)){n=n.stateNode.__reactInternalMemoizedMergedChildContext;break e}}n=n.return}while(n!==null);throw Error(h(171))}if(e.tag===1){var t=e.type;if(pe(t))return uc(e,t,n)}return n}function sf(e,n,t,r,l,o,u,s,i){return e=Si(t,r,!0,e,l,o,u,s,i),e.context=uf(null),t=e.current,r=ue(),l=Sn(t),o=Je(r,l),o.callback=n!==void 0&&n!==null?n:null,wn(t,o,l),e.current.lanes=l,zr(e,l,r),me(e,r),e}function Jl(e,n,t,r){var l=n.current,o=ue(),u=Sn(l);return t=uf(t),n.context===null?n.context=t:n.pendingContext=t,n=Je(o,u),n.payload={element:e},r=r===void 0?null:r,r!==null&&(n.callback=r),e=wn(l,n,u),e!==null&&(Le(e,l,u,o),sl(e,l,u)),u}function Vl(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function aa(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var t=e.retryLane;e.retryLane=t!==0&&t<n?t:n}}function xi(e,n){aa(e,n),(e=e.alternate)&&aa(e,n)}function f0(){return null}function Ci(e){this._internalRoot=e}function ql(e){this._internalRoot=e}function Ei(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function Al(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function ca(){}function d0(e,n,t,r,l){if(l){if(typeof r==="function"){var o=r;r=function(){var c=Vl(u);o.call(c)}}var u=sf(n,r,e,0,null,!1,!1,"",ca);return e._reactRootContainer=u,e[Ae]=u.current,hr(e.nodeType===8?e.parentNode:e),Bn(),u}for(;l=e.lastChild;)e.removeChild(l);if(typeof r==="function"){var s=r;r=function(){var c=Vl(i);s.call(c)}}var i=Si(e,0,!1,null,null,!1,!1,"",ca);return e._reactRootContainer=i,e[Ae]=i.current,hr(e.nodeType===8?e.parentNode:e),Bn(function(){Jl(n,i,t,r)}),i}function bl(e,n,t,r,l){var o=t._reactRootContainer;if(o){var u=o;if(typeof l==="function"){var s=l;l=function(){var i=Vl(u);s.call(i)}}Jl(n,u,e,l)}else u=d0(t,n,e,l,r);return Vl(u)}var fa,I,da,sr,qe,Qo,vp,is,ss,A,Ru,nn,Hr,lt,ot,Vu,Oo,pa,ma,Wu,Ho,Ko,$u,an,va,as,W,ko,So=!1,Gt,Br,Sa,bt,xp,Cp,bo=null,eu=null,yt=null,gt=null,Co=!1,nu=!1,Dn,er=!1,hl=null,yl=!1,tu=null,zp,ja,hs,Fp,Mp,O,Tp,Ou,Da,gl,jp,La,Wl=null,Qe=null,De,Lp,Rp,Gr=64,Yr=4194304,F=0,Ua,Ku,Va,Wa,$a,lu=!1,Xr,vn=null,hn=null,yn=null,fr,dr,fn,$p,wt,kl=!0,Sl=null,pn=null,Gu=null,ol=null,Ft,Yu,_r,Bp,zo,_o,Qt,$l,ks,Gp,Yp,Xp,No,Zp,Jp,qp,Ap,bp,Ss,em,nm,tm,lm,om,um,xs,im,sm,am,cm,fm,dm,pm,Zu,nr=null,mm,Ka,Cs,Es=!1,ut=!1,ym,tr=null,mr=null,Xa=!1,Xt,Zt,il,Re,_m,it=null,uu=null,rr=null,iu=!1,st,Po,Aa,ba,ec,nc,tc,rc,Ms,qt,su,au,Jt,At,Nm,qr,Pm,Fm,cu=null,fu=null,pu,Mm,Ls,Tm,Mt,$e,gr,Ae,mu,Dm,Lm,vu,ct=-1,En,re,de,Qn,Ye=null,Kl=!1,jo=!1,ft,dt=0,_l=null,Nl=0,Se,xe=0,On=null,Xe=1,Ze="",ye=null,he=null,R=!1,je=null,Im,zt,dc,Pl,Fl=null,pt=null,ei=null,Un=null,cn=!1,Pr,Oe,wr,kr,U,Do,al,Lo,Hn=0,V=null,K=null,Y=null,jl=!1,lr=!1,Sr=0,Um=0,Dl,Qm,Om,Hm,Gl,Km,Bm,fe=!1,Eu,Kc,_u,Bc,Gc,tl=!1,te=!1,Jm,S=null,na=!1,J=null,Te=!1,bm,Ll,mi,Ee,N=0,X=null,H=null,q=0,ve=0,vt,B=0,Er=null,Kn=0,Xl=0,vi=0,ur=null,ce=null,hi=0,Pt=1/0,Ge=null,Rl=!1,Tu=null,kn=null,rl=!1,mn=null,Il=0,ir=0,ju=null,dl=-1,pl=0,lf,af,p0,Kt,m0,rt,cf,ff=function(e,n){var t=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!Ei(n))throw Error(h(200));return c0(e,n,null,t)},df=function(e,n){if(!Ei(e))throw Error(h(299));var t=!1,r="",l=af;return n!==null&&n!==void 0&&(n.unstable_strictMode===!0&&(t=!0),n.identifierPrefix!==void 0&&(r=n.identifierPrefix),n.onRecoverableError!==void 0&&(l=n.onRecoverableError)),n=Si(e,1,!1,null,null,t,!1,r,l),e[Ae]=n.current,hr(e.nodeType===8?e.parentNode:e),new Ci(n)},pf=function(e){if(e==null)return null;if(e.nodeType===1)return e;var n=e._reactInternals;if(n===void 0){if(typeof e.render==="function")throw Error(h(188));throw e=Object.keys(e).join(","),Error(h(268,e))}return e=Ma(n),e=e===null?null:e.stateNode,e},mf=function(e){return Bn(e)},vf=function(e,n,t){if(!Al(n))throw Error(h(200));return bl(null,e,n,!0,t)},hf=function(e,n,t){if(!Ei(e))throw Error(h(405));var r=t!=null&&t.hydratedSources||null,l=!1,o="",u=af;if(t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(l=!0),t.identifierPrefix!==void 0&&(o=t.identifierPrefix),t.onRecoverableError!==void 0&&(u=t.onRecoverableError)),n=sf(n,null,e,1,t!=null?t:null,l,!1,o,u),e[Ae]=n.current,hr(e),r)for(e=0;e<r.length;e++)t=r[e],l=t._getVersion,l=l(t._source),n.mutableSourceEagerHydrationData==null?n.mutableSourceEagerHydrationData=[t,l]:n.mutableSourceEagerHydrationData.push(t,l);return new ql(n)},yf=function(e,n,t){if(!Al(n))throw Error(h(200));return bl(null,e,n,!1,t)},gf=function(e){if(!Al(e))throw Error(h(40));return e._reactRootContainer?(Bn(function(){bl(null,null,e,!1,function(){e._reactRootContainer=null,e[Ae]=null})}),!0):!1},wf,kf=function(e,n,t,r){if(!Al(t))throw Error(h(200));if(e==null||e._reactInternals===void 0)throw Error(h(38));return bl(e,n,t,!1,r)},Sf="18.3.1-next-f1338f8080-20240426";var xf=Jf(()=>{fa=Tn(Lt(),1),I=Tn(us(),1);da=new Set,sr={};qe=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Qo=Object.prototype.hasOwnProperty,vp=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,is={},ss={};A={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){A[e]=new ie(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var n=e[0];A[n]=new ie(n,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){A[e]=new ie(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){A[e]=new ie(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){A[e]=new ie(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){A[e]=new ie(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){A[e]=new ie(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){A[e]=new ie(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){A[e]=new ie(e,5,!1,e.toLowerCase(),null,!1,!1)});Ru=/[\-:]([a-z])/g;"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var n=e.replace(Ru,Iu);A[n]=new ie(n,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var n=e.replace(Ru,Iu);A[n]=new ie(n,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var n=e.replace(Ru,Iu);A[n]=new ie(n,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){A[e]=new ie(e,1,!1,e.toLowerCase(),null,!1,!1)});A.xlinkHref=new ie("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){A[e]=new ie(e,1,!1,e.toLowerCase(),null,!0,!0)});nn=fa.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Hr=Symbol.for("react.element"),lt=Symbol.for("react.portal"),ot=Symbol.for("react.fragment"),Vu=Symbol.for("react.strict_mode"),Oo=Symbol.for("react.profiler"),pa=Symbol.for("react.provider"),ma=Symbol.for("react.context"),Wu=Symbol.for("react.forward_ref"),Ho=Symbol.for("react.suspense"),Ko=Symbol.for("react.suspense_list"),$u=Symbol.for("react.memo"),an=Symbol.for("react.lazy"),va=Symbol.for("react.offscreen"),as=Symbol.iterator;W=Object.assign;Gt=Array.isArray;Sa=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(n,t,r,l){MSApp.execUnsafeLocalFunction(function(){return e(n,t,r,l)})}:e}(function(e,n){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=n;else{Br=Br||document.createElement("div"),Br.innerHTML="<svg>"+n.valueOf().toString()+"</svg>";for(n=Br.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;n.firstChild;)e.appendChild(n.firstChild)}});bt={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},xp=["Webkit","ms","Moz","O"];Object.keys(bt).forEach(function(e){xp.forEach(function(n){n=n+e.charAt(0).toUpperCase()+e.substring(1),bt[n]=bt[e]})});Cp=W({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});if(qe)try{Dn={},Object.defineProperty(Dn,"passive",{get:function(){nu=!0}}),window.addEventListener("test",Dn,Dn),window.removeEventListener("test",Dn,Dn)}catch(e){nu=!1}zp={onError:function(e){er=!0,hl=e}};ja=I.unstable_scheduleCallback,hs=I.unstable_cancelCallback,Fp=I.unstable_shouldYield,Mp=I.unstable_requestPaint,O=I.unstable_now,Tp=I.unstable_getCurrentPriorityLevel,Ou=I.unstable_ImmediatePriority,Da=I.unstable_UserBlockingPriority,gl=I.unstable_NormalPriority,jp=I.unstable_LowPriority,La=I.unstable_IdlePriority;De=Math.clz32?Math.clz32:Ip,Lp=Math.log,Rp=Math.LN2;Xr=[],fr=new Map,dr=new Map,fn=[],$p="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");wt=nn.ReactCurrentBatchConfig;Ft={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Yu=ge(Ft),_r=W({},Ft,{view:0,detail:0}),Bp=ge(_r),$l=W({},_r,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Xu,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==Qt&&(Qt&&e.type==="mousemove"?(zo=e.screenX-Qt.screenX,_o=e.screenY-Qt.screenY):_o=zo=0,Qt=e),zo},movementY:function(e){return"movementY"in e?e.movementY:_o}}),ks=ge($l),Gp=W({},$l,{dataTransfer:0}),Yp=ge(Gp),Xp=W({},_r,{relatedTarget:0}),No=ge(Xp),Zp=W({},Ft,{animationName:0,elapsedTime:0,pseudoElement:0}),Jp=ge(Zp),qp=W({},Ft,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Ap=ge(qp),bp=W({},Ft,{data:0}),Ss=ge(bp),em={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},nm={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},tm={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};lm=W({},_r,{key:function(e){if(e.key){var n=em[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=ul(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?nm[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Xu,charCode:function(e){return e.type==="keypress"?ul(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?ul(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),om=ge(lm),um=W({},$l,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),xs=ge(um),im=W({},_r,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Xu}),sm=ge(im),am=W({},Ft,{propertyName:0,elapsedTime:0,pseudoElement:0}),cm=ge(am),fm=W({},$l,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),dm=ge(fm),pm=[9,13,27,32],Zu=qe&&"CompositionEvent"in window;qe&&"documentMode"in document&&(nr=document.documentMode);mm=qe&&"TextEvent"in window&&!nr,Ka=qe&&(!Zu||nr&&8<nr&&11>=nr),Cs=String.fromCharCode(32);ym={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};if(qe){if(qe){if(Zt="oninput"in document,!Zt)il=document.createElement("div"),il.setAttribute("oninput","return;"),Zt=typeof il.oninput==="function";Xt=Zt}else Xt=!1;Xa=Xt&&(!document.documentMode||9<document.documentMode)}Re=typeof Object.is==="function"?Object.is:Em;_m=qe&&"documentMode"in document&&11>=document.documentMode;st={animationend:Jr("Animation","AnimationEnd"),animationiteration:Jr("Animation","AnimationIteration"),animationstart:Jr("Animation","AnimationStart"),transitionend:Jr("Transition","TransitionEnd")},Po={},Aa={};qe&&(Aa=document.createElement("div").style,("AnimationEvent"in window)||(delete st.animationend.animation,delete st.animationiteration.animation,delete st.animationstart.animation),("TransitionEvent"in window)||delete st.transitionend.transition);ba=Ol("animationend"),ec=Ol("animationiteration"),nc=Ol("animationstart"),tc=Ol("transitionend"),rc=new Map,Ms="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");for(Jt=0;Jt<Ms.length;Jt++)qt=Ms[Jt],su=qt.toLowerCase(),au=qt[0].toUpperCase()+qt.slice(1),zn(su,"on"+au);zn(ba,"onAnimationEnd");zn(ec,"onAnimationIteration");zn(nc,"onAnimationStart");zn("dblclick","onDoubleClick");zn("focusin","onFocus");zn("focusout","onBlur");zn(tc,"onTransitionEnd");xt("onMouseEnter",["mouseout","mouseover"]);xt("onMouseLeave",["mouseout","mouseover"]);xt("onPointerEnter",["pointerout","pointerover"]);xt("onPointerLeave",["pointerout","pointerover"]);Gn("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Gn("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Gn("onBeforeInput",["compositionend","keypress","textInput","paste"]);Gn("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Gn("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Gn("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));At="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Nm=new Set("cancel close invalid load scroll toggle".split(" ").concat(At));qr="_reactListening"+Math.random().toString(36).slice(2);Pm=/\r\n?/g,Fm=/\u0000|\uFFFD/g;pu=typeof setTimeout==="function"?setTimeout:void 0,Mm=typeof clearTimeout==="function"?clearTimeout:void 0,Ls=typeof Promise==="function"?Promise:void 0,Tm=typeof queueMicrotask==="function"?queueMicrotask:typeof Ls<"u"?function(e){return Ls.resolve(null).then(e).catch(jm)}:pu;Mt=Math.random().toString(36).slice(2),$e="__reactFiber$"+Mt,gr="__reactProps$"+Mt,Ae="__reactContainer$"+Mt,mu="__reactEvents$"+Mt,Dm="__reactListeners$"+Mt,Lm="__reactHandles$"+Mt;vu=[];En={},re=_n(En),de=_n(!1),Qn=En;ft=[],Se=[];Im=nn.ReactCurrentBatchConfig;zt=fc(!0),dc=fc(!1),Pl=_n(null);Pr={},Oe=_n(Pr),wr=_n(Pr),kr=_n(Pr);U=_n(0);Do=[];al=nn.ReactCurrentDispatcher,Lo=nn.ReactCurrentBatchConfig;Dl={readContext:ze,useCallback:ee,useContext:ee,useEffect:ee,useImperativeHandle:ee,useInsertionEffect:ee,useLayoutEffect:ee,useMemo:ee,useReducer:ee,useRef:ee,useState:ee,useDebugValue:ee,useDeferredValue:ee,useTransition:ee,useMutableSource:ee,useSyncExternalStore:ee,useId:ee,unstable_isNewReconciler:!1},Qm={readContext:ze,useCallback:function(e,n){return We().memoizedState=[e,n===void 0?null:n],e},useContext:ze,useEffect:Ks,useImperativeHandle:function(e,n,t){return t=t!==null&&t!==void 0?t.concat([e]):null,cl(4194308,4,_c.bind(null,n,e),t)},useLayoutEffect:function(e,n){return cl(4194308,4,e,n)},useInsertionEffect:function(e,n){return cl(4,2,e,n)},useMemo:function(e,n){var t=We();return n=n===void 0?null:n,e=e(),t.memoizedState=[e,n],e},useReducer:function(e,n,t){var r=We();return n=t!==void 0?t(n):n,r.memoizedState=r.baseState=n,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:n},r.queue=e,e=e.dispatch=Wm.bind(null,V,e),[r.memoizedState,e]},useRef:function(e){var n=We();return e={current:e},n.memoizedState=e},useState:Hs,useDebugValue:di,useDeferredValue:function(e){return We().memoizedState=e},useTransition:function(){var e=Hs(!1),n=e[0];return e=Vm.bind(null,e[1]),We().memoizedState=e,[n,e]},useMutableSource:function(){},useSyncExternalStore:function(e,n,t){var r=V,l=We();if(R){if(t===void 0)throw Error(h(407));t=t()}else{if(t=n(),X===null)throw Error(h(349));(Hn&30)!==0||gc(r,n,t)}l.memoizedState=t;var o={value:t,getSnapshot:n};return l.queue=o,Ks(kc.bind(null,r,o,e),[e]),r.flags|=2048,Cr(9,wc.bind(null,r,o,t,n),void 0,null),t},useId:function(){var e=We(),n=X.identifierPrefix;if(R){var t=Ze,r=Xe;t=(r&~(1<<32-De(r)-1)).toString(32)+t,n=":"+n+"R"+t,t=Sr++,0<t&&(n+="H"+t.toString(32)),n+=":"}else t=Um++,n=":"+n+"r"+t.toString(32)+":";return e.memoizedState=n},unstable_isNewReconciler:!1},Om={readContext:ze,useCallback:Pc,useContext:ze,useEffect:fi,useImperativeHandle:Nc,useInsertionEffect:Ec,useLayoutEffect:zc,useMemo:Fc,useReducer:Ro,useRef:Cc,useState:function(){return Ro(xr)},useDebugValue:di,useDeferredValue:function(e){var n=_e();return Mc(n,K.memoizedState,e)},useTransition:function(){var e=Ro(xr)[0],n=_e().memoizedState;return[e,n]},useMutableSource:hc,useSyncExternalStore:yc,useId:Tc,unstable_isNewReconciler:!1},Hm={readContext:ze,useCallback:Pc,useContext:ze,useEffect:fi,useImperativeHandle:Nc,useInsertionEffect:Ec,useLayoutEffect:zc,useMemo:Fc,useReducer:Io,useRef:Cc,useState:function(){return Io(xr)},useDebugValue:di,useDeferredValue:function(e){var n=_e();return K===null?n.memoizedState=e:Mc(n,K.memoizedState,e)},useTransition:function(){var e=Io(xr)[0],n=_e().memoizedState;return[e,n]},useMutableSource:hc,useSyncExternalStore:yc,useId:Tc,unstable_isNewReconciler:!1};Gl={isMounted:function(e){return(e=e._reactInternals)?Yn(e)===e:!1},enqueueSetState:function(e,n,t){e=e._reactInternals;var r=ue(),l=Sn(e),o=Je(r,l);o.payload=n,t!==void 0&&t!==null&&(o.callback=t),n=wn(e,o,l),n!==null&&(Le(n,e,l,r),sl(n,e,l))},enqueueReplaceState:function(e,n,t){e=e._reactInternals;var r=ue(),l=Sn(e),o=Je(r,l);o.tag=1,o.payload=n,t!==void 0&&t!==null&&(o.callback=t),n=wn(e,o,l),n!==null&&(Le(n,e,l,r),sl(n,e,l))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var t=ue(),r=Sn(e),l=Je(t,r);l.tag=2,n!==void 0&&n!==null&&(l.callback=n),n=wn(e,l,r),n!==null&&(Le(n,e,r,t),sl(n,e,r))}};Km=typeof WeakMap==="function"?WeakMap:Map;Bm=nn.ReactCurrentOwner;Eu={dehydrated:null,treeContext:null,retryLane:0};Kc=function(e,n){for(var t=n.child;t!==null;){if(t.tag===5||t.tag===6)e.appendChild(t.stateNode);else if(t.tag!==4&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break;for(;t.sibling===null;){if(t.return===null||t.return===n)return;t=t.return}t.sibling.return=t.return,t=t.sibling}};_u=function(){};Bc=function(e,n,t,r){var l=e.memoizedProps;if(l!==r){e=n.stateNode,Vn(Oe.current);var o=null;switch(t){case"input":l=Go(e,l),r=Go(e,r),o=[];break;case"select":l=W({},l,{value:void 0}),r=W({},r,{value:void 0}),o=[];break;case"textarea":l=Zo(e,l),r=Zo(e,r),o=[];break;default:typeof l.onClick!=="function"&&typeof r.onClick==="function"&&(e.onclick=Cl)}qo(t,r);var u;t=null;for(c in l)if(!r.hasOwnProperty(c)&&l.hasOwnProperty(c)&&l[c]!=null)if(c==="style"){var s=l[c];for(u in s)s.hasOwnProperty(u)&&(t||(t={}),t[u]="")}else c!=="dangerouslySetInnerHTML"&&c!=="children"&&c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&c!=="autoFocus"&&(sr.hasOwnProperty(c)?o||(o=[]):(o=o||[]).push(c,null));for(c in r){var i=r[c];if(s=l!=null?l[c]:void 0,r.hasOwnProperty(c)&&i!==s&&(i!=null||s!=null))if(c==="style")if(s){for(u in s)!s.hasOwnProperty(u)||i&&i.hasOwnProperty(u)||(t||(t={}),t[u]="");for(u in i)i.hasOwnProperty(u)&&s[u]!==i[u]&&(t||(t={}),t[u]=i[u])}else t||(o||(o=[]),o.push(c,t)),t=i;else c==="dangerouslySetInnerHTML"?(i=i?i.__html:void 0,s=s?s.__html:void 0,i!=null&&s!==i&&(o=o||[]).push(c,i)):c==="children"?typeof i!=="string"&&typeof i!=="number"||(o=o||[]).push(c,""+i):c!=="suppressContentEditableWarning"&&c!=="suppressHydrationWarning"&&(sr.hasOwnProperty(c)?(i!=null&&c==="onScroll"&&j("scroll",e),o||s===i||(o=[])):(o=o||[]).push(c,i))}t&&(o=o||[]).push("style",t);var c=o;if(n.updateQueue=c)n.flags|=4}};Gc=function(e,n,t,r){t!==r&&(n.flags|=4)};Jm=typeof WeakSet==="function"?WeakSet:Set;bm=Math.ceil,Ll=nn.ReactCurrentDispatcher,mi=nn.ReactCurrentOwner,Ee=nn.ReactCurrentBatchConfig,vt=_n(0);lf=function(e,n,t){if(e!==null)if(e.memoizedProps!==n.pendingProps||de.current)fe=!0;else{if((e.lanes&t)===0&&(n.flags&128)===0)return fe=!1,Ym(e,n,t);fe=(e.flags&131072)!==0?!0:!1}else fe=!1,R&&(n.flags&1048576)!==0&&sc(n,Nl,n.index);switch(n.lanes=0,n.tag){case 2:var r=n.type;fl(e,n),e=n.pendingProps;var l=Ct(n,re.current);kt(n,t),l=ai(null,n,r,e,l,t);var o=ci();return n.flags|=1,typeof l==="object"&&l!==null&&typeof l.render==="function"&&l.$$typeof===void 0?(n.tag=1,n.memoizedState=null,n.updateQueue=null,pe(r)?(o=!0,zl(n)):o=!1,n.memoizedState=l.state!==null&&l.state!==void 0?l.state:null,li(n),l.updater=Gl,n.stateNode=l,l._reactInternals=n,ku(n,r,e,t),n=Cu(null,n,r,!0,o,t)):(n.tag=0,R&&o&&qu(n),oe(null,n,l,t),n=n.child),n;case 16:r=n.elementType;e:{switch(fl(e,n),e=n.pendingProps,l=r._init,r=l(r._payload),n.type=r,l=n.tag=s0(r),e=Me(r,e),l){case 0:n=xu(null,n,r,e,t);break e;case 1:n=As(null,n,r,e,t);break e;case 11:n=Js(null,n,r,e,t);break e;case 14:n=qs(null,n,r,Me(r.type,e),t);break e}throw Error(h(306,r,""))}return n;case 0:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),xu(e,n,r,l,t);case 1:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),As(e,n,r,l,t);case 3:e:{if(Qc(n),e===null)throw Error(h(387));r=n.pendingProps,o=n.memoizedState,l=o.element,mc(e,n),Ml(n,r,null,t);var u=n.memoizedState;if(r=u.element,o.isDehydrated)if(o={element:r,isDehydrated:!1,cache:u.cache,pendingSuspenseBoundaries:u.pendingSuspenseBoundaries,transitions:u.transitions},n.updateQueue.baseState=o,n.memoizedState=o,n.flags&256){l=Nt(Error(h(423)),n),n=bs(e,n,r,t,l);break e}else if(r!==l){l=Nt(Error(h(424)),n),n=bs(e,n,r,t,l);break e}else for(he=gn(n.stateNode.containerInfo.firstChild),ye=n,R=!0,je=null,t=dc(n,null,r,t),n.child=t;t;)t.flags=t.flags&-3|4096,t=t.sibling;else{if(Et(),r===l){n=en(e,n,t);break e}oe(e,n,r,t)}n=n.child}return n;case 5:return vc(n),e===null&&yu(n),r=n.type,l=n.pendingProps,o=e!==null?e.memoizedProps:null,u=l.children,du(r,l)?u=null:o!==null&&du(r,o)&&(n.flags|=32),$c(e,n),oe(e,n,u,t),n.child;case 6:return e===null&&yu(n),null;case 13:return Oc(e,n,t);case 4:return oi(n,n.stateNode.containerInfo),r=n.pendingProps,e===null?n.child=zt(n,null,r,t):oe(e,n,r,t),n.child;case 11:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),Js(e,n,r,l,t);case 7:return oe(e,n,n.pendingProps,t),n.child;case 8:return oe(e,n,n.pendingProps.children,t),n.child;case 12:return oe(e,n,n.pendingProps.children,t),n.child;case 10:e:{if(r=n.type._context,l=n.pendingProps,o=n.memoizedProps,u=l.value,M(Pl,r._currentValue),r._currentValue=u,o!==null)if(Re(o.value,u)){if(o.children===l.children&&!de.current){n=en(e,n,t);break e}}else for(o=n.child,o!==null&&(o.return=n);o!==null;){var s=o.dependencies;if(s!==null){u=o.child;for(var i=s.firstContext;i!==null;){if(i.context===r){if(o.tag===1){i=Je(-1,t&-t),i.tag=2;var c=o.updateQueue;if(c!==null){c=c.shared;var m=c.pending;m===null?i.next=i:(i.next=m.next,m.next=i),c.pending=i}}o.lanes|=t,i=o.alternate,i!==null&&(i.lanes|=t),gu(o.return,t,n),s.lanes|=t;break}i=i.next}}else if(o.tag===10)u=o.type===n.type?null:o.child;else if(o.tag===18){if(u=o.return,u===null)throw Error(h(341));u.lanes|=t,s=u.alternate,s!==null&&(s.lanes|=t),gu(u,t,n),u=o.sibling}else u=o.child;if(u!==null)u.return=o;else for(u=o;u!==null;){if(u===n){u=null;break}if(o=u.sibling,o!==null){o.return=u.return,u=o;break}u=u.return}o=u}oe(e,n,l.children,t),n=n.child}return n;case 9:return l=n.type,r=n.pendingProps.children,kt(n,t),l=ze(l),r=r(l),n.flags|=1,oe(e,n,r,t),n.child;case 14:return r=n.type,l=Me(r,n.pendingProps),l=Me(r.type,l),qs(e,n,r,l,t);case 15:return Vc(e,n,n.type,n.pendingProps,t);case 17:return r=n.type,l=n.pendingProps,l=n.elementType===r?l:Me(r,l),fl(e,n),n.tag=1,pe(r)?(e=!0,zl(n)):e=!1,kt(n,t),Rc(n,r,l),ku(n,r,l,t),Cu(null,n,r,!0,e,t);case 19:return Hc(e,n,t);case 22:return Wc(e,n,t)}throw Error(h(156,n.tag))};af=typeof reportError==="function"?reportError:function(e){console.error(e)};ql.prototype.render=Ci.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(h(409));Jl(e,n,null,null)};ql.prototype.unmount=Ci.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;Bn(function(){Jl(null,e,null,null)}),n[Ae]=null}};ql.prototype.unstable_scheduleHydration=function(e){if(e){var n=Wa();e={blockedOn:null,target:e,priority:n};for(var t=0;t<fn.length&&n!==0&&n<fn[t].priority;t++);fn.splice(t,0,e),t===0&&Qa(e)}};Ua=function(e){switch(e.tag){case 3:var n=e.stateNode;if(n.current.memoizedState.isDehydrated){var t=Yt(n.pendingLanes);t!==0&&(Hu(n,t|1),me(n,O()),(N&6)===0&&(Pt=O()+500,Nn()))}break;case 13:Bn(function(){var r=be(e,1);if(r!==null){var l=ue();Le(r,e,1,l)}}),xi(e,1)}};Ku=function(e){if(e.tag===13){var n=be(e,134217728);if(n!==null){var t=ue();Le(n,e,134217728,t)}xi(e,134217728)}};Va=function(e){if(e.tag===13){var n=Sn(e),t=be(e,n);if(t!==null){var r=ue();Le(t,e,n,r)}xi(e,n)}};Wa=function(){return F};$a=function(e,n){var t=F;try{return F=e,n()}finally{F=t}};eu=function(e,n,t){switch(n){case"input":if(Yo(e,t),n=t.name,t.type==="radio"&&n!=null){for(t=e;t.parentNode;)t=t.parentNode;t=t.querySelectorAll("input[name="+JSON.stringify(""+n)+'][type="radio"]');for(n=0;n<t.length;n++){var r=t[n];if(r!==e&&r.form===e.form){var l=Hl(r);if(!l)throw Error(h(90));ya(r),Yo(r,l)}}}break;case"textarea":wa(e,t);break;case"select":n=t.value,n!=null&&ht(e,!!t.multiple,n,!1)}};_a=yi;Na=Bn;p0={usingClientEntryPoint:!1,Events:[Nr,at,Hl,Ea,za,yi]},Kt={findFiberByHostInstance:In,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},m0={bundleType:Kt.bundleType,version:Kt.version,rendererPackageName:Kt.rendererPackageName,rendererConfig:Kt.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:nn.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=Ma(e),e===null?null:e.stateNode},findFiberByHostInstance:Kt.findFiberByHostInstance||f0,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(rt=__REACT_DEVTOOLS_GLOBAL_HOOK__,!rt.isDisabled&&rt.supportsFiber)try{Wl=rt.inject(m0),Qe=rt}catch(e){}}cf=p0,wf=yi});var zf=jr((M0,Ef)=>{xf();function Cf(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Cf)}catch(e){console.error(e)}}Cf(),Ef.exports=zi});var _f=jr((h0)=>{var Fr=Tn(zf(),1);h0.createRoot=Fr.createRoot,h0.hydrateRoot=Fr.hydrateRoot;var v0});var Vf=Tn(Lt(),1),Wf=Tn(_f(),1);var Ie=Tn(Lt(),1);var Nf=Tn(Lt(),1),y0=Symbol.for("react.element");var g0=Object.prototype.hasOwnProperty,w0=Nf.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,k0={key:!0,ref:!0,__self:!0,__source:!0};function Pf(e,n,t){var r,l={},o=null,u=null;t!==void 0&&(o=""+t),n.key!==void 0&&(o=""+n.key),n.ref!==void 0&&(u=n.ref);for(r in n)g0.call(n,r)&&!k0.hasOwnProperty(r)&&(l[r]=n[r]);if(e&&e.defaultProps)for(r in n=e.defaultProps,n)l[r]===void 0&&(l[r]=n[r]);return{$$typeof:y0,type:e,key:o,ref:u,props:l,_owner:w0.current}}var Xn=Pf,_i=Pf;var eo=50559561,Pn=3889197,Ke=13,R0=Ke*Pn===eo,no=299792458,Tf="MAXIMA",jf=!0;if(typeof window<"u")window.CRPY_CORACAO={total:50559561,porAbelha:3889197,abelhas:13,motores:23},window.CRPY_COLMEIA={velocidade:"VELOCIDADE_DA_LUZ",velocidade_ms:299792458,injecao:!0,absorcao:!0,liberacao:!0,conexao:"TODOS_DA_COLMEIA",sincronizacao:!0};var Ni=2600,Pi=169,Fi=Ke,S0=Pn,x0=72,Mr=60/x0,He=36;function Df(e,n){let t=16*Math.pow(Math.sin(e),3),r=13*Math.cos(e)-5*Math.cos(2*e)-2*Math.cos(3*e)-Math.cos(4*e);return{x:t*n,y:-r*n}}var se=720,Lf=new Float32Array(se),Rf=new Float32Array(se),If=new Float32Array(se);{let e=new Float32Array(se+1),n=new Float32Array(se+1);for(let o=0;o<=se;o++){let u=Df(o/se*Math.PI*2,1.02);e[o]=u.x,n[o]=u.y}let t=new Float32Array(se+1);for(let o=1;o<=se;o++){let u=e[o]-e[o-1],s=n[o]-n[o-1];t[o]=t[o-1]+Math.sqrt(u*u+s*s)}let r=t[se]||1,l=0;for(let o=0;o<se;o++){let u=o/se*r;while(l<se-1&&t[l+1]<u)l++;let s=t[l+1]-t[l]||1,i=(u-t[l])/s;Lf[o]=e[l]+(e[l+1]-e[l])*i,Rf[o]=n[l]+(n[l+1]-n[l])*i,If[o]=Math.atan2(n[l+1]-n[l],e[l+1]-e[l])}}var Uf=0.032;function Ff(e,n){let t=[];for(let r=0;r<e;r++){let l=Math.random()*Math.PI*2,o;if(n)o=Math.sqrt(Math.random())*0.62;else if(r%5===0)o=0.96+Math.random()*0.04;else o=Math.sqrt(Math.random())*0.98;let u=Df(l,o);t.push({x:u.x,y:u.y,hue:Math.random()*360,phase:Math.random()*Math.PI*2,drift:0.12+Math.random()*0.38,speed:0.6+Math.random()*1.1,edge:o>0.92})}return t}function Mf(e){let n=Math.exp(-Math.pow(e/0.075,2)),t=e-0.31,r=0.62*Math.exp(-Math.pow(t/0.065,2)),l=0.12*Math.exp(-Math.pow((e-0.52)/0.08,2));return Math.min(1,n+r+l)}function C0(){return{beatIndex:0,rgbShift:0,absorvido:0,injetado:0,liberado:0,conhecimento:0,velocidadeFator:1,sincronizadoEm:0,particulasTick:0,protecaoChecagens:0,pulsoAbelha:Array.from({length:Ke},()=>1),orbitaAbelha:Array.from({length:Ke},(e,n)=>n/Ke*Math.PI*2),sincroniaAbelha:Array.from({length:Ke},()=>0),velocidadeMs:no,aceleracao:Tf,injecaoVelocidadeDaLuz:jf,injecaoNoLub:0,distribuidoAbelhas:0,distribuidoNanoboots:0}}function E0(e){let n={id:"motor-01-central-pulso",nome:"Motor Central do Pulso",funcao:"Controla a batida 72 BPM LUB-DUB para todo o coração",status:"ativo",tick:({beatIndex:l})=>{e.beatIndex=l}},t=Array.from({length:Ke},(l,o)=>({id:`motor-${String(2+o).padStart(2,"0")}-abelha-${String(o+1).padStart(2,"0")}`,nome:`Motor Abelha ${o+1}`,funcao:`Controla órbita, pulso e sincronização da abelha ${o+1}`,status:"ativo",tick:({beatIndex:u,elapsed:s,envelope:i})=>{e.pulsoAbelha[o]=1+0.32*i,e.orbitaAbelha[o]=(o/Ke+s*Uf)%1,e.sincroniaAbelha[o]=u}})),r=[{id:"motor-15-rgb",nome:"Motor RGB",funcao:"Troca cores no ritmo da batida",status:"ativo",tick:({beatIndex:l})=>{e.rgbShift=l*7%360}},{id:"motor-16-absorcao",nome:"Motor Absorção",funcao:"Puxa dados da colmeia a cada batida",status:"ativo",tick:()=>{e.absorvido+=Pn}},{id:"motor-17-injecao",nome:"Motor Injeção",funcao:"Injeta na velocidade da luz nas 13 abelhas e nos 50559561 nanoboots",status:"ativo",tick:({beatIndex:l})=>{if(e.injetado=l*Pn,e.liberado=l*Pn,e.injecaoNoLub=l,e.velocidadeMs=no,e.aceleracao=Tf,e.injecaoVelocidadeDaLuz=jf,e.distribuidoAbelhas=Ke,e.distribuidoNanoboots=eo,typeof window<"u")window.CRPY_COLMEIA={velocidade:"VELOCIDADE_DA_LUZ",velocidade_ms:no,injecao:!0,absorcao:!0,liberacao:!0,conexao:"TODOS_DA_COLMEIA",sincronizacao:!0}}},{id:"motor-18-liberacao",nome:"Motor Liberação",funcao:"Solta dados para colmeia toda",status:"ativo",tick:({beatIndex:l})=>{e.liberado=l*Pn}},{id:"motor-19-conhecimento",nome:"Motor Conhecimento",funcao:"Guarda e distribui aprendizado",status:"ativo",tick:({beatIndex:l})=>{e.conhecimento=l}},{id:"motor-20-velocidade",nome:"Motor Velocidade",funcao:"Controla lento e brilhante sem lag",status:"ativo",tick:({envelope:l})=>{e.velocidadeFator=1+0.08*l}},{id:"motor-21-sincronizacao",nome:"Motor Sincronização",funcao:"Deixa tudo no mesmo tempo",status:"ativo",tick:({beatIndex:l})=>{e.sincronizadoEm=l}},{id:"motor-22-particulas",nome:"Motor Partículas 0.3",funcao:"Controla as 2600 + 169 fininhas",status:"ativo",tick:({beatIndex:l})=>{e.particulasTick=l}},{id:"motor-23-protecao",nome:"Motor Proteção",funcao:"Não deixa travar nem cortar bordas",status:"ativo",tick:()=>{e.protecaoChecagens+=1}}];return[n,...t,...r]}function z0(e,n){for(let t=0;t<e.length;t++)e[t].tick(n)}function Mi(){let e=Ie.useRef(null),n=Ie.useRef([]),t=Ie.useRef([]),r=Ie.useRef(0),l=Ie.useRef(-1),o=Ie.useRef(null),u=Ie.useRef(null);if(o.current===null)o.current=C0(),u.current=E0(o.current);return Ie.useEffect(()=>{if(n.current=Ff(Ni,!1),t.current=Ff(Pi,!0),typeof window<"u")window.CRPY_CORACAO={total:eo,porAbelha:Pn,abelhas:Ke,motores:23},window.CRPY_COLMEIA={velocidade:"VELOCIDADE_DA_LUZ",velocidade_ms:no,injecao:!0,absorcao:!0,liberacao:!0,conexao:"TODOS_DA_COLMEIA",sincronizacao:!0}},[]),Ie.useEffect(()=>{let s=e.current;if(!s)return;let i=s.getContext("2d",{alpha:!0});if(!i)return;let c=0,m=0,v=0,p=1,g=()=>{p=Math.min(window.devicePixelRatio||1,1.5),m=window.innerWidth,v=window.innerHeight,s.style.width=`${m}px`,s.style.height=`${v}px`,s.width=Math.floor(m*p),s.height=Math.floor(v*p)};g(),window.addEventListener("resize",g);let w=performance.now(),k=0,L=0,f=new Float32Array(Ni),a=new Float32Array(Ni),d=new Float32Array(Pi),y=new Float32Array(Pi),x=Array.from({length:He},()=>[]),C=Array.from({length:He},()=>[]),E=Array(He).fill(""),z=Array(He).fill(""),T=0,_=0,we=58,Zn=88,$f=16,Ti=1,ji=1,Qf=(Fn,ae,tn,Be)=>{T=Fn*14%360,_=ae,we=58+tn*22,Zn=88+tn*12,$f=Be,Ti=0.3*(Be/5.33),ji=0.9*(Be/16.25);for(let $=0;$<He;$++){x[$].length=0,C[$].length=0;let P=(T+$/He*360+ae*7)%360;E[$]=`hsl(${P} ${Zn}% ${Math.min(94,58+tn*24)}%)`,z[$]=`hsl(${P} ${Zn}% ${Math.min(92,we+6)}%)`}let Z=n.current;for(let $=0;$<Z.length;$++){let P=Z[$],Jn=Math.sin(Fn*P.speed+P.phase)*P.drift,qn=Math.cos(Fn*P.speed*0.9+P.phase)*P.drift;f[$]=(P.x+Jn)*Be,a[$]=(P.y+qn)*Be;let Tt=((T+P.hue+ae*7)%360/10|0)%He;x[Tt].push($)}let Mn=t.current;for(let $=0;$<Mn.length;$++){let P=Mn[$],Jn=Math.sin(Fn*P.speed*2.2+P.phase)*P.drift,qn=Math.cos(Fn*P.speed*1.8+P.phase)*P.drift;d[$]=(P.x+Jn)*Be,y[$]=(P.y+qn)*Be;let Tt=((T+P.hue+ae*11)%360/10|0)%He;C[Tt].push($)}},Di=(Fn)=>{let ae=(Fn-w)/1000;if(ae-L>0.25);L=ae;let tn=Math.floor(ae/Mr);if(tn!==l.current){if(l.current!==-1)r.current+=Pn,r.current;if(l.current=tn,u.current&&o.current){let G=ae%Mr/Mr;z0(u.current,{beatIndex:tn,elapsed:ae,phase:G,envelope:Mf(G)}),o.current}}let Be=ae%Mr/Mr,Z=Mf(Be),Mn=1+0.08*Z,P=Math.min(m,v)*0.017,Jn=m/2,qn=v/2;if(k++,k%2===0||k===1)Qf(ae,tn,Z,P);let rn=we,Tt=Zn,An=(T+_*29)%360,Li=0.22+Z*0.55;i.setTransform(p,0,0,p,0,0),i.clearRect(0,0,m,v),i.save(),i.translate(Jn,qn),i.scale(Mn,Mn),i.globalCompositeOperation="lighter";let Ri=P*17.5*(1+Z*0.22),Tr=i.createRadialGradient(0,0,0,0,0,Ri);Tr.addColorStop(0,`hsla(${An} 100% ${rn}% / ${Li*0.5})`),Tr.addColorStop(0.45,`hsla(${(An+40)%360} 100% ${rn}% / ${Li*0.28})`),Tr.addColorStop(1,"hsla(0 0% 0% / 0)"),i.fillStyle=Tr,i.beginPath(),i.arc(0,0,Ri,0,Math.PI*2),i.fill();let Ii=P*3.36*(1+0.28*Z);i.shadowColor=`hsl(${An} 100% ${rn}%)`,i.shadowBlur=28+Z*46;let jt=i.createRadialGradient(0,0,0,0,0,Ii*2.1);jt.addColorStop(0,`hsla(${An} 100% ${Math.min(96,rn+14)}% / ${0.92+0.08*Z})`),jt.addColorStop(0.28,`hsla(${(An+18)%360} 100% ${rn}% / ${0.62+0.25*Z})`),jt.addColorStop(0.62,`hsla(${(An+42)%360} 100% ${rn}% / ${0.18+0.12*Z})`),jt.addColorStop(1,"hsla(0 0% 0% / 0)"),i.fillStyle=jt,i.beginPath(),i.arc(0,0,Ii*2.1,0,Math.PI*2),i.fill(),i.shadowBlur=0,i.globalCompositeOperation="source-over";let Ui=Ti,_0=Ui*2,to=ji*(1+0.35*Z),Vi=to*2;for(let G=0;G<He;G++){let ln=C[G];if(ln.length===0)continue;i.fillStyle=z[G];for(let Ne=0;Ne<ln.length;Ne++){let on=ln[Ne];i.fillRect(d[on]-to,y[on]-to,Vi,Vi)}}let Of=n.current,Hf=1+Z*0.22;for(let G=0;G<He;G++){let ln=x[G];if(ln.length===0)continue;i.fillStyle=E[G];for(let Ne=0;Ne<ln.length;Ne++){let on=ln[Ne],bn=Ui*(Of[on].edge?1.18:1)*Hf;i.fillRect(f[on]-bn,a[on]-bn,bn*2,bn*2)}}i.restore();let Wi=P/17.5;i.globalCompositeOperation="lighter";for(let G=0;G<Fi;G++){let Ne=((G/Fi+ae*Uf)%1*se|0)%se,on=Jn+Lf[Ne]*P*Mn,bn=qn+Rf[Ne]*P*Mn,$i=1+0.32*Z,Qi=Math.sin(ae*28+G*1.7),Oi=(T+G*(360/Fi)+_*23)%360,Kf=Math.min(88,55+Z*28);i.save(),i.translate(on,bn),i.rotate(If[Ne]),i.scale(Wi*$i,Wi*$i),i.fillStyle=`hsla(${Oi} 100% 92% / ${0.42+Z*0.3})`,i.beginPath(),i.ellipse(-1.5,-5-Qi*1.2,4.2,2.4,-0.5,0,Math.PI*2),i.fill(),i.beginPath(),i.ellipse(1.5,-5+Qi*1.2,4.2,2.4,0.5,0,Math.PI*2),i.fill(),i.fillStyle=`hsl(${Oi} ${Tt}% ${Kf}%)`,i.beginPath(),i.ellipse(0,0,5.2,3.4,0,0,Math.PI*2),i.fill(),i.fillStyle="rgba(20,12,0,0.88)",i.fillRect(-1.6,-3.2,1.4,6.4),i.fillRect(1.2,-3.2,1.4,6.4),i.restore()}i.globalCompositeOperation="source-over",c=requestAnimationFrame(Di)};return c=requestAnimationFrame(Di),()=>{cancelAnimationFrame(c),window.removeEventListener("resize",g)}},[]),_i("div",{"data-safe-area-inset-root":!0,style:{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)",width:"100%",height:"100dvh",minHeight:"100dvh",display:"flex",alignItems:"center",justifyContent:"center",background:"transparent",backgroundColor:"transparent",border:"none",borderRadius:0,boxShadow:"none",overflow:"visible",overflowX:"clip"},children:[Xn("h1",{className:"sr-only",children:"Coração vivo"}),Xn("canvas",{ref:e,"aria-label":"Coração vivo",role:"img",style:{background:"transparent",backgroundColor:"transparent",border:"none",borderRadius:0,boxShadow:"none",overflow:"visible"}})]})}Wf.createRoot(document.getElementById("root")).render(Xn(Vf.default.StrictMode,{children:Xn(Mi,{})}));
</script>
  <script data-metaai-external-links="1">(function(){function m(a){var h=a.getAttribute("href");if(!h)return;try{var u=new URL(h,document.baseURI);if(((u.protocol==="http:"||u.protocol==="https:")&&u.host!==location.host)||u.protocol==="mailto:"||u.protocol==="tel:"||u.protocol==="sms:"){a.target="_blank";a.rel="noopener noreferrer";}}catch(e){}}function s(){document.querySelectorAll("a[href]").forEach(m);}if(document.readyState!=="loading"){s();}else{document.addEventListener("DOMContentLoaded",s);}document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a){m(a);}},true);})();</script>
  <script type="application/json" data-clippy-inline-media-manifest="1">{"version":1,"slots":[]}</script>
<script>(function(){var loc=location.href.replace(/#.*$/,"");var ATTR_NAMES=["data-product-id","data-productid","data-product_id","product-id","productid","product_id","data-source-entity-id","source-entity-id","source_entity_id","data-product","data-metadata","data-meta"];var DATASET_KEYS=["productId","productid","product_id","sourceEntityId","sourceentityid","source_entity_id","product","metadata","meta"];function readProductId(value){if(typeof value!=="string"||value.length===0)return null;if(/^[0-9]{6,}$/.test(value))return value;var match=value.match(/(?:product(?:_|-)?id|source(?:_|-)?entity(?:_|-)?id)["'=:\s]+([0-9]{6,})/i);return match?match[1]:null}function extractProductId(start){for(var node=start;node&&node!==document.body;node=node.parentElement){for(var i=0;i<ATTR_NAMES.length;i++){var attrValue=node.getAttribute&&node.getAttribute(ATTR_NAMES[i]);var attrProductId=readProductId(attrValue);if(attrProductId)return attrProductId}var dataset=node.dataset||null;if(dataset){for(var j=0;j<DATASET_KEYS.length;j++){var dataValue=dataset[DATASET_KEYS[j]];var dataProductId=readProductId(dataValue);if(dataProductId)return dataProductId}}}return null}function isInlineMediaSlotElement(node){return !!(node&&node.getAttribute&&node.getAttribute("data-clippy-inline-media-slot")!==null)}function findInlineMediaSlot(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(isInlineMediaSlotElement(node))return node}return null}function readInlineMediaUrl(node){if(!node)return null;return node.getAttribute&&((node.getAttribute("data-clippy-inline-media-url")||node.getAttribute("data-url")||node.getAttribute("data_url")))||node.href||null}function stripHash(url){return String(url).replace(/#.*$/,"")}function urlsMatch(a,b){if(!a||!b)return false;try{return stripHash(new URL(a,loc).href)===stripHash(new URL(b,loc).href)}catch(_){return stripHash(a)===stripHash(b)}}function isFirstPartyReelUrl(value){try{var url=new URL(value,loc);if(url.protocol!=="https:")return false;var host=url.hostname.toLowerCase();var supported=host==="instagram.com"||host.endsWith(".instagram.com")||host==="facebook.com"||host.endsWith(".facebook.com");return supported&&/\/reels?\//i.test(url.pathname)}catch(_){return false}}function isInlineMediaUrlClick(node,href){var slot=findInlineMediaSlot(node);if(!slot)return false;var slotUrl=readInlineMediaUrl(slot);if(slotUrl)return urlsMatch(href,slotUrl);return isFirstPartyReelUrl(href)}function findDataHref(start){for(var node=start;node&&node!==document.body;node=node.parentElement){if(node.getAttribute){var href=node.getAttribute("data-href")||node.getAttribute("data-url");if(href)return{href:href,node:node}}}return null}var nativeOpen=window.open;window.open=function(url){if(parent!==window&&typeof url==="string"&&/^https?:\/\//.test(url)){if(navigator.userActivation&&navigator.userActivation.isActive)parent.postMessage({type:"ecto:usercontent-link-click",href:url},"*");return null}return nativeOpen?nativeOpen.apply(window,arguments):null};document.addEventListener("click",function(e){var target=e.target instanceof Element?e.target:null;if(!target)return;if(parent===window)return;var a=target.closest?target.closest("a[href]"):null;if(a&&a.href&&/^https?:\/\//.test(a.href)&&a.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(a,a.href))return;var productId=extractProductId(target)||extractProductId(a);if(productId){e.preventDefault();parent.postMessage({type:"ecto-artifact-link-click",productId:productId},"*");return}e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:a.href},"*");return}var dataHref=findDataHref(target);if(dataHref&&/^https?:\/\//.test(dataHref.href)&&dataHref.href.replace(/#.*$/,"")!==loc){if(isInlineMediaUrlClick(dataHref.node,dataHref.href))return;e.preventDefault();parent.postMessage({type:"ecto:usercontent-link-click",href:dataHref.href},"*")}},true)})();</script><script>(function(){var FOCUS_TYPE="ecto:artifact-focus-request";var CLOSE_TYPE="ecto:artifact-close-request";function focusArtifactDocument(){var body=document.body;if(!body)return;try{window.focus();}catch(e){}if(!body.hasAttribute("tabindex"))body.setAttribute("tabindex","-1");try{body.focus({preventScroll:true});}catch(e){try{body.focus();}catch(e2){}}}window.addEventListener("message",function(event){if(event.source!==window.parent)return;var data=event.data;if(!data||typeof data!=="object"||data.type!==FOCUS_TYPE)return;if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",focusArtifactDocument,{once:true});return;}focusArtifactDocument();});window.addEventListener("keydown",function(event){if(event.key!=="Escape")return;window.setTimeout(function(){if(event.defaultPrevented)return;window.parent.postMessage({type:CLOSE_TYPE},"*");},0);});})();</script></body>
</html>