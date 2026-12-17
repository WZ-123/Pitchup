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

## 花园鳗独立预览

下载并用浏览器打开 [GardenEel.html](garden-eel/GardenEel.html)，摸头、点身体或点底座可查看互动。花园鳗独立于上面的七个关卡。

[彩色 GLB](garden-eel/GardenEel.glb) · [白模 GLB](garden-eel/GardenEel-Clay.glb) · [Blender 工程](garden-eel/GardenEel.blend) · [预览图](garden-eel/GardenEel.png) · [骨骼与表情说明](garden-eel/README.txt)

在 mobile 目录安装依赖后，进入 garden-eel 目录运行 `node bundle.mjs` 重建预览，运行 `node test.mjs` 检查两份模型，运行 `node preview.test.mjs` 在 macOS Chrome 中测试交互。

## 金狮子竞技场

[空景 PNG](arena/Backgrounds/Arena.png) · [金狮子合成预览](arena/Cast/Arena.png) · [场景 GLB](arena/glb/Arena.glb) · [角色 GLB](arena/glb/Rajang.glb)

[空景工程](arena/Blender/Arena.blend)和[带角色的工程](arena/Blender/Arena-Rajang.blend)使用相同的方形机位。场景与角色可独立加载，摆放参数和重建步骤见[竞技场说明](arena/Arena.txt)。这套资源独立于七个试玩关卡。

## 四套低多边形场景

[森林、海底、洞穴、火山](scenes/README.md) 各有空景、角色预览、Blender 工程和独立 GLB。场景资源与移动端七个关卡分开存放，构建时不会嵌入游戏首页。

## 树熊独立预览

下载 [Koala.html](koala/Koala.html) 后用浏览器打开。摸头或耳朵会让树熊微笑，点身体会让它露出惊讶的表情。拖动可旋转视角，点「桉树」可隐藏树干和底座。

[抱树组合](koala/Koala-Tree.glb) · [树熊彩模](koala/Koala.glb) · [树熊白模](koala/Koala-Clay.glb) · [独立桉树](koala/Eucalyptus.glb) · [Blender 工程](koala/Koala.blend) · [预览图](koala/Koala.png) · [骨骼和测试说明](koala/README.txt)
