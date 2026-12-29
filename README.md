<img src="https://mobx.js.org/assets/mobx.png" alt="logo" height="120" align="right" />

# MobX

_简单，可扩展的状态管理_

[![npm version](https://badge.fury.io/js/mobx.svg)][1]
[![OpenCollective](https://opencollective.com/mobx/backers/badge.svg)][2]
[![OpenCollective](https://opencollective.com/mobx/sponsors/badge.svg)][3]

[![Discuss on Github](https://img.shields.io/badge/discuss%20on-GitHub-orange)][4]
[![View changelog](https://img.shields.io/badge/changelogs.xyz-Explore%20Changelog-brightgreen)][5]

---

## 关于本站

[MobX 中文文档站][6]基于 [mobxjs/zh.mobx.js.org][7] 的官方中文文档构建，并按本站的路由、导航、搜索和 RSS 功能适配。生态扩展文档则依据各项目 README 翻译，并收录 MobX UI 库、组件和工程模板。

### 中文文档翻译计划

MobX 是一款广泛使用的状态管理库。本项目以 MobX 官方中文翻译为核心文档底稿，并根据本站当前版本和页面结构进行维护；欢迎中文用户继续参与翻译和校对。

### 翻译贡献者

> MobX.js team 衷心感谢以下参与文档翻译的同学（排名不分先后）

<table>
  <tr>
    <td align="center"><a href="https://github.com/WanderWang"><img src="https://avatars.githubusercontent.com/u/2238280?s=100&v=4" width="100px;" alt=""/><br /><sub><b>WanderWang</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AWanderWang" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/BlackHole1"><img src="https://avatars.githubusercontent.com/u/8198408?s=100&v=4" width="100px;" alt=""/><br /><sub><b>BlackHole1</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ABlackHole1" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/wangjq4214"><img src="https://avatars.githubusercontent.com/u/35188480?s=100&v=4" width="100px;" alt=""/><br /><sub><b>wangjq4214</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Awangjq4214" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/TheFirstSunday"><img src="https://avatars.githubusercontent.com/u/20334663?s=100&v=4" width="100px;" alt=""/><br /><sub><b>TheFirstSunday</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ATheFirstSunday" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/Neo42"><img src="https://avatars.githubusercontent.com/u/22409868?s=100&v=4" width="100px;" alt=""/><br /><sub><b>Neo42</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ANeo42" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/ai-xiaihai"><img src="https://avatars.githubusercontent.com/u/12586770?s=100&v=4" width="100px;" alt=""/><br /><sub><b>ai-xiaihai</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Aai-xiaihai" title="PR">💻</a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/ObservedObserver"><img src="https://avatars.githubusercontent.com/u/22167673?s=100&v=4" width="100px;" alt=""/><br /><sub><b>ObservedObserver</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AObservedObserver" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/xdlrt"><img src="https://avatars.githubusercontent.com/u/13093537?s=100&v=4" width="100px;" alt=""/><br /><sub><b>xdlrt</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Axdlrt" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/berber1016"><img src="https://avatars.githubusercontent.com/u/31471551?s=100&v=4" width="100px;" alt=""/><br /><sub><b>berber1016</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Aberber1016" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/BM-laoli"><img src="https://avatars.githubusercontent.com/u/60060313?s=100&v=4" width="100px;" alt=""/><br /><sub><b>BM-laoli</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ABM-laoli" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/Cufoon"><img src="https://avatars.githubusercontent.com/u/65291826?s=100&v=4" width="100px;" alt=""/><br /><sub><b>Cufoon</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ACufoon" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/ClearLuvMoki"><img src="https://avatars.githubusercontent.com/u/61321768?s=100&v=4" width="100px;" alt=""/><br /><sub><b>ClearLuvMoki</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AClearLuvMoki" title="PR">💻</a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/lichangwei"><img src="https://avatars.githubusercontent.com/u/718802?s=100&v=4" width="100px;" alt=""/><br /><sub><b>lichangwei</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Alichangwei" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/njueyupeng"><img src="https://avatars.githubusercontent.com/u/13177502?s=100&v=4" width="100px;" alt=""/><br /><sub><b>njueyupeng</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Anjueyupeng" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/Cyberhan123"><img src="https://avatars.githubusercontent.com/u/38837039?s=100&v=4" width="100px;" alt=""/><br /><sub><b>Cyberhan123</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ACyberhan123" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/standout-jjc"><img src="https://avatars.githubusercontent.com/u/17778067?s=100&v=4" width="100px;" alt=""/><br /><sub><b>standout-jjc</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Astandout-jjc" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/wuxyman"><img src="https://avatars.githubusercontent.com/u/34463605?s=100&v=4" width="100px;" alt=""/><br /><sub><b>wuxyman</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pull/50#pullrequestreview-626873837" title="Code Review">💻</a></td>
    <td align="center"><a href="https://github.com/YuFengDing"><img src="https://avatars.githubusercontent.com/u/23763023?v=4&s=100" width="100px;" alt=""/><br /><sub><b>YuFengDing</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AYuFengDing" title="PR">💻</a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/chenxiaochun"><img src="https://avatars.githubusercontent.com/u/1744713?v=4&s=100" width="100px;" alt=""/><br /><sub><b>chenxiaochun</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Achenxiaochun" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/Rain120"><img src="https://avatars.githubusercontent.com/u/20939839?v=4&s=100" width="100px;" alt=""/><br /><sub><b>Rain120</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ARain120" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/newraina"><img src="https://avatars.githubusercontent.com/u/10708802?v=4&s=100" width="100px;" alt=""/><br /><sub><b>newraina</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Anewraina" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/Dreams-d"><img src="https://avatars.githubusercontent.com/u/34699694?v=4&s=100" width="100px;" alt=""/><br /><sub><b>Dreams-d</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ADreams-d" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/inceptiongt"><img src="https://avatars.githubusercontent.com/u/20478779?v=4&s=100" width="100px;" alt=""/><br /><sub><b>inceptiongt</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Ainceptiongt" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/JevonsCode"><img src="https://avatars.githubusercontent.com/u/36203025?v=4&s=100" width="100px;" alt=""/><br /><sub><b>JevonsCode</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AJevonsCode" title="PR">💻</a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/finalwhy"><img src="https://avatars.githubusercontent.com/u/24859256?v=4&s=100" width="100px;" alt=""/><br /><sub><b>finalwhy</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Afinalwhy" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/PiersZhang"><img src="https://avatars.githubusercontent.com/u/17962458?v=4s=100" width="100px;" alt=""/><br /><sub><b>PiersZhang</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3APiersZhang" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/hec9527"><img src="https://avatars.githubusercontent.com/u/28671232?v=4&s=100" width="100px;" alt=""/><br /><sub><b>hec9527</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Ahec9527" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/bubucuo"><img src="https://avatars.githubusercontent.com/u/9839620?v=4&s=100" width="100px;" alt=""/><br /><sub><b>bubucuo</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Abubucuo" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/vinzid"><img src="https://avatars.githubusercontent.com/u/18076739?v=4&s=100" width="100px;" alt=""/><br /><sub><b>vinzid</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Avinzid" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/zouHuaLu"><img src="https://avatars.githubusercontent.com/u/32211051?v=4&s=100" width="100px;" alt=""/><br /><sub><b>zouHuaLu</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AzouHuaLu" title="PR">💻</a></td>
  </tr>
    <tr>
     <td align="center"><a href="https://github.com/moozeeli"><img src="https://avatars.githubusercontent.com/u/11691439?v=4&s=100" width="100px;" alt=""/><br /><sub><b>moozeeli</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Amoozeeli" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/ThornWu"><img src="https://avatars.githubusercontent.com/u/22996287?v=4&s=100" width="100px;" alt=""/><br /><sub><b>ThornWu</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AThornWu" title="PR">💻</a></td>
      <td align="center"><a href="https://github.com/SageKwun"><img src="https://avatars.githubusercontent.com/u/65765025?v=4&s=100" width="100px;" alt=""/><br /><sub><b>SageKwun</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ASageKwun" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/caolinjian"><img src="https://avatars.githubusercontent.com/u/7044249?v=4&s=100" width="100px;" alt=""/><br /><sub><b>caolinjian</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3Acaolinjian" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/iDestin "><img src="https://avatars.githubusercontent.com/u/36811055?v=4&s=100" width="100px;" alt=""/><br /><sub><b>iDestin</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AiDestin" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/Tsuizen"><img src="https://avatars.githubusercontent.com/u/18416476?s=100&v=4" width="100px;" alt=""/><br /><sub><b>Tsuizen</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ATsuizen" title="PR">💻</a></td>
  </tr>
      <tr>
    <td align="center"><a href="https://github.com/JiangJie"><img src="https://avatars.githubusercontent.com/u/1536338?s=100&v=4" width="100px;" alt=""/><br /><sub><b>JiangJie</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3AJiangJie" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/TechQuery"><img src="https://avatars.githubusercontent.com/u/19969570?s=100&v=4" width="100px;" alt=""/><br /><sub><b>TechQuery</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls?q=author%3ATechQuery" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/mobxjs/zh.mobx.js.org"><img src="https://zh.mobx.js.org/assets/placeholder.svg" width="100px;" alt=""/><br /><sub><b>Next Contributor</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls" title="PR">💻</a></td>
    <td align="center"><a href="https://github.com/mobxjs/zh.mobx.js.org"><img src="https://zh.mobx.js.org/assets/placeholder.svg" width="100px;" alt=""/><br /><sub><b>Next Contributor</b></sub></a><br /><a href="https://github.com/mobxjs/zh.mobx.js.org/pulls" title="PR">💻</a></td>
  </tr>
</table>

### 如何参与翻译？

#### 翻译前确认

核心文档请先对照 [MobX 官方中文文档][7]；生态扩展文档请以对应项目的 README 为准，保留代码示例和章节结构并逐段翻译。

#### 快速参与翻译

1. 在 `app/` 下找到对应路由目录中的 `page.mdx`，提交翻译或修订。
2. 对照上游中文文档或项目 README，确认链接、代码示例和版本信息准确。
3. 提交 Pull Request，并在提交前运行下方的测试与构建命令。

### 翻译规范

保留原文信息、代码示例、章节层级和必要的来源链接；涉及项目名称时使用仓库原名。

### 本地开发

```sh
pnpm install
pnpm dev
```

运行测试：

```sh
node --test "test/**/*.test.ts"
```

构建并预览：

```sh
pnpm build
pnpm start
```

### 本地 AI 文档问答

本地 AI 可按需调用文档搜索工具，最多检索两次；未调用工具或未获得有效结果时会回退到单次检索。回答完成后会列出检索到的参考文档；代码或术语未在检索片段中找到时会提示核对。该匹配不能验证回答的事实或代码正确性，请以原文为准。

#### LLM大文件镜像

`LLM-links.txt` 每行列出一个超过 25 MB 的模型或运行时原始下载地址。修改该文件并推送后，GitHub actions 会依次用 GNU `wget` 下载并上传到 Cloudflare R2；也可手动触发工作流。文件名必须唯一；下载源支持字节范围请求时可断点续传，否则从头下载。

浏览器将模型文件分片写入 OPFS；源站忽略范围请求时从头流式下载。范围请求直接访问网络，不经过 Service Worker 缓存。

`.env` 文件中 `VITE_LLM_ASSET_BASE_URL` 为 R2 自定义域名及公开路径，`R2_BUCKET` 设为存储桶名称；前端构建使用同一个 `VITE_LLM_ASSET_BASE_URL`。未配置时前端继续使用原始下载地址。GitHub actions 中需设置同名仓库变量，以及仓库密钥 `R2_ACCOUNT_ID`、`R2_ACCESS_KEY_ID` 和 `R2_SECRET_ACCESS_KEY`。密钥使用具有目标存储桶对象读写权限的 R2 S3 API 令牌，不要放入前端环境变量或提交到仓库。

上传对象的键为公开地址的路径加原始文件名。例如 `https://assets.example.com/llm` 对应 `llm/model_q4.onnx`。更改地址或对象路径后需重新构建前端；请为不同版本使用不同路径，避免覆盖仍被旧版本引用的文件。

在 R2 存储桶的 **Settings → CORS Policy → JSON** 中配置：

```json
[
  {
    "AllowedOrigins": [
      "http://localhost:5173",
      "https://mobx-chinese-document.pages.dev",
      "https://mobx.idea2app.cn"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["Range"],
    "ExposeHeaders": ["Content-Length", "Content-Range", "Accept-Ranges"],
    "MaxAgeSeconds": 3600
  }
]
```

使用其他域名或本地端口时，将对应来源加入 `AllowedOrigins`。如果自定义域名已有缓存，修改策略后需清除缓存。

本地上传需要 Node.js 26、GNU `wget`、AWS CLI 和项目依赖。先配置上述 `.env`，再设置 `R2_ACCOUNT_ID`、`AWS_ACCESS_KEY_ID`、`AWS_SECRET_ACCESS_KEY` 环境变量，执行：

```sh
node --env-file .env .github/scripts/upload-LLM-assets.ts
```

中断的下载按源地址缓存在临时目录，GitHub actions 会在失败后保存并在同一链接清单的后续运行中恢复缓存。源地址应指向不可变版本，避免续传时文件内容改变。

### 上游许可

本项目衍生于 [mobxjs/zh.mobx.js.org][7]，遵循其 MIT 许可。

[1]: https://badge.fury.io/js/mobx
[2]: https://mobx.js.org/backers-sponsors.html#backers
[3]: https://mobx.js.org/backers-sponsors.html#sponsors
[4]: https://github.com/mobxjs/mobx/discussions
[5]: https://changelogs.xyz/mobx
[6]: https://zh.mobx.js.org/
[7]: https://github.com/mobxjs/zh.mobx.js.org
