# 《梦境修补店》官网素材填写指南

以下路径均相对于 `Project_Website/website/assets/`。带文字的游戏截图优先使用英文模式，以便老师阅读。想在中文官网显示中文截图时，可另存一张中文图，在 `website/content.js` 的对应素材条目末尾补入中文文件路径。图注和替代文字均可在同一个条目里改。

| 编号 | 官网板块 | 素材与推荐画面 | 推荐尺寸 | 文件名及保存位置 | 是否必需 |
|---|---|---|---|---|---|
| 01 | 首页 | 正式雨夜房屋外景，避免界面文字 | 1920×1080 优先 | `hero/background.png` | 已有 |
| 02 | 首页 | 正式透明底 Logo，当前使用文字标识 | 保持原比例 | `hero/logo.png` | 可选 |
| 03 | 关于游戏 | 英文卧室、秘密基地或门廊探索 | 1920×1080，16:9 | `story/story_scene.webp` | 建议 |
| 04 | 关于游戏 | 小女孩与小马虎同框 | 16:9 | `story/characters.webp` | 可选 |
| 05 | 正念教学 | 英文雨声或滴答觉察界面 | 16:9 | `mindfulness/notice.webp` | 建议 |
| 06 | 正念教学 | 英文「念如浮云」，可见浮云与引导 | 16:9 | `mindfulness/allow.webp` | 建议 |
| 07 | 正念教学 | 英文注意力回到下一声滴答的情境 | 16:9 | `mindfulness/return.webp` | 建议 |
| 08 | 玩法 | 英文卧室、客厅或门廊探索 | 16:9 | `gameplay/exploration.webp` | 建议 |
| 09 | 玩法 | 英文影子剧场光路，尽量避开完整答案 | 16:9 | `gameplay/puzzle.webp` | 建议 |
| 10 | 玩法 | 英文心火或其他正式正念小游戏 | 16:9 | `gameplay/practice.webp` | 建议 |
| 11 | 玩法 | 英文闹钟或雨槽情境觉察 | 16:9 | `gameplay/contextual.webp` | 可选 |
| 12 | 玩法 | 小女孩与小马虎重逢或护送 | 16:9 | `gameplay/character.webp` | 建议 |
| 13 | 玩法 | 英文正念沙漏或手帐策略页 | 16:9 | `gameplay/reflection.webp` | 可选 |
| 14 | 设计过程 | 早期可运行原型的真实画面 | 16:9 | `development/early_prototype.webp` | 可选 |
| 15 | 设计过程 | 与原型内容对应的正式游戏画面 | 16:9 | `development/final_version.webp` | 可选 |
| 16 | 技术 | 正式英文系统架构图 | 2640×1160 | `technical/system_architecture.png` | 已有 |
| 17 | 研究 | 经团队批准的正念策略知识前后测图 | 原始比例 | `research/rq1.png` | 有正式结果时建议 |
| 18 | 研究 | 经批准的注意力任务及状态汇总图 | 原始比例 | `research/rq2.png` | 有正式结果时建议 |
| 19 | 研究 | 经批准的教学融合及游戏体验汇总图 | 原始比例 | `research/rq3.png` | 有正式结果时建议 |
| 20 | 团队 | 唐炫明确同意公开的照片 | 1:1 | `team/tang_xuan.webp` | 可选 |
| 21 | 团队 | 白佳润明确同意公开的照片 | 1:1 | `team/bai_jiarun.webp` | 可选 |
| 22 | 试玩 | 自选演示视频封面 | 16:9 | `video/cover.webp` | 可选 |

## 本地检查

直接打开 `index.html?preview=1`，或按 [README](README.md) 启动本地预览。预览模式会显示缺失素材及路径。去掉 `?preview=1` 后查看正式显示效果。现有图片可点击放大，Esc 或关闭按钮退出。使用真实的媒体文件格式，文件名区分大小写。

## 修改内容配置

在 `website/content.js` 中使用搜索定位下列字段。成对文字一律放在 `['English', '中文']` 中，只需替换引号内文字。内容包含单引号时，可改用双引号包住该段文字。

- 视频在 `video.url` 填公开视频链接，在 `title` 和 `description` 填中英文信息。封面按表格放置；用户点击后在新标签页打开视频。
- 研究在 `research.questions` 中找到对应 RQ，填 `resultTitle`、`finding`、`sample`、`statistics`、`interpretation`。样本数使用已确认实际整数；没有统计量可保持空值。图表放好后在 `assets.rq1` 等条目中填双语图注。没有经确认的发现就保持 `finding` 为空；官网会保留研究问题与局限，隐藏相应结果图。
- 成员贡献在 `team.members` 对应的 `contribution` 填双语文字。团队照片和贡献均可暂空。
- 要为两种语言提供不同图片，保留前四个字段，并在第五个字段写中文图片相对 `website/assets/` 的路径，第六个字段可覆盖英文图片路径。已有文件名符合表格时无需修改配置。

## 内容更新与发布

在本地预览检查后，将更改同步到 GitHub 仓库内 `Project_Website/` 的同名文件。只提交获准对外展示的素材和汇总研究结果。在 GitHub 的 **Actions → Deploy Dream Repair Shop → Run workflow** 选择 `chapter-1-v4.0.4`，保持 `include_website` 开启。工作流会从现有 Release 获取冻结游戏，无需上传或重建游戏。发布完成后检查官网首页和独立试玩页面。
