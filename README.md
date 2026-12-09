# 卫魂天 · 作品集

一个纯手写的单页作品集网站：HTML + CSS + 原生 JavaScript，无构建步骤、无外部依赖，直接托管在 GitHub Pages 上。

## 文件结构

```
portfolio/
├── index.html          # 页面内容（关于、技能、作品、联系）
├── assets/
│   ├── avatar.jpg      # 头像，替换成你自己的
│   ├── style.css       # 全部样式与配色
│   └── main.js         # 主题切换、菜单、滚动动画
├── .nojekyll           # 让 GitHub Pages 跳过 Jekyll 处理
├── README.md
└── LICENSE
```

## 本地预览

直接双击 `index.html` 即可，或者起一个静态服务器：

```bash
python -m http.server 8000
# 然后打开 http://localhost:8000
```

## 修改内容

| 想改什么 | 改哪里 |
|---|---|
| 姓名、标题、简介 | `index.html` 的 `<section class="hero">` |
| 关于我、技能标签 | `index.html` 的 `#about`、`#skills` 区块 |
| 作品卡片 | `index.html` 的 `#projects`，每张 `<article class="project">` 一张卡 |
| 联系方式 | `index.html` 的 `#contact` |
| 头像 | 替换 `assets/avatar.jpg`（建议正方形，400×400 以上） |
| 配色 | `assets/style.css` 顶部的 `:root` 变量（`--accent`、`--accent-2` 等） |
| 主题默认值 | `<html data-theme="dark">`，或改 `main.js` 里的逻辑 |

作品卡片是普通 HTML，复制一张 `<article class="project">…</article>` 就能新增项目；`project-placeholder` 那张是占位卡，换成真实项目后删掉 `project-placeholder` 这个 class 即可。

## 部署到 GitHub Pages

1. 新建仓库（例如 `portfolio`），把本目录内容推到 `main` 分支；
2. 仓库 **Settings → Pages**：
   - Source 选 **Deploy from a branch**
   - Branch 选 `main`，目录选 `/ (root)`
3. 保存，等 1–2 分钟，访问 `https://<用户名>.github.io/portfolio/`。

如果仓库名是 `<用户名>.github.io`，站点会直接部署在根域名 `https://<用户名>.github.io/`。

## 背景音乐

左下角的「背景音乐」按钮会播放一段**原创环境音乐**：用 Web Audio 实时合成的 Am9 → Fmaj7 → Cmaj7 → G6 慢速分解和弦，带混响和延迟。

- **不含任何音频文件**，没有版权问题，也不增加页面体积；
- 打开页面会**尝试自动播放**；浏览器拦截时，页面任意一次点击/按键后自动开始；
- 切到别的标签页会暂停，**切回来自动继续**；
- 点过暂停后会记住选择（`localStorage`），之后不再自动播放，直到再点播放；
- 想换成自己的音乐：把 mp3 放进 `assets/`，用 `<audio src="assets/xxx.mp3" loop>` 替换 `main.js` 里的合成逻辑即可。

## 自定义域名（可选）

在 `Settings → Pages → Custom domain` 填入域名，然后到域名服务商添加指向 `<用户名>.github.io` 的 CNAME 记录，勾选 Enforce HTTPS。

## 许可

MIT License，见 [LICENSE](LICENSE)。页面里的头像与个人信息归本人所有。
