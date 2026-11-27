# 预警详情

贵州省公共资源交易大数据监督监管平台的预警详情界面。Vue 3 + Vite，样式写在 `src/styles.css`。

代码仓库：https://github.com/wangzheng22/intelligent-supervision-detail

在线打开并修改：https://stackblitz.com/github/wangzheng22/intelligent-supervision-detail

## 本地修改

```bash
npm install
npm run dev
```

浏览器打开 http://127.0.0.1:5173/ 。改完 `src` 里的页面后刷新即可。

## 目录

- `src/App.vue`：整页布局
- `src/components`：预警列表、详情、文件查看、关系图、分析报告
- `src/data/model.js`：页面用到的示例数据
- `src/utils/graphRules.js`：图谱展开规则
- `public/assets`：图标
