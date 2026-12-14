const tripDays = window.TRIP_DATA.days;
const locale = window.TRIP_DATA.locale || {};

const dayTabs = document.querySelector("#day-tabs");
const journeyApp = document.querySelector("#journey-app");
const itineraryContent = document.querySelector("#itinerary-content");
const itineraryPanel = document.querySelector("#itinerary-panel");
const itineraryToggle = document.querySelector("#itinerary-toggle");
const itineraryClose = document.querySelector("#itinerary-close");
const notesDialog = document.querySelector("#notes-dialog");
const atlasLegend = document.querySelector("#atlas-legend");
const atlasLegendToggle = document.querySelector("#atlas-legend-toggle");
const atlasLegendBody = document.querySelector("#atlas-legend-body");

const stopNoteCard = document.querySelector("#stop-note-card");
const stopNoteKicker = document.querySelector("#stop-note-kicker");
const stopNoteTitle = document.querySelector("#stop-note-title");
const stopNoteSub = document.querySelector("#stop-note-sub");
const stopNoteDesc = document.querySelector("#stop-note-desc");
const stopNoteCounter = document.querySelector("#stop-note-counter");
const stopNotePrev = document.querySelector("#stop-note-prev");
const stopNoteNext = document.querySelector("#stop-note-next");
const stopNoteClose = document.querySelector("#stop-note-close");

let selectedDay = "all";
let activeStopRef = null; // { dayId, stopIndex }
let map = null;
let mapReady = false;
let appEntered = false;
let mapTileMode = "online";
const markers = [];

const modeIcons = { rail: "train", walk: "walk", flight: "plane", bus: "bus" };

/* Concise, uncluttered map caption labels for representative trip stops */
const STOP_SHORT_LABELS = {
  "1-0": "関西空港",
  "1-1": "道頓堀・心斎橋",
  "2-0": "大阪城",
  "2-1": "黒門市場",
  "2-2": "梅田スカイビル",
  "3-0": "大阪駅",
  "3-1": "清水寺・二年坂",
  "3-2": "八坂神社・祇園",
  "4-0": "京都中心",
  "4-1": "嵐山・天龍寺",
  "4-2": "京都駅・京都タワー",
  "5-0": "京都発・新幹線",
  "5-1": "下北沢",
  "5-2": "渋谷",
  "6-0": "東京駅",
  "6-1": "鎌倉大仏・長谷寺",
  "6-2": "鎌倉高校前・江ノ島",
  "7-0": "河口湖",
  "7-1": "横浜みなとみらい",
  "8-0": "新宿駅",
  "8-1": "大涌谷・芦ノ湖",
  "8-2": "箱根湯本温泉",
  "9-0": "東京発・空港線",
  "9-1": "成田空港"
};

/* Concise overview anchor labels (1 per geographic cluster for uncluttered overview) */
const OVERVIEW_CLUSTER_LABELS = {
  "1-0": "関西空港",
  "2-0": "大阪",
  "3-1": "京都",
  "5-2": "東京・渋谷",
  "6-2": "鎌倉・江ノ島",
  "7-0": "河口湖",
  "8-1": "箱根",
  "9-1": "成田空港"
};

/* Priority rank for overview stop labels (lower = shown first when space is limited) */
const OVERVIEW_LABEL_PRIORITY = {
  "1-0": 2,
  "2-0": 1,
  "3-1": 1,
  "5-2": 1,
  "6-2": 2,
  "7-0": 2,
  "8-1": 2,
  "9-1": 1
};

/* Color-stratified geographic journey zones */
const JOURNEY_ZONES = [
  {
    id: "kansai",
    name: "関西古都圏",
    sub: "OSAKA · KYOTO",
    color: "#d4654a",
    center: [135.56, 34.78],
    rx: 0.45,
    ry: 0.37,
    bounds: [[135.12, 34.36], [135.92, 35.12]],
    minzoom: 4.2,
    maxzoom: 9.6
  },
  {
    id: "fuji",
    name: "富士・箱根山岳圏",
    sub: "FUJI · HAKONE",
    color: "#6d6a96",
    center: [138.90, 35.35],
    rx: 0.34,
    ry: 0.25,
    bounds: [[138.55, 35.12], [139.26, 35.60]],
    minzoom: 4.5,
    maxzoom: 10.2
  },
  {
    id: "shonan",
    name: "湘南海岸圏",
    sub: "KAMAKURA · YOKOHAMA",
    color: "#3d7c8f",
    center: [139.56, 35.37],
    rx: 0.21,
    ry: 0.14,
    bounds: [[139.38, 35.24], [139.75, 35.50]],
    minzoom: 6.4,
    maxzoom: 10.8
  },
  {
    id: "tokyo",
    name: "関東首都圏",
    sub: "TOKYO · NARITA",
    color: "#c84b31",
    center: [139.96, 35.72],
    rx: 0.56,
    ry: 0.27,
    bounds: [[139.56, 35.52], [140.48, 35.88]],
    minzoom: 4.2,
    maxzoom: 9.6
  }
];

/* Curated famous Japanese landmarks & natural features for micro-annotations */
const FAMOUS_LANDMARKS = [
  // Tier 1: Macro geography & iconic national landmarks (visible from overview)
  { name: "富士山", meta: "3,776m", kind: "peak", glyph: "▲", coords: [138.7274, 35.3606], minzoom: 4.5, priority: 0 },
  { name: "琵琶湖", meta: "", kind: "water", glyph: "〜", coords: [136.1100, 35.2800], minzoom: 5.2, priority: 2 },
  { name: "名古屋城", meta: "", kind: "site", glyph: "◆", coords: [136.8997, 35.1856], minzoom: 5.4, priority: 2 },
  { name: "奈良公園", meta: "", kind: "site", glyph: "◆", coords: [135.8430, 34.6851], minzoom: 5.8, priority: 3 },
  { name: "神戸港", meta: "", kind: "site", glyph: "◆", coords: [135.1955, 34.6826], minzoom: 6.0, priority: 3 },
  { name: "駿河湾", meta: "", kind: "water", glyph: "〜", coords: [138.5800, 34.8600], minzoom: 5.5, priority: 3 },
  { name: "相模湾", meta: "", kind: "water", glyph: "〜", coords: [139.3400, 35.1300], minzoom: 6.2, priority: 3 },
  { name: "伊豆半島", meta: "", kind: "peak", glyph: "▲", coords: [138.9400, 34.8400], minzoom: 5.8, priority: 4 },
  { name: "伊勢湾", meta: "", kind: "water", glyph: "〜", coords: [136.7400, 34.7600], minzoom: 6.0, priority: 4 },
  { name: "浜松", meta: "", kind: "site", glyph: "·", coords: [137.7344, 34.7108], minzoom: 6.3, priority: 5 },

  // Tier 2: Famous city & scenic landmarks (revealed when zooming into regions)
  { name: "金閣寺", meta: "", kind: "site", glyph: "◆", coords: [135.7292, 35.0394], minzoom: 9.2, priority: 2 },
  { name: "伏見稲荷大社", meta: "", kind: "site", glyph: "◆", coords: [135.7727, 34.9671], minzoom: 9.2, priority: 2 },
  { name: "京都御所", meta: "", kind: "site", glyph: "◆", coords: [135.7621, 35.0254], minzoom: 10.2, priority: 4 },
  { name: "鴨川", meta: "", kind: "water", glyph: "〜", coords: [135.7712, 35.0125], minzoom: 10.6, priority: 5 },
  { name: "通天閣", meta: "", kind: "site", glyph: "◆", coords: [135.5063, 34.6525], minzoom: 9.4, priority: 3 },
  { name: "中之島", meta: "", kind: "site", glyph: "◆", coords: [135.5015, 34.6937], minzoom: 10.2, priority: 4 },
  { name: "明石海峡大橋", meta: "", kind: "site", glyph: "◆", coords: [135.0217, 34.6175], minzoom: 8.2, priority: 3 },
  { name: "東京タワー", meta: "", kind: "site", glyph: "◆", coords: [139.7454, 35.6586], minzoom: 9.2, priority: 2 },
  { name: "浅草寺", meta: "", kind: "site", glyph: "◆", coords: [139.7966, 35.7148], minzoom: 9.2, priority: 2 },
  { name: "東京スカイツリー", meta: "", kind: "site", glyph: "◆", coords: [139.8107, 35.7101], minzoom: 9.6, priority: 3 },
  { name: "皇居", meta: "", kind: "site", glyph: "◆", coords: [139.7528, 35.6852], minzoom: 9.5, priority: 3 },
  { name: "明治神宮", meta: "", kind: "site", glyph: "◆", coords: [139.6993, 35.6764], minzoom: 10.0, priority: 4 },
  { name: "上野公園", meta: "", kind: "site", glyph: "◆", coords: [139.7734, 35.7141], minzoom: 10.2, priority: 4 },
  { name: "鶴岡八幡宮", meta: "", kind: "site", glyph: "◆", coords: [139.5564, 35.3260], minzoom: 9.4, priority: 2 },
  { name: "箱根神社", meta: "", kind: "site", glyph: "◆", coords: [139.0255, 35.2045], minzoom: 9.4, priority: 2 },
  { name: "芦ノ湖", meta: "", kind: "water", glyph: "〜", coords: [139.0030, 35.2070], minzoom: 9.0, priority: 2 },
  { name: "横浜赤レンガ倉庫", meta: "", kind: "site", glyph: "◆", coords: [139.6428, 35.4526], minzoom: 9.8, priority: 3 }
];

function localize(field, value) {
  return locale[field]?.[value] || value;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[ch]);
}

function getStopShortLabel(dayId, stopIndex, fallback) {
  return STOP_SHORT_LABELS[`${dayId}-${stopIndex}`] || fallback;
}

/* Generate smooth ellipse polygon for color-layered geographic zones */
function createZonePolygon(zone, steps = 56) {
  const ring = [];
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const lng = zone.center[0] + Math.cos(theta) * zone.rx;
    const lat = zone.center[1] + Math.sin(theta) * zone.ry;
    ring.push([lng, lat]);
  }
  return {
    type: "Feature",
    properties: {
      id: zone.id,
      name: zone.name,
      sub: zone.sub,
      color: zone.color,
      minzoom: zone.minzoom,
      maxzoom: zone.maxzoom
    },
    geometry: { type: "Polygon", coordinates: [ring] }
  };
}

function createZoneLabelPoint(zone) {
  return {
    type: "Feature",
    properties: {
      id: zone.id,
      name: zone.name,
      sub: zone.sub,
      color: zone.color,
      minzoom: zone.minzoom,
      maxzoom: zone.maxzoom
    },
    geometry: {
      type: "Point",
      coordinates: [zone.center[0], zone.center[1] + zone.ry * 0.72]
    }
  };
}

/* Smooth quadratic Bezier arc for longer inter-city segments */
function buildSmoothRouteCoords(coords) {
  if (coords.length < 2) return coords;
  const out = [];
  for (let i = 0; i < coords.length - 1; i++) {
    const a = coords[i];
    const b = coords[i + 1];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dist = Math.hypot(dx, dy);
    if (dist > 0.32) {
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const bend = Math.min(0.28, dist * 0.14);
      const ctrl = [mid[0] - (dy / dist) * bend, mid[1] + (dx / dist) * bend];
      const segments = 28;
      for (let s = 0; s < segments; s++) {
        const t = s / segments;
        const u = 1 - t;
        out.push([
          u * u * a[0] + 2 * u * t * ctrl[0] + t * t * b[0],
          u * u * a[1] + 2 * u * t * ctrl[1] + t * t * b[1]
        ]);
      }
    } else {
      out.push(a);
    }
  }
  out.push(coords[coords.length - 1]);
  return out;
}

function routeFeature(day) {
  const rawCoords = day.stops.map((stop) => stop.coords);
  return {
    type: "Feature",
    properties: { dayId: day.id, color: day.color },
    geometry: { type: "LineString", coordinates: buildSmoothRouteCoords(rawCoords) }
  };
}

function buildStopLabelsGeoJSON() {
  const features = [];
  tripDays.forEach((day) => {
    day.stops.forEach((stop, stopIndex) => {
      const key = `${day.id}-${stopIndex}`;
      const shortLabel = getStopShortLabel(day.id, stopIndex, stop.name);
      const overviewLabel = OVERVIEW_CLUSTER_LABELS[key] || shortLabel;
      const overviewRank = OVERVIEW_LABEL_PRIORITY[key] || 99;
      features.push({
        type: "Feature",
        properties: {
          dayId: day.id,
          stopIndex,
          label: shortLabel,
          overviewLabel,
          dayTag: `D${String(day.id).padStart(2, "0")}`,
          color: day.color,
          overviewFeatured: overviewRank < 10 ? 1 : 0,
          sortKey: overviewRank * 10 + stopIndex
        },
        geometry: { type: "Point", coordinates: stop.coords }
      });
    });
  });
  return { type: "FeatureCollection", features };
}

function buildFamousLandmarksGeoJSON() {
  return {
    type: "FeatureCollection",
    features: FAMOUS_LANDMARKS.map((item) => ({
      type: "Feature",
      properties: {
        label: item.meta ? `${item.glyph} ${item.name} ${item.meta}` : `${item.glyph} ${item.name}`,
        kind: item.kind,
        minzoom: item.minzoom,
        priority: item.priority
      },
      geometry: { type: "Point", coordinates: item.coords }
    }))
  };
}

/* Transform Positron vector style into our Woodblock Color-Layered Atlas */
function applyArtisticColorLayers(mapStyle) {
  const jaFirstText = ["coalesce", ["get", "name:ja"], ["get", "name:nonlatin"], ["get", "name"]];
  const hiddenLayerIds = new Set([
    "label_other",
    "label_village",
    "highway-name-path",
    "highway-name-minor",
    "highway-shield-non-us",
    "highway-shield-us-interstate",
    "road_shield_us"
  ]);

  const transformedLayers = [];

  for (const layer of mapStyle.layers) {
    if (layer.source === "ne2_shaded" || hiddenLayerIds.has(layer.id)) continue;

    const l = structuredClone(layer);
    l.paint = l.paint || {};
    l.layout = l.layout || {};

    switch (l.id) {
      case "background":
        l.paint["background-color"] = "#f2ecdf";
        break;
      case "water":
        l.paint["fill-color"] = [
          "interpolate", ["linear"], ["zoom"],
          4, "#9fbcc8",
          8, "#aac7d2",
          12, "#b5d0da"
        ];
        break;
      case "park":
        l.paint["fill-color"] = "#cde0c7";
        l.paint["fill-opacity"] = 0.85;
        break;
      case "landcover_wood":
        l.minzoom = 6;
        l.paint["fill-color"] = "#bfd5b8";
        l.paint["fill-opacity"] = ["interpolate", ["linear"], ["zoom"], 6, 0.35, 10, 0.72, 13, 0.82];
        break;
      case "landuse_residential":
        l.paint["fill-color"] = "#e8dcc8";
        l.paint["fill-opacity"] = ["interpolate", ["linear"], ["zoom"], 6, 0.45, 10, 0.72, 14, 0.55];
        break;
      case "waterway":
        l.paint["line-color"] = "#7fa6b8";
        break;
      case "building":
        l.paint["fill-color"] = "#dfd2be";
        l.paint["fill-outline-color"] = "#cfc0a8";
        break;
      case "aeroway-area":
        l.paint["fill-color"] = "#e3d9c8";
        break;
      case "aeroway-runway":
        l.paint["line-color"] = "#d4c8b4";
        break;
      case "highway_motorway_casing":
      case "highway_motorway_bridge_casing":
        l.paint["line-color"] = "#cda36e";
        break;
      case "highway_motorway_inner":
      case "highway_motorway_bridge_inner":
        l.paint["line-color"] = "#e6c69c";
        break;
      case "highway_motorway_subtle":
        l.paint["line-color"] = "#d9b789";
        break;
      case "highway_major_casing":
        l.paint["line-color"] = "#d9c6aa";
        break;
      case "highway_major_inner":
      case "highway_major_subtle":
        l.paint["line-color"] = "#eee1cc";
        break;
      case "highway_minor":
      case "highway_path":
        l.paint["line-color"] = "#e8dfd0";
        break;
      case "railway":
      case "railway_transit":
      case "railway_service":
        l.paint["line-color"] = "#566e80";
        l.paint["line-opacity"] = 0.65;
        break;
      case "railway_dashline":
      case "railway_transit_dashline":
      case "railway_service_dashline":
        l.paint["line-color"] = "#f5efe2";
        l.paint["line-opacity"] = 0.75;
        break;
      case "boundary_3":
        l.paint["line-color"] = "#958d7f";
        l.paint["line-opacity"] = 0.52;
        l.paint["line-dasharray"] = [3, 2];
        break;
      case "boundary_2":
        l.paint["line-color"] = "#66747e";
        break;
      case "water_name_point_label":
      case "water_name_line_label":
      case "waterway_line_label":
        l.layout["text-field"] = jaFirstText;
        l.paint["text-color"] = "#486b7d";
        l.paint["text-halo-color"] = "rgba(235, 243, 246, 0.85)";
        l.paint["text-halo-width"] = 1.4;
        break;
      case "label_city_capital":
      case "label_city":
        l.layout["text-field"] = jaFirstText;
        l.paint["text-color"] = "#394a57";
        l.paint["text-halo-color"] = "rgba(246, 241, 231, 0.9)";
        l.paint["text-halo-width"] = 1.6;
        break;
      case "label_town":
      case "label_state":
        l.layout["text-field"] = jaFirstText;
        l.paint["text-color"] = "#61707a";
        l.paint["text-halo-color"] = "rgba(246, 241, 231, 0.86)";
        l.paint["text-halo-width"] = 1.4;
        break;
      case "label_country_1":
      case "label_country_2":
      case "label_country_3":
        l.layout["text-field"] = jaFirstText;
        l.paint["text-color"] = "#5a6872";
        l.paint["text-halo-color"] = "rgba(246, 241, 231, 0.9)";
        break;
      case "airport":
        l.layout["text-field"] = jaFirstText;
        l.paint["text-color"] = "#5c6a73";
        l.paint["text-halo-color"] = "rgba(246, 241, 231, 0.88)";
        break;
      case "highway-name-major":
        l.layout["text-field"] = jaFirstText;
        l.paint["text-color"] = "#7b6c58";
        l.paint["text-halo-color"] = "rgba(246, 241, 231, 0.85)";
        break;
      default:
        break;
    }

    transformedLayers.push(l);

    // Add woodblock coastline edge right above water
    if (l.id === "water") {
      transformedLayers.push({
        id: "water-shoreline",
        type: "line",
        source: "openmaptiles",
        "source-layer": "water",
        filter: ["!=", ["get", "brunnel"], "tunnel"],
        paint: {
          "line-color": "#7b9fb0",
          "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.7, 10, 1.3],
          "line-opacity": 0.55
        }
      });
    }

    // Add soft meadow/farmland green stratum above park
    if (l.id === "park") {
      transformedLayers.push({
        id: "landcover-meadow-strata",
        type: "fill",
        source: "openmaptiles",
        "source-layer": "landcover",
        minzoom: 7,
        filter: ["in", ["get", "class"], ["literal", ["grass", "farmland", "wetland"]]],
        paint: {
          "fill-color": "#dce6d0",
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 7, 0.25, 11, 0.58]
        }
      });
    }
  }

  mapStyle.layers = transformedLayers;
  return mapStyle;
}

/* ===========================
   RENDER UI PANELS
   =========================== */
function renderDayTabs() {
  dayTabs.innerHTML = tripDays.map((day) => `
    <button
      class="day-tab"
      data-day="${day.id}"
      type="button"
      style="--day-color:${day.color}"
      aria-label="${day.id}日目 ${escapeHtml(localize("shortTitle", day.shortTitle))}"
    >
      <span class="day-tab-number">${String(day.id).padStart(2, "0")}</span>
      <span class="day-tab-copy">
        <strong>${day.date}</strong>
        <small>${day.weekday} · ${escapeHtml(localize("city", day.city).split(" ")[0])}</small>
      </span>
    </button>
  `).join("");
}

function renderTransfer(transfer, color) {
  if (!transfer) return "";
  return `
    <div class="transfer" style="--day-color:${color}">
      <svg aria-hidden="true"><use href="#icon-${modeIcons[transfer.mode]}"></use></svg>
      <div class="transfer-copy">
        <strong>${escapeHtml(transfer.method)} · ${escapeHtml(transfer.duration)}</strong>
        <span>${escapeHtml(transfer.detail)}</span>
      </div>
    </div>
  `;
}

function renderStops(day) {
  return day.stops.map((stop, index) => `
    <article class="stop" style="--day-color:${day.color}">
      <span class="stop-marker">${index + 1}</span>
      <button class="stop-card" id="stop-${day.id}-${index}" data-stop-day="${day.id}" data-stop-index="${index}" type="button" aria-pressed="false">
        <div class="stop-heading">
          <h3 class="stop-name">${escapeHtml(stop.jp)}</h3>
          <span class="stop-time">${escapeHtml(stop.time)}</span>
        </div>
        <span class="stop-jp" lang="zh-CN">${escapeHtml(stop.name)}</span>
        <span class="stop-category" lang="zh-CN">${escapeHtml(stop.category)}</span>
        <p lang="zh-CN">${escapeHtml(stop.description)}</p>
      </button>
      <div></div>
      <div>${renderTransfer(stop.toNext, day.color)}</div>
    </article>
  `).join("");
}

function renderHotelCard(hotel) {
  if (!hotel) return "";
  return `
    <div class="lodging-detail" lang="zh-CN">
      <div class="lodging-detail-head">
        <strong>${escapeHtml(hotel.name)}</strong>
        <small>${escapeHtml(hotel.nights)}</small>
      </div>
      <span class="lodging-address"><svg aria-hidden="true"><use href="#icon-location"></use></svg>${escapeHtml(hotel.address)}</span>
      <span class="lodging-meta">${escapeHtml(hotel.access)}</span>
      <span class="lodging-policy">${escapeHtml(hotel.policy)}</span>
    </div>
  `;
}

function renderDay(day) {
  return `
    <section class="day-overview" style="--day-color:${day.color}" data-day-number="${String(day.id).padStart(2, "0")}">
      <div class="day-kicker"><em>DAY ${String(day.id).padStart(2, "0")} · ${day.date}</em><span>${day.weekday}曜日</span></div>
      <h2>${escapeHtml(localize("title", day.title))}</h2>
      <p class="day-description" lang="zh-CN">${escapeHtml(day.summary)}</p>
      <div class="day-tags">
        <span class="day-tag" lang="zh-CN">宿泊 / ${escapeHtml(day.lodging)}</span>
        <span class="day-tag">${day.stops.length} か所</span>
      </div>
      ${renderHotelCard(day.hotel)}
    </section>
    <div class="timeline">${renderStops(day)}</div>
  `;
}

function renderOverview() {
  const stopCount = tripDays.reduce((count, day) => count + day.stops.length, 0);
  return `
    <section class="trip-summary">
      <p class="eyebrow">THE COMPLETE JOURNEY · 2027.01.18–26</p>
      <h2>九日間、一路向东。</h2>
      <p lang="zh-CN">从大阪进、东京出，串起大阪、京都、东京与镰仓、河口湖 / 横滨、箱根三个一日游目的地。点击任意一天，查看对应分层路线。</p>
      <div class="trip-stats">
        <div class="trip-stat"><strong>9</strong><span>日間</span></div>
        <div class="trip-stat"><strong>6</strong><span>目的地</span></div>
        <div class="trip-stat"><strong>${stopCount}</strong><span>スポット</span></div>
      </div>
    </section>
    <div class="overview-list">
      ${tripDays.map((day) => `
        <button class="overview-day" data-overview-day="${day.id}" style="--day-color:${day.color}" type="button">
          <span class="overview-day-number">${String(day.id).padStart(2, "0")}</span>
          <span>
            <strong>${escapeHtml(localize("shortTitle", day.shortTitle))}</strong>
            <small>${day.date} ${day.weekday} · ${escapeHtml(localize("city", day.city))}</small>
          </span>
          <svg aria-hidden="true"><use href="#icon-chevron"></use></svg>
        </button>
      `).join("")}
    </div>
  `;
}

function setAccentColor(dayId) {
  const day = tripDays.find((item) => item.id === Number(dayId));
  document.documentElement.style.setProperty("--accent", day ? day.color : "#c83e2b");
}

/* ===========================
   UNOBTRUSIVE STOP NOTE CARD
   =========================== */
function getFlatStopList() {
  const days = selectedDay === "all" ? tripDays : tripDays.filter((d) => d.id === selectedDay);
  const list = [];
  days.forEach((day) => {
    day.stops.forEach((_, idx) => list.push({ dayId: day.id, stopIndex: idx }));
  });
  return list;
}

function closeStopNote() {
  activeStopRef = null;
  stopNoteCard.hidden = true;
  markers.forEach(({ element }) => element.classList.remove("is-active"));
  document.querySelectorAll(".stop-card.is-selected").forEach((card) => {
    card.classList.remove("is-selected");
    card.setAttribute("aria-pressed", "false");
  });
}

function openStopNote(day, stop, stopIndex) {
  activeStopRef = { dayId: day.id, stopIndex };
  stopNoteCard.style.setProperty("--note-color", day.color);
  stopNoteKicker.innerHTML = `<em>DAY ${String(day.id).padStart(2, "0")}</em><span>· ${escapeHtml(stop.time)} · ${escapeHtml(stop.category)}</span>`;
  stopNoteTitle.textContent = stop.jp;
  stopNoteSub.textContent = stop.name;
  stopNoteDesc.textContent = stop.description;

  const list = getFlatStopList();
  const pos = list.findIndex((item) => item.dayId === day.id && item.stopIndex === stopIndex);
  stopNoteCounter.textContent = `${String(pos + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
  stopNotePrev.disabled = pos <= 0;
  stopNoteNext.disabled = pos < 0 || pos >= list.length - 1;
  stopNoteCard.hidden = false;
}

function stepStopNote(delta) {
  if (!activeStopRef) return;
  const list = getFlatStopList();
  const pos = list.findIndex((item) => item.dayId === activeStopRef.dayId && item.stopIndex === activeStopRef.stopIndex);
  const target = list[pos + delta];
  if (!target) return;
  showStop(target.dayId, target.stopIndex, true, false);
}

/* ===========================
   DAY SELECTION & MAP SYNC
   =========================== */
function selectDay(dayId, fit = true) {
  selectedDay = dayId === "all" ? "all" : Number(dayId);
  closeStopNote();
  journeyApp.classList.toggle("is-day-focus", selectedDay !== "all");

  document.querySelectorAll("[data-day]").forEach((button) => {
    const isActive = button.dataset.day === String(selectedDay);
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const day = tripDays.find((item) => item.id === selectedDay);
  const selectedTab = document.querySelector(`.day-tab[data-day="${selectedDay}"]`);
  if (selectedTab && window.innerWidth <= 900) {
    dayTabs.scrollTo({
      left: Math.max(0, selectedTab.offsetLeft - (dayTabs.clientWidth - selectedTab.offsetWidth) / 2),
      behavior: "smooth"
    });
  }

  itineraryContent.innerHTML = day ? renderDay(day) : renderOverview();
  itineraryContent.scrollTo({ top: 0, behavior: "instant" });
  setAccentColor(selectedDay);

  if (mapReady) {
    updateMapVisibility();
    if (fit) fitMap(selectedDay);
  }
}

function getMapPadding() {
  const mapWidth = document.querySelector(".map-section").clientWidth;
  const itineraryOpen = itineraryToggle.getAttribute("aria-expanded") === "true";
  const panelRect = itineraryPanel.getBoundingClientRect();
  const isDesktop = window.innerWidth > 900;
  const legendOpen = !atlasLegend.classList.contains("is-collapsed");

  return {
    top: isDesktop ? 112 : 112,
    right: itineraryOpen && isDesktop ? Math.min(panelRect.width + 88, mapWidth * 0.46) : (isDesktop ? 96 : 56),
    bottom: itineraryOpen && !isDesktop ? Math.min(panelRect.height + 92, window.innerHeight * 0.62) : (isDesktop ? 84 : 96),
    left: isDesktop && legendOpen ? 256 : (isDesktop ? 56 : 24)
  };
}

function fitMap(dayId) {
  const days = dayId === "all" ? tripDays : tripDays.filter((day) => day.id === Number(dayId));
  const coordinates = days.flatMap((day) => day.stops.map((stop) => stop.coords));
  const bounds = coordinates.reduce(
    (box, coords) => box.extend(coords),
    new maplibregl.LngLatBounds(coordinates[0], coordinates[0])
  );
  const mapWidth = document.querySelector(".map-section").clientWidth;

  map.fitBounds(bounds, {
    padding: getMapPadding(),
    maxZoom: dayId === "all" ? (mapWidth < 520 ? 5.1 : 7.4) : 12.8,
    duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 950
  });
}

function flyToRegion(regionId) {
  const zone = JOURNEY_ZONES.find((z) => z.id === regionId);
  if (!zone || !mapReady) return;
  if (selectedDay !== "all") selectDay("all", false);
  else closeStopNote();
  map.fitBounds(zone.bounds, {
    padding: getMapPadding(),
    maxZoom: 11.2,
    duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900
  });
}

function updateMapVisibility() {
  markers.forEach(({ marker, dayId }) => {
    marker.getElement().hidden = selectedDay !== "all" && selectedDay !== dayId;
  });

  tripDays.forEach((day) => {
    const isSelected = selectedDay === "all" || selectedDay === day.id;
    const isGhost = selectedDay !== "all" && selectedDay !== day.id;

    map.setPaintProperty(`route-${day.id}`, "line-opacity", isSelected ? 0.94 : 0.16);
    map.setPaintProperty(`route-${day.id}`, "line-width", selectedDay === day.id ? 4.5 : (selectedDay === "all" ? 3.2 : 2.0));
    map.setPaintProperty(`route-halo-${day.id}`, "line-opacity", isSelected ? 0.92 : 0.08);
    map.setPaintProperty(`route-halo-${day.id}`, "line-width", selectedDay === day.id ? 8.5 : (selectedDay === "all" ? 6.6 : 4.0));
    map.setPaintProperty(`route-${day.id}`, "line-dasharray", isGhost ? [2, 3] : [1, 0]);
  });

  if (map.getLayer("trip-stop-labels")) {
    if (selectedDay === "all") {
      map.setFilter("trip-stop-labels", ["any", ["==", ["get", "overviewFeatured"], 1], [">=", ["zoom"], 9.6]]);
      map.setLayoutProperty("trip-stop-labels", "text-field", [
        "step", ["zoom"],
        ["get", "overviewLabel"],
        9.6, ["get", "label"]
      ]);
      map.setLayoutProperty("trip-stop-labels", "text-size", ["interpolate", ["linear"], ["zoom"], 5, 10.5, 9, 11.5, 13, 12.2]);
    } else {
      map.setFilter("trip-stop-labels", ["==", ["get", "dayId"], selectedDay]);
      map.setLayoutProperty("trip-stop-labels", "text-field", ["get", "label"]);
      map.setLayoutProperty("trip-stop-labels", "text-size", ["interpolate", ["linear"], ["zoom"], 6, 11, 12, 12.2]);
    }
  }
}

function markerScaleAtZoom() {
  return Math.max(0.86, Math.min(1.14, 1 + (map.getZoom() - 8) * 0.022));
}

function showStop(dayId, stopIndex, flyToStop = true, scrollToCard = false) {
  const day = tripDays.find((item) => item.id === Number(dayId));
  if (!day || !day.stops[stopIndex]) return;
  const stop = day.stops[stopIndex];

  markers.forEach(({ element, dayId: markerDay, stopIndex: markerIndex }) => {
    element.classList.toggle("is-active", markerDay === day.id && markerIndex === stopIndex);
  });

  openStopNote(day, stop, stopIndex);

  if (mapReady && flyToStop) {
    const pad = getMapPadding();
    map.flyTo({
      center: stop.coords,
      zoom: Math.max(map.getZoom(), 11.8),
      padding: { top: pad.top, right: pad.right, bottom: pad.bottom + 80, left: pad.left },
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 850,
      essential: false
    });
  }

  document.querySelectorAll(".stop-card").forEach((card) => {
    const active = Number(card.dataset.stopDay) === day.id && Number(card.dataset.stopIndex) === stopIndex;
    card.classList.toggle("is-selected", active);
    card.setAttribute("aria-pressed", String(active));
  });

  if (scrollToCard) {
    const card = document.querySelector(`#stop-${day.id}-${stopIndex}`);
    if (card) {
      const cardTop = card.getBoundingClientRect().top - itineraryContent.getBoundingClientRect().top + itineraryContent.scrollTop;
      itineraryContent.scrollTo({ top: Math.max(0, cardTop - itineraryContent.clientHeight * 0.2), behavior: "smooth" });
    }
  }
}

function revealStop(dayId, stopIndex) {
  if (selectedDay !== dayId) selectDay(dayId, false);
  showStop(dayId, stopIndex, true, true);
}

/* ===========================
   MAP INITIALIZATION
   =========================== */
async function initializeMap() {
  const localTiles = `${new URL("./assets/map/tiles/", document.baseURI).href}{z}/{x}/{y}.pbf`;
  const styleResponse = await fetch(new URL("./assets/map/positron.json", document.baseURI));
  if (!styleResponse.ok) throw new Error(`Local map style request failed: ${styleResponse.status}`);

  const rawStyle = await styleResponse.json();
  const remoteTiles = "https://tiles.openfreemap.org/planet/20261122_124456_pt/{z}/{x}/{y}.pbf";
  rawStyle.sources.openmaptiles.tiles = [remoteTiles];
  rawStyle.sources.openmaptiles.minzoom = 0;
  rawStyle.sprite = new URL("./assets/map/sprites/ofm", document.baseURI).href;
  rawStyle.glyphs = `${new URL("./assets/map/fonts/", document.baseURI).href}{fontstack}/{range}.pbf`;
  rawStyle.sources = Object.fromEntries(Object.entries(rawStyle.sources).filter(([id]) => id === "openmaptiles"));

  const mapStyle = applyArtisticColorLayers(rawStyle);

  map = new maplibregl.Map({
    container: "map",
    style: mapStyle,
    center: [137.7, 35.25],
    zoom: 5.8,
    minZoom: 4,
    maxZoom: 18,
    attributionControl: { compact: true },
    cooperativeGestures: false,
    scrollZoom: true,
    dragRotate: false,
    touchPitch: false
  });

  // Intentionally NO ScaleControl (比例尺 removed) and NO bulky default NavigationControl
  map.touchZoomRotate.disableRotation();

  const resizeMap = () => {
    if (mapReady && appEntered) map.resize();
  };
  new ResizeObserver(resizeMap).observe(journeyApp);
  window.addEventListener("resize", resizeMap);

  const mapContainer = map.getContainer();
  const resizeMarkers = () => {
    mapContainer.style.setProperty("--trip-marker-scale", markerScaleAtZoom());
  };
  resizeMarkers();
  map.on("zoom", resizeMarkers);

  // Dismiss unobtrusive stop card when clicking empty map canvas
  map.on("click", () => {
    if (activeStopRef) closeStopNote();
  });

  function activateLocalTiles() {
    if (mapTileMode === "local") return;
    mapTileMode = "local";
    const fallbackStyle = map.getStyle();
    fallbackStyle.sources.openmaptiles.tiles = [localTiles];
    map.setStyle(fallbackStyle, { diff: true });
    const srcLabel = document.querySelector("#map-source-label");
    if (srcLabel) {
      srcLabel.textContent = "ATLAS LOCAL";
      srcLabel.title = "在线地图连接失败，已使用随网页托管的本地分层地图。";
    }
  }

  function addAtlasAndTripLayers() {
    if (mapReady) return;

    // 1. Color-Layered Journey Regional Zones (inserted below boundary/city labels)
    const labelAnchorLayer = map.getLayer("boundary_3") ? "boundary_3" : undefined;

    map.addSource("journey-zones", {
      type: "geojson",
      data: { type: "FeatureCollection", features: JOURNEY_ZONES.map((z) => createZonePolygon(z)) }
    });
    map.addSource("journey-zone-labels", {
      type: "geojson",
      data: { type: "FeatureCollection", features: JOURNEY_ZONES.map((z) => createZoneLabelPoint(z)) }
    });

    map.addLayer({
      id: "journey-zones-fill",
      type: "fill",
      source: "journey-zones",
      paint: {
        "fill-color": ["get", "color"],
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 4.5, 0.16, 9.5, 0.11, 12.5, 0.03]
      }
    }, labelAnchorLayer);

    map.addLayer({
      id: "journey-zones-outline",
      type: "line",
      source: "journey-zones",
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["interpolate", ["linear"], ["zoom"], 4.5, 1.2, 10, 1.6],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 4.5, 0.44, 10, 0.28, 12.5, 0.06],
        "line-dasharray": [4, 4]
      }
    }, labelAnchorLayer);

    map.addLayer({
      id: "journey-zone-titles",
      type: "symbol",
      source: "journey-zone-labels",
      minzoom: 4.5,
      maxzoom: 10.6,
      layout: {
        "text-field": ["get", "name"],
        "text-font": ["Noto Sans Bold"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 5, 11, 8, 12.5],
        "text-letter-spacing": 0.16,
        "text-allow-overlap": false,
        "text-optional": true
      },
      paint: {
        "text-color": ["get", "color"],
        "text-opacity": ["interpolate", ["linear"], ["zoom"], 4.5, 0.78, 9.2, 0.62, 10.5, 0],
        "text-halo-color": "rgba(244, 239, 228, 0.9)",
        "text-halo-width": 1.8
      }
    });

    // 2. Curated Famous Places Micro-Annotations (collision-aware, subtle, artistic)
    map.addSource("famous-landmarks", {
      type: "geojson",
      data: buildFamousLandmarksGeoJSON()
    });

    map.addLayer({
      id: "famous-landmarks-dot",
      type: "circle",
      source: "famous-landmarks",
      filter: ["all", ["!=", ["get", "kind"], "water"], [">=", ["zoom"], ["get", "minzoom"]]],
      paint: {
        "circle-radius": ["case", ["==", ["get", "kind"], "peak"], 3.0, 2.2],
        "circle-color": ["case", ["==", ["get", "kind"], "peak"], "#5a6f82", "#7a6955"],
        "circle-stroke-color": "#faf6ed",
        "circle-stroke-width": 1.1,
        "circle-opacity": 0.72
      }
    });

    map.addLayer({
      id: "famous-landmarks-label",
      type: "symbol",
      source: "famous-landmarks",
      filter: [">=", ["zoom"], ["get", "minzoom"]],
      layout: {
        "text-field": ["get", "label"],
        "text-font": ["case", ["==", ["get", "kind"], "water"], ["literal", ["Noto Sans Italic"]], ["literal", ["Noto Sans Regular"]]],
        "text-size": ["interpolate", ["linear"], ["zoom"], 5, 9.8, 10, 10.8, 13, 11.5],
        "text-variable-anchor": ["bottom", "top", "left", "right"],
        "text-radial-offset": 0.65,
        "text-padding": 5,
        "text-allow-overlap": false,
        "text-optional": true,
        "symbol-sort-key": ["case", ["==", ["get", "priority"], 0], 5, ["+", 100, ["get", "priority"]]]
      },
      paint: {
        "text-color": [
          "match", ["get", "kind"],
          "water", "#4c7285",
          "peak", "#3c5263",
          "#5a5248"
        ],
        "text-opacity": 0.84,
        "text-halo-color": "rgba(246, 241, 231, 0.92)",
        "text-halo-width": 1.6,
        "text-halo-blur": 0.4
      }
    });

    // 3. Smooth Color-Coded Trip Route Lines
    tripDays.forEach((day) => {
      map.addSource(`route-${day.id}`, { type: "geojson", data: routeFeature(day) });
      map.addLayer({
        id: `route-halo-${day.id}`,
        type: "line",
        source: `route-${day.id}`,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#faf6ed", "line-width": 6.6, "line-opacity": 0.92 }
      });
      map.addLayer({
        id: `route-${day.id}`,
        type: "line",
        source: `route-${day.id}`,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": day.color, "line-width": 3.2, "line-opacity": 0.94 }
      });
    });

    // 4. Unobtrusive, Collision-Aware Representative Stop Captions (no heavy boxes!)
    map.addSource("trip-stops", {
      type: "geojson",
      data: buildStopLabelsGeoJSON()
    });

    map.addLayer({
      id: "trip-stop-labels",
      type: "symbol",
      source: "trip-stops",
      layout: {
        "text-field": ["get", "label"],
        "text-font": ["Noto Sans Bold"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 5, 10.5, 9, 11.5, 13, 12.5],
        "text-variable-anchor": ["right", "left", "top", "bottom"],
        "text-radial-offset": 1.35,
        "text-padding": 6,
        "text-allow-overlap": false,
        "text-optional": true,
        "symbol-sort-key": ["get", "sortKey"]
      },
      paint: {
        "text-color": "#1c2b38",
        "text-halo-color": "rgba(250, 246, 237, 0.95)",
        "text-halo-width": 2.3,
        "text-halo-blur": 0.5
      }
    });

    // 5. Compact Jewel-Like Cartographic Stop Pins
    tripDays.forEach((day) => {
      day.stops.forEach((stop, stopIndex) => {
        const anchor = document.createElement("div");
        anchor.className = "trip-marker-anchor";
        anchor.style.setProperty("--marker-color", day.color);

        const pin = document.createElement("div");
        pin.className = "trip-marker-pin";

        const element = document.createElement("button");
        element.type = "button";
        element.className = "trip-marker";
        element.dataset.shortLabel = `${String(day.id).padStart(2, "0")} · ${getStopShortLabel(day.id, stopIndex, stop.name)}`;
        element.setAttribute("aria-label", `${day.id}日目 ${stop.jp}`);

        const num = document.createElement("span");
        num.className = "trip-marker-num";
        num.textContent = String(stopIndex + 1);
        element.appendChild(num);

        element.addEventListener("click", (event) => {
          event.stopPropagation();
          showStop(day.id, stopIndex, true, false);
        });

        pin.appendChild(element);
        anchor.appendChild(pin);

        const marker = new maplibregl.Marker({
          element: anchor,
          anchor: "center",
          subpixelPositioning: true
        })
          .setLngLat(stop.coords)
          .addTo(map);

        anchor.removeAttribute("role");
        anchor.removeAttribute("aria-label");
        markers.push({ marker, element, dayId: day.id, stopIndex });
      });
    });

    mapReady = true;
    window.dispatchEvent(new Event("jpt-map-ready"));
    document.querySelector("#map-loading").classList.add("is-hidden");
    updateMapVisibility();
    fitMap(selectedDay);
  }

  const mapSection = document.querySelector(".map-section");
  const mapCanvas = map.getCanvas();
  mapSection.addEventListener("wheel", (event) => {
    if (event.target.closest(".itinerary-panel, .atlas-legend, .stop-note-card")) return;
    event.preventDefault();
  }, { passive: false });
  mapCanvas.setAttribute("tabindex", "0");

  map.on("load", addAtlasAndTripLayers);
  map.on("style.load", addAtlasAndTripLayers);
  map.on("error", (event) => {
    console.warn("Map resource fallback", event.error);
    if (mapTileMode === "online") activateLocalTiles();
  });
}

/* ===========================
   EVENT BINDINGS
   =========================== */
document.addEventListener("click", (event) => {
  const dayButton = event.target.closest("[data-day]");
  if (dayButton) {
    selectDay(dayButton.dataset.day);
    return;
  }
  const overviewDay = event.target.closest("[data-overview-day]");
  if (overviewDay) {
    selectDay(overviewDay.dataset.overviewDay);
    return;
  }
  const stopButton = event.target.closest("[data-stop-day]");
  if (stopButton) {
    revealStop(Number(stopButton.dataset.stopDay), Number(stopButton.dataset.stopIndex));
    return;
  }
  const regionButton = event.target.closest("[data-region]");
  if (regionButton) {
    flyToRegion(regionButton.dataset.region);
  }
});

function setLegendExpanded(expanded) {
  atlasLegendToggle.setAttribute("aria-expanded", String(expanded));
  atlasLegendBody.hidden = !expanded;
  atlasLegend.classList.toggle("is-collapsed", !expanded);
}

atlasLegendToggle.addEventListener("click", () => {
  const expanded = atlasLegendToggle.getAttribute("aria-expanded") !== "true";
  setLegendExpanded(expanded);
});

// Start legend collapsed on mobile viewports for spacious map reading
if (window.innerWidth <= 900) {
  setLegendExpanded(false);
}

function enterJourney() {
  if (appEntered) return;
  appEntered = true;
  document.querySelector("#welcome").hidden = true;
  journeyApp.hidden = false;
  document.body.classList.add("journey-open");
  history.replaceState(null, "", `${location.pathname}${location.search}#journey`);
  if (mapReady) {
    map.resize();
    fitMap(selectedDay);
  } else if (!map) {
    map = true;
    initializeMap().catch(showMapError);
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function showWelcome() {
  appEntered = false;
  document.body.classList.remove("journey-open");
  journeyApp.hidden = true;
  document.querySelector("#welcome").hidden = false;
  history.replaceState(null, "", `${location.pathname}${location.search}`);
  window.scrollTo({ top: 0, behavior: "instant" });
}

const welcomePoster = document.querySelector("#welcome");

welcomePoster.addEventListener("click", (event) => {
  const cityChip = event.target.closest(".city-chip");
  if (cityChip) {
    event.stopPropagation();
    const cityToRegion = {
      osaka: "kansai",
      kyoto: "kansai",
      tokyo: "tokyo",
      kamakura: "shonan",
      kawaguchiko: "fuji",
      hakone: "fuji"
    };
    const targetRegion = cityToRegion[cityChip.dataset.city];
    enterJourney();
    if (targetRegion) {
      const jump = () => flyToRegion(targetRegion);
      if (mapReady) jump();
      else window.addEventListener("jpt-map-ready", jump, { once: true });
    }
    return;
  }
  if (!event.target.closest("a") || event.target.closest(".explore-link")) enterJourney();
});
welcomePoster.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    enterJourney();
  }
});

/* Sync bottom colophon city chips with poster SVG route nodes */
document.querySelectorAll(".city-chip").forEach((chip) => {
  const node = document.querySelector(`.poster-node[data-node="${chip.dataset.city}"]`);
  if (!node) return;
  chip.addEventListener("mouseenter", () => node.classList.add("is-highlighted"));
  chip.addEventListener("mouseleave", () => node.classList.remove("is-highlighted"));
});

/* Sync responsive portrait SVG viewBox so mobile frames the FULL Sun + Mt. Fuji + Tokyo Tower + Shinkansen cleanly */
(function syncPosterFraming() {
  const svg = document.querySelector(".poster-svg");
  if (!svg) return;
  function updateViewBox() {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    if (aspect < 0.72) {
      // Portrait smartphone: frame FULL vermilion sun + FULL crystalline Mt. Fuji + Tokyo Tower + Shinkansen + sea waves
      // with open radiant sapphire sky above for the title!
      svg.setAttribute("viewBox", "670 -310 720 1320");
    } else if (aspect < 1.15) {
      // Tablet / square portrait
      svg.setAttribute("viewBox", "320 -110 1120 1050");
    } else {
      // Desktop widescreen master panorama
      svg.setAttribute("viewBox", "0 0 1600 900");
    }
  }
  updateViewBox();
  window.addEventListener("resize", updateViewBox);
})();

/* Live Crystalline Winter Snow & Sunlit Bokeh Atmosphere Canvas */
(function initPosterParticles() {
  const canvas = document.querySelector("#poster-particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let particles = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedParticles() {
    const count = Math.min(68, Math.max(32, Math.round(width / 24)));
    particles = Array.from({ length: count }, (_, i) => {
      const isBokeh = i % 6 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isBokeh ? 4.5 + Math.random() * 9.5 : 0.9 + Math.random() * 2.1,
        vx: (isBokeh ? 0.14 : 0.25) + Math.random() * 0.35,
        vy: (isBokeh ? 0.18 : 0.35) + Math.random() * 0.45,
        alpha: isBokeh ? 0.08 + Math.random() * 0.12 : 0.36 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
        isBokeh,
        warm: Math.random() > 0.42
      };
    });
  }

  function drawFrame(time) {
    if (!appEntered) {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(time * 0.0007 + p.phase) * 0.22;
          p.y += p.vy;
          if (p.x > width + 20) p.x = -20;
          if (p.y > height + 20) {
            p.y = -20;
            p.x = Math.random() * width;
          }
        }
        const twinkle = 0.78 + 0.22 * Math.sin(time * 0.002 + p.phase);
        const a = p.alpha * twinkle;
        if (p.isBokeh) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          const rgb = p.warm ? "255, 232, 200" : "212, 244, 255";
          grad.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255, 252, 246, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (!reducedMotion) requestAnimationFrame(drawFrame);
  }

  resize();
  seedParticles();
  window.addEventListener("resize", () => {
    resize();
    seedParticles();
  });
  requestAnimationFrame(drawFrame);
})();
document.querySelector(".explore-link").addEventListener("click", (event) => {
  event.stopPropagation();
  enterJourney();
});
document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  showWelcome();
});

document.addEventListener("gesturestart", (event) => {
  if (!event.target.closest("#map")) event.preventDefault();
}, { passive: false });
document.addEventListener("touchmove", (event) => {
  if (event.touches.length > 1 && !event.target.closest("#map")) event.preventDefault();
}, { passive: false });

document.querySelector("#zoom-in").addEventListener("click", () => {
  if (mapReady) map.zoomIn({ duration: 280 });
});
document.querySelector("#zoom-out").addEventListener("click", () => {
  if (mapReady) map.zoomOut({ duration: 280 });
});
document.querySelector("#fit-route").addEventListener("click", () => {
  if (mapReady) fitMap(selectedDay);
});

stopNoteClose.addEventListener("click", closeStopNote);
stopNotePrev.addEventListener("click", () => stepStopNote(-1));
stopNoteNext.addEventListener("click", () => stepStopNote(1));

function toggleItinerary(forceState) {
  const expanded = typeof forceState === "boolean"
    ? forceState
    : itineraryToggle.getAttribute("aria-expanded") !== "true";
  itineraryToggle.setAttribute("aria-expanded", String(expanded));
  itineraryPanel.hidden = !expanded;
  journeyApp.classList.toggle("is-itinerary-open", expanded);
  requestAnimationFrame(() => {
    if (map && typeof map.resize === "function") map.resize();
  });
}

itineraryToggle.addEventListener("click", () => toggleItinerary());
itineraryClose.addEventListener("click", () => toggleItinerary(false));

document.querySelector("#open-notes").addEventListener("click", () => notesDialog.showModal());
document.querySelector("#close-notes").addEventListener("click", () => notesDialog.close());
notesDialog.addEventListener("click", (event) => {
  if (event.target === notesDialog) {
    const rect = notesDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      notesDialog.close();
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (activeStopRef) {
      closeStopNote();
    } else if (itineraryToggle.getAttribute("aria-expanded") === "true") {
      toggleItinerary(false);
    }
  }
});

renderDayTabs();
selectDay("all", false);
if (location.hash === "#journey") enterJourney();

function showMapError(error) {
  console.error("Map initialization failed", error);
  map = null;
  document.querySelector("#map-loading").innerHTML =
    "<strong>地図を読み込めませんでした</strong><span>通信状態を確認し、ページを再読込みしてください</span>";
}
