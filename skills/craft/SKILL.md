---
name: craft
description: 烹饪与制作。料理、机器、工具和消耗品的配方、解锁、材料换算以及库存缺口。
user-invocable: true
disable-model-invocation: false
---

# 烹饪与制作

1. 先用 sv_wiki 查“物品名怎么做”，用 sv_search 的 cooking 或 crafting 确认 ingredients、recipeSources、source 和 output.quantity。工具升级查 tools，不要当成工作台制作。反查原料能做什么时检索相关模块，必要时分页。
2. 目标件数除以每批产量向上取整得到批数。每项用量乘批数，再扣除玩家明确拥有的数量。多配方先合并需求再扣库存；可替代材料分组，不要重复扣除。
3. 缺中间件时再查一级配方，直到可直接购买、采集或获得；没有解锁信息就标明。用 sv_mine、sv_forage、sv_fish 指出难找材料的出处。
4. 输出“解锁 / 批数 / 总用量和缺口 / 下一步”。只问配方时给一份的材料和来源。
