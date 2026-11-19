// Heavy Tab Finder popup. Nothing runs on any page until Scan is clicked.
// Then measure() injects probe() into each open tab, one at a time, and the
// list is ranked by how much memory the page's JavaScript is using.

const scanBtn = document.getElementById("scan");
const statusEl = document.getElementById("status");
const totalEl = document.getElementById("total");
const listEl = document.getElementById("list");
const introEl = document.getElementById("intro");

// Runs inside the tab. Reads sizes only, never the page's text.
function probe() {
  const mem = performance.memory; // Chrome only
  return {
    heap: mem ? mem.usedJSHeapSize : null,
    nodes: document.getElementsByTagName("*").length,
    playing: [...document.querySelectorAll("video, audio")].filter((m) => !m.paused).length,
  };
}

// A tab that is still loading, or one Chrome has frozen in the background,
// can take a long time to answer. Each tab gets this long, then it is listed
// as busy, so one slow tab never holds up the whole list.
const TAB_TIMEOUT_MS = 1500;
let done = 0;

async function measure(tab, total) {
  if (tab.discarded) return finish({ tab, kind: "asleep" }, total);
  const timeout = new Promise((resolve) => setTimeout(() => resolve({ tab, kind: "busy" }), TAB_TIMEOUT_MS));
  const attempt = chrome.scripting
    // injectImmediately: run now, instead of waiting for the page to be idle
    .executeScript({ target: { tabId: tab.id }, func: probe, injectImmediately: true })
    .then(([result]) => (result && result.result ? { tab, kind: "ok", ...result.result } : { tab, kind: "blocked" }))
    // chrome:// pages, the Web Store and the like refuse every extension.
    .catch(() => ({ tab, kind: "blocked" }));
  return finish(await Promise.race([attempt, timeout]), total);
}

function finish(result, total) {
  done += 1;
  statusEl.textContent = `Measured ${done} of ${total} tabs…`;
  return result;
}

function mb(bytes) {
  return Math.round(bytes / 1048576);
}

function row(r, isTop) {
  const li = document.createElement("li");
  if (isTop) li.classList.add("top");

  const title = document.createElement("span");
  title.className = "title";
  // Chrome hides the title of its own pages from extensions.
  title.textContent = r.tab.title || r.tab.url || (r.kind === "blocked" ? "A Chrome page" : "Untitled tab");
  title.title = r.tab.url || "";

  const size = document.createElement("span");
  size.className = "mb";

  const meta = document.createElement("span");
  meta.className = "meta";

  if (r.kind === "ok") {
    size.textContent = r.heap != null ? `${mb(r.heap)} MB` : "?";
    const bits = [`${r.nodes.toLocaleString()} elements`];
    if (r.playing || r.tab.audible) bits.push("playing media");
    meta.textContent = bits.join(" · ");
    if (r.playing || r.tab.audible) meta.classList.add("playing");
  } else if (r.kind === "asleep") {
    size.textContent = "0 MB";
    meta.textContent = "Asleep, using almost nothing";
  } else if (r.kind === "busy") {
    size.textContent = "?";
    meta.textContent = "Busy, didn't answer in time. Scan again in a moment";
  } else {
    size.textContent = "—";
    meta.textContent = "Chrome does not let extensions measure this page";
  }

  li.append(title, size, meta);

  if (r.kind !== "blocked") {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "close";
    close.textContent = "Close";
    close.addEventListener("click", async () => {
      await chrome.tabs.remove(r.tab.id);
      li.remove();
    });
    li.append(close);
  }
  return li;
}

async function scan() {
  scanBtn.disabled = true;
  introEl.hidden = true;
  listEl.replaceChildren();
  totalEl.hidden = true;

  const tabs = await chrome.tabs.query({});
  done = 0;
  statusEl.textContent = `Measuring ${tabs.length} tabs…`;

  const results = await Promise.all(tabs.map((tab) => measure(tab, tabs.length)));
  const rank = (r) => (r.kind === "ok" ? r.heap ?? 0 : r.kind === "busy" ? -1 : r.kind === "asleep" ? -2 : -3);
  results.sort((a, b) => rank(b) - rank(a));

  const measured = results.filter((r) => r.kind === "ok" && r.heap != null);
  const total = measured.reduce((sum, r) => sum + r.heap, 0);

  totalEl.replaceChildren(
    document.createTextNode(`${tabs.length} tabs · `),
    Object.assign(document.createElement("b"), { textContent: `${mb(total)} MB` }),
    document.createTextNode(" of JavaScript memory"),
  );
  totalEl.hidden = false;
  statusEl.textContent = measured.length ? "Heaviest first. Red is the top three." : "No tab could be measured.";

  results.forEach((r, i) => listEl.append(row(r, i < 3 && r.kind === "ok")));
  scanBtn.disabled = false;
  scanBtn.textContent = "Scan again";
}

scanBtn.addEventListener("click", scan);
