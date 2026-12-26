---
name: ranch
description: 畜牧攻略。鸡舍、畜棚、养殖成本、动物成熟和产出、设备和加工选择。
user-invocable: true
disable-model-invocation: false
---

# 畜牧攻略

1. 用 sv_search 的 animals 查物种。牛查 Cow，鸡查 Chicken，再按普通、虚空、金色等变体选。宠物、坐骑和产出型动物分开；检查 building、purchasePrice、daysToMature、daysToProduce、harvestTool、produce、deluxeProduce。
2. 再查 buildings 与 carpenter-shop 确认建筑、容量和升级费用。根据玩家已有设施区分新建成本与新增一只的成本。没给存栏时不要假设空位。需要加工时查 artisan-goods 和 crafting。
3. 给“前置条件 / 初投入 / 何时能产出 / 卖或加工”。按正常产物做基准，高级产物单列。没有饲料成本、好感、天气或产出概率就别承诺固定日利润。玩家只问单项就简答。
