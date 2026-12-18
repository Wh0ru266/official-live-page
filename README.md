# 乡音智播

地方官员直播语言修辞智能辅助系统，供县域助农直播备稿和演练。原仓库只提供编译好的网页，保留原 gh-pages 分支及发布资源。新版沿用 React、Vite、Lucide、原站三类模型和 16 题，题目与选项由测试逐项核对。V3 配图为场景示意，不代表当地实地调研。[山野](https://unsplash.com/photos/sZrRhw9cWKU)、[梯田](https://unsplash.com/photos/PeRt3uMmjYM)、[田间](https://unsplash.com/photos/u1C7rQv4ukc)采用 Unsplash License，[黄精切片](https://commons.wikimedia.org/wiki/File:Polygonatum_sibiricum_slices.jpg)为 Fumikas Sagisavas 的 CC0 照片。中文使用 Noto Serif SC 分包，英数首选 Times New Roman，缺失时用 Tinos。两款本地网页字体授权见 public/type/OFL.txt。

## 运行与手机体验

需要 Node.js 22.13+ 或 24 和 npm。在仓库目录执行 `npm ci`、`npm run dev`，访问 http://127.0.0.1:5173/official-live-page/ 。生产预览用 `npm run build`、`npm run preview -- --port 4173 --strictPort`。

手机与电脑连接同一可信 Wi-Fi。构建后在电脑执行 `npx vite preview --host 0.0.0.0 --port 4174 --strictPort`，用手机打开终端 Network 一行的地址，路径保留 /official-live-page/ 。该操作会临时开放局域网访问，结束按 Ctrl+C。手机本地模式无需密钥，非 HTTPS 浏览器若限制复制，可使用导出。

## 体验和验证

- 从智能测评进入写稿，核实资料后生成十段。前八段进入风险诊断，应用修改稿后再提词和实训。训练建议同步到行为指南。右上角可导入导出、清除本机数据。记录按浏览器和站点隔离，备份可能含文稿，请妥善保管。
- 测评是探索性规则，配置见 src/profile.js。风险提示供人工审核，不能作合规认证。观众、弹幕、人数均为模拟。评分依据回答中的表达线索，不能核验事实。理论与研究路径依据陕西师范大学项目申报书，示范案例不代表已实现的销售或合作成果。
- `npm run build` 后执行 `npm test`。端到端测试需本机 Edge 和 Node 可解析的 playwright，保持 4173 预览运行，在另一个终端执行 `npm run test:mobile`。使用独立浏览器上下文，结果存在被忽略的 .test 目录。测试以无在线代理的默认配置运行。

## 可选大模型

默认本地规则，演示样稿单独标注。若需在线写稿或语境建议，在本机项目根目录创建不提交的 .env 文件。仅 VITE_PROXY_URL 可进入浏览器。

```dotenv
APP_ORIGIN=http://127.0.0.1:5173
VITE_PROXY_URL=http://127.0.0.1:8787/api/assist
LLM_BASE=https://api.openai.com/v1
LLM_MODEL=
LLM_KEY=
```

填写兼容 Chat Completions 的服务、模型和密钥。分别运行 `npm run proxy` 与 `npm run dev`，从上方指定的 5173 地址打开。代理仅监听本机，校验来源、限流、校验 JSON 结构。用户确认后才发出生成请求，可能产生费用。不要发送敏感资料。对外服务须另设 HTTPS 后端、认证和额度控制，勿公开本机代理。

## GitHub Pages

默认基路径 /official-live-page/，采用哈希路由。获准发布后，可在 GitHub Actions 中使用 Node 24 执行 `npm ci`、`npm run build`、`npm test`，用 upload-pages-artifact 上传 **dist 目录**并通过 deploy-pages 部署。静态站点不能托管 Node 代理，不发布源码目录、.env 或密钥。发布前移除本机代理地址。当前分支不带自动发布任务。