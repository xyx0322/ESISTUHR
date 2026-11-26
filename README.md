# ESISTUHR 文字时间

ESISTUHR 是一款离线桌面文字时钟。它把本地时间取到最近的 5 分钟，在字盘上点亮相应的德语、英语或中文词组。下图三块表盘显示的都是上午 8:25。

![同一时刻的三种读法：德语黑色字盘、英语胡桃木字盘、中文岩板字盘](docs/preview.webp)

## 快速开始

直接用浏览器打开 `index.html` 即可预览字盘、切换语言和材质。需要窗口和全屏快捷键时，可以运行 Electron 桌面版。安装 Node.js 后，在项目根目录运行以下命令。测试使用的版本为 [Node.js 24.22.3](https://nodejs.org/en/blog/release/v24.22.3)。

```sh
npm ci
npm start
```

首次安装依赖和准备 Electron 运行时需要联网。时钟运行时使用设备时间，语言与外观偏好保存在本机。

## 操作

| 操作 | 方法 |
| --- | --- |
| 打开设置 | 鼠标移到右上角的三横线，点击可固定面板。点击表盘收起。 |
| 切换字盘语言 | 选择 **DE**、**EN** 或 **中文**。首次启动显示德语。 |
| 调整背景 | 在「纯色」中选预设色或自定义颜色，在「高级」中选岩板、胡桃木、金属、水泥或花岗岩等 19 种材质。 |
| 桌面版全屏 | 按 `F` 或点击「进入全屏」，按 `Esc` 退出。 |

## 测试与构建

`npm test` 用实际字盘数据逐分钟检查三种语言的报时，覆盖整点、半点、五分钟取整和跨午夜，共 4,320 个读数。单独运行此测试只需 Node.js 和 npm。

完成 `npm ci` 后，在目标操作系统上执行相应命令。构建产物位于 `dist/`。

| 平台 | 命令 | 产物 |
| --- | --- | --- |
| Windows x64 | `npm run dist` | NSIS 安装程序和便携版 EXE |
| macOS | `npm run dist:mac` | 当前架构的 DMG 和 ZIP |
| Microsoft Store（Windows） | `npm run dist:store` | 使用自己的商店身份生成的 APPX |

<details>
<summary>配置 Microsoft Store 身份</summary>

从 Microsoft Partner Center 的产品标识页取得以下三个值。在同一个 PowerShell 会话里设置环境变量，再运行打包命令。

```powershell
$env:ESISTUHR_APPX_IDENTITY_NAME = '<Package/Identity/Name>'
$env:ESISTUHR_APPX_PUBLISHER = '<Package/Identity/Publisher，含 CN=>'
$env:ESISTUHR_APPX_PUBLISHER_DISPLAY_NAME = '<Package/Properties/PublisherDisplayName>'
npm run dist:store
```

普通 Windows 和 macOS 构建可直接使用上表中的命令。公开分发二进制时，维护者可按目标平台的要求另行签名或公证。

</details>

## 源码导航

| 位置 | 内容 |
| --- | --- |
| `index.html` | 字盘布局、报时算法、材质选择和设置面板 |
| `main.js`、`preload.js` | Electron 窗口与全屏接口 |
| `assets/materials/`、`assets/thumbs/` | 材质原图及缩略图 |
| `build/` | 桌面图标与商店图块 |
| `verify.js` | 三种语言的逐分钟报时测试 |
| `package.json`、`scripts/store.cjs` | 桌面打包及商店身份配置 |

GitHub Actions 会在推送或提交拉取请求时，在 Windows 和 macOS 上运行测试并检查打包。工作流见 [Desktop checks](.github/workflows/check.yml)。

## 许可

程序代码使用 [MIT 许可证](LICENSE)。材质、字盘排列与图像的授权范围见 [素材说明](ASSETS.md)。
