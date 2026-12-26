---
name: fish
description: 钓鱼攻略。查询指定鱼、钓点、出没时段、雨天鱼、鱼王、夜市、蟹笼或钓鱼路线。支持“换成晴天呢”这类追问。
user-invocable: true
disable-model-invocation: false
---

# 钓鱼攻略

先区分查一种鱼、按现有条件筛鱼、为任务安排多种鱼。

1. 点名时用 sv_fish 的 name 查详情，能沿用的条件一起传。只有鱼名也能查，无需先问日期。多鱼逐个查，不能把名称拼在一个参数里。
2. 筛鱼时不传 name。season 用 spring、summer、fall、winter。location 用准确水域，time 用 morning、noon、afternoon、evening 或 night，精确整点传 hour（6–25，凌晨 0/1 点换成 24/25）。鱼类节庆务必传 day，鳟鱼大赛地点用煤矿森林河。普通水域、姜岛、夜市分别查；蟹笼用 category=crab-pot，鱼王用 legendary，扩展家族用 legendary-2。
3. 先说现在能否钓到，再写地点、日期/季节、天气、时间窗、难度与限制。不符合时用去掉限制的第二次查询指出阻碍；无命中不等于鱼不存在。夜市区分潜艇登船截止时间与钓鱼时间。冬季鲤鱼和夏季鲶鱼要看具体水域。
4. 新手用 sort=easy。想赚钱时区分单价和每小时收益，缺咬钩率不杜撰时薪。收集包用 sv_wiki 查缺项，再按地点和最早截止窗口排顺序。钓法、绿条机制查 sv_wiki，鱼塘产出查 sv_search 的 fish。
5. “那下雨呢”只改天气。前后方案对比时明确能新增或失去哪几种鱼，不重复整份长表。
