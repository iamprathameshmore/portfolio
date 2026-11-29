/**
 * Strix Showcase Agent
 *
 * Run this bookmarklet while viewing the target website. It operates in the
 * website's own origin, so the browser permits DOM inspection of same-origin
 * pages. It does not bypass cross-origin, CSP, authentication, or frame rules.
 */
function runStrixShowcaseAgent() {
  const globalWindow = window as Window & { __strixShowcaseAgent?: { stop: () => void } };
  if (globalWindow.__strixShowcaseAgent) {
    globalWindow.__strixShowcaseAgent.stop();
    return;
  }

  const origin = window.location.origin;
  const MAX_PAGES = 100;
  const WAIT_AFTER_LOAD = 1100;
  const WAIT_AFTER_CLICK = 850;
  const SKIP_LABEL = /delete|remove|logout|log out|sign out|purchase|buy now|pay now|checkout|place order|submit|send message|send request|confirm|unsubscribe|cancel subscription|book now|transfer|publish|save changes|add to cart|add to bag|subscribe|free trial|upgrade|donate|tip now|apply now|accept offer/i;
  const queue: string[] = [window.location.href];
  const visited = new Set<string>();
  let stopped = false;
  let paused = false;
  let currentPage = "";
  let completedActions = 0;

  const frame = document.createElement("iframe");
  frame.title = "Strix website showcase preview";
  frame.setAttribute("allow", "autoplay; clipboard-read; clipboard-write");
  Object.assign(frame.style, {
    position: "fixed", inset: "0", width: "100vw", height: "100vh",
    border: "0", margin: "0", padding: "0", background: "#fff",
    zIndex: "2147483645"
  });

  const panel = document.createElement("div");
  Object.assign(panel.style, {
    position: "fixed", top: "12px", right: "12px", width: "min(360px, calc(100vw - 24px))",
    zIndex: "2147483647", padding: "14px", color: "#f8f4ec",
    background: "#211a15", border: "1px solid #f7931e", borderRadius: "10px",
    boxShadow: "0 10px 40px #0008", font: "13px/1.45 system-ui,sans-serif"
  });
  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <strong style="color:#f7931e;letter-spacing:.08em">STRIX SHOWCASE AGENT</strong>
      <span id="strix-agent-state" style="font-size:11px;color:#c8bba9">Starting</span>
    </div>
    <div id="strix-agent-page" style="margin-top:10px;overflow-wrap:anywhere;color:#fff">Preparing website scan…</div>
    <div style="height:5px;background:#51453b;border-radius:9px;margin-top:10px;overflow:hidden"><div id="strix-agent-progress" style="height:100%;width:0;background:#f7931e"></div></div>
    <div id="strix-agent-count" style="margin-top:7px;color:#c8bba9;font-size:11px">Discovering pages and controls</div>
    <div style="display:flex;gap:8px;margin-top:12px">
      <button id="strix-agent-pause" style="flex:1;padding:8px;border:1px solid #8c7762;background:transparent;color:#fff;border-radius:5px;cursor:pointer">Pause</button>
      <button id="strix-agent-stop" style="flex:1;padding:8px;border:0;background:#f7931e;color:#211a15;border-radius:5px;font-weight:700;cursor:pointer">Stop showcase</button>
    </div>
    <p style="margin:9px 0 0;color:#c8bba9;font-size:10px">Only same-origin pages are visited. Destructive and submission actions are skipped.</p>
  `;

  document.documentElement.append(frame, panel);

  const stateNode = panel.querySelector<HTMLElement>("#strix-agent-state")!;
  const pageNode = panel.querySelector<HTMLElement>("#strix-agent-page")!;
  const countNode = panel.querySelector<HTMLElement>("#strix-agent-count")!;
  const progressNode = panel.querySelector<HTMLElement>("#strix-agent-progress")!;
  const pauseButton = panel.querySelector<HTMLButtonElement>("#strix-agent-pause")!;
  const stopButton = panel.querySelector<HTMLButtonElement>("#strix-agent-stop")!;

  const update = (state: string, page: string) => {
    stateNode.textContent = state;
    pageNode.textContent = page;
    countNode.textContent = visited.size + " pages · " + completedActions + " interactions";
    progressNode.style.width = Math.min(100, visited.size / MAX_PAGES * 100) + "%";
  };

  const delay = async (ms: number) => {
    const end = Date.now() + ms;
    while (!stopped && Date.now() < end) {
      while (paused && !stopped) await new Promise(resolve => setTimeout(resolve, 200));
      await new Promise(resolve => setTimeout(resolve, Math.min(150, end - Date.now())));
    }
  };

  const stop = () => {
    stopped = true;
    try { frame.src = "about:blank"; } catch {}
    frame.remove();
    panel.remove();
    delete globalWindow.__strixShowcaseAgent;
  };

  globalWindow.__strixShowcaseAgent = { stop };
  pauseButton.addEventListener("click", () => {
    paused = !paused;
    pauseButton.textContent = paused ? "Resume" : "Pause";
    update(paused ? "Paused" : "Running", currentPage);
  });
  stopButton.addEventListener("click", stop);

  const loadFrame = (url: string) => new Promise<boolean>(resolve => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      frame.onload = null;
      resolve(ok);
    };
    frame.onload = () => {
      try {
        const frameUrl = frame.contentWindow?.location.href;
        finish(Boolean(frameUrl && new URL(frameUrl).origin === origin && frame.contentDocument?.body));
      } catch {
        finish(false);
      }
    };
    frame.onerror = () => finish(false);
    frame.src = url;
    window.setTimeout(() => finish(false), 12000);
  });

  const isVisible = (element: Element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" &&
      Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0;
  };

  const safeLabel = (element: Element) => {
    const html = element as HTMLElement;
    return (html.innerText || html.getAttribute("aria-label") ||
      html.getAttribute("title") || (element as HTMLInputElement).value || "")
      .replace(/\s+/g, " ").trim().slice(0, 100);
  };

  const canonical = (href: string) => {
    try {
      const url = new URL(href, origin);
      if (url.origin !== origin || !/^https?:$/.test(url.protocol)) return "";
      url.hash = "";
      if (url.pathname.match(/\.(pdf|png|jpe?g|gif|svg|webp|zip|xml|json|css|js|woff2?)$/i)) return "";
      return url.href;
    } catch { return ""; }
  };

  const addPage = (url: string) => {
    const next = canonical(url);
    if (next && !visited.has(next) && !queue.includes(next) && queue.length + visited.size < MAX_PAGES) queue.push(next);
  };

  const collectLinks = (doc: Document) => {
    const links = Array.from(doc.querySelectorAll<HTMLAnchorElement>("a[href]"))
      .filter(link => isVisible(link) && !link.hasAttribute("download"))
      .map(link => canonical(link.href))
      .filter(Boolean);
    for (const link of links) addPage(link);
  };

  const collectSitemaps = async () => {
    const pending = [origin + "/sitemap.xml", origin + "/sitemap-index.xml"];
    const checked = new Set<string>();
    while (pending.length && checked.size < 8 && !stopped) {
      const sitemapUrl = pending.shift()!;
      if (checked.has(sitemapUrl)) continue;
      checked.add(sitemapUrl);
      try {
        const response = await fetch(sitemapUrl, { credentials: "same-origin" });
        if (!response.ok) continue;
        const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
        if (xml.querySelector("parsererror")) continue;
        for (const node of Array.from(xml.querySelectorAll("loc"))) {
          const loc = node.textContent?.trim();
          if (!loc) continue;
          const parsed = new URL(loc, origin);
          if (parsed.origin !== origin) continue;
          if (/sitemap.*\.xml$/i.test(parsed.pathname)) pending.push(parsed.href);
          else addPage(parsed.href);
        }
      } catch {
        // Missing or blocked sitemaps do not prevent normal link discovery.
      }
    }
  };

  const collectButtons = (doc: Document) => Array.from(doc.querySelectorAll<HTMLElement>(
    'button, [role="button"], input[type="button"], input[type="submit"], summary'
  )).filter(element => {
    if (!isVisible(element)) return false;
    if (element.matches('input[type="submit"]') || (element as HTMLButtonElement).type === "submit") return false;
    if ((element as HTMLButtonElement).disabled || element.getAttribute("aria-disabled") === "true") return false;
    const label = safeLabel(element);
    if (!label || SKIP_LABEL.test(label)) return false;
    if (element.closest("[data-strix-showcase-ignore], form")) return false;
    return true;
  });

  const run = async () => {
    while (!stopped && queue.length && visited.size < MAX_PAGES) {
      while (paused && !stopped) await delay(200);
      if (stopped) break;
      const page = queue.shift()!;
      if (visited.has(page)) continue;
      visited.add(page);
      currentPage = page;
      update("Opening page", page);
      const loaded = await loadFrame(page);
      if (!loaded) {
        update("Page skipped", "Could not inspect this page. It may block iframe embedding or redirect outside this website.");
        await delay(900);
        continue;
      }
      await delay(WAIT_AFTER_LOAD);
      let doc: Document | null = null;
      try { doc = frame.contentDocument; } catch {}
      if (!doc?.body) {
        update("Page skipped", "The page document is not accessible from this browser context.");
        continue;
      }
      collectLinks(doc);
      const initialButtons = collectButtons(doc);
      const interacted = new WeakSet<Element>();
      update("Showcasing page", page + " · " + initialButtons.length + " visible controls found");
      for (let index = 0; index < 60 && !stopped; index++) {
        while (paused && !stopped) await delay(200);
        if (stopped) break;
        let currentDoc: Document | null = null;
        try { currentDoc = frame.contentDocument; } catch {}
        if (!currentDoc?.body) break;
        const button = collectButtons(currentDoc).find(candidate => !interacted.has(candidate));
        if (!button || !button.isConnected) break;
        interacted.add(button);
        const label = safeLabel(button);
        update("Interaction " + (index + 1), page + " · " + label);
        try {
          button.scrollIntoView({ behavior: "smooth", block: "center" });
          await delay(350);
          button.click();
          completedActions++;
        } catch {}
        await delay(WAIT_AFTER_CLICK);
        try {
          const updatedDoc = frame.contentDocument;
          if (updatedDoc) collectLinks(updatedDoc);
        } catch {}
        try {
          const currentHref = frame.contentWindow?.location.href || "";
          if (currentHref && new URL(currentHref).origin !== origin) break;
          if (currentHref && canonical(currentHref) && canonical(currentHref) !== page) {
            const next = canonical(currentHref);
            if (!visited.has(next) && !queue.includes(next) && visited.size + queue.length < MAX_PAGES) queue.push(next);
            break;
          }
        } catch { break; }
      }
      await delay(450);
    }
    if (!stopped) {
      update("Showcase complete", visited.size + " pages inspected · " + completedActions + " safe interactions triggered.");
      progressNode.style.width = "100%";
      pauseButton.disabled = true;
      pauseButton.style.opacity = ".4";
      stopButton.textContent = "Close showcase";
    }
  };

  update("Scanning sitemap", "Looking for sitemap.xml and sitemap-index.xml on " + window.location.hostname);
  void (async () => {
    await collectSitemaps();
    update("Running", "Starting page and link discovery on " + window.location.hostname);
    await run();
  })();
}

export const STRIX_SHOWCASE_BOOKMARKLET =
  "javascript:(" + runStrixShowcaseAgent.toString().replace(/\\n/g, "") + ")();";
