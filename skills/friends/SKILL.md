---
name: friends
description: 镇民攻略。村民生日、送礼偏好、谁喜欢某件物品、好感事件、结婚与拜访安排。
user-invocable: true
disable-model-invocation: false
---

# 镇民攻略

把“人喜欢什么”和“物品送谁”分开处理。

1. 查人用 sv_wiki 问完整的“某人生日和最爱”。具体物品要同时写出人名和物品名。反查用“某物送给谁”，优先最爱再到喜欢。多人逐人检查，区分同名或昵称。
2. 个人表未列出时查 sv_search 的 villagers 和 universal-gifts。个人例外优先，未查明不算一般或讨厌。玩家说只有几件物品时只从现有物品里选，并说明送给谁最合适。
3. 生日、节日查 sv_day；需要礼物来源则按物品查 cooking、minerals、crops、fish。给 1–3 个选择，优先玩家已拥有或本季容易获得的。没有可靠行程表时不可把住址说成当前所在。
4. 心事件查 villagers 的 events，先给触发条件，未要求时不剧透剧情。追问“她呢”若有多个可能人物先确认对象。
