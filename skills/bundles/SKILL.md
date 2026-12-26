---
name: bundles
description: 社区中心献祭。查收集包、差哪些物品、当季必拿、修复社区中心的规划，以及标准和混合收集包。
user-invocable: true
disable-model-invocation: false
---

# 社区中心献祭

1. 确定标准或混合模式，未指定按标准并说明。用 sv_wiki 查具体收集包或房间；混合版问题写出“混合”。再用 sv_search 查 bundles 原记录，核对 remixBundle、itemsRequired、quantity、quality、goldCost。优质作物标准包为四选三。
2. 区分“持有”“已提交”“缺少”和“未提供进度”。同一物品不要同时算作两个包已提交。任选包按还差的组数给备选，别要求全交。金库按金额，Joja 路线另查 joja-development。
3. 按季末、特殊天气和节日的紧迫程度列优先级。分别用 sv_fish 核对出没条件、sv_crop 核对能否成熟、sv_forage 查采集地点。品质要求不能用普通收成保证。
4. 输出“还差几组 / 当前可做 / 需等待或解锁”。跟进只更新玩家确认的新进度，没说已交就不要勾掉。
