# Pocket Compute Radar

![Zero Build](https://img.shields.io/badge/BUILD-ZERO_DEPS_PWA-111110?style=flat-square&labelColor=F4F1EA) ![Version](https://img.shields.io/badge/PLATE_II-v1.1.0-111110?style=flat-square&labelColor=F4F1EA) ![Network](https://img.shields.io/badge/NETWORK-PRIVATE_MESH_ONLY-111110?style=flat-square&labelColor=F4F1EA) ![License](https://img.shields.io/badge/LICENSE-MIT-111110?style=flat-square&labelColor=F4F1EA)

**轻量、零构建依赖的状态雷达 PWA。** 专为多系统本地异构算力环境设计，经私网组网直连，不暴露任何公网端口（黑白木刻版画统编版）。  
**A minimal, zero-build PWA status radar** for heterogeneous local compute setups—designed to run behind a private mesh network with zero public ports exposed.

![Pocket Compute Radar Woodcut Triptych Bento — PLATE II](assets/mobile-triptych-bento.png)

![Woodcut oscilloscope state transitions across FRESH, DEGRADED, 45s STALE guard, and sub-route safe page 2](assets/radar-live-pulse.gif)

<sub>以上截图与动图均来自无头浏览器以黑白木刻版画主题渲染本仓合成演示数据（<code>./mock/*.json</code>）的真实画面（WebP 原件见 [`assets/radar-live-pulse.webp`](assets/radar-live-pulse.webp)）。</sub>

## 1080p 演示视频 · Walkthrough Video

[![Play Pocket Compute Radar v1.1.0 1080p Woodcut Walkthrough MP4](assets/video-poster-1080p.png)](https://github.com/yari911/pocket-compute-radar/releases/download/v1.1.0/pocket-compute-radar-walkthrough.mp4)

点击海报播放或下载：[`pocket-compute-radar-walkthrough.mp4` (`v1.1.0`, 1080p H.264, `faststart`)](https://github.com/yari911/pocket-compute-radar/releases/download/v1.1.0/pocket-compute-radar-walkthrough.mp4)。

<details>
<summary>可选：如何在 GitHub README 中启用内联播放器（user-attachments）</summary>

打开 GitHub 网页版 `README.md` 编辑器，将 Release 中的 `pocket-compute-radar-walkthrough.mp4` 拖入本段落即可自动生成原生 `<video>` 播放器，且保持 Git 仓库轻量零视频二进制。

</details>

## 零信任私网桥接架构 · Zero-Trust Bridge Architecture

![Zero-trust private mesh bridge and staleness guard woodcut diagram](assets/zero-trust-bridge-2x.png)

<sub>无损矢量木刻版（深/浅双主题）：[`assets/zero-trust-bridge-dark.svg`](assets/zero-trust-bridge-dark.svg) · [`assets/zero-trust-bridge-light.svg`](assets/zero-trust-bridge-light.svg)</sub>

## Quick Preview / 快速预览

```bash
python3 -m http.server 8000 --bind 127.0.0.1
# Open http://127.0.0.1:8000/ in a mobile viewport
```

No bundler, no Node runtime, no external CDN required.

## Desensitized Topology / 脱敏节点结构

| Node | OS | Role |
| --- | --- | --- |
| `Dual-GPU-Worker` | Linux | 2×32GB = 64GB VRAM · ROCm Worker |
| `Control-Hub` | Linux | Task Scheduler & Aggregator |
| `Win-Workstation` | Windows | Desktop Ops & Build |
| `Mac-Headless` | macOS | 24/7 Headless Runner |

## Three "False-Green" Postmortem Notes / 三个「假在线」踩坑复盘

1. **Widget Staleness Guard（防缓存假活）**  
   Mobile browsers often restore stale cached DOM/JSON when waking from background. `radar.js` strictly checks `Date.now() - Date.parse(payload.generated_at) > 45s` and downgrades cards to dimmed `STALE` relief state (`Last sync: Xs ago`).

2. **Two-Tier Offline Radar TTL（两档离线阈值）**  
   Heavy GPU inference and compilation spikes can momentarily delay heartbeats. Splitting `DEGRADED` (`>= 25s`) from `OFFLINE_TTL_EXPIRED` (`>= 90s`) eliminates noisy false-offline alerts while preserving real outage visibility.

3. **Sub-route Safe Pagination（相对分页路由基线）**  
   Serving the mobile view behind a reverse-proxy sub-path (e.g. `/m/`) breaks root-relative `/api/...` or `/mock/...` fetches with `HTTP 404`. `resolveRelativeRoute()` resolves `./mock/events-page-{n}.json` relative to the active directory URL.

## Cleanroom Notice / 净室声明

This repository is an independent cleanroom reference containing only sanitized mock data and minimal static web code. It contains no production credentials, private network addresses, internal node identifiers, or private repository history.

## License

MIT License — Copyright (c) 2026 Jin Chen (`yari911`).
