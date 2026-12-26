# 钓鱼机制（Fishing）— Stardew Valley Wiki 中文整理
来源：https://stardewvalleywiki.com/Fishing

## 基础操作与判定
- 按住使用工具键蓄力抛竿，松开投出；浮标晃动+头顶感叹号+提示音表示咬钩，再按一次进入钓鱼小游戏。
- 小游戏：让小鱼图标保持在绿色矩形内，直到右侧进度条填满；按住使用工具键抬高绿条，绿条有惯性。
- 鱼种由 季节、天气、水域类型、一天中的时间 决定；传说鱼只能在特定水格钓到。

## 绿条大小
- 总高度 568 px，每升 1 级钓鱼等级 +8 px：Lv0=96, Lv1=104, ..., Lv10=176。
- Training Rod 在钓鱼等级 <5 时按 Lv5 计算绿条；Bamboo/Fiberglass/Iridium/Advanced Iridium 鱼竿不直接改变绿条。
- 可用 Cork Bobber、Deluxe Bait、Master 附魔、食物 Buff 继续增加；非沙漠节最大 284 px，沙漠节极限 308 px。

## 抛竿距离与咬钩时间
- 基础最大距离：南北 3 格、东西 4 格；Lv1、Lv4、Lv8、Lv15 各全方向 +1 格。显示 "Max" 无额外加成。
- 基础咬钩时间 0.6–30 秒；每级钓鱼 -0.25 秒上限；Spinner -3.75 秒，Dressed Spinner -7.5 秒。
- 鱼饵 Bait/Magnet/Magic/Targeted：-50%；Wild/Challenge：-62.5%；Deluxe Bait：-67%。最低 0.5 秒。
- 气泡：咬钩速度 ×4，判定鱼种时有效离岸距离 +1；不改变尺寸/品质/宝箱。每个区域同时最多 1 处气泡。
- 鱼潮：11 PM 前在海滩、煤矿森林、鹈鹕镇、山区随机触发；咬钩时间减半且气泡中只出指定鱼；至少持续 90 分钟。

## 离岸距离（关键隐藏机制）
- 最多按 5 格计算；岛屿、码头、石桥算陆地，木制人行桥不算。水色深浅不能用来判断离岸距离。
- 离岸越远：垃圾率越低、鱼的平均尺寸与品质越好、鲟鱼/传说鱼概率越高、宝箱物品更好。

## 完美钓鱼与品质
- 鱼全程未离开绿条（或带 Treasure Hunter 且仅在宝箱阶段离开）为 Perfect Catch：经验 ×2.4；原本 Silver→Gold、Gold→Iridium。
- 尺寸因子 fishSize = Distance/5 × (Skill+2)/10 × Random/100，Random 90–110，截断到 0–1；Skill 向下取偶数。
- 基础品质：fishSize<0.33 普通，0.33–0.66 银，≥0.66 金。Quality Bobber 每个升一级；Perfect Catch 再升一级（普通鱼 Perfect 仍为普通）。训练竿钓到的鱼一律最小尺寸+普通品质。

## 经验与升级
- 普通鱼 XP = ((Quality+1)×3) + (Difficulty/3)；品质系数 Normal=0, Silver=1, Gold=2, Iridium=4。
- 非鱼物品 3 XP；蟹笼收获 5 XP；读 Bait And Bobber / Book Of Stars 各 250 XP。
- 乘数：同时钓到宝箱 ×2.2，Perfect ×2.4，传说鱼 ×5，按序计算并逐步截断小数。
- 升级总经验：Lv1=100, Lv2=380, Lv3=770, Lv4=1300, Lv5=2150, Lv6=3300, Lv7=4800, Lv8=6900, Lv9=10000, Lv10=15000。经验即时增加，升级弹窗在睡觉后出现。

## 体力与时间
- 抛竿体力消耗 = 8 - 0.1×钓鱼等级（Lv10 为 7）。
- 单人钓鱼小游戏期间时间暂停（受攻击仍会掉血、Buff 仍计时）；多人模式永不暂停；节日钓鱼比赛不暂停。

## 鱼竿
| 鱼竿 | 价格 | 功能 | 解锁 |
|---|---|---|---|
| Training Rod | 25g | 只钓常见鱼，绿条按 Lv5 | Willy 鱼店 |
| Bamboo Pole | 500g | 基础鱼竿 | Willy 赠送或购买 |
| Fiberglass Rod | 1800g | 可用鱼饵 | 钓鱼 Lv2 后 Willy 店 |
| Iridium Rod | 7500g | 可用鱼饵+钓具 | 钓鱼 Lv6 后 Willy 店 |
| Advanced Iridium Rod | 25000g | 可用鱼饵+2 个钓具 | 掌握洞穴 / Willy 店 |

## 技能等级与职业
- Lv1 抛竿+1；Lv2 Bait + Fiberglass Rod；Lv3 Crab Pot、Dish O' The Sea；Lv4 Deluxe Bait、Worm Bin、Recycling Machine；Lv5 抛竿+1 并选职业；Lv6 Bait Maker、Spinner、Trap/Sonar Bobber + Iridium Rod；Lv7 Cork Bobber、Treasure Hunter；Lv8 Deluxe Worm Bin、Barbed Hook、Dressed Spinner、抛竿+1；Lv9 Seafoam Pudding、Magnet；Lv10 进阶职业。
- Lv5：Fisher（鱼价 +25%）/ Trapper（蟹笼材料减半）。
- Lv10：Fisher→Angler（鱼价 +50%）或 Pirate（宝箱率翻倍）；Trapper→Mariner（蟹笼不出垃圾）或 Luremaster（蟹笼不用鱼饵）。

## 宝箱
- 基础 15%，小游戏开始后 1–3 秒出现；Magnet +15%，Treasure Hunter +5%（两个 +10%），Pirate +15%，每日运气 ±5%，Special Charm +1.25%，每点幸运食物 Buff +0.5%。
- 钓鱼掌握后 25% 为金宝箱（每日运气 ±10%，Special Charm +2.5%，上限 37.5%），物品数平均多 27.4%，约 70% 至少含一种特殊物品。

## 加钓鱼等级的料理
Chowder +1（16m47s，Willy 3心）、Dish O' The Sea +3（5m35s，Lv3）、Escargot +2（16m47s，Willy 5心）、Fish Stew +3（16m47s，Willy 7心）、Fish Taco +2（7m，Linus 7心）、Lobster Bisque +3（16m47s）、Seafoam Pudding +4（3m30s，Lv9）、Trout Soup +1（4m39s）、Maple Bar 全技能 +1、Shrimp Cocktail 钓鱼+1 运气+1。
