---
name: artisan
description: 加工与收益。比较直接卖、酿酒、腌制、奶酪等加工方案的增值、设备占用和瓶颈。
user-invocable: true
disable-model-invocation: false
---

# 加工与收益

1. 用 sv_search 查 artisan-goods 的成品，核对 equipment、ingredients、processingMinutes、priceFormula 和 sellPriceFormula。酿酒查 Wine，果酱 Jelly，果汁 Juice，腌菜 Pickles。再用 crops、animals、fish 等查原料基础价和类型，不把种子价格当原料售价。
2. 确认输入数量、普通售价、玩家职业和品质。只按记录支持的公式计算，售价缺失或动态取值不能当零。加工收益与作物种植收益分开。
3. 单批增值为成品售价减掉本批所有原料直接卖的收入。按机器数量与处理时长比较每台单位时间增值。有限库存看总增值，机器紧张看每台效率，别混用游戏分钟和现实分钟。
4. 给一行建议和关键算式。查设备配方用 sv_wiki，交付期限紧时提醒加工时间和未解锁条件。
