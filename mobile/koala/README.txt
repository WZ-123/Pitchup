PitchUp!  /  树熊 Koala

用支持 WebGL 2 的浏览器打开 Koala.html 即可离线预览。
摸头或耳朵会开心，点身体会惊讶。拖动旋转，双指或滚轮缩放。点「桉树」隐藏或显示树干和底座。

Koala.blend       Blender 4.5 LTS 工程。角色、桉树和摄影棚分别位于三个集合。
Koala-Tree.glb    角色和桉树组合，共 5,526 个三角面。
Koala.glb         单独的彩色树熊，4,516 个三角面。
Koala-Clay.glb    白模，保留眼鼻和嘴部细节。
Eucalyptus.glb    独立桉树与底座，1,010 个三角面。
Koala.png、Clay.png 为彩模和白模的抱树预览。其余四张 PNG 是表情特写。

GLB 的 +Y 向上，+Z 朝前。树熊和桉树共用底座原点，单独导入后保持相同位置、朝向和缩放即可对齐。树熊保留抱树时的离地高度。
16 根 FK 骨骼。Blender 中选中 Koala.Root，在物体属性的自定义属性里调整 Blink、Happy、Surprise、Angry，取值为 0 到 1。
Three.js 中按 morphTargetDictionary 同步各网格的同名表情权重。通过 userData.part 识别互动部位，必要时向父节点查找。自动眨眼、摆耳和歪头由预览程序控制，GLB 不含烘焙动画。

重建模型时，将 build.py 复制到新目录，执行 blender -b --factory-startup -P build.py，会生成或覆盖同名文件。
HTML 可独立使用。在 mobile 目录执行 npm ci 安装依赖，再进入 koala 目录。用 node bundle.mjs 重新打包预览，node test.mjs 校验 GLB，node preview.test.mjs 在 macOS Chrome 测试触摸反馈。
