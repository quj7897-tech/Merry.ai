# Merry 桌面应用

2026-11-10，本地原生应用已生成并放在 `/Users/qujiayuan/Desktop/Merry.app`。

- `npm run package:app` 构建并打包本机应用，输出 `release/mac-arm64/Merry.app`；沿用已安装的 Electron，无需重新安装依赖。
- 应用 bundle、Finder 文件名、原生可执行文件与菜单栏名称为 Merry。界面品牌仍为用户确认的 MERRY.ai。
- 应用沿用原 Noobi.ai 数据目录和内部存储/加密身份，避免因改名丢失项目、登录或加密配置；外观名与存储身份分离。
- 用户使用的是桌面副本。以后更改源码必须重新构建、打包并更新桌面副本，不能仅更新源码的 dist 目录或让用户打开原始 Electron.app。
- 当前桌面副本经过 SHA-256 对照与 `codesign --verify --deep --strict` 检查。339 项测试、类型检查和构建通过。已直接打开桌面副本，确认海岛界面、原账号和“小易游戏”项目显示正常。
- 本次为本机 ad-hoc 签名应用，未进行公网分发、公证或真实付费生成测试。
