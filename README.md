# C2A-Kernel-Bench Website

Static interactive leaderboard, hardware analysis dashboard, task explorer, and trajectory replay studio for **C2A-Kernel-Bench** (115 production CUDA/Triton operators across 5 tiers and 5 domains, 10 frontier models, 1,150 full Ascend 910B3 trajectories).

Pure static build — **no backend or web server required**.

## Open Locally
Open `index.html` directly in any modern browser (Chrome, Edge, Safari, Firefox) or serve locally:
```bash
python3 -m http.server 8000
```
All data chunks (`data/core_data.js`, `data/tasks_detail/*.js`, `data/trajectories/*.js`) load cleanly over both `file://` and HTTP(S) without CORS issues.

## Publish to GitHub Pages
1. Place this directory's contents in the root (or `/docs`) of your GitHub repository and retain `.nojekyll`.
2. In repository **Settings → Pages → Build and deployment**, deploy from the chosen branch and folder.
