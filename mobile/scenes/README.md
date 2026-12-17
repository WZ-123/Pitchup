# PitchUp 四套低多边形场景

![森林里的三花猫、海底的乌龟、洞穴里的小鼠和火山前的金狮子](Cast-Overview.jpg)

每套场景使用固定正面镜头，按正方形画幅构图，中央留作角色互动区。两组 PNG 均为 1600 × 1600 像素。[空景总览](Backgrounds-Overview.jpg) · [Three.js 实时渲染对照](Realtime.png)

| 场景 | 空景 | 角色预览 | 独立环境 | 空景工程 | 带角色工程 |
| --- | --- | --- | --- | --- | --- |
| 森林 | [PNG](Backgrounds/Forest.png) | [三花猫](Cast/Forest.png) | [GLB](glb/Forest.glb) | [Blender](Blender/Forest.blend) | [Blender](Blender/Forest-Kitten.blend) |
| 海底 | [PNG](Backgrounds/Reef.png) | [乌龟](Cast/Reef.png) | [GLB](glb/Reef.glb) | [Blender](Blender/Reef.blend) | [Blender](Blender/Reef-Turtle.blend) |
| 洞穴 | [PNG](Backgrounds/Cavern.png) | [小老鼠](Cast/Cavern.png) | [GLB](glb/Cavern.glb) | [Blender](Blender/Cavern.blend) | [Blender](Blender/Cavern-Mouse.blend) |
| 火山 | [PNG](Backgrounds/Volcano.png) | [金狮子](Cast/Volcano.png) | [GLB](glb/Volcano.glb) | [Blender](Blender/Volcano.blend) | [Blender](Blender/Volcano-Rajang.blend) |

## 在游戏里使用

固定视角可以直接使用空景 PNG 叠加角色。使用三维场景时，加载 GLB 自带的 Stage camera，按 Y 轴向上放置角色。环境和角色独立加载，抚摸判定只需对角色做射线投射。PNG 和 Blender 保留景深与柔和阴影，GLB 使用平行光近似面光源。

| 角色 | 缩放后的高度 | 位置 (X, Y, Z) | 朝向 |
| --- | --- | --- | --- |
| [三花猫](../assets/Kitten.glb) | 3.236 | (-0.285, 0, 0) | -14° |
| [乌龟](../assets/Turtle.glb) | 1.489 | (0.076, 0.79, -0.04) | -31°，局部 Z 轴再转 -9° |
| [小老鼠](../assets/Mouse.glb) | 2.678 | (-0.147, 0, 0) | -19° |
| [金狮子](Rajang.glb) | 3.23 | (0, 0, -0.29) | -17° |

## 重建与验证

使用 Blender 4.5。在本目录执行 `blender -b --factory-startup -P run.py` 会覆盖同名工程、GLB 和渲染图。可加 `-- Reef` 只重建海底，也可以使用 Forest、Cavern 或 Volcano。带角色的工程可隐藏 05 集合查看空景。

在 mobile 目录执行 `npm ci`，再进入 scenes 目录执行 `node verify.mjs`。脚本使用本机 Chrome 和 Three.js 加载四份 GLB，检查几何数据、相机与光照，并更新总览、实时渲染截图及 [检测记录](verified.json)。默认使用 macOS 的 Chrome 安装位置，其他环境可设置 CHROME_PATH。
