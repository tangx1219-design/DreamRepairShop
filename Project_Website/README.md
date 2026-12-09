# Dream Repair Shop project website

CSS5190 Final Project · Attention Dive

- [Project website](https://tangx1219-design.github.io/DreamRepairShop/)
- [Play Dream Repair Shop V4.0.4](https://tangx1219-design.github.io/DreamRepairShop/play.html)
- [Media and bilingual content guide](ASSET_GUIDE.md)

## Preview and update / 本地预览与更新

Open `index.html` directly or run a static server from this directory.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [normal preview](http://127.0.0.1:8765/) or [media preview](http://127.0.0.1:8765/?preview=1). Preview mode labels missing assets. The published site renders English by default and remembers its own language preference under `drs_project_website_language_v1`.

Put media in `website/assets/` and edit `website/content.js` for captions, findings, video links and contributions. The workflow generates the published asset index. The local preview discovers newly added files directly.

## Release / 发布与回退

The GitHub Pages workflow downloads the existing `chapter-1-v4.0.4` Release ZIP. With **include_website** enabled, it moves the extracted game entry from `index.html` to `play.html` without changing its bytes, then adds this website. `Build/`, `TemplateData/`, `StreamingAssets/` and the same-origin game storage are retained. No Unity game files are stored in this folder.

To publish content updates, push the approved files in `Project_Website/` and manually run **Deploy Dream Repair Shop** with release tag `chapter-1-v4.0.4` and **include_website** enabled. To restore the original game-only home page, use the same tag and turn **include_website** off. The pre-website workflow can also be recovered from commit `1d310b026ab9d5bb215c4ccd33e3255e5f0c9a87`.

The research findings, gameplay and development screenshots, optional team photos, and gameplay video can be added through the provided configuration. Game screenshots and video are supplied separately by the team.
