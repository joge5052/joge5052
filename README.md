# 赵星个人作品集

基于 React + Vite 的 PC 优先个人作品集基础版。

## 本地运行

```bash
pnpm install
pnpm dev
```

浏览器打开终端显示的本地地址，默认为 `http://localhost:5173`。

## 构建

```bash
pnpm build
pnpm preview
```

## 内容维护

- 页面文案、经历、项目数据集中在 `src/App.jsx`。
- 整体视觉、版心和响应式规则集中在 `src/styles.css`。
- 人物照片与项目封面位于 `public/assets/`。
- 首页动态背景位于 `public/assets/hero-loop.webm`。

后续替换真实项目截图时，保持文件名不变即可直接生效；也可以在 `src/App.jsx` 的 `projects` 数组中替换路径。
