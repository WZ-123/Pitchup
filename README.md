# PitchUp

双击 index.html 即可离线玩。修改 game.js 或 index.html 后执行 `npm run build`，生成可单独分发的 dist/index.html。

运行 `npm run dev` 后，访问 http://127.0.0.1:5173/dist/ 试玩构建版。需要自动复测时，在已安装 Playwright 和 Chromium 的环境中执行 `node qa.cjs`。脚本会覆盖 qa-screenshots 下同名截图，请逐张检查首屏与五种成功动作。

game.js 的 animals 数组定义动物、头像裁切范围和抚摸区域。target 函数会随动画调整乌龟和花园鳗的位置。进度只在当前页面保留，刷新即可全部重玩。

在动物喜欢的位置拖动会增加爱心，摸到动物的其他部位会增加愤怒值。背景和静止按压不计分。先满的进度条决定本局结果，失败后点击“再试一次”可以单独重玩当前动物。

自动复测同时检查背景、触点小手、愤怒值、失败锁定、重试与成功锁定。可通过 QA_URL 指定已发布的页面。人工检查 drag、touch、loss、phone-loss 和五种动物的成功截图。
