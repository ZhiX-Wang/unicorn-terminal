# UNICORN-01 个人双端终端

线上地址：[https://unicornthu.com](https://unicornthu.com)  
AI Agent 直读入口：[https://unicornthu.com/llms.txt](https://unicornthu.com/llms.txt)  
配套开源大脑四文档：[https://github.com/ZhiX-Wang/open-brain](https://github.com/ZhiX-Wang/open-brain)

这是一个给**人类和 AI Agent 同时阅读**的个人主页：人类点进来看到的是 Three.js + Blender 3D 交互场景，AI Agent 读取 `/llms.txt` 即可在几秒内拿到脱敏后的完整个人上下文。

## 结构一览

- **前端零构建（纯原生 ES Module）**：`index.html`、`styles.css`、`app.js`、`data.js`、`scene3d.js`、`audio.js`，无需 Webpack / Vite，任何静态服务器都能直接跑。
- **3D 场景与模型（`blender/`）**：包含 4 个轻量 `.glb` 资产（质子与三层集成电路、悬浮水滴轨道、黑钛巨柱回廊、终幕石碑），配合 Nginx gzip 压缩后首屏体积可降 70%+。
- **每日数据自动更新（`live-state.json`）**：页面启动时自动读取 `live-state.json`，无须改前端代码即可同步最新的每日主线与平台数据。
- **零依赖持久化计数后端（`api/server.py`）**：纯 Python 3 标准库 + SQLite，提供 `/api/stats`、`/api/visit`、`/api/clash` 三个接口并自带 IP 限频，用于支撑立场对撞与累计访客的真实全局计数。
- **AI Agent 友好协议**：根目录提供 `/llms.txt` 与 `/rss.xml`。

## 本地预览

```bash
# 1. 启动前端静态预览
python3 -m http.server 4173 --bind 127.0.0.1

# 2. （可选）启动持久化计数后端（默认监听 127.0.0.1:8787）
python3 api/server.py
```

浏览器打开 `http://127.0.0.1:4173` 即可预览。

## 复用说明

如果你想基于这套壳子改成自己的个人终端，只需要改 `data.js` 里的文案与链接，再替换 `wechat-qr-full.jpg` 和图标即可。

## License

MIT
