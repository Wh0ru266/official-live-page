# 发布到 GitHub Pages

本目录已是可直接推送的完整仓库（已含 `git` 提交与发布流水线）。

## 方式一：逐条命令推送

1. 在 GitHub 新建 **公开** 仓库，名称必须是 `official-live-page`（`vite.config.js` 的基路径与该名称对应，改名需同步修改 `base`）。
2. 在本目录执行：

```bash
git remote add origin https://github.com/<你的用户名>/official-live-page.git
git push -u origin main
```

3. 打开仓库 `Settings → Pages`，把 **Source** 设为 `GitHub Actions`。
4. 等待 `Actions` 里的 `Deploy to GitHub Pages` 变绿，访问：

```
https://<你的用户名>.github.io/official-live-page/
```

## 方式二：本机构建后发布 dist

仓库自带 `.github/workflows/deploy.yml`，推送后自动执行 `npm ci → npm run build → npm test → 上传 dist → 部署`，无需手动构建。

## 注意

- 只发布 `dist`，不上传 `node_modules`、`.env`、代理地址与密钥（`.gitignore` 已排除）。
- 静态站点不能托管 `server.mjs` 代理；在线大模型写稿在生产环境不可用，页面会自动回落到本地规则。
- 仓库内 `public/type/OFL.txt` 为字体授权，配图授权说明见 `README.md`。

## 本地核对（已验证通过）

```bash
npm ci        # 17 个包
npm run build # 产物 14 MB，含 type/ 字体与 assets/
npm test      # 9 个用例全部通过
```
