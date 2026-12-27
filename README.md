# Pocket Compute Radar

![Zero Build](https://img.shields.io/badge/Build-Zero%20Deps%20PWA-10B981) ![Version](https://img.shields.io/badge/Version-1.1.0-38BDF8) ![Network](https://img.shields.io/badge/Network-Private%20Mesh%20Only-1F2937) ![License](https://img.shields.io/badge/License-MIT-4B5563)

**轻量、零构建依赖的暗色 PWA 状态雷达。** 专为多系统本地异构算力环境设计，经私网组网直连，不暴露任何公网端口。  
**A minimal, zero-build, dark-mode PWA status radar** for heterogeneous local compute setups—designed to run behind a private mesh network with zero public ports exposed.

![Pocket Compute Radar Mobile Triptych Bento](assets/mobile-triptych-bento.png)

<p align="center">
  <picture>
    <source type="image/webp" srcset="assets/radar-live-pulse.webp" />
    <img src="assets/radar-live-pulse.gif" alt="Live state transition across FRESH, DEGRADED, 45s STALE guard, and sub-route safe page 2" width="760" />
  </picture>
</p>

<sub>以上截图与动图均来自无头浏览器加载本仓合成演示数据（<code>./mock/*.json</code>）的真实渲染画面。</sub>

## 1080p 演示视频 · Walkthrough Video

[![Play Pocket Compute Radar v1.1.0 1080p Walkthrough MP4](assets/video-poster-1080p.png)](https://github.com/yari911/pocket-compute-radar/releases/download/v1.1.0/pocket-compute-radar-walkthrough.mp4)

点击海报播放或下载：[`pocket-compute-radar-walkthrough.mp4` (`v1.1.0`, 1080p H.264, `faststart`)](https://github.com/yari911/pocket-compute-radar/releases/download/v1.1.0/pocket-compute-radar-walkthrough.mp4)。

<details>
<summary>可选：如何在 GitHub README 中启用内联播放器（user-attachments）</summary>

打开 GitHub 网页版 `README.md` 编辑器，将 Release 中的 `pocket-compute-radar-walkthrough.mp4` 拖入本段落即可自动生成原生 `<video>` 播放器，且保持 Git 仓库轻量零视频二进制。

</details>

## 零信任私网桥接架构 · Zero-Trust Bridge Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/zero-trust-bridge-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="assets/zero-trust-bridge-light.svg" />
    <img alt="Zero-trust private mesh bridge and staleness guard flow" src="assets/zero-trust-bridge-dark.svg" width="100%" />
  </picture>
</p>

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
   Mobile browsers often restore stale cached DOM/JSON when waking from background. `radar.js` strictly checks `Date.now() - Date.parse(payload.generated_at) > 45s` and downgrades cards to dimmed `STALE` gray state (`Last sync: Xs ago`) instead of showing a fake green badge.

2. **Two-Tier Offline Radar TTL（两档离线阈值）**  
   Heavy GPU inference and compilation spikes can momentarily delay heartbeats. Splitting `DEGRADED` (`>= 25s`) from `OFFLINE_TTL_EXPIRED` (`>= 90s`) eliminates noisy false-offline alerts while preserving real outage visibility.

3. **Sub-route Safe Pagination（相对分页路由基线）**  
   Serving the mobile view behind a reverse-proxy sub-path (e.g. `/m/`) breaks root-relative `/api/...` or `/mock/...` fetches with `HTTP 404`. `resolveRelativeRoute()` resolves `./mock/events-page-{n}.json` relative to the active directory URL.

## Cleanroom Notice / 净室声明

This repository is an independent cleanroom reference containing only sanitized mock data and minimal static web code. It contains no production credentials, private network addresses, internal node identifiers, or private repository history.

## License

MIT License — Copyright (c) 2026 Jin Chen (`yari911`).
