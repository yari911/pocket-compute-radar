# Pocket Compute Radar

A minimal, zero-build, dark-mode PWA status radar for heterogeneous local compute setups—designed to run behind a private mesh network with zero public ports exposed.

輕量、零構建依賴的暗色 PWA 狀態雷達，專為多系統本地異構算力環境設計，走私網組網直連，不暴露任何公網端口。

## Quick Preview / 快速預覽

```bash
python -m http.server 8000
# Open http://localhost:8000/ in a mobile viewport
```

No bundler, no Node runtime, no external CDN required.

## Desensitized Topology / 脫敏節點結構

| Node | OS | Role |
| --- | --- | --- |
| `Dual-GPU-Worker` | Linux | 2×32GB = 64GB VRAM · ROCm Worker |
| `Control-Hub` | Linux | Task Scheduler & Aggregator |
| `Win-Workstation` | Windows | Desktop Ops & Build |
| `Mac-Headless` | macOS | 24/7 Headless Runner |

## Three "False-Green" Postmortem Notes / 三個「假在線」踩坑復盤

1. **Widget Staleness Guard（防緩存假活）**
   Mobile browsers often restore stale cached DOM/JSON when waking from background. `radar.js` strictly checks `Date.now() - Date.parse(payload.generated_at) > 45s` and downgrades cards to dimmed `STALE` gray state (`Last sync: Xs ago`) instead of showing a fake green badge.

2. **Two-Tier Offline Radar TTL（兩檔離線閾值）**
   Heavy GPU inference and compilation spikes can momentarily delay heartbeats. Splitting `DEGRADED` (`>= 25s`) from `OFFLINE_TTL_EXPIRED` (`>= 90s`) eliminates noisy false-offline alerts while preserving real outage visibility.

3. **Sub-route Safe Pagination（相對分頁路由基線）**
   Serving the mobile view behind a reverse-proxy sub-path (e.g. `/m/`) breaks root-relative `/api/...` or `/mock/...` fetches with `HTTP 404`. `resolveRelativeRoute()` resolves `./mock/events-page-{n}.json` relative to the active directory URL.

## Cleanroom Notice / 淨室聲明

This repository is an independent cleanroom reference containing only sanitized mock data and minimal static web code. It contains no production credentials, private network addresses, internal node identifiers, or private repository history.

## License

MIT License — Copyright (c) 2026 Jin Chen (`yari911`).
