# 篮球每日打卡（kids-basketball-checkin）

给 6 岁左右小朋友用的篮球每日打卡小 APP：每天勾选做了哪些动作和基础训练，家长能看到每周、每月的记录。

- 训练内容与依据：[docs/training-plan.md](docs/training-plan.md)
- 训练数据（APP 直接读取）：[data/training-plan.yaml](data/training-plan.yaml)
- 需求说明：[docs/SPEC.md](docs/SPEC.md)

## 功能

- **今天**：按环节列出当天的动作和目标数量，点一下打卡，再点一下取消。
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

`npm run build` 生成的 `dist/` 是纯静态文件，放到任何支持 HTTPS 的静态托管上都能用（用的是相对路径，放在子目录下也可以）。用手机浏览器打开后选“添加到主屏幕”，之后可以离线使用。

记录跟着浏览器和网址走：换设备、换浏览器或换网址，看到的是一份新的空记录。

## 改训练内容

改 [data/training-plan.yaml](data/training-plan.yaml) 即可，不用改代码。文件开头写了格式约定；格式不对时 `npm test` 和页面加载都会直接报错。动作的 `id` 用过之后不要改，否则以前的记录对不上。

## 代码结构

| 文件 | 内容 |
|---|---|
| `src/dates.ts` | 日期键、周和月历的计算 |
| `src/plan.ts` | 读取并校验训练数据，按级别取动作和目标 |
| `src/records.ts` | 打卡、环节完成、每周目标和贴纸的计算 |
| `src/storage.ts` | 读写浏览器本地存储 |
| `src/*Page.tsx`、`src/DayChecklist.tsx` | 三个页面和共用的打卡清单 |
| `tests/` | 上面三个逻辑模块的单元测试 |
