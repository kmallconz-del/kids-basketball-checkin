# 篮球每日打卡（kids-basketball-checkin）

给 6 岁左右小朋友用的篮球每日打卡小 APP：每天勾选做了哪些动作和基础训练，家长能看到每周、每月的记录。

- 训练内容与依据：[docs/training-plan.md](docs/training-plan.md)
- 训练数据（APP 直接读取）：[data/training-plan.yaml](data/training-plan.yaml)
- 需求说明：[docs/SPEC.md](docs/SPEC.md)

## 功能

- **今天**：按环节列出当天的动作和目标数量，点一下打卡，再点一下取消。
- **动作示范**：点动作左边的小图，按动作要领一步一步看规范姿势，红圈指出要注意的地方；也能连起来慢放，或者让手机把这一步念出来。
- **这一周**：周一到周日 7 格，练过的那天亮起；一周练满目标天数拿一张贴纸。
- **家长**：切换训练级别（1–3 级），按月查看记录，点某一天可以补记或修改。

记录只保存在这台设备的浏览器里，不联网、不上传。

## 本地运行

需要 Node.js 22 或更新版本。

```bash
npm install
npm run dev        # 开发：浏览器打开提示的地址
npm test           # 单元测试
npm run build      # 类型检查并构建到 dist/
npm run preview    # 预览构建结果
```

## 放到手机上用

合进 `main` 的改动会由 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 自动测试、构建并发布到 GitHub Pages：

https://kmallconz-del.github.io/kids-basketball-checkin/

用手机浏览器打开后选“添加到主屏幕”，之后可以离线使用。

第一次使用前需要在仓库设置里做两件事：

1. Settings → General → Danger Zone → Change repository visibility，改成 Public（免费套餐下只有公开仓库能用 Pages）。
2. Settings → Pages → Build and deployment → Source，选 GitHub Actions。

`dist/` 是纯静态文件，用的是相对路径，换到别的 HTTPS 静态托管也可以直接用。

记录跟着浏览器和网址走：换设备、换浏览器或换网址，看到的是一份新的空记录。

## 改训练内容

改 [data/training-plan.yaml](data/training-plan.yaml) 即可，不用改代码。文件开头写了格式约定；格式不对时 `npm test` 和页面加载都会直接报错。动作的 `id` 用过之后不要改，否则以前的记录对不上。

## 改示范动画

动画在 [src/anim/animations.ts](src/anim/animations.ts) 里，每个动画是几个关键帧：写出髋、手、脚和球的位置，肘和膝由程序算出来。`steps` 是关键姿势：停在哪一刻、画哪些标记（红圈、横线、箭头、视线）。动作在 YAML 里用 `anim` 字段指定用哪个动画，`steps` 写每一步的要领文字，两边条数要一样多。

`npm run dev` 之后打开 `/gallery.html` 可以一页看到全部关键姿势和要领文字，加 `?frames` 看定格画面，加 `?play` 看循环播放。这个页面只在开发时有，不会打进 `dist/`。

## 代码结构

| 文件 | 内容 |
|---|---|
| `src/dates.ts` | 日期键、周和月历的计算 |
| `src/plan.ts` | 读取并校验训练数据，按级别取动作和目标 |
| `src/records.ts` | 打卡、环节完成、每周目标和贴纸的计算 |
| `src/storage.ts` | 读写浏览器本地存储 |
| `src/anim/engine.ts` | 示范动画的计算：关键帧插值、由手脚位置算出肘和膝 |
| `src/anim/animations.ts` | 每个动作的动画数据 |
| `src/anim/Figure.tsx` | 把一帧画成小人，并画上标记 |
| `src/speech.ts` | 用手机自带的语音念要领 |
| `src/*Page.tsx`、`src/DayChecklist.tsx`、`src/DrillDemo.tsx` | 三个页面、共用的打卡清单、示范弹窗 |
| `tests/` | 日期、训练数据、打卡记录、动画计算的单元测试 |
