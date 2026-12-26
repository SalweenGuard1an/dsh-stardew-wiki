// Module resources only. Tool arguments are never used as paths or code.
import {readFileSync, readdirSync} from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const modules = readdirSync(new URL('./data/', import.meta.url)).filter(n => n.endsWith('.json')).sort()
const db = new Map(modules.map(file => [file.slice(0,-5), JSON.parse(read('data/'+file))]))
const d = JSON.parse(read('dictionary.json'))
const docs = ['farming','fishing'].map(id => read('wiki_docs/'+id+'.md'))
const seasons = ['spring','summer','fall','winter']
const json = JSON.stringify
const wiki = name => 'https://stardewvalleywiki.com/'+encodeURIComponent(name.replaceAll(' ','_'))
const norm = s => String(s??'').toLowerCase().replace(/[\s\-_'’·,.()（）/]/g,'')
const zh = name => Object.hasOwn(d.zh,name) ? d.zh[name] : name
const en = name => Object.hasOwn(d.aliases,name) ? d.aliases[name] : name
const list = rows => rows?.map(zh).join('、') || '—'
const items = rows => rows?.map(i=>zh(i.name)+(i.quality?'（'+i.quality+'）':'')+' ×'+(i.quantity??1)).join('、') || '—'
const equal = (a,b) => !!b && (norm(en(a))===norm(b) || norm(a)===norm(zh(b)))
const matches = (a,r) => equal(a,r.name) || equal(a,r.seedName)
const own = (o,k) => Object.hasOwn(o,k)
const join = lines => lines.filter(Boolean).join('\n')
const label = r => (zh(r.name)===r.name ? r.name : zh(r.name)+'（'+r.name+'）')
const date = (season,day) => d.season[season]+day+'日'
const rows = t => Array.isArray(t) ? t : Object.entries(t).map(([k,v])=>({[k]:v}))

for (const v of db.get('villagers')) if (v.name==='Krobus') v.marriageable=false
for (const r of db.get('crops')) if (['Powdermelon','Summer Squash','Broccoli'].includes(r.name)) r.seedBuyPrices=[]
for (const b of db.get('bundles')) if (b.name==='Quality Crops Bundle' && !b.remixBundle) b.itemsRequired=3
for (const r of db.get('fish')) {
  Object.assign(r,d.patch[r.name])
  if (r.category.startsWith('legendary') || r.name==='Goby') r.time='6:00 AM – 2:00 AM'
  if (r.name==='Glacierfish') r.weather='both'
}

const records = []
for (const [mod,table] of db) {
  for (const row of rows(table)) {
    const text = json(row)
    records.push({mod,row,text,body:norm(text),names:[norm(row.name),norm(zh(row.name)),norm(row.id)]})
  }
}

function search({keyword='', module:mod, offset=0, start=0}) {
  if (!keyword && !mod) return json(Object.fromEntries([...db].map(([k,t])=>[k,rows(t).length])))
  if (mod && !db.has(mod)) return '没有该模块。省略参数可列出全部模块。'
  const keys = [...new Set([norm(keyword),norm(en(keyword))])].filter(Boolean)
  const grouped = [[],[],[]]
  for (const entry of records) {
    if (mod && mod!==entry.mod) continue
    if (!keys.length || keys.some(k=>entry.names.includes(k))) grouped[0].push(entry)
    else if (keys.some(k=>entry.names.some(n=>n.includes(k)))) grouped[1].push(entry)
    else if (keys.some(k=>entry.body.includes(k))) grouped[2].push(entry)
  }
  const hits=grouped.flat()
  const lines = ['匹配 '+hits.length+' 条，起始偏移 '+offset]
  let i=offset
  for (;i<Math.min(hits.length,offset+6);i++) {
    const {mod,row,text} = hits[i]
    const pos = i===offset ? start : 0
    const line='['+mod+'] '+(zh(row.name)||'')+' '+text.slice(pos,pos+5600)
    if (join(lines).length+line.length>9500) break
    lines.push(line)
    if (pos+5600<text.length) {
      lines.push('记录未完，请保留相同查询，传 offset='+i+' 和 start='+(pos+5600))
      return join(lines)
    }
  }
  if (i<hits.length) lines.push('下页 offset='+i+'，start=0')
  return join(lines)
}

function harvest(r,{season,day,budget,plots}) {
  const costs=r.seedBuyPrices.map(p=>p.price).filter(Number.isFinite)
  const cost=costs.length ? Math.min(...costs) : null
  const result={作物:zh(r.name),种价:cost,售价:r.cropSellPrice,生长天数:r.growDays,
    复收间隔:r.regrowDays||undefined,种子渠道:r.seedBuyPrices,注意:d.notes[r.name],来源:wiki(r.name)}
  if (d.special.includes(r.name)) return {...result,状态:'特殊规则，另计'}
  if (!r.seasons.includes(season)) return {...result,状态:'非种植季'}
  const index=seasons.indexOf(season)
  let end=index
  while (end<3 && r.seasons.includes(seasons[end+1])) end++
  const dates=[]
  for (let n=day-1+r.growDays;n<28*(end-index+1);n+=r.regrowDays) {
    dates.push(date(seasons[index+Math.floor(n/28)],n%28+1))
    if (!r.regrowDays) break
  }
  if (!dates.length) return {...result,状态:'来不及成熟'}
  const gross=r.cropSellPrice*(r.harvestQuantity?.min||1)*dates.length
  Object.assign(result,{采收日:dates,单株收入:gross})
  if (cost==null) return {...result,提示:'缺少确定种价，无法按预算计算净利'}
  result.单株净利=gross-cost
  const count=Math.min(plots??Infinity,budget!=null && cost>0 ? Math.floor(budget/cost) : Infinity)
  if (Number.isFinite(count)) {
    Object.assign(result,{株数:count,种子支出:cost*count,总收入:gross*count,总净利:result.单株净利*count})
    if (budget!=null) result.余款=budget-cost*count
  }
  return result
}

function crops(a) {
  const data=db.get('crops').filter(r=>!a.name || matches(a.name,r)).map(r=>harvest(r,a))
  if (a.name) return data
  const metric=a.budget!=null||a.plots!=null?'总净利':'单株净利'
  return data.filter(r=>r.采收日).sort((x,y)=>(y[metric]??-Infinity)-(x[metric]??-Infinity))
}

function cropQuery(a) {
  const results=crops(a).slice(0,12)
  return join([date(a.season,a.day)+'露天播种，每天浇水。按普通品质、基础产量、最低已知种价算至连续生长季结束。不加速、不补种、不加工，需核对购买日期与解锁条件。',
    ...results.map(r=>json(r)), !results.length && '未找到对应作物或没有来得及成熟的作物。'])
}

const windows={morning:[6,12],noon:[11,14],afternoon:[12,18],evening:[17,22],night:[18,26]}
const hour = (h,ap) => +h%12+(ap==='PM'?12:0)
const formatted = t => t?.replace(/(\d+):00 (AM|PM)/g,(_,h,ap)=>String(hour(h,ap)).padStart(2,'0')+':00') || '全天'
function during(text,time,hourOfDay) {
  if (!text || (hourOfDay==null && !own(windows,time))) return true
  const [lo,hi]=hourOfDay==null ? windows[time] : [hourOfDay,hourOfDay+1]
  return text.split(',').some(part=>{
    const hours=[...part.matchAll(/(\d+):00 (AM|PM)/g)].map(m=>hour(m[1],m[2]))
    if (hours.length!==2) return true
    const [a,b]=hours
    return a<hi && (b<a?b+24:b)>lo
  })
}

function fishRow(raw,a) {
  const r={...raw}
  const loc=d.places[a.location]||a.location
  const {season,day,time,weather,category}=a
  let eligible=true
  let note=d.fishNotes[r.name]
  if (r.name==='Squid' && season==='winter' && [12,13].includes(day)) {
    r.time='6:00 AM – 2:00 AM'
    note='鱿鱼节海滩全天，活动 06:10 开始'
  }
  if (r.name==='Rainbow Trout' && season==='summer' && [20,21].includes(day)) {
    note='鳟鱼大赛期间仅煤矿森林河流全天可钓，活动 06:10 开始'
    if (loc==='Forest River' || (!loc && (!during(r.time,time,a.hour) || ['rain','storm','green-rain'].includes(weather)))) {
      r.time='6:00 AM – 2:00 AM'
      r.weather='both'
      r.location='Forest River'
    }
  }
  if (loc==='Night Market' && ['Octopus','Sea Cucumber','Super Cucumber'].includes(r.name))
    Object.assign(r,{category:'night-market',location:'Night Market submarine'})
  if (r.category==='night-market') {
    r.seasons=['winter']
    r.time='5:00 PM – 2:00 AM'
    note='冬15–17日，17:00–23:00 登上夜市潜艇'
    if (day && (day<15||day>17)) eligible=false
  } else if (loc==='Ginger Island' && r.location.includes('Ginger Island')) {
    r.location=r.location.split(', ').find(l=>l.includes('Ginger Island'))
    r.seasons=seasons
  } else if (season==='winter' && r.name==='Carp') r.location='Secret Woods, Sewers, Mutant Bug Lair'
  else if (season==='summer' && r.name==='Catfish') {
    r.location="Secret Woods, Witch's Swamp"
    r.seasons=['summer']
  } else r.location=r.location.replace(', Night Market submarine','')
  if (r.category==='legendary-2') note='齐先生扩展家族任务期间'
  if (category && category!==r.category) eligible=false
  if (season && r.seasons?.length && !r.seasons.some(s=>[season,'all','any'].includes(s))) eligible=false
  if (weather && ['sunny','rainy'].includes(r.weather) &&
      (r.weather==='rainy')!==['rain','storm','green-rain'].includes(weather)) eligible=false
  if (!during(r.time,time,a.hour)) eligible=false
  const place=norm(['Forest River','River (Town)'].includes(loc)?'River':loc)
  const region=norm(r.location)
  if (loc && !region.includes(place==='beach'?'ocean':place) && !(place==='lake'&&region.includes('pond'))) eligible=false
  if (!a.name) {
    if (!category && !['regular','night-market'].includes(r.category)) return
    if (!category && !loc && !r.location.split(', ').some(p=>['River','Forest River','Ocean','Mountain Lake','Forest Pond','Town','Farm'].includes(p))) return
    if (!eligible) return
  }
  return {name:r.name,eligible,where:r.location.split(', ').map(p=>d.placeLabels[p]||p).join(' / '),
    time:formatted(r.time),seasons:r.seasons?.map(s=>d.season[s]||s).join('、'),note,
    weather:({rainy:'雨天',sunny:'晴天'})[r.weather]||'天气不限',price:r.sellPrice,difficulty:r.difficulty}
}
function fish(a) {
  return db.get('fish').filter(r=>!a.name||equal(a.name,r.name)).map(r=>fishRow(r,a)).filter(Boolean)
    .sort((x,y)=>(a.sort==='easy'?x.difficulty-y.difficulty:0)||y.price-x.price)
}
function fishQuery(a) {
  const hits=fish(a)
  return join([hits.length?'鱼种 '+hits.length:'没有匹配的鱼，请核对鱼名、季节与地点。',
    ...hits.map(r=>[zh(r.name),a.name?(r.eligible?'符合所选条件':'不符合所选条件，参考常规资料'):'',
      r.where,r.time,r.seasons,r.weather,r.price+'g','难度 '+(r.difficulty??'—'),r.note,a.name&&wiki(r.name)].filter(Boolean).join(' · ')),
    !a.name&&wiki('Fish')])
}


const weekday=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
function calendar(season,day) {
  const s=db.get('seasons').find(r=>r.id===season)
  const events=s.festivals.filter(f=>day>=f.startDay&&day<=f.endDay)
    .map(f=>d.festivals[f.name]?.join(' · ')||f.name)
  if (s.bookseller.includes(day)) events.push('书商可能到访，实际日期看游戏日历气球标记')
  const birthdays=db.get('villagers').filter(r=>r.birthday?.season===season && r.birthday.day===day)
    .map(r=>zh(r.name)+'生日，最爱 '+list(r.loves?.slice(0,6)))
  const shops=[]
  for (const [store,table] of d.shops) {
    for (const r of db.get(table)) {
      const rule=r.day||r.availability||''
      if (rule===weekday[(day-1)%7] || (rule.startsWith('Odd days')&&day%2) ||
          (rule.startsWith('Even days')&&!(day%2)) || (rule==='Last day of season'&&day===28)) {
        const price=r.tradeItemName ? zh(r.tradeItemName)+' ×'+(r.tradeAmount??1) : r.price+'g'
        shops.push(store+' · '+zh(r.name)+' · '+price)
      }
    }
  }
  return {events,birthdays,shops}
}

function plan({season, day, weather='sunny', luck='neutral', full=false}) {
  if (!d.weatherBySeason[season].includes(weather)) return '该季节没有这种天气。'
  const {events,birthdays,shops}=calendar(season,day)
  const [luckName,...advice]=d.luck[luck]
  const available=fish({season,day,weather})
  const ready=crops({season,day})
  return join([date(season,day)+' 周'+'一二三四五六日'[(day-1)%7]+' · '+d.weather[weather]+' · '+luckName,
    ...events,events.length&&wiki('Festivals'),...birthdays,shops.length&&'轮换表（需解锁，若节日关门则无法购买）',...shops,
    '常规水域 · '+available.length+' 种',
    ...available.slice(0,full?available.length:8).map(r=>join([zh(r.name)+' '+r.where+' '+r.time+' '+r.price+'g '+r.weather,r.note])),
    '今日可播种 · '+ready.length+' 种',
    ...ready.slice(0,full?ready.length:6).map(r=>r.作物+' '+r.采收日[0]+'首收，共'+r.采收日.length+'次，单株净利'+(r.单株净利==null?'未知':r.单株净利+'g')),
    '露天每日浇水，普通品质，按最低已知种价，不补种。购买条件另查。',...advice,wiki('Calendar')])
}

const aliases=[...Object.entries(d.aliases), ...new Set(records.map(x=>x.row.name).filter(n=>n&&n.length>=3))].map(
  a=>typeof a==='string'?[a,a]:a).sort((a,b)=>b[0].length-a[0].length)
function entities(q) {
  const hits=new Set()
  let left=q.toLowerCase()
  for (const [key,value] of aliases) {
    const word=key.toLowerCase()
    if (!left.includes(word)) continue
    if (/^[a-z]/.test(word) && !left.split(/[^a-z]+/).includes(word) && !word.includes(' ')) continue
    hits.add(value)
    left=left.replaceAll(word,' ')
  }
  return [...hits]
}
function books(q) {
  const source=docs[/耕|肥|作物|种植|农业|种地|收获/.test(q)?0:1]
  const terms=q.match(/[\u4e00-\u9fff]{2,}/g)||[]
  const pairs=terms.flatMap(t=>[...t.slice(1)].map((c,i)=>t[i]+c))
  const chunks=source.split(/^## /m)
  const score=text=>pairs.reduce((s,p)=>s+(text.includes(p)?1:0)+(text.split('\n')[0].includes(p)?3:0),0)
  return join([chunks.shift(),...chunks.sort((a,b)=>score(b)-score(a)).slice(0,3)])
}
const tastes={loves:'最爱',likes:'喜欢',neutrals:'一般',dislikes:'不喜欢',hates:'讨厌'}
function people(q,names,persons,season,day) {
  const gift=names.find(n=>!persons.some(r=>r.name===n))
  if (gift && !persons.length) {
    const hits=[]
    for (const v of db.get('villagers')) for (const [k,t] of Object.entries(tastes)) {
      if (v[k]?.includes(gift)) hits.push(zh(v.name)+' '+t+' '+zh(gift))
    }
    return join(['以下只含个人偏好表，不含通用偏好。',...hits,!hits.length&&'没有记录',wiki('Friendship')])
  }
  const vs=persons.length ? persons : db.get('villagers').filter(r=>
    (!season||r.birthday?.season===season)&&(!day||r.birthday?.day===day)&&(!/结婚/.test(q)||r.marriageable))
  return join(vs.map(r=>{
    const key=Object.keys(tastes).find(k=>r[k]?.includes(gift))
    return join([label(r)+' · '+(r.birthday?date(r.birthday.season,r.birthday.day)+'生日':'生日未知')+(r.marriageable?' · 可结婚':''),
      gift && zh(gift)+'：'+(tastes[key]||'个人偏好未列出，请查通用偏好'),
      (persons.length||vs.length<=6)&&'最爱 '+list(r.loves),
      persons.length && '喜欢 '+list(r.likes),
      /讨厌|厌恶|不喜欢/.test(q)&&'讨厌 '+list(r.hates)+'；不喜欢 '+list(r.dislikes),
      /事件|好感|爱心/.test(q) && json(r.events),
      persons.length && wiki(r.name)])
  })) || '未找到对应村民。'
}
function lookup(q) {
  const names=entities(q)
  const season=seasons.find(s=>q.includes(d.season[s])||q.toLowerCase().includes(s))
  const day=Number(q.match(/(\d{1,2})\s*[日号]/)?.[1])
  const persons=db.get('villagers').filter(r=>names.includes(r.name))
  const festival = Object.entries(d.festivals).find(([key,t])=>q.includes(t[0])||q.toLowerCase().includes(key.toLowerCase())||(key==='Egg Festival'&&q.includes('蛋节')))
  if (festival && !/收集包|生日|送礼/.test(q)) {
    const [key,info]=festival
    for (const s of db.get('seasons')) {
      const f=s.festivals.find(x=>x.name===key)
      if (f) return join([date(s.id,f.startDay)+(f.endDay>f.startDay?'至'+date(s.id,f.endDay):''), ...info, wiki(key)])
    }
  }
  if (season && /轮换|上架|商店|节日|活动|书商|日历/.test(q)) {
    if (day>28) return '日期应在 1 到 28 日之间。'
    const result=[]
    for (const i of (day?[day]:Array.from({length:28},(_,i)=>i+1))) {
      const c=calendar(season,i)
      const entries=/轮换|上架|商店/.test(q)?c.shops:[...c.events,...c.birthdays]
      if (entries.length) result.push(date(season,i)+' '+entries.join(' / '))
    }
    return join([...result,!result.length&&'当天没有相应的日历记录',wiki('Calendar')])
  }
  if (/收集包|献祭|社区中心|bundle/i.test(q)) {
    const room=/鱼缸|鱼类|水族箱|钓鱼/.test(q)?'fish-tank':null
    const target=names.find(n=>db.get('bundles').some(b=>b.name===n||b.items?.some(i=>i.name===n)))
    const hits=db.get('bundles').filter(b=>!!b.remixBundle===/混合|重混|remix/i.test(q) && b.type!=='joja mart' &&
      (!room||room===b.room) && (target?(b.name===target||b.items?.some(i=>i.name===target)):(!season||b.name.toLowerCase().startsWith(season))))
    return join([...hits.map(b=>label(b)+(b.type==='gold'?' 需 '+b.goldCost+'g':' 需 '+b.itemsRequired+' 项，'+items(b.items))+'，奖励 '+(b.reward?items([b.reward]):'—')),
      !hits.length&&'没有匹配的收集包。',wiki('Bundles')])
  }
  if (persons.length || /最爱|生日|送礼|送给谁|送谁|讨厌|喜欢|结婚|村民|好感|礼物/.test(q))
    return people(q,names,persons,season,day)
  const skill=Object.keys(d.skills).find(k=>q.includes(d.skills[k])||q.toLowerCase().includes(k.toLowerCase()))
  if (skill && /职业|技能|等级|\d+级/.test(q)) {
    const levels=db.get('skills').find(r=>r.name===skill).levels
    return join([d.skills[skill],...db.get('professions').filter(r=>r.skill===skill)
      .map(r=>r.level+'级 '+label(r)+' '+r.description+(r.parentProfession?' 前置 '+zh(r.parentProfession):'')),
      ...levels.map(r=>r.level+'级 '+r.totalXp+' XP '+json(r.recipes)),wiki(skill)])
  }
  const recipes=[...db.get('cooking'),...db.get('crafting')]
  const direct=recipes.filter(r=>names.includes(r.name))
  if (direct.length || /食谱|配方|制作|怎么做|原料|合成|烹饪/.test(q)) {
    const found=direct.length ? direct : recipes.filter(r=>r.ingredients?.some(i=>names.includes(i.name)))
    if (found.length) return join(found.slice(0,20).map(r=>label(r)+' '+items(r.ingredients)+' 来源 '+json(r.recipeSources||r.source)+' '+wiki(r.name)))
  }
  if (/机制|绿条|鱼竿|抛竿|经验|宝箱|咬钩|技巧|怎么钓鱼|种地|肥料|品质/.test(q)) return books(q)
  return search({keyword:names[0]||q})
}


const areas = {
  mines:'The Mines', skull:'Skull Cavern', volcano:'Volcano Dungeon',
  quarry:'Quarry', dangerous:'Dangerous Mines', dangerousSkull:'Dangerous Skull Cavern'
}
const monsters = db.get('monsters').flatMap(m=>[m,...(m.variants||[])])
const materials = db.get('minerals')
const drops = db.get('monster-loot')
const goals = db.get('monster-slayer-goals')

// Exact floor ranges and general-area records have different evidential value.
function levelRange(source) {
  if (source.startsWith('Dust Sprites (')) {
    const range=/Floors (\d+)-(\d+)/.exec(source)
    return range && [+range[1],+range[2]]
  }
  const match=/^The Mines \(Floors? (\d+)(?:-(\d+)|\+)\)$/.exec(source)
  return match && [+match[1], +(match[2]||120)]
}
function zoneMatch(text,area) {
  if (area==='mines' && text.startsWith('Dust Sprites (')) return true
  if (area==='mines') return !text.includes('Dangerous') && /\bMines\b/.test(text)
  if (area==='skull') return !text.includes('Dangerous') && text.includes('Skull Cavern')
  return text.includes(areas[area])
}
function mineQuery({area, floor, target}) {
  if (area && !own(areas,area)) return '矿区参数无效。'
  if (floor && area && area!=='mines') return '只有普通矿井能按层筛选，其他矿区请省略 floor。'
  if (floor) area='mines'
  if (!target && !area) return '请指定矿石、怪物、战利品或矿区，也可直接给出普通矿井层数。'
  const matchesTarget=r=>equal(target,r.name) || equal(target,r.id)
  const summary=[]
  const exact=[]
  const general=[]
  const foundDrop=target&&drops.find(matchesTarget)
  const foundGoal=target&&goals.find(matchesTarget)
  if (foundDrop) summary.push(label(foundDrop)+' 的掉落来源：'+list(foundDrop.droppedBy))
  const goalText=g=>'讨伐目标 '+g.name+' ×'+g.killTarget+'，奖励 '+zh(g.reward.name)
  if (foundGoal) summary.push(goalText(foundGoal))
  function include(r,text,locations) {
    const sources=locations||[]
    const matching=area?sources.filter(x=>zoneMatch(x,area)):sources
    if (!area || matching.length) {
      if (floor) {
        const inRange=matching.filter(s=>{
          const range=levelRange(s)
          return range && range[0]<=floor && floor<=range[1]
        })
        if (inRange.length) exact.push(text+' · '+inRange.join(' / '))
        else {
          const others=matching.filter(s=>!levelRange(s))
          if (others.length) general.push(text+' · '+others.join(' / '))
          else if (target && matchesTarget(r)) summary.push(label(r)+' 的记录区间不含该层：'+matching.join(' / '))
        }
      } else exact.push(text+' · '+(matching.join(' / ')||'未标地点'))
    } else if (target && matchesTarget(r) && sources.length) summary.push(label(r)+' 其他来源：'+sources.join(' / '))
  }
  for (const r of materials) {
    if (target && !matchesTarget(r)) continue
    include(r,'矿物或资源 '+label(r),r.locations)
    if (target) {
      const shop=db.get('blacksmith-shop').find(s=>s.name===r.name)
      if (shop && shop.priceYear1!=null && shop.priceYear2!=null) summary.push('铁匠铺第 1 年 '+shop.priceYear1+'g，第 2 年起 '+shop.priceYear2+'g')
    }
  }
  for (const m of monsters) {
    if (target && !matchesTarget(m) && !(equal(target,'Coal') && m.name==='Dust Sprite') && !foundDrop?.droppedBy.includes(m.name)
        && !foundGoal?.monsters.some(x=>x===m.name||x===m.id)) continue
    const loot=drops.filter(r=>r.droppedBy.includes(m.name)||m.lootIds?.includes(r.id)).map(r=>r.name)
    const goal=goals.find(g=>g.monsters.some(n=>n===m.name||n===m.id))
    const detail=['怪物 '+label(m),m.dangerous&&'危险模式',m.hp!=null&&'生命 '+m.hp,
      m.damage!=null&&'伤害 '+m.damage,loot.length&&'掉落 '+list(loot),
      m.name==='Dust Sprite'&&'可掉煤炭（见 Coal 条目）',
      target && goal && goal!==foundGoal && goalText(goal)].filter(Boolean).join(' · ')
    include(m,detail,m.locations)
  }
  return join([floor?'普通矿井 '+floor+' 层，按记录区间筛选，不能保证刷新。':area&&areas[area],
    ...summary,...exact, !exact.length && '没有直接匹配的地点记录。',
    general.length&&'以下只确认矿区或特殊条件，不能确认该层可获得。',...general,
    wiki(area?areas[area]:en(target))])
}

const foragePlaces={
  '巴士站':'Bus Stop','公交站':'Bus Stop','海滩':'The Beach','海边':'The Beach',
  '山区':'Mountain','深山':'Mountain','铁路':'Railroad','铁路站':'Railroad',
  '煤矿森林':'Cindersap Forest','森林':'Cindersap Forest','秘密森林':'Secret Woods',
  '鹈鹕镇':'Pelican Town','小镇':'Pelican Town','姜岛':'Ginger Island','沙漠':'Calico Desert',
  '偏远森林':'Backwoods','农场山洞':'Farm Cave','森林农场':'Forest Farm','矿井':'Mines'
}
function forageQuery({name,season,day,location}) {
  const where=norm(foragePlaces[location]||location)
  const results=[]
  for (const r of db.get('forageables')) {
    if (name && !equal(name,r.name)) continue
    const inArea=!where || norm(r.locations).includes(where)
    const valid=(!season||r.seasons.includes(season))&&inArea
    if (!valid && !name) continue
    const window=/\b(Spring|Fall) (\d+)-(\d+)/.exec(r.locations)
    let note=''
    if (window && day && season) {
      const active=season===window[1].toLowerCase() && +window[2]<=day && day<=+window[3]
      note=active?'在灌木采摘窗口内':'不在灌木采摘窗口内，其他来源另计'
      if (!name && !active && r.name==='Salmonberry') continue
    }
    results.push([label(r),!valid&&'不符合当前筛选',r.seasons.map(s=>d.season[s]).join('、'),
      r.locations, note, r.sellPrice!=null&&r.sellPrice+'g'].filter(Boolean).join(' · '))
  }
  return join(['采集及相关资源，包含特殊获取方式。地点匹配不保证当天刷新。',
    ...results,!results.length&&'没有匹配记录，请尝试放宽地点或季节。',wiki('Foraging')])
}


export function query(tool,a={}) {
  if (!a || typeof a!=='object' || Object.values(a).some(v=>!['number','boolean','string'].includes(typeof v)||String(v).length>1000))
    return '请检查参数类型和长度。'
  for (const [key,min,max] of [['hour',6,25],['floor',1,120],['day',1,28],['budget',0,1e12],['plots',1,1e9],['offset',0,1e6],['start',0,1e6]])
    if (own(a,key) && (!Number.isInteger(a[key])||a[key]<min||a[key]>max)) return key+' 需要 '+min+' 至 '+max+' 的整数。'
  for (const key of ['target','name','location','keyword','question','module','area','season','weather','time','luck','sort','category'])
    if (own(a,key) && typeof a[key]!=='string') return '请使用文本参数 '+key
  if (['sv_crop','sv_day'].includes(tool)&&(!a.day||!a.season)) return '请提供季节与日期。'
  if (own(a,'season')&&!seasons.includes(a.season)) return '未知季节。'
  if (own(a,'weather')&&!own(d.weather,a.weather)) return '未知天气。'
  if (own(a,'luck')&&!own(d.luck,a.luck)) return '未知运气。'
  const actions={sv_mine:mineQuery,sv_forage:forageQuery,sv_day:plan,sv_crop:cropQuery,sv_fish:fishQuery,sv_search:search,
    sv_wiki:({question})=>typeof question==='string'&&question.trim()?lookup(question):'请提供完整问题。'}
  if (!own(actions,tool)) return '没有这个工具。'
  const answer=actions[tool](a)
  return answer.length>12000 ? answer.slice(0,12000)+'\n内容节选，请缩小查询范围。' : answer
}
