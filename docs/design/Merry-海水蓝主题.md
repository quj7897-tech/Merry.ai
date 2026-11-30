# Merry 海水蓝主题与像素树转场

2026-11-30，按用户确认的首页、工作台和树岛关键帧图落地。此次是现有 Electron 桌面端的外观迭代，不扩展游戏制作功能。

## 外观与名称

- `merry-theme.css` 统一 dark/light 两套海水蓝变量。深色主背景 `#082b46`，工作台面板 `#0c3b57`，首页输入面板以 `#0e5372` 为基础，交互边线 `#45d6f3`，次级文字 `#c5eaf4`，保留奶油白和少量珊瑚红。
- 首页背景的深绿色负空间经过内置 image_gen 编辑为海蓝色。树叶、木屋、灯光与海水保留自然颜色。`merry-ocean-background.png` 替代原背景的生产引用，旧图保留。
- 首页、工作台、设置、主题选项预览、弹窗、菜单和空预览共用上述配色。
- 外观版本为 `merry-ocean-appearance-v2`，首次加载本次版本采用深色；之后仍可切换深浅主题。
- 用户现有“小易游戏”工程的 Canvas 标题、HTML title/aria-label、README 和 GAME_DESIGN 标题改为 `X游戏`。不改目录名、不改玩法、控制或 60 Hz 时序，不直接编辑宿主拥有的 `.noobi/project.json`。

## 动画需求判断

- 表现为 **2.5D**，动画判断为 **generate**。原转场是九组鸭嘴兽 GIF，无法表达用户确认的像素树海岛，故生成一张四阶段透明图集；原角色、工坊场景和角色设置功能保留。
- 新建游戏和首页/工作台切换统一使用 `MerryIslandTransition.tsx`，不再轮换鸭子 GIF 或行走帧。
- `merry-island-assembly.png` 为 2×2 图集，按左上、右上、左下、右下读取“基础岛屿 / 树干与树冠 / 木屋与瀑布 / 完整海岛”。真实尺寸与 SHA-256 见 `merry-ocean-assets.json`。
- 四张不同画面以 CSS 时间轴播放，每个阶段 300ms，共 1200ms，随后保持完整海岛；水波、方块光点和加载点使用独立的限时循环。新建游戏保留原有等待准备结果的生命周期；普通页面切换覆盖 1350ms、揭示 350ms，有超时兜底和旧回调隔离。
- 目标仍为 **60 FPS**。素材采样密度为 4/1.2 FPS，CSS 定时持帧与合成变换按显示器刷新呈现，不声称四张图片等于每秒 60 张独立姿态。
- 系统减少动态效果开启时，导航立即完成；新建游戏显示完整静态海岛，停用水波、粒子和加载点动画。加载失败退回已有树图标。

| 稳定主题 ID | 资产 | 生产绑定 |
| --- | --- | --- |
| merry-home-ocean | src/renderer/assets/merry-ocean-background.png | merry-theme.css 首页 workspace background-image |
| merry-island-assembly | src/renderer/assets/merry-island-assembly.png 四区域 | MerryIslandTransition.tsx + merry-island-assemble CSS |
| merry-tree-fallback | src/renderer/assets/merry-tree-icon.png | 动画图片错误回退；Inspector 单人指示图标 |

## 生成提示词摘要

均使用内置 image_gen，无外部生成脚本。

1. 以确认的树岛转场图为参考，生成透明 2×2 图集；固定视角、主体尺度和基座锚点，四帧分别为方块汇聚、树岛形成、瀑布出现和完整岛屿，无文字、边框、鸭子或人物。
2. 编辑既有首页无控件海岛背景，只将深绿负空间变为海蓝 `#082b46`，保留原有岛屿、木屋、船、瀑布、树叶及构图。

## 可重复验证

```sh
npm test -- --maxWorkers=2
npm run build
NOOBI_SMOKE_CAPTURE=.noobi-smoke/ocean NOOBI_SMOKE_OCEAN=1 node_modules/.bin/electron .
```

最后一条使用独立状态目录和测试项目，通过真实生产输入进入工作台，采集动画四个不同 atlas transform、首页、760px 窗口、工作台、设置和减少动态效果导航。它不调用模型，不代表真实游戏生成或 host 游戏试玩通过。项目自有 QA 输出位于 `.noobi-smoke/ocean/`；不写宿主的 `artifacts/playtest/`。

验证结果：339/339 测试、类型检查、生产构建、macOS ad-hoc 签名与独立界面检查通过。四个实际播放区域分别在约 20/332/632/932ms 记录到不同 transform，最终页面恢复可操作。桌面副本已完整更新并重新打开；原账号就绪，X游戏 与 M游戏 记录保留。M游戏 在切换前已自然结束，无运行中的生成任务被中断。
