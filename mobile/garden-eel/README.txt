PitchUp!   /   花园鳗 Garden Eel

直接用浏览器打开 GardenEel.html，模型已内嵌。拖动可旋转视角，滚轮或双指可缩放。
轻触头部会露出笑脸，点身体会惊讶，点底座会缩回洞里，再点可探头。

GardenEel.blend   Blender 4.5 LTS 彩色骨骼工程
GardenEel.glb   彩色版，含底座
GardenEel-Clay.glb   白模版，含底座
GardenEel.png   静帧渲染
build.py   在新目录中用 Blender 后台模式运行可重建模型，会清空当前场景并写入同名文件。

角色有 8 根骨骼，4,144 个三角面，GLB 以 +Y 朝上、+Z 为正面。Body 到 Body.04 控制下段到颈部，Head 控制头部。底座使用独立的 Base 骨骼。
在 Blender 中选中 GardenEel.Root，打开物体属性的自定义属性，可设置 Blink、Happy、Surprise、Angry、Hide，范围均为 0 到 1。Hide 越大，缩得越低。
在 Three.js 中遍历每个网格，查找 morphTargetDictionary 里的同名键并同步权重。切换 Hide 时让身体关节回到初始姿势，其他表情逐渐归零。摇摆和点击反馈由 HTML 控制，GLB 不含预烘焙动画。
射线命中时向上查找 userData.part，值为 Head、Body 或 Base。脸颊和身体使用连续网格，材质名称以 Head 开头的面也计为摸头。
