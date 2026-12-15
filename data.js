const HOTELS = {
  osaka: {
    name: 'Sanctuary Residence 難波日本橋',
    nights: '01.18–01.20 · 2晚',
    address: '〒556-0004 大阪市浪速区日本橋西2-6-8',
    access: '惠美须町站步行约 5 分钟 · 南海难波站步行约 10 分钟',
    policy: '15:00 后入住 · 1/20 10:00 前退房',
    phone: '+81 70-9334-2372',
    phoneHref: 'tel:+817093342372',
    phoneNote: '民泊公开联络电话，建议同步通过预订平台消息联系',
    mapQuery: 'Sanctuary Residence 難波日本橋 大阪市浪速区日本橋西2-6-8'
  },
  kyoto: {
    name: '＆zen.京都祇園',
    nights: '01.20–01.22 · 2晚',
    address: '京都市東山区新門前通大和大路東入三丁目梅本町250',
    access: '祇园四条站 7 号出口步行约 8 分钟',
    policy: '15:00 后自助入住（登记已完成·扫码入住）· 1/22 11:00 前退房 · 可寄存行李',
    phone: '+81 80-8495-6614',
    phoneHref: 'tel:+818084956614',
    phoneNote: '自助入住设施，如有问题可致电或通过预订平台联系',
    mapQuery: '＆zen.京都祇園 京都市東山区梅本町250'
  },
  tokyo: {
    name: 'SkyHotel Kikukawa · 302号房',
    nights: '01.22–01.26 · 4晚',
    address: '〒130-0024 東京都墨田区菊川2-9-11',
    access: '都营新宿线菊川站 A1 出口步行约 2 分钟（行李走带电梯的 A3 出口）',
    policy: '16:00 后入住 · 1/26 10:00 前退房',
    phone: '无公开前台电话（以预订平台消息及入住邮件为准）',
    phoneHref: '',
    phoneNote: '公寓式住宿，入住指引详见预订确认邮件',
    mapQuery: 'SkyHotel Kikukawa 東京都墨田区菊川2-9-11'
  }
};

const STATIONS = {
  kix: {
    id: 'kix',
    city: '大阪',
    name: '关西机场站',
    jp: '関西空港駅',
    romaji: 'Kansai-Airport',
    lines: '南海电铁空港线 / JR 关西空港线',
    exit: '由 T1 到达大厅乘扶梯/电梯上至 2F，经联络天桥直通车站检票口',
    walk: 'T1 航站楼步行约 3–5 分钟至检票口',
    facilities: '全程设电梯与无障碍坡道；T1 航站楼及车站周边设大量投币寄存柜与人工寄存',
    transfer: '左侧橙色闸口为南海电铁（往难波），右侧蓝色闸口为 JR（往天王寺/大阪），留意勿走错',
    mapQuery: '関西空港駅',
    transitQuery: '関西空港'
  },
  namba: {
    id: 'namba',
    city: '大阪',
    name: '难波站',
    jp: 'なんば駅',
    romaji: 'Namba',
    lines: '南海电铁 / Osaka Metro 御堂筋线・千日前线・四桥线',
    exit: '前往酒店走南海难波站南改札方向；往道顿堀/心斋桥走地铁 14 号出口附近',
    walk: '南海难波站步行约 10 分钟至大阪酒店；往道顿堀步行约 5 分钟',
    facilities: '主要改札与出口配备电梯；站内及难波地下街有大型行李寄存柜',
    transfer: '南海电铁与 Osaka Metro 站体相连但需出站换乘，按「地下鉄御堂筋線」指示牌步行约 5 分钟',
    mapQuery: '南海なんば駅',
    transitQuery: 'なんば'
  },
  ebisucho: {
    id: 'ebisucho',
    city: '大阪',
    name: '惠美须町站',
    jp: '恵美須町駅',
    romaji: 'Ebisucho',
    lines: 'Osaka Metro 堺筋线',
    exit: '往日本桥西酒店方向优先选北改札 1-A / 1-B 出口（携带行李留意电梯标识）',
    walk: '步行约 5 分钟至 Sanctuary Residence 難波日本橋',
    facilities: '站内设有电梯通往地面及投币行李寄存柜',
    transfer: '往日本桥仅 1 站，往天下茶屋可换乘南海电铁往返关西机场',
    mapQuery: '恵美須町駅 大阪',
    transitQuery: '恵美須町'
  },
  nippombashi: {
    id: 'nippombashi',
    city: '大阪',
    name: '日本桥站',
    jp: '日本橋駅',
    romaji: 'Nippombashi',
    lines: 'Osaka Metro 堺筋线 / 千日前线（近铁日本桥站直通）',
    exit: '往黑门市场走 10 号出口；往道顿堀东端走 2 号或 6 号出口',
    walk: '至黑门市场步行约 2–3 分钟；至大阪酒店步行约 10 分钟',
    facilities: '主要联络通道设电梯；站内及黑门市场周边均有投币寄存柜',
    transfer: '站内可同站换乘堺筋线与千日前线，也可经地下通道转乘近铁奈良线',
    mapQuery: '日本橋駅 大阪',
    transitQuery: '日本橋(大阪府)'
  },
  tanimachi4: {
    id: 'tanimachi4',
    city: '大阪',
    name: '谷町四丁目站',
    jp: '谷町四丁目駅',
    romaji: 'Tanimachi 4-chome',
    lines: 'Osaka Metro 谷町线 / 中央线',
    exit: '前往大阪城公园与天守阁走 1-B 或 9 号出口',
    walk: '出站步行约 10–15 分钟至大阪城天守阁',
    facilities: '站内设电梯与投币寄存柜',
    transfer: '游览大阪城后可乘谷町线往谷町九丁目转千日前线至日本桥，或中央线往本町转御堂筋线至难波',
    mapQuery: '谷町四丁目駅',
    transitQuery: '谷町四丁目'
  },
  umeda: {
    id: 'umeda',
    city: '大阪',
    name: '梅田站',
    jp: '梅田駅',
    romaji: 'Umeda',
    lines: 'Osaka Metro 御堂筋线',
    exit: '前往梅田蓝天大厦走北改札 5 号出口方向，经 JR 大阪站北侧地下道前往',
    walk: '步行约 10–15 分钟至梅田蓝天大厦',
    facilities: '地下街及主要出入口设电梯；大型寄存柜分布于北改札及 JR 大阪站周边',
    transfer: '地下迷宫复杂，换乘阪急大阪梅田站请紧跟地面/天花板「阪急電車」指示牌',
    mapQuery: '梅田駅 大阪メトロ',
    transitQuery: '梅田'
  },
  'osaka-umeda': {
    id: 'osaka-umeda',
    city: '大阪',
    name: '大阪梅田站',
    jp: '大阪梅田駅',
    romaji: 'Osaka-Umeda',
    lines: '阪急电铁（京都线 / 宝冢线 / 神户线）',
    exit: '2F 中央改札口或 3F 改札口进站，京都线为 1–3 号站台',
    walk: '与地铁梅田站地下步行衔接约 5–8 分钟',
    facilities: '配备多部电梯与直梯；阪急三番街及站内设大量大中型寄存柜',
    transfer: '赴京都请认准绿色标识的「京都線」特急列车，直达终点京都河原町站',
    mapQuery: '大阪梅田駅 阪急',
    transitQuery: '大阪梅田(阪急線)'
  },
  'kyoto-kawaramachi': {
    id: 'kyoto-kawaramachi',
    city: '京都',
    name: '京都河原町站',
    jp: '京都河原町駅',
    romaji: 'Kyoto-Kawaramachi',
    lines: '阪急京都线',
    exit: '往祇园方向走木屋町南出入口（1A/1B）过四条大桥；往锦市场走 9 号出口',
    walk: '过四条大桥至祇园四条一带步行约 5 分钟，至京都酒店步行约 12 分钟',
    facilities: '主要出入口配备电梯；中央改札及东改札附近设投币寄存柜',
    transfer: '过鸭川（四条大桥）即达京阪祇园四条站；往岚山需在桂站同站台/站内换乘阪急岚山线',
    mapQuery: '京都河原町駅',
    transitQuery: '京都河原町'
  },
  'gion-shijo': {
    id: 'gion-shijo',
    city: '京都',
    name: '祇园四条站',
    jp: '祇園四条駅',
    romaji: 'Gion-Shijo',
    lines: '京阪本线',
    exit: '前往 ＆zen.京都祇園走 7 号出口；携带大件行李可留意 6 号出口侧电梯',
    walk: '7 号出口步行约 8 分钟至 ＆zen.京都祇園；步行约 5 分钟至八坂神社',
    facilities: '车站设电梯通往地面，地下大厅有投币行李寄存柜（旺季易满）',
    transfer: '往京都站方向可乘京阪本线至东福寺站（仅 2 站）换乘 JR 奈良线',
    mapQuery: '祇園四条駅',
    transitQuery: '祇園四条'
  },
  'kiyomizu-gojo': {
    id: 'kiyomizu-gojo',
    city: '京都',
    name: '清水五条站',
    jp: '清水五条駅',
    romaji: 'Kiyomizu-Gojo',
    lines: '京阪本线',
    exit: '往清水寺方向走 4 号出口，沿五条坂上行',
    walk: '步行约 20–25 分钟上坡至清水寺仁王门',
    facilities: '站内设电梯与少量投币寄存柜',
    transfer: '与祇园四条仅隔 1 站，适合作为往返东山南侧的备选车站',
    mapQuery: '清水五条駅',
    transitQuery: '清水五条'
  },
  'arashiyama-hankyu': {
    id: 'arashiyama-hankyu',
    city: '京都',
    name: '岚山站（阪急）',
    jp: '嵐山駅（阪急）',
    romaji: 'Arashiyama (Hankyu)',
    lines: '阪急岚山线',
    exit: '单一地面出口出站，沿渡月桥方向直行',
    walk: '步行约 8 分钟至渡月桥，约 15 分钟至天龙寺',
    facilities: '平面出站无障碍通行；站旁设有投币寄存柜',
    transfer: '需在桂站换乘阪急京都线往返京都河原町站',
    mapQuery: '阪急嵐山駅',
    transitQuery: '嵐山(阪急線)'
  },
  'saga-arashiyama': {
    id: 'saga-arashiyama',
    city: '京都',
    name: '嵯峨岚山站',
    jp: '嵯峨嵐山駅',
    romaji: 'Saga-Arashiyama',
    lines: 'JR 嵯峨野线（山阴本线）',
    exit: '南口出站往竹林小径、天龙寺与渡月桥方向',
    walk: '步行约 10 分钟至竹林小径与天龙寺北侧',
    facilities: '设电梯通往跨线天桥与地面；南口侧有投币寄存柜',
    transfer: 'JR 嵯峨野线直达京都站，返程往京都站/京都塔最省心',
    mapQuery: '嵯峨嵐山駅',
    transitQuery: '嵯峨嵐山'
  },
  tofukuji: {
    id: 'tofukuji',
    city: '京都',
    name: '东福寺站',
    jp: '東福寺駅',
    romaji: 'Tofukuji',
    lines: '京阪本线 / JR 奈良线',
    exit: '换乘通道出口直连京阪与 JR 检票口，无需远行',
    walk: '京阪与 JR 检票口步行换乘约 2–3 分钟',
    facilities: '两线均配备电梯，站体紧凑换乘距离短；寄存柜较少',
    transfer: '从祇园四条赴京都站的黄金换乘站：京阪下车出站即见 JR 奈良线检票口，1 站直达京都站',
    mapQuery: '東福寺駅',
    transitQuery: '東福寺'
  },
  kyoto: {
    id: 'kyoto',
    city: '京都',
    name: '京都站',
    jp: '京都駅',
    romaji: 'Kyoto',
    lines: '东海道新干线 / JR 各线 / 地铁乌丸线 / 市巴士',
    exit: '往京都塔与巴士总站走乌丸中央口；乘新干线走八条口或站内新干线换乘改札',
    walk: 'JR 奈良线站台至新干线换乘口步行约 5–8 分钟；至京都塔步行约 3 分钟',
    facilities: '电梯齐全；地下与各改札口设有超大量寄存柜及人工行李寄存处',
    transfer: '持新干线电子票/二维码或纸质票经「新幹線乗換口」直接进入新干线站台，预留至少 15 分钟',
    mapQuery: '京都駅',
    transitQuery: '京都'
  },
  tokyo: {
    id: 'tokyo',
    city: '东京',
    name: '东京站',
    jp: '東京駅',
    romaji: 'Tokyo',
    lines: '东海道新干线 / JR 总武线快速・横须贺线・东海道线・山手线',
    exit: '新干线到达后可不出站经「JR線乗換口」转地下 5 层总武线快速/横须贺线站台',
    walk: '新干线站台至总武地下站台步行约 8–12 分钟（含长扶梯/电梯）',
    facilities: '大型枢纽，电梯与投币寄存柜、人工寄存服务均齐全',
    transfer: 'JR 总武线快速（往锦系町）与 JR 横须贺线（往镰仓/横滨）共享地下站台，留意列车行先方向',
    mapQuery: '東京駅',
    transitQuery: '東京'
  },
  shinagawa: {
    id: 'shinagawa',
    city: '东京',
    name: '品川站',
    jp: '品川駅',
    romaji: 'Shinagawa',
    lines: 'JR 横须贺线 / 东海道线 / 山手线 / 东海道新干线',
    exit: '站内高架大厅可直接在各 JR 线路间换乘，动线比东京站更平面直观',
    walk: '站内跨线换乘步行约 3–5 分钟',
    facilities: '各站台均有电梯；中央改札周边设大量寄存柜',
    transfer: 'Day 6 赴镰仓可选择在东京站或品川站换乘 JR 横须贺线（13/14/15 番线方向，以现场标牌为准）',
    mapQuery: '品川駅',
    transitQuery: '品川'
  },
  kinshicho: {
    id: 'kinshicho',
    city: '东京',
    name: '锦系町站',
    jp: '錦糸町駅',
    romaji: 'Kinshicho',
    lines: 'JR 总武线快速（直通成田线）/ JR 总武线各停 / 地铁半藏门线',
    exit: '往菊川方向走南口（步行约 12–15 分钟或换巴士/地铁）；乘机场快速走 JR 3/4 番线方向',
    walk: 'JR 总武快速站台至南口步行约 3 分钟',
    facilities: 'JR 各站台配备电梯；南口及北口均设投币寄存柜',
    transfer: 'Day 9 赴成田机场：搭乘 JR 总武线快速「成田空港行」可直达成田机场站，确认列车终点再上车',
    mapQuery: '錦糸町駅',
    transitQuery: '錦糸町'
  },
  kikukawa: {
    id: 'kikukawa',
    city: '东京',
    name: '菊川站',
    jp: '菊川駅',
    romaji: 'Kikukawa',
    lines: '都营新宿线',
    exit: '日常轻装走 A1 出口步行约 2 分钟；携带行李务必走带电梯的 A3 出口',
    walk: 'A1 出口步行约 2 分钟即达 SkyHotel Kikukawa（302 号房）',
    facilities: 'A3 出口直通地面电梯；站内检票口外设有投币寄存柜',
    transfer: '都营新宿线西行直达新宿站（约 20 分钟），中途岩本町站可步换秋叶原、马喰横山可换浅草线/总武快速',
    mapQuery: '菊川駅 東京',
    transitQuery: '菊川(東京都)'
  },
  iwamotocho: {
    id: 'iwamotocho',
    city: '东京',
    name: '岩本町站',
    jp: '岩本町駅',
    romaji: 'Iwamotocho',
    lines: '都营新宿线（站外联络秋叶原站）',
    exit: 'A3 出口出站后过和泉桥方向可步行衔接 JR 秋叶原站或往锦系町/上野方向换乘',
    walk: '站外步行换乘 JR 秋叶原站约 5–7 分钟',
    facilities: '站内设有电梯通往地面及投币寄存柜',
    transfer: 'Day 9 返程换乘节点之一：若走上野京成 Skyliner 或 JR 路线可在此中转，大件行李亦可优先考虑经马喰横山/锦系町走 JR 快速',
    mapQuery: '岩本町駅',
    transitQuery: '岩本町'
  },
  shinjuku: {
    id: 'shinjuku',
    city: '东京',
    name: '新宿站',
    jp: '新宿駅',
    romaji: 'Shinjuku',
    lines: '都营新宿线 / 小田急线 / JR 中央线・山手线 / 高速巴士',
    exit: '高速巴士走南口 Busta 新宿或西口巴士站；小田急浪漫特快走西口/南口小田急检票口；JR 富士回游走 JR 站台',
    walk: '都营新宿线站台至小田急检票口或 Busta 新宿步行约 6–10 分钟',
    facilities: '枢纽规模极大，电梯与寄存柜均多，但请提前至少 15–20 分钟到站找出口',
    transfer: '都营新宿线直达新线新宿站，跟随「小田急線」或「バスタ新宿 / JR南口」指引换乘',
    mapQuery: '新宿駅',
    transitQuery: '新宿'
  },
  shimokitazawa: {
    id: 'shimokitazawa',
    city: '东京',
    name: '下北泽站',
    jp: '下北沢駅',
    romaji: 'Shimokitazawa',
    lines: '小田急小田原线 / 京王井之头线',
    exit: '往 SHELTER 与古着街区走东口或中央口',
    walk: '出站步行约 3–5 分钟即进入下北泽核心街区与 SHELTER 周边',
    facilities: '小田急与京王两侧均配电梯；站外及商业区内有寄存柜',
    transfer: '游览结束后直接在站内/联络口换乘京王井之头线，急行约 4–10 分钟直达涩谷',
    mapQuery: '下北沢駅',
    transitQuery: '下北沢'
  },
  shibuya: {
    id: 'shibuya',
    city: '东京',
    name: '涩谷站',
    jp: '渋谷駅',
    romaji: 'Shibuya',
    lines: '京王井之头线 / JR 山手线 / 东京地铁半藏门线・副都心线・银座线',
    exit: '往涩谷十字路口与忠犬八公像走ハチ公改札（八公口）方向',
    walk: '京王井之头线出站步行约 3 分钟至涩谷十字路口',
    facilities: '多栋商场连廊配备电梯；站内及 Mark City 周边设大量寄存柜',
    transfer: '返程回菊川可乘地铁半藏门线至住吉站换都营新宿线，或乘山手线至新宿换都营新宿线',
    mapQuery: '渋谷駅',
    transitQuery: '渋谷'
  },
  kamakura: {
    id: 'kamakura',
    city: '镰仓 · 横滨',
    name: '镰仓站',
    jp: '鎌倉駅',
    romaji: 'Kamakura',
    lines: 'JR 横须贺线 / 江之岛电铁（江之电）',
    exit: '换乘江之电走西口方向或站内江之电联络改札；逛小町通走东口',
    walk: 'JR 站台经联络改札至江之电站台步行约 2–3 分钟',
    facilities: '设电梯；东西口均设投币寄存柜及行李寄存处',
    transfer: '可在江之电售票机购买「江之电一日券（のりおりくん，约 800 円）」再进站',
    mapQuery: '鎌倉駅',
    transitQuery: '鎌倉'
  },
  hase: {
    id: 'hase',
    city: '镰仓 · 横滨',
    name: '长谷站',
    jp: '長谷駅',
    romaji: 'Hase',
    lines: '江之岛电铁（江之电）',
    exit: '单一检票口出站，直行即见往长谷寺与高德院（镰仓大佛）路标',
    walk: '步行约 5 分钟至长谷寺，约 7–10 分钟至镰仓大佛',
    facilities: '地面平层车站，设有无障碍坡道；站旁设少量投币寄存柜',
    transfer: '出站后先逛长谷寺与大佛，再回长谷站乘往藤泽方向江之电去镰仓高校前',
    mapQuery: '長谷駅 神奈川',
    transitQuery: '長谷(神奈川県)'
  },
  kamakurakokomae: {
    id: 'kamakurakokomae',
    city: '镰仓 · 横滨',
    name: '镰仓高校前站',
    jp: '鎌倉高校前駅',
    romaji: 'Kamakurakokomae',
    lines: '江之岛电铁（江之电）',
    exit: '单一海景站台出站，向东（镰仓方向）步行约 1 分钟至平交道路口',
    walk: '出站步行约 1–2 分钟至海岸平交道',
    facilities: '简易无人小站，平面出站；无行李寄存柜',
    transfer: '停留拍照请勿进入车道或阻挡通行；游览后乘往藤泽方向继续前往江之岛站',
    mapQuery: '鎌倉高校前駅',
    transitQuery: '鎌倉高校前'
  },
  enoshima: {
    id: 'enoshima',
    city: '镰仓 · 横滨',
    name: '江之岛站',
    jp: '江ノ島駅',
    romaji: 'Enoshima',
    lines: '江之岛电铁（江之电）',
    exit: '出站沿洲鼻通南行过江之岛弁天桥上岛看日落',
    walk: '步行约 15–20 分钟至江之岛入口与海边观景点',
    facilities: '平面出站；站旁设投币寄存柜',
    transfer: '返程东京可乘江之电至藤泽站转 JR 东海道线，或步行至片濑江之岛站乘小田急线往新宿',
    mapQuery: '江ノ島駅',
    transitQuery: '江ノ島'
  },
  kawaguchiko: {
    id: 'kawaguchiko',
    city: '河口湖 · 箱根',
    name: '河口湖站',
    jp: '河口湖駅',
    romaji: 'Kawaguchiko',
    lines: '富士急行线（JR 富士回游直通）/ 高速巴士总站',
    exit: '单一站前广场出口，出站即见周游巴士乘车处与高速巴士站台',
    walk: '出站即达周游红线巴士乘车点，换乘巴士往大石公园/河口浅间神社',
    facilities: '平面车站无障碍通行；站内及站旁设投币寄存柜与人工寄存服务',
    transfer: '到达后先确认返程高速巴士站台编号及末班车次，避免日落后错过回程',
    mapQuery: '河口湖駅',
    transitQuery: '河口湖'
  },
  yokohama: {
    id: 'yokohama',
    city: '镰仓 · 横滨',
    name: '横滨站',
    jp: '横浜駅',
    romaji: 'Yokohama',
    lines: 'JR 东海道线・横须贺线 / 东急东横线 / 港未来线',
    exit: '站内可顺指示换乘港未来线直达元町·中华街或港未来',
    walk: 'JR 与港未来线地下换乘步行约 5–8 分钟',
    facilities: '大型换乘枢纽，电梯与行李寄存柜均充足',
    transfer: '东急东横线与港未来线直通运行，从涩谷乘东横线可无需换乘直达元町·中华街站',
    mapQuery: '横浜駅',
    transitQuery: '横浜'
  },
  'motomachi-chukagai': {
    id: 'motomachi-chukagai',
    city: '镰仓 · 横滨',
    name: '元町·中华街站',
    jp: '元町・中華街駅',
    romaji: 'Motomachi-Chukagai',
    lines: '横滨高速铁道 港未来线',
    exit: '往中华街走 2 号或 3 号出口；往山下公园走 4 号出口（设电梯）',
    walk: '步行约 3–5 分钟至横滨中华街与山下公园',
    facilities: '设有电梯及投币寄存柜',
    transfer: '可沿山下公园步行至红砖仓库与港未来看夜景，再由港未来站或樱木町站返程',
    mapQuery: '元町・中華街駅',
    transitQuery: '元町・中華街'
  },
  'hakone-yumoto': {
    id: 'hakone-yumoto',
    city: '河口湖 · 箱根',
    name: '箱根汤本站',
    jp: '箱根湯本駅',
    romaji: 'Hakone-Yumoto',
    lines: '小田急箱根线（浪漫特快终点）/ 箱根登山电车 / 箱根登山巴士',
    exit: '换乘箱根登山电车可在同层跨站台无缝转乘；出站走检票口往温泉街与巴士站',
    walk: '出站步行约 5–15 分钟可达汤本温泉街多家日归温泉设施',
    facilities: '设电梯与站内投币寄存柜，亦提供行李托运服务',
    transfer: '浪漫特快下车后顺人流至 3/4 号站台换乘箱根登山电车前往强罗，持箱根周游券刷卡/出示即可',
    mapQuery: '箱根湯本駅',
    transitQuery: '箱根湯本'
  },
  gora: {
    id: 'gora',
    city: '河口湖 · 箱根',
    name: '强罗站',
    jp: '強羅駅',
    romaji: 'Gora',
    lines: '箱根登山电车 / 箱根登山缆车（Cable Car）',
    exit: '站内顺指示直接衔接登山缆车站台往早云山',
    walk: '登山电车至登山缆车同站换乘步行约 1–2 分钟',
    facilities: '车站设无障碍坡道与投币寄存柜',
    transfer: '乘箱根登山缆车至早云山站后，站内换乘箱根空中缆车（Ropeway）前往大涌谷',
    mapQuery: '強羅駅',
    transitQuery: '強羅'
  },
  owakudani: {
    id: 'owakudani',
    city: '河口湖 · 箱根',
    name: '大涌谷站',
    jp: '大涌谷駅',
    romaji: 'Owakudani',
    lines: '箱根空中缆车（Ropeway）',
    exit: '缆车站出站即达火山口观景广场与纪念品商店',
    walk: '出站步行约 2–5 分钟至观景台',
    facilities: '站舍配备电梯与少量寄存柜；冬季风大寒冷，注意防风保暖',
    transfer: '游览后回到大涌谷缆车站继续乘往桃源台方向的空中缆车（若因强风停运则改乘代行巴士）',
    mapQuery: '大涌谷駅',
    transitQuery: '大涌谷'
  },
  togendai: {
    id: 'togendai',
    city: '河口湖 · 箱根',
    name: '桃源台站',
    jp: '桃源台駅',
    romaji: 'Togendai',
    lines: '箱根空中缆车 / 箱根海贼观光船（桃源台港）',
    exit: '站舍与芦之湖桃源台港码头一体化连通，下楼即乘海贼船',
    walk: '缆车下车后站内步行约 2 分钟至海贼船登船口',
    facilities: '配备电梯、候船室及投币寄存柜',
    transfer: '持箱根周游券乘海贼船至元箱根港，再于港边巴士站乘箱根登山巴士返回箱根汤本',
    mapQuery: '桃源台駅',
    transitQuery: '桃源台'
  },
  'narita-airport': {
    id: 'narita-airport',
    city: '东京',
    name: '成田机场站（T1）',
    jp: '成田空港駅',
    romaji: 'Narita Airport Terminal 1',
    lines: 'JR 成田线（总武线快速直通 / N\'EX）/ 京成电铁（Skyliner）',
    exit: '注意区分「空港第2ビル（T2/T3）」与终点「成田空港（T1）」，CA930 在 T1 坐到终点站下车',
    walk: 'B1 车站出闸后乘电梯/扶梯直上 4F 国际出发大厅，约 5 分钟',
    facilities: '全航站楼大型电梯、行李推车与寄存服务完备',
    transfer: '国航 CA930 从成田机场 T1 出发，建议 12:00 前抵达并预留值机安检时间',
    mapQuery: '成田空港駅 第1ターミナル',
    transitQuery: '成田空港(鉄道)'
  }
};

const STATION_CITY_ORDER = ['大阪', '京都', '东京', '镰仓 · 横滨', '河口湖 · 箱根'];

const PRE_DEPARTURE_CHECKLIST = [
  { id: 'visa', text: '确认日本签证出签（预计 2026-12-23 前后）与护照原件' },
  { id: 'hotels', text: '核对大阪、京都、东京三段住宿确认单及京都 ＆zen. 扫码入住信息' },
  { id: 'flights', text: '核对 CA857（1/18 浦东 T2 → 关西 T1）与 CA930（1/26 成田 T1 → 浦东 T2）值机与 2×23kg 托运额' },
  { id: 'shinkansen', text: '提前预订 1/22 东海道新干线希望号（大件行李务必选「特大荷物スペースつき座席」）' },
  { id: 'day7-weather', text: '1/22 前后关注 1/24 天气预报；若晴天去河口湖，尽快预订新宿高速巴士或 JR 富士回游' },
  { id: 'hakone', text: '提前预订 1/25 小田急浪漫特快指定席并准备箱根周游券' },
  { id: 'onsen', text: '出发前确认 1/25 箱根汤本日归温泉具体设施与营业时间' },
  { id: 'ic-cash', text: '备妥交通 IC 卡（Suica / PASMO / ICOCA 或手机交通卡）与适量日元现金' },
  { id: 'network', text: '准备日本漫游流量 / eSIM，并提前加载离线行程页面' }
];

window.TRIP_DATA = {
  locale: { city: {}, shortTitle: {}, title: {} },
  hotels: HOTELS,
  stations: STATIONS,
  stationCityOrder: STATION_CITY_ORDER,
  checklist: PRE_DEPARTURE_CHECKLIST,
  days: [
    {
      id: 1, date: '01.18', weekday: '一', city: '大阪',
      title: '抵达大阪，向东启程', shortTitle: '关西机场 → 大阪', color: '#d95b43',
      lodging: '大阪 · Sanctuary Residence 難波日本橋',
      hotel: HOTELS.osaka,
      anchors: ['11:40 浦东 T2 起飞 (CA857)', '15:00 抵达关西 T1', '15:00 后入住（预计 17:00 抵店）'],
      summary: '乘 CA857 抵达关西机场，乘南海电铁至难波站步行约 10 分钟（或换乘堺筋线至惠美须町站步行约 5 分钟）前往 Sanctuary Residence 難波日本橋，预计 17:00 左右抵达入住，傍晚散步道顿堀与心斋桥。',
      transport: '飞机 · 南海电铁 / 地铁堺筋线 · 步行',
      stations: [
        { id: 'kix' },
        { id: 'namba' },
        { id: 'ebisucho' },
        { id: 'nippombashi' }
      ],
      stops: [
        {
          name: '上海浦东 → 大阪关西', jp: 'CA857 · KIX T1', time: '11:40 → 15:00',
          category: '中国国际航空 · A330', coords: [135.244, 34.432],
          description: '上海浦东 T2 起飞，大阪关西 T1 抵达（当地时间）。经济舱含餐；每人 2 件各 23 公斤免费托运行李。',
          toNext: {
            mode: 'rail',
            method: '南海电铁 / 换乘堺筋线',
            detail: '关西机场 → 南海难波站（步行约 10 分钟）或惠美须町站（步行约 5 分钟）→ Sanctuary Residence 難波日本橋',
            duration: '约 45–55 分钟 · 约 970–1,490 円（约价，以官方为准）· 预计 17:00 左右抵店',
            booking: {
              required: false,
              label: '空港急行无需订票 / Rapi:t 可选订',
              note: '南海空港急行刷 IC 卡即可；若乘全车指定席特急 Rapi:t 可提前网上或现场加购特急券。',
              links: [
                { label: '南海电铁官网', url: 'https://www.nankai.co.jp/' }
              ]
            }
          }
        },
        {
          name: '道顿堀与心斋桥', jp: '道頓堀 · 心斎橋', time: '傍晚',
          category: '大阪夜景', coords: [135.5013, 34.6687],
          description: '预计 17:00 左右抵达 Sanctuary Residence 難波日本橋（15:00 后可入住），放好行李后按体力在道顿堀运河、戎桥与心斋桥一带散步。'
        }
      ]
    },
    {
      id: 2, date: '01.19', weekday: '二', city: '大阪',
      title: '大阪城与梅田天际线', shortTitle: '大阪一日', color: '#bf4654',
      lodging: '大阪 · Sanctuary Residence 難波日本橋',
      hotel: HOTELS.osaka,
      anchors: ['上午 大阪城', '中午 黑门市场', '下午至傍晚 梅田蓝天大厦'],
      summary: '从难波/日本桥出发游览大阪城、黑门市场与梅田蓝天大厦，市内以堺筋线、御堂筋线、谷町线和步行为主。',
      transport: '地铁 · 步行',
      stations: [
        { id: 'tanimachi4', note: '大阪城公园最近地铁站' },
        { id: 'namba', lines: 'Osaka Metro 御堂筋线 / 千日前线' },
        { id: 'umeda', lines: 'Osaka Metro 御堂筋线' },
        { id: 'osaka-umeda', lines: '阪急电铁 · 梅田商圈衔接' }
      ],
      stops: [
        {
          name: '大阪城', jp: '大阪城公園', time: '上午',
          category: '历史与城市公园', coords: [135.5259, 34.6873],
          description: '从大阪城公园开始，按开放时间与体力参观天守阁及周边。由惠美须町/日本桥乘地铁前往谷町四丁目站（约 15–20 分钟，约 190–240 円，约价，以官方为准）。',
          toNext: {
            mode: 'rail',
            method: '谷町线 / 千日前线 · 步行',
            detail: '谷町四丁目站 → 日本桥站（换乘一次）→ 黑门市场',
            duration: '约 15–20 分钟 · 约 190–240 円（约价，以官方为准）'
          }
        },
        {
          name: '黑门市场', jp: '黒門市場', time: '中午',
          category: '市场街区', coords: [135.5075, 34.6654],
          description: '在黑门市场用餐与补给，注意店铺营业时间各异。',
          toNext: {
            mode: 'rail',
            method: '御堂筋线 + 步行',
            detail: '难波站 → 梅田站（约 10 分钟）→ 步行约 10–15 分钟至梅田蓝天大厦',
            duration: '共约 25 分钟 · 约 240 円（约价，以官方为准）'
          }
        },
        {
          name: '梅田蓝天大厦', jp: '梅田スカイビル', time: '下午至傍晚',
          category: '城市观景', coords: [135.4909, 34.7053],
          description: '前往梅田蓝天大厦看大阪城市景观，观景设施是否入场以官方为准。晚间乘御堂筋线/堺筋线返酒店（约 15 分钟，约 240 円，约价，以官方为准）。'
        }
      ]
    },
    {
      id: 3, date: '01.20', weekday: '三', city: '大阪 · 京都',
      title: '从大阪到东山石阶', shortTitle: '大阪 → 京都', color: '#b8743c',
      lodging: '京都 · ＆zen.京都祇園',
      hotel: HOTELS.kyoto,
      anchors: ['10:00 前大阪退房', '抵京都先寄存行李', '15:00 后 ＆zen. 扫码自助入住'],
      summary: '10:00 前退房，由难波/日本桥乘阪急京都线或京阪本线前往京都祇园四条，步行约 8 分钟至 ＆zen.京都祇園先寄存行李，下午游清水寺、二年坂三年坂、八坂神社与祇园。',
      transport: '阪急京都线 / 京阪本线 · 步行 · 市巴士',
      stations: [
        { id: 'osaka-umeda', lines: '阪急京都线' },
        { id: 'kyoto-kawaramachi' },
        { id: 'gion-shijo', exit: '7 号出口步行约 8 分钟至 ＆zen.京都祇園（大件行李留意 6 号口电梯）' },
        { id: 'kiyomizu-gojo' }
      ],
      stops: [
        {
          name: '大阪 → 京都', jp: '大阪梅田 → 京都河原町 / 京阪本線 → 祇園四条駅', time: '上午 · 10:00 前退房',
          category: '城际交通 · 先寄存行李', coords: [135.4983, 34.7024],
          description: '10:00 前从 Sanctuary Residence 難波日本橋退房。酒店位于难波/日本桥一带，建议乘阪急京都线（大阪梅田 → 京都河原町，约 45 分钟、约 410 円）或京阪本线至祇园四条站（7 号出口步行约 8 分钟至 ＆zen.京都祇園），先寄存行李再去清水寺；15:00 后可扫码自助入住。票价为约数，以官方为准。',
          toNext: {
            mode: 'walk',
            method: '步行 / 市巴士',
            detail: '＆zen.京都祇園（寄存行李）→ 清水寺',
            duration: '步行约 25 分钟或市巴士约 15 分钟 · 巴士约 230 円（约价，以官方为准）',
            booking: {
              required: false,
              label: '大阪 → 京都无需提前订票',
              note: '阪急京都线与京阪本线常规特急均无需预约，直接刷交通 IC 卡进站即可。',
              links: [
                { label: '阪急电铁官网', url: 'https://www.hankyu.co.jp/' },
                { label: '京阪电铁官网', url: 'https://www.keihan.co.jp/' }
              ]
            }
          }
        },
        {
          name: '清水寺与二年坂三年坂', jp: '清水寺 · 二年坂 · 三年坂', time: '下午',
          category: '东山街区', coords: [135.785, 34.9949],
          description: '沿清水寺、二年坂三年坂下行，留意石阶与人流。',
          toNext: { mode: 'walk', method: '步行', detail: '二年坂三年坂 → 八坂神社 → 祇园', duration: '步行约 15–20 分钟 · 街区漫步' }
        },
        {
          name: '八坂神社与祇园', jp: '八坂神社 · 祇園', time: '傍晚',
          category: '神社与街巷', coords: [135.7785, 35.0037],
          description: '从八坂神社进入祇园，遵守私人巷道与拍摄提示；步行即可返回 ＆zen.京都祇園（15:00 后扫码自助入住，客人登记已完成）。'
        }
      ]
    },
    {
      id: 4, date: '01.21', weekday: '四', city: '京都',
      title: '岚山的冬日留白', shortTitle: '京都 · 岚山', color: '#487e62',
      lodging: '京都 · ＆zen.京都祇園',
      hotel: HOTELS.kyoto,
      anchors: ['上午 河原町/京都站赴岚山', '下午 嵯峨岚山返京都站', '晚间 返回祇园住宿'],
      summary: '岚山、天龙寺与京都站 / 京都塔的一天。市内以阪急线、JR、市巴士和步行为主。',
      transport: '阪急岚山线 / JR 嵯峨野线 · 市巴士 · 步行',
      stations: [
        { id: 'kyoto-kawaramachi', transfer: '乘阪急京都线至桂站换乘阪急岚山线，全程约 20–25 分钟、约 240 円' },
        { id: 'arashiyama-hankyu' },
        { id: 'saga-arashiyama' },
        { id: 'kyoto' }
      ],
      stops: [
        {
          name: '京都 → 嵯峨岚山', jp: '京都河原町 → 嵐山 / 京都駅 → 嵯峨嵐山駅', time: '上午',
          category: '前往岚山', coords: [135.768, 35.0116],
          description: '可从祇园/河原町乘阪急岚山线前往岚山（约 20–25 分钟，约 240 円），或至京都站换乘 JR 嵯峨野线（约 15 分钟，约 240 円）。票价为约数，以官方为准。',
          toNext: { mode: 'walk', method: '步行', detail: '岚山站 / 嵯峨岚山站 → 天龙寺 → 竹林', duration: '步行约 10–15 分钟 · 景点间步行' }
        },
        {
          name: '天龙寺与竹林', jp: '天龍寺 · 竹林の小径', time: '上午至下午',
          category: '庭园与竹林', coords: [135.6738, 35.0159],
          description: '先游天龙寺，再沿竹林与渡月桥一带散步。',
          toNext: {
            mode: 'rail',
            method: 'JR 嵯峨野线 / 市巴士',
            detail: '嵯峨岚山站 → 京都站（JR 约 15–20 分钟，约 240 円；市巴士约 45 分钟，约 230 円）',
            duration: '约 15–20 分钟 · 约 240 円（约价，以官方为准）'
          }
        },
        {
          name: '京都站与京都塔', jp: '京都駅 · 京都タワー', time: '傍晚',
          category: '城市景观', coords: [135.7588, 34.9858],
          description: '回到京都站周边用餐，可按天气与体力安排京都塔，晚间乘 JR 经东福寺转京阪或市巴士返回祇园住宿（约 15–25 分钟，约 230–310 円，约价，以官方为准）。'
        }
      ]
    },
    {
      id: 5, date: '01.22', weekday: '五', city: '京都 → 东京',
      title: '新干线向东，下北泽与涩谷', shortTitle: '京都 → 东京', color: '#c9432b',
      lodging: '东京 · SkyHotel Kikukawa',
      hotel: HOTELS.tokyo,
      anchors: ['11:00 前京都退房', '东海道新干线赴东京', '16:00 后菊川 302 号房入住'],
      summary: '11:00 前退房，由祇园四条乘京阪至东福寺换乘 JR 到京都站，乘东海道新干线希望号赴东京，入住菊川站 SkyHotel Kikukawa，下午下北泽《孤独摇滚》巡礼，夜游涩谷。',
      transport: '京阪本线 · JR · 东海道新干线 Nozomi · 都营新宿线 / 小田急线 / 京王井之头线',
      stations: [
        { id: 'gion-shijo', transfer: '乘京阪本线往大阪方向 2 站至东福寺站换乘 JR' },
        { id: 'tofukuji' },
        { id: 'kyoto', lines: '东海道新干线 / JR 奈良线' },
        { id: 'tokyo', lines: '东海道新干线 / JR 总武线快速' },
        { id: 'kinshicho', lines: 'JR 总武线快速 / 换乘赴菊川' },
        { id: 'kikukawa', exit: '带行李走带电梯的 A3 出口；轻装走 A1 出口步行约 2 分钟' },
        { id: 'shimokitazawa' },
        { id: 'shibuya' }
      ],
      stops: [
        {
          name: '京都 → 东京', jp: '祇園四条 → 京都駅 · 東海道新幹線 のぞみ → 菊川駅', time: '上午 · 11:00 前退房',
          category: '城际交通 · 前往酒店', coords: [135.7588, 34.9858],
          description: '11:00 前从 ＆zen.京都祇園退房，祇园四条站乘京阪本线至东福寺换乘 JR 至京都站，再乘东海道新干线希望号（约 2 小时 15 分钟，指定席约 14,170 円；行李多时预订特大荷物スペースつき座席）。抵东京站后乘 JR 总武线至锦系町 / 浅草桥换乘，或乘都营新宿线至菊川站（带行李走带电梯的 A3 出口；A1 出口步行约 2 分钟即达 SkyHotel Kikukawa 302 号房，16:00 后入住）。价格为约数，以官方为准。',
          toNext: {
            mode: 'rail',
            method: 'JR 总武线 / 都营新宿线 → 小田急线',
            detail: '东京站 → 菊川站（SkyHotel Kikukawa）→ 下北泽',
            duration: '抵店安顿后往返下北泽单程约 35–45 分钟',
            booking: {
              required: true,
              label: '建议提前订票 · 大件行李须订特大荷物席',
              note: '东海道新干线携带三边之和 160–250cm 大件行李须提前在 SmartEX 预订「特大荷物スペースつき座席」（免费但需预约）。',
              links: [
                { label: 'SmartEX 官方订票', url: 'https://smart-ex.jp/' }
              ]
            }
          }
        },
        {
          name: '下北泽巡礼', jp: '下北沢 · SHELTER 周边', time: '下午',
          category: '唯一二次元巡礼', coords: [139.6682, 35.6615],
          description: '以《孤独摇滚》相关街区与 SHELTER 外观为主，尊重居民、店铺与演出场地，不阻塞通道。',
          toNext: { mode: 'rail', method: '京王井之头线', detail: '下北泽站 → 涩谷站', duration: '约 5–10 分钟 · 约 140 円（约价，以官方为准）' }
        },
        {
          name: '涩谷', jp: '渋谷', time: '傍晚',
          category: '东京夜景', coords: [139.7016, 35.6595],
          description: '在涩谷十字路口及周边用餐、散步，晚间乘地铁返回菊川站。'
        }
      ]
    },
    {
      id: 6, date: '01.23', weekday: '六', city: '镰仓',
      title: '江之电与冬海', shortTitle: '镰仓一日', color: '#356f84',
      lodging: '东京 · SkyHotel Kikukawa',
      hotel: HOTELS.tokyo,
      anchors: ['上午 菊川出发赴镰仓', '中午 长谷寺与镰仓大佛', '下午至日落 镰仓高校前与江之岛'],
      summary: '从菊川站出发前往镰仓，游览镰仓大佛、长谷寺、镰仓高校前与江之岛看日落。往返换乘 JR 横须贺线，市内乘江之电。',
      transport: '都营新宿线 · JR 横须贺线 · 江之电 · 步行',
      stations: [
        { id: 'kikukawa' },
        { id: 'tokyo', lines: 'JR 横须贺线（与品川站二选一换乘）' },
        { id: 'shinagawa', lines: 'JR 横须贺线（与东京站二选一换乘）' },
        { id: 'kamakura' },
        { id: 'hase' },
        { id: 'kamakurakokomae' },
        { id: 'enoshima' }
      ],
      stops: [
        {
          name: '菊川 → 镰仓', jp: '都営新宿線 → JR 横須賀線', time: '上午',
          category: '往返交通', coords: [139.7671, 35.6812],
          description: '从菊川站出发（都营新宿线直达新宿，或经锦系町 / 东京站 / 品川站换乘 JR 横须贺线），东京 / 品川 → 镰仓站约 1 小时，约 950 円。价格为约数，以官方为准。',
          toNext: {
            mode: 'rail',
            method: '江之电',
            detail: '镰仓站 → 长谷站',
            duration: '约 5 分钟 · 单程约 200 円或使用江之电一日券（约价，以官方为准）',
            booking: {
              required: false,
              label: '无需提前订票',
              note: 'JR 横须贺线普通列车刷 IC 卡直乘；江之电一日券（约 800 円）在镰仓站江之电售票机现场购买即可。',
              links: [
                { label: 'JR 东日本官网', url: 'https://www.jreast.co.jp/' },
                { label: '江之电官网', url: 'https://www.enoden.co.jp/' }
              ]
            }
          }
        },
        {
          name: '镰仓大佛与长谷寺', jp: '鎌倉大仏 · 長谷寺', time: '上午至中午',
          category: '寺院与海岸', coords: [139.535, 35.3169],
          description: '在长谷站下车，步行游览镰仓大佛与长谷寺。',
          toNext: { mode: 'rail', method: '江之电一日券', detail: '长谷站 → 镰仓高校前站 → 江之岛站', duration: '电车各段约 5–10 分钟 · 一日券约 800 円（约价，以官方为准）' }
        },
        {
          name: '镰仓高校前与江之岛', jp: '鎌倉高校前 · 江ノ島', time: '下午至日落',
          category: '海岸与电车', coords: [139.4837, 35.3067],
          description: '在镰仓高校前站短暂停留，继续到江之岛看冬日日落。江之电一日券约 800 円，以官方为准。'
        }
      ]
    },
    {
      id: 7, date: '01.24', weekday: '日', city: '河口湖 / 横滨',
      title: '天气决定的远眺或海港', shortTitle: '河口湖 / 横滨', color: '#6c5e91',
      lodging: '东京 · SkyHotel Kikukawa',
      hotel: HOTELS.tokyo,
      anchors: ['行前 2 天看天气定方案', '晴天：早班巴士/富士回游赴河口湖', '阴天：改游横滨中华街与港未来'],
      summary: '从菊川站出发，都营新宿线直达新宿。出发前两天看天气预报决定：晴天去河口湖看富士山，阴天改横滨。',
      transport: '都营新宿线 · 高速巴士 / JR 富士回游 · JR / 东急东横线 · 步行',
      stations: [
        { id: 'kikukawa', tag: '晴天/通用' },
        { id: 'shinjuku', lines: '高速巴士西口·Busta新宿 / JR 富士回游', tag: '晴天' },
        { id: 'kawaguchiko', tag: '晴天' },
        { id: 'tokyo', lines: 'JR 东海道线 / 横须贺线（阴天赴横滨）', tag: '阴天方案' },
        { id: 'yokohama', tag: '阴天方案' },
        { id: 'motomachi-chukagai', tag: '阴天方案' }
      ],
      stops: [
        {
          name: '方案 A · 河口湖', jp: '河口湖 · 大石公園 · 河口浅間神社', time: '晴天',
          category: '富士山远眺', coords: [138.7607, 35.4997],
          description: '从菊川站乘都营新宿线直达新宿，再乘新宿站西口高速巴士 → 河口湖站（约 1 小时 45 分钟，约 2,200 円）或 JR 富士回游（约 2 小时）。赶早班，巴士建议提前网上订票，周日班次易满。价格为约数，以官方为准。',
          toNext: {
            mode: 'bus',
            method: '都营新宿线 → 高速巴士 / JR 富士回游',
            detail: '菊川站 → 新宿站 → 河口湖站',
            duration: '约 1 小时 45 分钟（巴士约 2,200 円）/ 约 2 小时（富士回游）· 约价，以官方为准',
            booking: {
              required: true,
              label: '强烈建议提前订票（周日极易满座）',
              note: '新宿往返河口湖高速巴士及 JR 富士回游均为全车指定席，确定晴天后尽早锁定往返座位。',
              links: [
                { label: 'Highwaybus 高速巴士订票', url: 'https://www.highwaybus.com/' },
                { label: 'JR-EAST 富士回游订票', url: 'https://www.eki-net.com/en/jreast-train-reservation/' }
              ]
            }
          }
        },
        {
          name: '方案 B · 横滨', jp: '横浜中華街 · 山下公園 · みなとみらい', time: '阴天',
          category: '港未来夜景', coords: [139.6503, 35.4437],
          description: '从菊川站出发，可经都营新宿线直达新宿转乘，或换乘 JR 东海道线 / 横须贺线（东京 → 横滨约 30 分钟，约 490 円）及东急东横线（涩谷 → 横滨约 35 分钟），无需提前订票。中华街在元町·中华街站。价格为约数，以官方为准。'
        }
      ]
    },
    {
      id: 8, date: '01.25', weekday: '一', city: '箱根',
      title: '芦之湖与箱根汤本温泉', shortTitle: '箱根一日', color: '#8f623d',
      lodging: '东京 · SkyHotel Kikukawa',
      hotel: HOTELS.tokyo,
      anchors: ['上午 菊川 → 新宿乘浪漫特快', '白天 大涌谷与芦之湖环线', '傍晚 箱根汤本日归温泉后返东京'],
      summary: '从菊川站乘都营新宿线直达新宿，换乘小田急浪漫特快往返箱根，游览大涌谷、芦之湖，傍晚在汤本泡日归温泉后回东京。',
      transport: '都营新宿线 · 小田急浪漫特快 · 箱根周游券 · 步行',
      stations: [
        { id: 'kikukawa' },
        { id: 'shinjuku', lines: '小田急浪漫特快（西口/南口小田急检票口）' },
        { id: 'hakone-yumoto' },
        { id: 'gora' },
        { id: 'owakudani' },
        { id: 'togendai' }
      ],
      stops: [
        {
          name: '菊川 → 新宿 → 箱根汤本', jp: '都営新宿線 → 小田急ロマンスカー', time: '上午',
          category: '往返交通', coords: [139.7005, 35.6906],
          description: '从菊川站乘都营新宿线直达新宿，换乘小田急浪漫特快（新宿 → 箱根汤本约 85 分钟）。推荐箱根周游券，新宿出发 2 日券约 6,100 円，价格为约数，以官方为准。',
          toNext: {
            mode: 'rail',
            method: '登山电车 → 缆车 → 空中缆车',
            detail: '箱根汤本站 → 强罗站 → 大涌谷站 → 桃源台站',
            duration: '按箱根周游券环线串联（各段约 15–40 分钟）',
            booking: {
              required: true,
              label: '浪漫特快需提前订座 · 周游券可在线购',
              note: '小田急浪漫特快全车指定席，需在周游券之外另购特急券；箱根周游券可在 EMot 购买电子票。',
              links: [
                { label: 'EMot 箱根周游券 / 特急券', url: 'https://www.emot-tickets.jp/' },
                { label: '小田急浪漫特快预约', url: 'https://www.romancecar.jp/' }
              ]
            }
          }
        },
        {
          name: '大涌谷与芦之湖', jp: '大涌谷 · 芦ノ湖海賊船', time: '白天',
          category: '山岳与湖景', coords: [139.0256, 35.2415],
          description: '经缆车到大涌谷，再到桃源台乘空中缆车与芦之湖海贼船，元箱根港乘巴士回汤本。',
          toNext: { mode: 'bus', method: '箱根登山巴士', detail: '元箱根港 → 箱根汤本站', duration: '约 35–45 分钟 · 周游券涵盖' }
        },
        {
          name: '箱根汤本日归温泉', jp: '箱根湯本', time: '傍晚',
          category: '温泉', coords: [139.1015, 35.2325],
          description: '在汤本选择日归温泉放松后返回东京（新宿乘都营新宿线直达菊川站），具体温泉设施待出发前确认。'
        }
      ]
    },
    {
      id: 9, date: '01.26', weekday: '二', city: '东京 → 成田',
      title: '从东京返航', shortTitle: '成田机场 → 上海', color: '#526d7a',
      lodging: '返程',
      anchors: ['10:00 前东京退房（A3 电梯出口）', '12:00 前抵达成田 T1', '15:00 起飞 (CA930) → 17:35 抵浦东 T2'],
      summary: '10:00 前从 SkyHotel Kikukawa 退房，由菊川站前往成田机场。CA930 15:00 起飞，建议 12:00 前抵达机场。',
      transport: '都营新宿线 / JR 总武线快速 / 京成 Skyliner · 飞机',
      stations: [
        { id: 'kikukawa', exit: '务必走带电梯的 A3 出口携行李进站' },
        { id: 'iwamotocho' },
        { id: 'kinshicho', lines: 'JR 总武线快速（直达成田机场站）' },
        { id: 'narita-airport' }
      ],
      stops: [
        {
          name: '菊川 → 成田机场', jp: '都営新宿線 / JR 総武線快速 → 成田空港', time: '10:00 前退房 · 12:00 前抵达',
          category: '机场交通', coords: [139.7671, 35.6812],
          description: '10:00 前从 SkyHotel Kikukawa（302 号房）退房，带行李走菊川站带电梯的 A3 出口。可乘都营新宿线至岩本町换乘前往，或前往锦系町乘 JR 总武线快速直达成田机场（约 70–80 分钟，约 1,410 円；亦可参考 NEX 约 3,070 円 / 京成 Skyliner 约 2,570 円）。建议 12:00 前抵达成田机场。价格为约数，以官方为准。',
          toNext: {
            mode: 'flight',
            method: 'JR 总武线快速 → 中国国际航空 CA930',
            detail: '锦系町 → 成田机场 T1（约 70–80 分钟 · 约 1,410 円，约价，以官方为准）· 航班 15:00 → 17:35',
            duration: 'JR 约 70–80 分钟 · 约 1,410 円（约价，以官方为准）',
            booking: {
              required: false,
              label: 'JR 总武线快速无需订票 / Skyliner・N\'EX 需划座',
              note: '锦系町乘 JR 总武线快速普通车厢刷 IC 卡直乘（上车前确认终点为「成田空港」）；若改乘京成 Skyliner 或 N\'EX 建议提前购特急券。',
              links: [
                { label: 'JR 东日本官网', url: 'https://www.jreast.co.jp/' },
                { label: '京成 Skyliner 官网', url: 'https://www.keisei.co.jp/keisei/tetudou/skyliner/cn/' }
              ]
            }
          }
        },
        {
          name: '东京成田 → 上海浦东', jp: 'CA930 · NRT T1 → PVG T2', time: '15:00 → 17:35',
          category: '返程航班', coords: [140.3929, 35.7767],
          description: '经济舱含餐；每人 2 件各 23 公斤免费托运行李。飞行约 3 小时 35 分钟。'
        }
      ]
    }
  ]
};
