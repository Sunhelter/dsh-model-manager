# dsh-model-manager

DSH Web 端的模型可见性管理插件。不用再走「头像 → 设置 → 模型 → 提供商编辑 →
自定义设置 → 获取可用模型 → 勾选 → 保存」这条深路径：在设置页、输入框或命令里打开
同一个面板，勾选某个提供商在会话里可见的模型，保存后选择器立即更新。

## 功能

- 三个入口共用同一个弹层：设置 → 模型 页底部、输入框工具行图标、`/模型管理` 命令。
- 提供商下拉（含「全部提供商」）＋搜索＋分页；「只显示已启用」可切换成「显示全部」。
- 逐行勾选，另有「全部启用 / 全部停用」和「全选本页 / 取消本页」。
- 免费模型在名称后标 `(free)`：按公开目录的 0 费率判定，缓存一天；Cloudflare
  单独按「Free 计划可用」名单处理。
- 保存按 provider 写回 profile 里的 `models` 白名单，带 revision；与他处改动冲突时
  可以重新加载或覆盖保存。
- 只改可见性：从列表里去掉的模型仍然可以按 ID 直接调用，不做拦截。

## 安装

需要 DSH `0.3.0-rc.2` 的 web profile，并且已配置 pi-ai 提供商。

```bash
dsh plugin --profile web add github:Sunhelter/dsh-model-manager
```

卸载：

```bash
dsh plugin --profile web remove @local/dsh-model-manager
```

## 使用

设置 → 模型 页底部点「模型管理」，或点输入框工具行里的清单图标，或输入
`/模型管理`。面板里只列第三方模型提供商，DeepSeek 官方模型由 DSH 自己管理。

保存后选择器热更新，不需要重启 DSH；保存失败或 revision 过期时面板会提示，
草稿保留，可以直接重试或覆盖。

## 免费标签

DSH 的 Remote 接口不暴露模型价格，插件打开面板时从
`https://models.opencode.ai/api.json` 取一份「provider → 0 费率模型 id」的索引，
缓存在 localStorage 中，超过 24 小时才重新拉取；拉取失败时继续用旧表。

判定规则：目录里每档 `input` 与 `output` 都为 0 才算免费；router 和订阅套餐没有
标价，不标；名称里已经带 free 的不重复追加。Cloudflare Workers AI 按 neuron 计费，
目录里没有 0 价模型，改用「Free 计划可用」名单（见 `src/client/free-models.js`）。

## 开发

```bash
git clone https://github.com/Sunhelter/dsh-model-manager
cd dsh-model-manager
npm install
npm run build    # 生成 client.js
npm run watch    # 改 src/client 时自动重建
```

`src/client/*` 经 esbuild 打成 `client.js`，外面套
`window.__ModuleLoader__.load({ id, factory(require) })`。`client.js` 是提交进仓库的
产物：从 git 安装时不跑构建，装完即可用。`index.js` 是空的 host 半——纯客户端包也要
有 Loader entry，client 半才会进 Web boot graph。

目录：

```
src/client/
  index.js          注入 slots/locale，导出 apply
  apply.js          注册设置页入口、composer 入口、shell.overlay 与 /模型管理
  api.js            Remote 读取与候选发现
  stores/           模块级 store 与面板状态、保存/冲突逻辑
  components/       面板、入口、图标
  free-models.js    免费模型索引（运行时抓取 + 缓存）
  i18n.js           中英字典
  styles.js         全部样式（CSS 变量，自动适配深浅色）
```

## 兼容性

设计基于 DSH `0.3.0-rc.2` 的 slot、Remote 与 settings 语义，升级 DSH 后如果 slot 名或
Remote 方法签名变化，需要按新版类型重新核对注入点；插件不修改 DSH 本体，也不注册
任何 HTTP 路由。

## License

MIT
