# ZETICUZ · 3D Scroll-Motion Cebu Night Flight Showcase

<p align="center">
  <img src="assets/cebu-zeticuz-poster.jpg" alt="ZETICUZ 3D Cebu Night Flight over SM Seaside, SRP and CCLEX Bridge" width="100%" />
</p>

> **Interactive photorealistic 3D scroll-motion flagship showcase by Sam Pangilinan (`ZETICUZ` · `@ZETIC7Z`), featuring a seamless 28-second zero-cut aerial night flight over Cebu City (SM Seaside → SRP Coastal Highway → Color-Changing CCLEX Bridge), powered by zero-B-frame `GOP 4` RAM-Blob video scrubbing, Lenis smooth scroll, and GSAP ScrollTrigger kinetic typography.**

---

## 🌐 Live Preview
- **Live Vercel Showcase:** [https://zeticuz-cebu-flight-3d.vercel.app](https://zeticuz-cebu-flight-3d.vercel.app)
- **GitHub Repository:** [https://github.com/ZETIC7Z/zeticuz-cebu-flight-3d](https://github.com/ZETIC7Z/zeticuz-cebu-flight-3d)
- **Developer Portfolio:** [https://www.zeticuz.xyz/](https://www.zeticuz.xyz/)

---

## ✨ Highlights & Architecture
- **28-Second Unbroken 3D Cebu Night Flight (`assets/flight-cebu-cclex.mp4`)**: Created with **Google Flow PRO** (`Nano Banana 3 · 2K` map-accurate Start Frame → `Veo 3.1 - Lite` Segment 1 → native `+` → `Extend` via `Omni 1.2 Flash`) featuring custom **`ZETICUZ`** livery, RGB color-shifting SM Seaside Viewing Tower, streaming SRP & bridge traffic, authentic base-uplighted CCLEX stay cables & white pylon crosses, blinking aviation wingtip strobes, drifting night clouds, and an illuminated vessel passing beneath the main span.
- **Zero-Stutter `<2ms` Scroll Scrubbing**: Re-encoded with **zero B-frames (`-bf 0`)**, **`GOP 4`**, **`-tune fastdecode`**, and **`+faststart`**, preloaded silently into browser RAM via `URL.createObjectURL(blob)` (`data-buffered="blob"`), paired with `ResizeObserver` cached scroll geometry (zero forced layout reflows inside `requestAnimationFrame`) and strict single-decoder GPU pausing.
- **3 Live `VISUAL MODE` Switcher Options**:
  1. **`Cebu · CCLEX`** (Default — 28s 1080p zero-B-frame `ZETICUZ` Cebu night flight)
  2. **`Coast · 1080p`** (10s 1080p zero-B-frame coastal aerial flight)
  3. **`Cinema Plates`** (High-DPI optical cross-dissolve canvas)
- **Kinetic Typography & Interactive Portfolio Explorer**: Lenis inertial smooth scroll, GSAP ScrollTrigger word reveals, live Cebu flight telemetry HUD (`SM SEASIDE → SRP COASTAL → CCLEX SPAN → CEBU STRAIT`), chapter jump rail (`Ascent · Velocity · CCLEX · Horizon`), interactive **ZETICUZ** project showcase tabs (**NEXUS 3.0**, **Zetica Suite**, **Matatag 3D GIS**, **El Farm & POS**, **3D Author Flagships**, **Dekaron Stampede**), and project inquiry modal.

---

## 🚀 Run Locally
Requires [Bun](https://bun.sh) (serves HTTP `206 Partial Content` range requests & `HEAD` probing):
```bash
bun scripts/dev-server.js
# Open http://localhost:3000
```

---

## 📁 Project Structure

```text
zeticuz-cebu-flight-3d/
├── assets/
│   ├── flight-cebu-cclex.mp4        # 28s 1080p zero-B-frame GOP-4 ZETICUZ Cebu night flight
│   ├── flight-happy-wan.mp4         # 10s 1080p zero-B-frame GOP-4 Coast companion flight
│   ├── cebu-zeticuz-poster.jpg      # 2K hyper-realistic Nano Banana 3 master poster
│   ├── zeticuz-cclex-flyover.jpg    # CCLEX bridge flyover climax frame
│   ├── seq-01-ascent.jpg
│   └── seq-04-coast.jpg
├── flow-cebu-pack/
│   ├── 01-cclex-start.jpg           # Cinema Plates keyframes
│   ├── 02-cclex-mid.jpg
│   └── 03-smseaside-end.jpg
├── blender/
│   └── render_scene.py              # Headless Blender 5.3+ 3D orbit renderer
├── colab/
│   ├── veo3_flow_blender_pipeline.ipynb
│   └── unlimited_opensource_video_ltx_wan.ipynb
├── scripts/
│   └── dev-server.js                # Local Bun HTTP 206 Range dev server
├── index.html                       # Semantic ZETICUZ showcase markup
├── styles.css                       # GPU-promoted daylight & crimson-twilight design system
├── app.js                           # RAM-Blob scroll-scrub + Lenis + GSAP engine
├── vercel.json                      # Static Edge Range & immutable media headers
├── LICENSE                          # MIT License
└── README.md
```

---

## 👨‍💻 Developer & Attribution

```text
SITE DEVELOPED BY: Sam Pangilinan · © 2026
```

- **Portfolio**: [https://www.zeticuz.xyz/](https://www.zeticuz.xyz/)
- **GitHub**: [@ZETIC7Z](https://github.com/ZETIC7Z)
- **YouTube**: [@ZETICUZ](https://www.youtube.com/@ZETICUZ)

---

## ⭐ Star History

<a href="https://star-history.com/#ZETIC7Z/zeticuz-cebu-flight-3d&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=ZETIC7Z/zeticuz-cebu-flight-3d&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=ZETIC7Z/zeticuz-cebu-flight-3d&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=ZETIC7Z/zeticuz-cebu-flight-3d&type=Date" />
 </picture>
</a>
