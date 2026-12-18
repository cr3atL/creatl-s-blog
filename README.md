# creatL's Blog

[我的个人博客](https://cr3atl.github.io/creatl-s-blog/)。这个就是我的个人博客，因为还是静态页面所以没啥功能。

用 React、TypeScript 和 Vite 搭建，托管在 GitHub Pages 上。

## 本地运行（Node.js 22）

```sh
npm ci
npm run dev
```

## 新增页面与主题检查

在 `src/App.tsx` 注册路由，页面组件只渲染正文。导航、深浅色、加载和错误状态由 `BlogLayout` 和 `ThemeProvider` 统一处理。普通正文使用 `content-page`，颜色和宽度取自 `src/styles/tokens.css`。词条内容维护在 `wiki/entries.html`，随笔旁注和词条页共用这份内容。

本地检查生产构建时运行以下命令。首次运行需要安装 Chromium。

```sh
npx playwright install chromium
npm run build
npm run check:layout
```

检查脚本会跟随站内链接。没有站内入口的页面和需要特定参数的页面可加入 `scripts/check-layout.mjs` 的 `seeds`。GitHub Pages 部署前会自动检查桌面、平板、手机的深浅色布局，失败时可在 Actions 下载截图。
