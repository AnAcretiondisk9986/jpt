const HOTELS = {
  osaka: {
    name: 'Sanctuary Residence 難波日本橋',
    nights: '01.18–01.20 · 2晚',
    address: '〒556-0004 大阪市浪速区日本橋西2-6-8',
    access: '惠美须町站步行约 5 分钟 · 南海难波站步行约 10 分钟',
    policy: '15:00 后入住 · 1/20 10:00 前退房'
  },
  kyoto: {
    name: '＆zen.京都祇園',
    nights: '01.20–01.22 · 2晚',
    address: '京都市東山区新門前通大和大路東入三丁目梅本町250',
    access: '祇园四条站 7 号出口步行约 8 分钟',
    policy: '15:00 后自助入住（登记已完成·扫码入住）· 1/22 11:00 前退房 · 可寄存行李'
  },
  tokyo: {
    name: 'SkyHotel Kikukawa · 302号房',
    nights: '01.22–01.26 · 4晚',
    address: '〒130-0024 東京都墨田区菊川2-9-11',
    access: '都营新宿线菊川站 A1 出口步行约 2 分钟（行李走带电梯的 A3 出口）',
    policy: '16:00 后入住 · 1/26 10:00 前退房'
  }
};

window.TRIP_DATA = {
  locale: { city: {}, shortTitle: {}, title: {} },
  hotels: HOTELS,
  days: [
    {
      id: 1, date: '01.18', weekday: '一', city: '大阪',
      title: '抵达大阪，向东启程', shortTitle: '关西机场 → 大阪', color: '#d95b43',
      lodging: '大阪 · Sanctuary Residence 難波日本橋',
      hotel: HOTELS.osaka,
      summary: '乘 CA857 抵达关西机场，乘南海电铁至难波站步行约 10 分钟（或换乘堺筋线至惠美须町站步行约 5 分钟）前往 Sanctuary Residence 難波日本橋，预计 17:00 左右抵达入住，傍晚散步道顿堀与心斋桥。',
      transport: '飞机 · 南海电铁 / 地铁堺筋线 · 步行',
      stops: [
        {
          name: '上海浦东 → 大阪关西', jp: 'CA857 · KIX T1', time: '11:40 → 15:00',
          category: '中国国际航空 · A330', coords: [135.244, 34.432],
          description: '上海浦东 T2 起飞，大阪关西 T1 抵达（当地时间）。经济舱含餐；每人 2 件各 23 公斤免费托运行李。',
          toNext: {
            mode: 'rail',
            method: '南海电铁 / 换乘堺筋线',
            detail: '关西机场 → 南海难波站（步行约 10 分钟）或惠美须町站（步行约 5 分钟）→ Sanctuary Residence 難波日本橋',
            duration: '预计 17:00 左右抵达入住 · 约 970–1,490 円'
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
      summary: '从难波/日本桥出发游览大阪城、黑门市场与梅田蓝天大厦，市内以堺筋线、御堂筋线、谷町线和步行为主。',
      transport: '地铁 · 步行',
      stops: [
        {
          name: '大阪城', jp: '大阪城公園', time: '上午',
          category: '历史与城市公园', coords: [135.5259, 34.6873],
          description: '从大阪城公园开始，按开放时间与体力参观天守阁及周边。',
          toNext: { mode: 'rail', method: '谷町线 / 步行', detail: '大阪城 → 黑门市场', duration: '市内移动' }
        },
        {
          name: '黑门市场', jp: '黒門市場', time: '中午',
          category: '市场街区', coords: [135.5075, 34.6654],
          description: '在黑门市场用餐与补给，注意店铺营业时间各异。',
          toNext: { mode: 'rail', method: '御堂筋线', detail: '难波 → 梅田', duration: '市内移动' }
        },
        {
          name: '梅田蓝天大厦', jp: '梅田スカイビル', time: '下午至傍晚',
          category: '城市观景', coords: [135.4909, 34.7053],
          description: '前往梅田蓝天大厦看大阪城市景观，观景设施是否入场以官方为准。'
        }
      ]
    },
    {
      id: 3, date: '01.20', weekday: '三', city: '大阪 · 京都',
      title: '从大阪到东山石阶', shortTitle: '大阪 → 京都', color: '#b8743c',
      lodging: '京都 · ＆zen.京都祇園',
      hotel: HOTELS.kyoto,
      summary: '10:00 前退房，由难波/日本桥乘阪急京都线或京阪本线前往京都祇园四条，步行约 8 分钟至 ＆zen.京都祇園先寄存行李，下午游清水寺、二年坂三年坂、八坂神社与祇园。',
      transport: '阪急京都线 / 京阪本线 · 步行 · 市巴士',
      stops: [
        {
          name: '大阪 → 京都', jp: '大阪梅田 → 京都河原町 / 京阪本線 → 祇園四条駅', time: '上午',
          category: '城际交通 · 先寄存行李', coords: [135.4983, 34.7024],
          description: '10:00 前从 Sanctuary Residence 難波日本橋退房。酒店位于难波/日本桥一带，建议乘阪急京都线（大阪梅田 → 京都河原町，约 45 分钟、约 410 円）或京阪本线至祇园四条站（7 号出口步行约 8 分钟至 ＆zen.京都祇園），先寄存行李再去清水寺；15:00 后可扫码自助入住。票价为约数，以官方为准。',
          toNext: { mode: 'walk', method: '步行 / 市巴士', detail: '＆zen.京都祇園（寄存行李）→ 清水寺', duration: '东山街区衔接' }
        },
        {
          name: '清水寺与二年坂三年坂', jp: '清水寺 · 二年坂 · 三年坂', time: '下午',
          category: '东山街区', coords: [135.785, 34.9949],
          description: '沿清水寺、二年坂三年坂下行，留意石阶与人流。',
          toNext: { mode: 'walk', method: '步行', detail: '二年坂三年坂 → 八坂神社 → 祇园', duration: '街区漫步' }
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
      summary: '岚山、天龙寺与京都站 / 京都塔的一天。市内以阪急线、JR、市巴士和步行为主。',
      transport: '阪急岚山线 / JR 嵯峨野线 · 市巴士 · 步行',
      stops: [
        {
          name: '京都 → 嵯峨岚山', jp: '京都河原町 → 嵐山 / 京都駅 → 嵯峨嵐山駅', time: '上午',
          category: '前往岚山', coords: [135.768, 35.0116],
          description: '可从祇园/河原町乘阪急岚山线前往岚山，或至京都站换乘 JR 嵯峨野线（约 15 分钟，约 240 円）。票价为约数，以官方为准。',
          toNext: { mode: 'walk', method: '步行', detail: '岚山站 / 嵯峨岚山站 → 天龙寺 → 竹林', duration: '景点间步行' }
        },
        {
          name: '天龙寺与竹林', jp: '天龍寺 · 竹林の小径', time: '上午至下午',
          category: '庭园与竹林', coords: [135.6738, 35.0159],
          description: '先游天龙寺，再沿竹林与渡月桥一带散步。',
          toNext: { mode: 'rail', method: 'JR / 市巴士', detail: '岚山 → 京都站', duration: '下午返回市区' }
        },
        {
          name: '京都站与京都塔', jp: '京都駅 · 京都タワー', time: '傍晚',
          category: '城市景观', coords: [135.7588, 34.9858],
          description: '回到京都站周边用餐，可按天气与体力安排京都塔，晚间返回祇园住宿。'
        }
      ]
    },
    {
      id: 5, date: '01.22', weekday: '五', city: '京都 → 东京',
      title: '新干线向东，下北泽与涩谷', shortTitle: '京都 → 东京', color: '#c9432b',
      lodging: '东京 · SkyHotel Kikukawa',
      hotel: HOTELS.tokyo,
      summary: '11:00 前退房，由祇园四条乘京阪至东福寺换乘 JR 到京都站，乘东海道新干线希望号赴东京，入住菊川站 SkyHotel Kikukawa，下午下北泽《孤独摇滚》巡礼，夜游涩谷。',
      transport: '京阪本线 · JR · 东海道新干线 Nozomi · 都营新宿线 / 小田急线 / 京王井之头线',
      stops: [
        {
          name: '京都 → 东京', jp: '祇園四条 → 京都駅 · 東海道新幹線 のぞみ → 菊川駅', time: '上午',
          category: '城际交通 · 前往酒店', coords: [135.7588, 34.9858],
          description: '11:00 前从 ＆zen.京都祇園退房，祇园四条站乘京阪本线至东福寺换乘 JR 至京都站，再乘东海道新干线希望号（约 2 小时 15 分钟，指定席约 14,170 円；行李多时预订特大荷物スペースつき座席）。抵东京站后乘 JR 总武线至锦系町 / 浅草桥换乘，或乘都营新宿线至菊川站（带行李走带电梯的 A3 出口；A1 出口步行约 2 分钟即达 SkyHotel Kikukawa 302 号房，16:00 后入住）。价格为约数，以官方为准。',
          toNext: { mode: 'rail', method: 'JR 总武线 / 都营新宿线 → 小田急线', detail: '东京站 → 菊川站（SkyHotel Kikukawa）→ 下北泽', duration: '抵店安顿后前往下北泽' }
        },
        {
          name: '下北泽巡礼', jp: '下北沢 · SHELTER 周边', time: '下午',
          category: '唯一二次元巡礼', coords: [139.6682, 35.6615],
          description: '以《孤独摇滚》相关街区与 SHELTER 外观为主，尊重居民、店铺与演出场地，不阻塞通道。',
          toNext: { mode: 'rail', method: '京王井之头线', detail: '下北泽 → 涩谷', duration: '约 10 分钟' }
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
      summary: '从菊川站出发前往镰仓，游览镰仓大佛、长谷寺、镰仓高校前与江之岛看日落。往返换乘 JR 横须贺线，市内乘江之电。',
      transport: '都营新宿线 · JR 横须贺线 · 江之电 · 步行',
      stops: [
        {
          name: '菊川 → 镰仓', jp: '都営新宿線 → JR 横須賀線', time: '上午',
          category: '往返交通', coords: [139.7671, 35.6812],
          description: '从菊川站出发（都营新宿线直达新宿，或经锦系町 / 东京站 / 品川站换乘 JR 横须贺线），东京 / 品川 → 镰仓站约 1 小时，约 950 円。价格为约数，以官方为准。',
          toNext: { mode: 'rail', method: '江之电', detail: '镰仓站 → 长谷站', duration: '市内移动' }
        },
        {
          name: '镰仓大佛与长谷寺', jp: '鎌倉大仏 · 長谷寺', time: '上午至中午',
          category: '寺院与海岸', coords: [139.535, 35.3169],
          description: '在长谷站下车，步行游览镰仓大佛与长谷寺。',
          toNext: { mode: 'rail', method: '江之电一日券', detail: '长谷 → 镰仓高校前 → 江之岛', duration: '一日券约 800 円' }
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
      summary: '从菊川站出发，都营新宿线直达新宿。出发前两天看天气预报决定：晴天去河口湖看富士山，阴天改横滨。',
      transport: '都营新宿线 · 高速巴士 / JR 富士回游 · JR / 东急东横线 · 步行',
      stops: [
        {
          name: '方案 A · 河口湖', jp: '河口湖 · 大石公園 · 河口浅間神社', time: '晴天',
          category: '富士山远眺', coords: [138.7607, 35.4997],
          description: '从菊川站乘都营新宿线直达新宿，再乘新宿站西口高速巴士 → 河口湖站（约 1 小时 45 分钟，约 2,200 円）或 JR 富士回游（约 2 小时）。赶早班，巴士建议提前网上订票，周日班次易满。价格为约数，以官方为准。',
          toNext: { mode: 'bus', method: '都营新宿线 → 高速巴士 / JR 富士回游', detail: '菊川 → 新宿 → 河口湖', duration: '约 1 小时 45 分钟 / 约 2 小时' }
        },
        {
          name: '方案 B · 横滨', jp: '横浜中華街 · 山下公園 · みなとみらい', time: '阴天',
          category: '港未来夜景', coords: [139.6503, 35.4437],
          description: '从菊川站出发，可经都营新宿线直达新宿转乘，或换乘 JR 东海道线 / 横须贺线（东京 → 横滨约 30 分钟，约 490 円）及东急东横线（涩谷 → 横滨约 35 分钟）。中华街在元町·中华街站。价格为约数，以官方为准。'
        }
      ]
    },
    {
      id: 8, date: '01.25', weekday: '一', city: '箱根',
      title: '芦之湖与箱根汤本温泉', shortTitle: '箱根一日', color: '#8f623d',
      lodging: '东京 · SkyHotel Kikukawa',
      hotel: HOTELS.tokyo,
      summary: '从菊川站乘都营新宿线直达新宿，换乘小田急浪漫特快往返箱根，游览大涌谷、芦之湖，傍晚在汤本泡日归温泉后回东京。',
      transport: '都营新宿线 · 小田急浪漫特快 · 箱根周游券 · 步行',
      stops: [
        {
          name: '菊川 → 新宿 → 箱根汤本', jp: '都営新宿線 → 小田急ロマンスカー', time: '上午',
          category: '往返交通', coords: [139.7005, 35.6906],
          description: '从菊川站乘都营新宿线直达新宿，换乘小田急浪漫特快（新宿 → 箱根汤本约 85 分钟）。推荐箱根周游券，新宿出发 2 日券约 6,100 円，价格为约数，以官方为准。',
          toNext: { mode: 'rail', method: '登山电车 → 缆车 → 空中缆车', detail: '箱根汤本 → 强罗 → 大涌谷 → 桃源台', duration: '按周游券路线' }
        },
        {
          name: '大涌谷与芦之湖', jp: '大涌谷 · 芦ノ湖海賊船', time: '白天',
          category: '山岳与湖景', coords: [139.0256, 35.2415],
          description: '经缆车到大涌谷，再到桃源台乘空中缆车与芦之湖海贼船，元箱根港乘巴士回汤本。',
          toNext: { mode: 'bus', method: '箱根登山巴士', detail: '元箱根港 → 箱根汤本', duration: '傍晚返回' }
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
      summary: '10:00 前从 SkyHotel Kikukawa 退房，由菊川站前往成田机场。CA930 15:00 起飞，建议 12:00 前抵达机场。',
      transport: '都营新宿线 / JR 总武线快速 / 京成 Skyliner · 飞机',
      stops: [
        {
          name: '菊川 → 成田机场', jp: '都営新宿線 / JR 総武線快速 → 成田空港', time: '10:00 前退房 · 12:00 前抵达',
          category: '机场交通', coords: [139.7671, 35.6812],
          description: '10:00 前从 SkyHotel Kikukawa（302 号房）退房，带行李走菊川站带电梯的 A3 出口。可乘都营新宿线至岩本町换乘前往，或前往锦系町乘 JR 总武线快速直达成田机场（亦可参考 NEX 约 3,070 円 / 京成 Skyliner 约 2,570 円）。建议 12:00 前抵达成田机场。价格为约数，以官方为准。',
          toNext: { mode: 'flight', method: '中国国际航空 CA930', detail: '东京成田 T1 → 上海浦东 T2', duration: '15:00 → 17:35 · A350-900' }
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
