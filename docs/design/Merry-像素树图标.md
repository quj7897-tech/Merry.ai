# Merry 像素树应用图标

2026-11-10，根据用户明确要求，将桌面应用鸭嘴兽图案替换为海岛界面同款配色的像素/体素树。

- 原画由内置 image_gen 生成；可交付 PNG、ICNS 和生成提示词在 `/Users/qujiayuan/Documents/小易游戏/outputs/Merry树图标/`。
- `build/icon.png` 与 `build/Merry.icns` 为新树图标。`src/renderer/assets/merry-tree-icon.png` 用作界面 favicon。
- 打包时将 PNG 复制到 `Resources/merry-icon.png`，启动时明确设置 Dock 图标；Finder 使用 bundle 的原生 ICNS。
- 应用版本提升至 0.1.1，已重新构建、打包、校验签名并替换桌面副本。
- 上个桌面应用保留为 `work/Merry-before-tree-20261110.app`，原 icon 文件保留在 `work/Merry-icon-before-tree/`。
- 已在桌面应用的“关于 Merry”窗口实际看到树图标及 0.1.1 版本，并回到主界面确认原账号就绪、原项目保留。
- 本次没有调整游戏生成、运行逻辑或游戏中的角色素材。
