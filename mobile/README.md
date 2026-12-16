# PitchUp! 移动端原型

用现代浏览器打开 index.html 即可试玩。字体、模型和图鉴缩略图均已嵌入，无需联网。手机可通过静态网站访问。系统文件预览器可能不执行 JavaScript。

![PitchUp 移动端首页、通关和图鉴](Overview.png)

## 交互

直接滑动或点击「开始挑战」。点击当前音高栏可暂停或重开，右上角可开关音效或查看图鉴。左右箭头可自由切换角色。进度保存在浏览器本地，满分后再次点击角色可重玩。键盘可用 Tab 聚焦角色并按空格或回车操作。

| 关卡 | 试玩规则 |
| --- | --- |
| 小老鼠 | 自由抚摸 |
| 小花猫 | 由上向下顺毛 |
| 小乌龟 | 擦拭龟壳 |
| 长条猫 | 从左向右抚摸 |
| 小老虎 | 只摸头和耳朵 |
| 大猩猩 | 在提示「拍！」时点按 |
| 大魔王 | 揉浅色肚皮，解锁两种笑姿 |

好感度从 0 升至 100，音高从 C4 升至 C5。此处的顺序、计分和触摸判定属于原型方案。浏览器不支持 WebGL 2 时显示静态模型图并按近似区域识别触摸。

## 开发

在仓库根目录执行 `cd mobile`。使用 Node.js 22，运行 `npm ci` 后，`npm run build` 将 template.html、ui.css、game.js 和 assets 打包成 index.html。npm test 在 macOS 的 Google Chrome 中用 Playwright 模拟触屏，测试 7 个关卡和不同视口。node inspect.mjs 可重建图鉴缩略图，重新打包后生效。node overview.mjs 读取测试截图生成界面对照图。

七个角色的 GLB 文件及静态缩略图均在 `assets/` 中。界面参考 [StyleKit 新野兽派](https://www.stylekit.top/zh/styles/neo-brutalist)。Three.js 与字体授权文本包含在 index.html 中。
