import { query } from './lib.js'

const str = description => ({ type: 'string', description })
const pick = (...values) => ({ type: 'string', enum: values })
const date = {
  season: pick('spring', 'summer', 'fall', 'winter'),
  day: { type: 'integer', minimum: 1, maximum: 28 }
}
const weather = pick('sunny','rain','storm','snow','green-rain','wind-spring','wind-fall')
const specs = [
  ['sv_wiki','用完整中文问题查村民生日、好感和送礼、配方、收集包、节日、轮换商店、技能职业、钓鱼或耕种机制。先补全上下文。', {
    question: str('具体的单项查询，包含实体和有关条件')
  }, ['question']],
  ['sv_search','查原始百科记录。省略关键词和模块列出模块，提供模块可分页浏览。名称支持中英文。',{
    keyword: str('名称或关键词'), start: {type:'integer', minimum:0,description:'单条长记录内的字符偏移'}, module: str('模块英文 ID，如 villagers、cooking'), offset: {type:'integer', minimum:0}
  }, []],
  ['sv_crop','计算露天播种首收、每次采收日、可买株数和净利。未指定作物时列出净利推荐，有预算或地块时按总净利排序。预算和地块上限可同时传入。',{
    ...date, name: str('单一作物的中英文名'), budget:{type:'integer',minimum:0,description:'种子预算 g'},
    plots:{type:'integer',minimum:1,description:'可用地块或计划株数上限'}
  }, ['season','day']],
  ['sv_fish','查询鱼类详情或按水域、天气、时段筛选。省略条件表示不限；无地点默认常规水域。',{
    ...date, weather, name:str('一种鱼的中英文名'), location:str('河流、海边、山区湖、姜岛、夜市等'),
    hour:{type:'integer',minimum:6,maximum:25,description:'指定整点，凌晨 0 点用 24、1 点用 25；优先于 time'},
    time:pick('morning','noon','afternoon','evening','night','anytime'),
    category:pick('crab-pot','legendary','legendary-2'),sort:pick('sell','easy')
  }, []],
  ['sv_mine','按目标查矿石、怪物、掉落、讨伐或按矿区及普通矿井层数筛选。', {
    target:str('一种矿物、怪物或战利品的中英文名，不要附带问句'),
    area:pick('mines','skull','quarry','volcano','dangerous','dangerousSkull'),
    floor:{type:'integer',minimum:1,maximum:120,description:'普通矿井具体楼层，不是进度上限'}
  }, []],
  ['sv_forage','查询野外采集物、来源与季节，筛选地点和日期。请区别灌木、地面、挖掘或其他获取方式。', {
    ...date,name:str('单个采集物的中英文名'),location:str('煤矿森林、巴士站、海滩、秘密森林等')
  }, []],
  ['sv_day','当天安排和可复制日历，含生日礼物、活动、商店、钓鱼、耕种和运气建议。缺天气或运气按晴天、中性假设。',{
    ...date,weather,luck:pick('best','good','neutral','bad','worst'),full:{type:'boolean',description:'展开完整清单'}
  }, ['season','day']]
]

export const inject = ['tools']
export function apply(ctx) {
  for (const [name, description, properties, required] of specs) {
    ctx.tools.register({
      name, description, parameters: { type:'object', properties, required, additionalProperties:false },
      output: { schema: {type:'string'}, render: (_,text) => [{ type:'text', text }] },
      async execute(args) { return query(name, args) }
    })
  }
}
