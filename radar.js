/* Pocket Compute Radar — cleanroom reference implementation
 * Zero-build vanilla JS implementing:
 *   1. Widget Staleness Guard (prevents cached false-green status)
 *   2. Two-Tier Offline Radar TTL (splits DEGRADED jitter vs OFFLINE_TTL_EXPIRED)
 *   3. Sub-route Safe Pagination (relative URL resolution under reverse-proxy paths)
 */

const RADAR_CONFIG = Object.freeze({
  staleThresholdSec: 45,   // Payload older than 45s -> STALE gray state
  degradedAfterSec: 25,    // Heartbeat lag >= 25s -> DEGRADED amber state
  offlineAfterSec: 90,     // Heartbeat lag >= 90s -> OFFLINE_TTL_EXPIRED red state
  totalEventPages: 2,
});

const state = {
  currentPage: 1,
  simulateStale: false,
  lastPayload: null,
};

/**
 * 3) Sub-route Safe Pagination helper.
 * Always resolves assets relative to the current directory URL so deployments
 * mounted at /m/ or /radar/ do not emit root-relative HTTP 404 requests.
 */
function resolveRelativeRoute(relativePath) {
  const baseHref = window.location.href.replace(/[^/?#]+([?#].*)?$/, "");
  const normalizedBase = baseHref.endsWith("/") ? baseHref : `${baseHref}/`;
  return new URL(relativePath.replace(/^\.\//, ""), normalizedBase).toString();
}

/**
 * 1) Widget Staleness Guard.
 * Compares payload generated_at against local wall clock.
 */
function evaluatePayloadFreshness(generatedAtIso, nowMs = Date.now()) {
  const parsedMs = Date.parse(generatedAtIso);
  if (Number.isNaN(parsedMs)) {
    return { isStale: true, ageSec: Infinity, label: "STALE · bad timestamp" };
  }
  const ageSec = Math.max(0, Math.round((nowMs - parsedMs) / 1000));
  const isStale = ageSec > RADAR_CONFIG.staleThresholdSec;
  return {
    isStale,
    ageSec,
    label: isStale ? `STALE · ${ageSec}s ago` : `FRESH · synced ${ageSec}s ago`,
  };
}

/**
 * 2) Two-Tier Offline Radar TTL classifier.
 * Splits brief GPU-load jitter (DEGRADED) from true timeout (OFFLINE_TTL_EXPIRED).
 */
function classifyNodeHeartbeat(heartbeatAgeSec, isPayloadStale) {
  if (isPayloadStale) {
    return { code: "STALE", css: "pill-stale", label: "STALE" };
  }
  if (heartbeatAgeSec >= RADAR_CONFIG.offlineAfterSec) {
    return { code: "OFFLINE_TTL_EXPIRED", css: "pill-offline", label: "OFFLINE" };
  }
  if (heartbeatAgeSec >= RADAR_CONFIG.degradedAfterSec) {
    return { code: "DEGRADED", css: "pill-degraded", label: `DEGRADED ${heartbeatAgeSec}s` };
  }
  return { code: "ONLINE", css: "pill-online", label: "ONLINE" };
}

function renderStatus(payload) {
  const nowMs = Date.now();
  const effectiveGeneratedAt = state.simulateStale
    ? new Date(nowMs - 128 * 1000).toISOString()
    : payload.generated_at;

  const freshness = evaluatePayloadFreshness(effectiveGeneratedAt, nowMs);

  const badge = document.getElementById("freshness-badge");
  badge.textContent = freshness.label;
  badge.className = `badge ${freshness.isStale ? "badge-stale" : "badge-fresh"}`;

  const banner = document.getElementById("stale-banner");
  banner.classList.toggle("hidden", !freshness.isStale);

  const nodeList = document.getElementById("node-list");
  nodeList.innerHTML = "";

  let healthyCount = 0;
  for (const node of payload.nodes) {
    const status = classifyNodeHeartbeat(node.heartbeat_age_sec, freshness.isStale);
    if (status.code === "ONLINE") healthyCount += 1;

    const card = document.createElement("article");
    card.className = `node-card${freshness.isStale ? " is-stale" : ""}`;

    const metricRatio = node.metric_total > 0
      ? Math.min(100, Math.round((node.metric_used / node.metric_total) * 100))
      : 0;
    const barClass = freshness.isStale
      ? "stale"
      : status.code === "OFFLINE_TTL_EXPIRED"
        ? "crit"
        : status.code === "DEGRADED" || metricRatio >= 85
          ? "warn"
          : "";

    card.innerHTML = `
      <div class="node-top">
        <div>
          <div class="node-name">${node.name}</div>
          <div class="node-role">${node.os} · ${node.role}</div>
        </div>
        <span class="pill ${status.css}">${status.label}</span>
      </div>
      <div class="node-meta">
        <span>${node.metric_label}: ${node.metric_used} / ${node.metric_total} ${node.metric_unit}</span>
        <span>hb ${node.heartbeat_age_sec}s</span>
      </div>
      <div class="bar"><div class="bar-fill ${barClass}" style="width:${metricRatio}%"></div></div>
    `;
    nodeList.appendChild(card);
  }

  document.getElementById("summary-nodes").textContent = `${healthyCount}/${payload.nodes.length}`;
  document.getElementById("summary-sync").textContent = Number.isFinite(freshness.ageSec)
    ? `${freshness.ageSec}s ago`
    : "invalid";
  document.getElementById("summary-state").textContent = freshness.isStale ? "STALE" : "FRESH";
}

function renderEvents(data) {
  const list = document.getElementById("event-list");
  list.innerHTML = "";
  for (const ev of data.events) {
    const li = document.createElement("li");
    li.className = "event-item";
    li.innerHTML = `
      <div class="event-head">
        <span>${ev.node} · ${ev.level}</span>
        <span>${ev.time}</span>
      </div>
      <div>${ev.message}</div>
    `;
    list.appendChild(li);
  }
  document.getElementById("page-indicator").textContent =
    `Page ${data.page} / ${data.total_pages}`;
  document.getElementById("btn-prev").disabled = data.page <= 1;
  document.getElementById("btn-next").disabled = data.page >= data.total_pages;
}

async function loadStatus() {
  const url = resolveRelativeRoute("./mock/status.json");
  const resp = await fetch(url, { cache: "no-store" });
  const payload = await resp.json();
  // Demo convenience: align generated_at to current time when loaded from static mock
  if (!state.simulateStale && payload.demo_relative_clock === true) {
    payload.generated_at = new Date(Date.now() - 6000).toISOString();
  }
  state.lastPayload = payload;
  renderStatus(payload);
}

async function loadEventsPage(pageNum) {
  const relative = `./mock/events-page-${pageNum}.json`;
  const url = resolveRelativeRoute(relative);
  const resp = await fetch(url, { cache: "no-store" });
  const data = await resp.json();
  state.currentPage = pageNum;
  renderEvents(data);
  document.getElementById("route-debug").textContent = `route: ${relative}`;
}

function bindEvents() {
  document.getElementById("btn-refresh").addEventListener("click", () => {
    state.simulateStale = false;
    loadStatus().catch(console.error);
  });
  document.getElementById("btn-sim-stale").addEventListener("click", () => {
    state.simulateStale = !state.simulateStale;
    if (state.lastPayload) renderStatus(state.lastPayload);
  });
  document.getElementById("btn-prev").addEventListener("click", () => {
    if (state.currentPage > 1) loadEventsPage(state.currentPage - 1).catch(console.error);
  });
  document.getElementById("btn-next").addEventListener("click", () => {
    if (state.currentPage < RADAR_CONFIG.totalEventPages) {
      loadEventsPage(state.currentPage + 1).catch(console.error);
    }
  });
}

bindEvents();
Promise.all([loadStatus(), loadEventsPage(1)]).catch(console.error);
