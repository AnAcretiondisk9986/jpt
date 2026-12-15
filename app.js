const tripDays = window.TRIP_DATA.days;
const locale = window.TRIP_DATA.locale || {};
const stationCatalog = window.TRIP_DATA.stations || {};
const stationCityOrder = window.TRIP_DATA.stationCityOrder || [];
const checklistItems = window.TRIP_DATA.checklist || [];

const dayTabs = document.querySelector("#day-tabs");
const journeyApp = document.querySelector("#journey-app");
const itineraryOverlay = document.querySelector("#itinerary-overlay");
const itineraryContent = document.querySelector("#itinerary-content");
const itineraryPanel = document.querySelector("#itinerary-panel");
const itineraryToggle = document.querySelector("#itinerary-toggle");
const itineraryToggleLabel = document.querySelector("#itinerary-toggle-label");
const itineraryToggleHint = document.querySelector("#itinerary-toggle-hint");
const itineraryClose = document.querySelector("#itinerary-close");
const drawerHandleArea = document.querySelector("#drawer-handle-area");
const panelHeading = document.querySelector("#panel-heading");
const panelHeadingTitle = document.querySelector("#panel-heading-title");
const panelHeadingSub = document.querySelector("#panel-heading-sub");
const notesDialog = document.querySelector("#notes-dialog");
const printDialog = document.querySelector("#print-dialog");
const printPreview = document.querySelector("#print-preview");
const printSheetRoot = document.querySelector("#print-sheet-root");
const atlasLegend = document.querySelector("#atlas-legend");
const atlasLegendToggle = document.querySelector("#atlas-legend-toggle");
const atlasLegendBody = document.querySelector("#atlas-legend-body");
const offlineBanner = document.querySelector("#offline-banner");

const stopNoteCard = document.querySelector("#stop-note-card");
const stopNoteKicker = document.querySelector("#stop-note-kicker");
const stopNoteTitle = document.querySelector("#stop-note-title");
const stopNoteSub = document.querySelector("#stop-note-sub");
const stopNoteDesc = document.querySelector("#stop-note-desc");
const stopNoteCounter = document.querySelector("#stop-note-counter");
const stopNotePrev = document.querySelector("#stop-note-prev");
const stopNoteNext = document.querySelector("#stop-note-next");
const stopNoteClose = document.querySelector("#stop-note-close");

const CHECKLIST_STORAGE_KEY = "jpt2027_checklist_v1";

let selectedDay = "all";
let activeStopRef = null; // { dayId, stopIndex }
let activeStationIndex = null;
let drawerState = "collapsed"; // "collapsed" | "half" | "full"
let map = null;
let mapReady = false;
let appEntered = false;
let mapTileMode = "online";
let wasMobileViewport = window.innerWidth <= 900;
const markers = [];

const modeIcons = { rail: "train", walk: "walk", flight: "plane", bus: "bus" };

/* Detect if today falls within 1/18–1/26 (supports optional ?today=YYYY-MM-DD for testing) */
function getTodayTripDayId() {
  let now = new Date();
  const params = new URLSearchParams(location.search);
  const simulated = params.get("today");
  if (simulated && /^\d{4}-\d{2}-\d{2}$/.test(simulated)) {
    const parts = simulated.split("-").map(Number);
    now = new Date(parts[0], parts[1] - 1, parts[2], now.getHours(), now.getMinutes());
  }
  const month = now.getMonth() + 1;
  const date = now.getDate();
  if (month === 1 && date >= 18 && date <= 26) {
    return date - 17; // 1/18 -> Day 1 ... 1/26 -> Day 9
  }
  return null;
}

const todayDayId = getTodayTripDayId();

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

/* Concise overview anchor labels (1 per geographic cluster for uncluttered zoomed-in overview) */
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
  { name: "富士山", meta: "3,776m", kind: "peak", glyph: "▲", coords: [138.7274, 35.3606], minzoom: 5.5, priority: 0 },
  { name: "琵琶湖", meta: "", kind: "water", glyph: "〜", coords: [136.1100, 35.2800], minzoom: 6.2, priority: 2 },
  { name: "名古屋城", meta: "", kind: "site", glyph: "◆", coords: [136.8997, 35.1856], minzoom: 6.4, priority: 2 },
  { name: "奈良公園", meta: "", kind: "site", glyph: "◆", coords: [135.8430, 34.6851], minzoom: 7.2, priority: 3 },
  { name: "神戸港", meta: "", kind: "site", glyph: "◆", coords: [135.1955, 34.6826], minzoom: 7.4, priority: 3 },
  { name: "駿河湾", meta: "", kind: "water", glyph: "〜", coords: [138.5800, 34.8600], minzoom: 6.5, priority: 3 },
  { name: "相模湾", meta: "", kind: "water", glyph: "〜", coords: [139.3400, 35.1300], minzoom: 7.2, priority: 3 },
  { name: "伊豆半島", meta: "", kind: "peak", glyph: "▲", coords: [138.9400, 34.8400], minzoom: 6.8, priority: 4 },
  { name: "伊勢湾", meta: "", kind: "water", glyph: "〜", coords: [136.7400, 34.7600], minzoom: 7.0, priority: 4 },
  { name: "浜松", meta: "", kind: "site", glyph: "·", coords: [137.7344, 34.7108], minzoom: 7.3, priority: 5 },
  { name: "金閣寺", meta: "", kind: "site", glyph: "◆", coords: [135.7292, 35.0394], minzoom: 9.6, priority: 2 },
  { name: "伏見稲荷大社", meta: "", kind: "site", glyph: "◆", coords: [135.7727, 34.9671], minzoom: 9.6, priority: 2 },
  { name: "京都御所", meta: "", kind: "site", glyph: "◆", coords: [135.7621, 35.0254], minzoom: 10.4, priority: 4 },
  { name: "鴨川", meta: "", kind: "water", glyph: "〜", coords: [135.7712, 35.0125], minzoom: 10.8, priority: 5 },
  { name: "通天閣", meta: "", kind: "site", glyph: "◆", coords: [135.5063, 34.6525], minzoom: 9.6, priority: 3 },
  { name: "中之島", meta: "", kind: "site", glyph: "◆", coords: [135.5015, 34.6937], minzoom: 10.4, priority: 4 },
  { name: "明石海峡大橋", meta: "", kind: "site", glyph: "◆", coords: [135.0217, 34.6175], minzoom: 8.6, priority: 3 },
  { name: "東京タワー", meta: "", kind: "site", glyph: "◆", coords: [139.7454, 35.6586], minzoom: 9.6, priority: 2 },
  { name: "浅草寺", meta: "", kind: "site", glyph: "◆", coords: [139.7966, 35.7148], minzoom: 9.6, priority: 2 },
  { name: "東京スカイツリー", meta: "", kind: "site", glyph: "◆", coords: [139.8107, 35.7101], minzoom: 9.8, priority: 3 },
  { name: "皇居", meta: "", kind: "site", glyph: "◆", coords: [139.7528, 35.6852], minzoom: 9.8, priority: 3 },
  { name: "明治神宮", meta: "", kind: "site", glyph: "◆", coords: [139.6993, 35.6764], minzoom: 10.2, priority: 4 },
  { name: "上野公園", meta: "", kind: "site", glyph: "◆", coords: [139.7734, 35.7141], minzoom: 10.4, priority: 4 },
  { name: "鶴岡八幡宮", meta: "", kind: "site", glyph: "◆", coords: [139.5564, 35.3260], minzoom: 9.6, priority: 2 },
  { name: "箱根神社", meta: "", kind: "site", glyph: "◆", coords: [139.0255, 35.2045], minzoom: 9.6, priority: 2 },
  { name: "芦ノ湖", meta: "", kind: "water", glyph: "〜", coords: [139.0030, 35.2070], minzoom: 9.2, priority: 2 },
  { name: "横浜赤レンガ倉庫", meta: "", kind: "site", glyph: "◆", coords: [139.6428, 35.4526], minzoom: 10.0, priority: 3 }
];

function isMobileViewport() {
  return window.innerWidth <= 900;
}

function localize(field, value) {
  return locale[field]?.[value] || value;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[ch]);
}

function getStopShortLabel(dayId, stopIndex, fallback) {
  return STOP_SHORT_LABELS[`${dayId}-${stopIndex}`] || fallback;
}

function buildGoogleMapsUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function buildTransitUrl(stationQuery) {
  return `https://transit.yahoo.co.jp/search/result?from=${encodeURIComponent(stationQuery)}`;
}

function resolveDayStation(entry) {
  const base = stationCatalog[entry.id];
  if (!base) return null;
  return {
    ...base,
    lines: entry.lines || base.lines,
    exit: entry.exit || base.exit,
    walk: entry.walk || base.walk,
    facilities: entry.facilities || base.facilities,
    transfer: entry.transfer || base.transfer,
    tag: entry.tag || ""
  };
}

function getDayStations(day) {
  if (!day || !Array.isArray(day.stations)) return [];
  return day.stations.map(resolveDayStation).filter(Boolean);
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
  dayTabs.innerHTML = tripDays.map((day) => {
    const isToday = day.id === todayDayId;
    return `
      <button
        class="day-tab${isToday ? " is-today" : ""}"
        data-day="${day.id}"
        type="button"
        style="--day-color:${day.color}"
        aria-label="${day.id}日目 ${escapeHtml(localize("shortTitle", day.shortTitle))}${isToday ? "（今日）" : ""}"
      >
        ${isToday ? '<span class="today-pill">今日</span>' : ""}
        <span class="day-tab-number">${String(day.id).padStart(2, "0")}</span>
        <span class="day-tab-copy">
          <strong>${day.date}</strong>
          <small>${day.weekday} · ${escapeHtml(localize("city", day.city).split(" ")[0])}</small>
        </span>
      </button>
    `;
  }).join("");
}

function renderBookingBlock(booking) {
  if (!booking) return "";
  const linksHtml = Array.isArray(booking.links) && booking.links.length
    ? `<div class="booking-links">${booking.links.map((link) => `
        <a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">
          <span>${escapeHtml(link.label)}</span>
          <svg aria-hidden="true"><use href="#icon-arrow-up-right"></use></svg>
        </a>
      `).join("")}</div>`
    : "";

  return `
    <div class="transfer-booking ${booking.required ? "is-required" : "is-optional"}" lang="zh-CN">
      <div class="booking-status-row">
        <span class="booking-badge">
          <svg aria-hidden="true"><use href="#icon-ticket"></use></svg>
          ${escapeHtml(booking.label)}
        </span>
      </div>
      ${booking.note ? `<p class="booking-note">${escapeHtml(booking.note)}</p>` : ""}
      ${linksHtml}
    </div>
  `;
}

function renderTransfer(transfer, color) {
  if (!transfer) return "";
  return `
    <div class="transfer" style="--day-color:${color}" lang="zh-CN">
      <svg aria-hidden="true"><use href="#icon-${modeIcons[transfer.mode] || "train"}"></use></svg>
      <div class="transfer-copy">
        <strong>${escapeHtml(transfer.method)} · ${escapeHtml(transfer.duration)}</strong>
        <span>${escapeHtml(transfer.detail)}</span>
        ${renderBookingBlock(transfer.booking)}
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
  const mapUrl = buildGoogleMapsUrl(hotel.mapQuery || `${hotel.name} ${hotel.address}`);
  const phoneHtml = hotel.phoneHref
    ? `<a class="hotel-action-btn" href="${escapeHtml(hotel.phoneHref)}"><svg aria-hidden="true"><use href="#icon-phone"></use></svg><span>${escapeHtml(hotel.phone)}</span></a>`
    : `<span class="hotel-phone-plain"><svg aria-hidden="true"><use href="#icon-phone"></use></svg><span>${escapeHtml(hotel.phone || "以预订平台消息为准")}</span></span>`;

  return `
    <div class="lodging-detail" lang="zh-CN">
      <div class="lodging-detail-head">
        <strong>${escapeHtml(hotel.name)}</strong>
        <small>${escapeHtml(hotel.nights)}</small>
      </div>
      <span class="lodging-address"><svg aria-hidden="true"><use href="#icon-location"></use></svg>${escapeHtml(hotel.address)}</span>
      <span class="lodging-meta">${escapeHtml(hotel.access)}</span>
      <span class="lodging-policy">${escapeHtml(hotel.policy)}</span>
      <div class="lodging-actions">
        ${phoneHtml}
        <a class="hotel-action-btn is-primary" href="${escapeHtml(mapUrl)}" target="_blank" rel="noreferrer">
          <svg aria-hidden="true"><use href="#icon-navigation"></use></svg>
          <span>一键导航</span>
        </a>
      </div>
    </div>
  `;
}

function getSuggestedNextStopIndex(day) {
  if (!day || !day.stops.length) return 0;
  if (day.id !== todayDayId) return 0;
  const hour = new Date().getHours();
  if (day.stops.length === 1) return 0;
  if (day.stops.length === 2) return hour < 15 ? 0 : 1;
  if (hour < 12) return 0;
  if (hour < 16) return 1;
  return day.stops.length - 1;
}

function renderTodayModeBar(day) {
  const isToday = day.id === todayDayId;
  const nextIdx = getSuggestedNextStopIndex(day);
  const nextStop = day.stops[nextIdx] || day.stops[0];
  const anchors = Array.isArray(day.anchors) ? day.anchors : [];

  return `
    <div class="today-mode-bar${isToday ? " is-live-today" : ""}" style="--day-color:${day.color}" lang="zh-CN">
      <div class="today-mode-top">
        <span class="today-mode-kicker">
          <i></i>
          ${isToday ? "TODAY · 今日模式" : "行程锚点 · 下一站"}
        </span>
        ${nextStop ? `
          <button type="button" class="today-next-btn" data-stop-day="${day.id}" data-stop-index="${nextIdx}">
            <span>下一站：${escapeHtml(nextStop.name)}</span>
            <svg aria-hidden="true"><use href="#icon-arrow"></use></svg>
          </button>
        ` : ""}
      </div>
      ${anchors.length ? `
        <div class="today-anchors">
          ${anchors.map((item) => `<span class="anchor-chip">${escapeHtml(item)}</span>`).join("")}
        </div>
      ` : ""}
    </div>
  `;
}

function renderStationCardHtml(station, dayColor) {
  if (!station) return "";
  const gmapsUrl = buildGoogleMapsUrl(station.mapQuery || station.jp);
  const transitUrl = buildTransitUrl(station.transitQuery || station.jp);

  return `
    <div class="station-card" style="--day-color:${dayColor}" lang="zh-CN">
      <div class="station-card-head">
        <div class="station-card-title">
          <h4>${escapeHtml(station.name)}</h4>
          <p class="station-card-names">
            <span lang="ja">${escapeHtml(station.jp)}</span>
            <em>${escapeHtml(station.romaji)}</em>
            ${station.tag ? `<strong class="station-card-tag">${escapeHtml(station.tag)}</strong>` : ""}
          </p>
        </div>
        <button type="button" class="station-card-close" data-station-close aria-label="收起车站详情">
          <svg aria-hidden="true"><use href="#icon-close"></use></svg>
        </button>
      </div>
      <dl class="station-facts">
        <div><dt>所属线路</dt><dd>${escapeHtml(station.lines)}</dd></div>
        <div><dt>出口建议</dt><dd>${escapeHtml(station.exit)}</dd></div>
        <div><dt>步行参考</dt><dd>${escapeHtml(station.walk)}</dd></div>
        <div><dt>电梯 / 寄存柜</dt><dd>${escapeHtml(station.facilities)}</dd></div>
        <div><dt>换乘提示</dt><dd>${escapeHtml(station.transfer)}</dd></div>
      </dl>
      <div class="station-nav-actions">
        <a class="station-nav-btn is-primary" href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noreferrer">
          <svg aria-hidden="true"><use href="#icon-navigation"></use></svg>
          <span>Google Maps 导航</span>
        </a>
        <a class="station-nav-btn" href="${escapeHtml(transitUrl)}" target="_blank" rel="noreferrer">
          <svg aria-hidden="true"><use href="#icon-train"></use></svg>
          <span>乘换案内查路线</span>
        </a>
      </div>
    </div>
  `;
}

function renderTodayStations(day) {
  const stations = getDayStations(day);
  if (!stations.length) return "";

  return `
    <section class="today-stations" style="--day-color:${day.color}" aria-label="今日车站" lang="zh-CN">
      <div class="today-stations-head">
        <div class="today-stations-title">
          <svg aria-hidden="true"><use href="#icon-train"></use></svg>
          <strong>今日车站</strong>
          <span>${stations.length} 站</span>
        </div>
        <small>点开查看出口、电梯与导航</small>
      </div>
      <div class="station-strip" id="station-strip" role="list">
        ${stations.map((st, idx) => `
          <button
            type="button"
            class="station-pill${st.tag === "阴天方案" ? " is-alt" : ""}${activeStationIndex === idx ? " is-active" : ""}"
            data-station-index="${idx}"
            data-station-id="${escapeHtml(st.id)}"
            aria-expanded="${activeStationIndex === idx ? "true" : "false"}"
          >
            ${st.tag === "阴天方案" ? '<em class="station-pill-badge">阴天</em>' : ""}
            <strong>${escapeHtml(st.name)}</strong>
            <span lang="ja">${escapeHtml(st.jp)}</span>
          </button>
        `).join("")}
      </div>
      <div id="station-detail-slot" class="station-detail-slot">
        ${activeStationIndex !== null && stations[activeStationIndex] ? renderStationCardHtml(stations[activeStationIndex], day.color) : ""}
      </div>
    </section>
  `;
}

function renderDay(day) {
  const isToday = day.id === todayDayId;
  return `
    ${renderTodayModeBar(day)}
    <section class="day-overview" style="--day-color:${day.color}" data-day-number="${String(day.id).padStart(2, "0")}">
      <div class="day-kicker">
        <em>DAY ${String(day.id).padStart(2, "0")} · ${day.date}</em>
        <span>${day.weekday}曜日</span>
        ${isToday ? '<strong class="day-kicker-today">今日</strong>' : ""}
      </div>
      <h2>${escapeHtml(localize("title", day.title))}</h2>
      <p class="day-description" lang="zh-CN">${escapeHtml(day.summary)}</p>
      <div class="day-tags">
        <span class="day-tag" lang="zh-CN">宿泊 / ${escapeHtml(day.lodging)}</span>
        <span class="day-tag">${day.stops.length} か所</span>
      </div>
      ${renderHotelCard(day.hotel)}
    </section>
    ${renderTodayStations(day)}
    <div class="timeline">${renderStops(day)}</div>
  `;
}

function buildStationIndexByCity() {
  const usageMap = new Map();
  tripDays.forEach((day) => {
    const dayStations = getDayStations(day);
    dayStations.forEach((st, idx) => {
      if (!usageMap.has(st.id)) {
        usageMap.set(st.id, {
          station: stationCatalog[st.id] || st,
          days: [],
          firstDayId: day.id,
          firstIndex: idx
        });
      }
      const rec = usageMap.get(st.id);
      if (!rec.days.includes(day.id)) rec.days.push(day.id);
    });
  });

  const groups = new Map();
  stationCityOrder.forEach((city) => groups.set(city, []));
  usageMap.forEach((rec) => {
    const city = rec.station.city || "其他";
    if (!groups.has(city)) groups.set(city, []);
    groups.get(city).push(rec);
  });

  return Array.from(groups.entries()).filter(([, items]) => items.length > 0);
}

function renderStationIndexSection() {
  const groups = buildStationIndexByCity();
  const totalStations = groups.reduce((acc, [, list]) => acc + list.length, 0);

  return `
    <section class="station-index" aria-label="车站索引" lang="zh-CN">
      <div class="station-index-head">
        <div>
          <p class="eyebrow">STATION INDEX · 全程主要车站</p>
          <h3>车站索引（${totalStations} 站）</h3>
        </div>
        <small>点击直达对应日程并展开车站卡片</small>
      </div>
      <div class="station-index-groups">
        ${groups.map(([city, items]) => `
          <div class="station-city-group">
            <h4>${escapeHtml(city)}<span>${items.length}</span></h4>
            <div class="station-index-grid">
              ${items.map((item) => `
                <button
                  type="button"
                  class="station-index-chip"
                  data-jump-station="${escapeHtml(item.station.id)}"
                  data-jump-day="${item.firstDayId}"
                >
                  <span class="station-index-name">
                    <strong>${escapeHtml(item.station.name)}</strong>
                    <small lang="ja">${escapeHtml(item.station.jp)}</small>
                  </span>
                  <span class="station-index-days">${item.days.map((d) => `D${d}`).join("·")}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function renderOverview() {
  const stopCount = tripDays.reduce((count, day) => count + day.stops.length, 0);
  const stationCount = Object.keys(stationCatalog).length;
  return `
    <section class="trip-summary">
      <p class="eyebrow">THE COMPLETE JOURNEY · 2027.01.18–26</p>
      <h2>九日間、一路向东。</h2>
      <p lang="zh-CN">从大阪进、东京出，串起大阪、京都、东京与镰仓、河口湖 / 横滨、箱根三个一日游目的地。点击任意一天，查看对应分层路线与今日车站。</p>
      <div class="trip-stats">
        <div class="trip-stat"><strong>9</strong><span>日間</span></div>
        <div class="trip-stat"><strong>${stationCount}</strong><span>主要駅</span></div>
        <div class="trip-stat"><strong>${stopCount}</strong><span>スポット</span></div>
      </div>
    </section>
    <div class="overview-list">
      ${tripDays.map((day) => {
        const isToday = day.id === todayDayId;
        return `
          <button class="overview-day${isToday ? " is-today" : ""}" data-overview-day="${day.id}" style="--day-color:${day.color}" type="button">
            <span class="overview-day-number">${String(day.id).padStart(2, "0")}</span>
            <span>
              <strong>${escapeHtml(localize("shortTitle", day.shortTitle))}${isToday ? ' <em class="overview-today-tag">今日</em>' : ""}</strong>
              <small>${day.date} ${day.weekday} · ${escapeHtml(localize("city", day.city))}</small>
            </span>
            <svg aria-hidden="true"><use href="#icon-chevron"></use></svg>
          </button>
        `;
      }).join("")}
    </div>
    ${renderStationIndexSection()}
  `;
}

function setAccentColor(dayId) {
  const day = tripDays.find((item) => item.id === Number(dayId));
  document.documentElement.style.setProperty("--accent", day ? day.color : "#c83e2b");
}

function updateDrawerHeaderLabels() {
  const day = tripDays.find((item) => item.id === selectedDay);
  if (day) {
    const label = `D${String(day.id).padStart(2, "0")} · ${day.date} ${day.city}`;
    if (panelHeadingTitle) panelHeadingTitle.textContent = label;
    if (panelHeadingSub) panelHeadingSub.textContent = day.shortTitle;
    if (itineraryToggleLabel) itineraryToggleLabel.textContent = `${label} · 旅程手帖`;
  } else {
    if (panelHeadingTitle) panelHeadingTitle.textContent = "旅程手帖";
    if (panelHeadingSub) panelHeadingSub.textContent = "ITINERARY · 2027.01.18–26";
    if (itineraryToggleLabel) itineraryToggleLabel.textContent = "全日程 · 旅程手帖";
  }
  if (itineraryToggleHint) {
    itineraryToggleHint.textContent = drawerState === "collapsed" ? "上滑或点击展开" : "下滑收起";
  }
}

function openStationCard(index, options = {}) {
  const day = tripDays.find((item) => item.id === selectedDay);
  if (!day) return;
  const stations = getDayStations(day);
  if (index === null || index < 0 || index >= stations.length) {
    activeStationIndex = null;
  } else if (!options.forceOpen && activeStationIndex === index) {
    activeStationIndex = null;
  } else {
    activeStationIndex = index;
  }

  const slot = document.querySelector("#station-detail-slot");
  if (slot) {
    slot.innerHTML = activeStationIndex !== null
      ? renderStationCardHtml(stations[activeStationIndex], day.color)
      : "";
  }

  document.querySelectorAll(".station-pill").forEach((pill) => {
    const isActive = Number(pill.dataset.stationIndex) === activeStationIndex;
    pill.classList.toggle("is-active", isActive);
    pill.setAttribute("aria-expanded", String(isActive));
    if (isActive && options.scrollPill) {
      pill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  });

  if (activeStationIndex !== null && options.scrollCard && slot) {
    requestAnimationFrame(() => {
      const stripSection = slot.closest(".today-stations");
      if (stripSection) {
        const top = stripSection.getBoundingClientRect().top - itineraryContent.getBoundingClientRect().top + itineraryContent.scrollTop;
        itineraryContent.scrollTo({ top: Math.max(0, top - 12), behavior: "smooth" });
      }
    });
  }
}

function jumpToStation(dayId, stationId) {
  const targetDay = tripDays.find((item) => item.id === Number(dayId));
  if (!targetDay) return;
  const stations = getDayStations(targetDay);
  const idx = stations.findIndex((st) => st.id === stationId);
  selectDay(targetDay.id, true);
  if (isMobileViewport()) {
    setDrawerState("full");
  } else {
    setDrawerState("half");
  }
  if (idx >= 0) {
    openStationCard(idx, { forceOpen: true, scrollPill: true, scrollCard: true });
  }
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
   DAY SELECTION, DEEP LINK & MAP SYNC
   =========================== */
function scrollActiveDayTabIntoView(behavior = "smooth") {
  const selectedTab = document.querySelector(`.day-tab[data-day="${selectedDay}"]`);
  if (!selectedTab || !dayTabs) return;
  if (dayTabs.scrollWidth > dayTabs.clientWidth) {
    const targetLeft = selectedTab.offsetLeft - (dayTabs.clientWidth - selectedTab.offsetWidth) / 2;
    dayTabs.scrollTo({
      left: Math.max(0, targetLeft),
      behavior
    });
  }
}

function syncUrlHash(dayId) {
  if (!appEntered) return;
  const targetHash = dayId === "all" ? "#all" : `#day${dayId}`;
  if (location.hash !== targetHash) {
    history.replaceState(null, "", `${location.pathname}${location.search}${targetHash}`);
  }
}

function selectDay(dayId, fit = true, options = {}) {
  selectedDay = dayId === "all" ? "all" : Number(dayId);
  activeStationIndex = null;
  closeStopNote();
  journeyApp.classList.toggle("is-day-focus", selectedDay !== "all");

  document.querySelectorAll("[data-day]").forEach((button) => {
    const isActive = button.dataset.day === String(selectedDay);
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const day = tripDays.find((item) => item.id === selectedDay);
  itineraryContent.innerHTML = day ? renderDay(day) : renderOverview();
  itineraryContent.scrollTo({ top: 0, behavior: "instant" });
  setAccentColor(selectedDay);
  updateDrawerHeaderLabels();

  if (!options.skipHash) syncUrlHash(selectedDay);

  requestAnimationFrame(() => scrollActiveDayTabIntoView(options.instantTabScroll ? "instant" : "smooth"));

  if (mapReady) {
    updateMapVisibility();
    if (fit) fitMap(selectedDay);
  }
}

function getMapPadding() {
  const mapEl = document.querySelector(".map-section");
  const mapWidth = mapEl ? mapEl.clientWidth : window.innerWidth;
  const isDesktop = !isMobileViewport();
  const itineraryOpen = drawerState !== "collapsed";
  const panelRect = itineraryPanel.getBoundingClientRect();
  const legendOpen = !atlasLegend.classList.contains("is-collapsed");

  return {
    top: isDesktop ? 112 : 96,
    right: itineraryOpen && isDesktop ? Math.min(panelRect.width + 88, mapWidth * 0.46) : (isDesktop ? 96 : 44),
    bottom: itineraryOpen && !isDesktop
      ? Math.min(panelRect.height + 24, window.innerHeight * 0.6)
      : (isDesktop ? 84 : 96),
    left: isDesktop && legendOpen ? 256 : (isDesktop ? 56 : 24)
  };
}

function fitMap(dayId) {
  if (!mapReady || !map || typeof map.fitBounds !== "function") return;
  const days = dayId === "all" ? tripDays : tripDays.filter((day) => day.id === Number(dayId));
  const coordinates = days.flatMap((day) => day.stops.map((stop) => stop.coords));
  if (!coordinates.length) return;
  const bounds = coordinates.reduce(
    (box, coords) => box.extend(coords),
    new maplibregl.LngLatBounds(coordinates[0], coordinates[0])
  );
  const mapWidth = document.querySelector(".map-section").clientWidth;

  map.fitBounds(bounds, {
    padding: getMapPadding(),
    maxZoom: dayId === "all" ? (mapWidth < 520 ? 5.1 : 7.4) : 12.6,
    duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 850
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

  /* Hide stop text labels at full overview zoom to avoid Tokyo/Kyoto overlap; reveal on zoom in */
  if (map.getLayer("trip-stop-labels")) {
    if (selectedDay === "all") {
      map.setFilter("trip-stop-labels", [
        "any",
        ["all", ["==", ["get", "overviewFeatured"], 1], [">=", ["zoom"], 8.8]],
        [">=", ["zoom"], 10.6]
      ]);
      map.setLayoutProperty("trip-stop-labels", "text-field", [
        "step", ["zoom"],
        ["get", "overviewLabel"],
        10.6, ["get", "label"]
      ]);
      map.setLayoutProperty("trip-stop-labels", "text-size", ["interpolate", ["linear"], ["zoom"], 8.8, 11, 13, 12.5]);
    } else {
      map.setFilter("trip-stop-labels", ["all", ["==", ["get", "dayId"], selectedDay], [">=", ["zoom"], 7.6]]);
      map.setLayoutProperty("trip-stop-labels", "text-field", ["get", "label"]);
      map.setLayoutProperty("trip-stop-labels", "text-size", ["interpolate", ["linear"], ["zoom"], 7.6, 11.2, 12, 12.5]);
    }
  }
}

function markerScaleAtZoom() {
  return Math.max(0.95, Math.min(1.12, 1 + (map.getZoom() - 8) * 0.02));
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
  if (isMobileViewport() && drawerState === "full") {
    setDrawerState("half");
  }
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
  const initialTiles = navigator.onLine ? remoteTiles : localTiles;
  if (!navigator.onLine) mapTileMode = "local";

  rawStyle.sources.openmaptiles.tiles = [initialTiles];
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
      minzoom: 5.8,
      maxzoom: 10.6,
      layout: {
        "text-field": ["get", "name"],
        "text-font": ["Noto Sans Bold"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 5.8, 11, 8, 12.5],
        "text-letter-spacing": 0.16,
        "text-allow-overlap": false,
        "text-optional": true
      },
      paint: {
        "text-color": ["get", "color"],
        "text-opacity": ["interpolate", ["linear"], ["zoom"], 5.8, 0.72, 9.2, 0.58, 10.5, 0],
        "text-halo-color": "rgba(244, 239, 228, 0.9)",
        "text-halo-width": 1.8
      }
    });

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
        "text-size": ["interpolate", ["linear"], ["zoom"], 5.5, 9.8, 10, 10.8, 13, 11.5],
        "text-variable-anchor": ["bottom", "top", "left", "right"],
        "text-radial-offset": 0.65,
        "text-padding": 6,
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
        "text-size": ["interpolate", ["linear"], ["zoom"], 8, 11, 13, 12.5],
        "text-variable-anchor": ["right", "left", "top", "bottom"],
        "text-radial-offset": 1.45,
        "text-padding": 8,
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

    /* Accessible 44px hit-area stop markers wrapping compact jewel pin dots */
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

        const dot = document.createElement("span");
        dot.className = "trip-marker-dot";

        const num = document.createElement("span");
        num.className = "trip-marker-num";
        num.textContent = String(stopIndex + 1);
        dot.appendChild(num);
        element.appendChild(dot);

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
    if (mapTileMode === "online") {
      activateLocalTiles();
    } else if (!mapReady) {
      document.querySelector("#map-loading").classList.add("is-hidden");
    }
  });

  // Safety timeout when offline so loading overlay never traps itinerary reading
  setTimeout(() => {
    if (!mapReady && !navigator.onLine) {
      document.querySelector("#map-loading").classList.add("is-hidden");
      setDrawerState(isMobileViewport() ? "full" : "half");
    }
  }, 3500);
}

/* ===========================
   BOTTOM SHEET / ITINERARY DRAWER
   =========================== */
function setDrawerState(nextState) {
  const desktop = !isMobileViewport();
  const normalized = desktop
    ? (nextState === "collapsed" ? "collapsed" : "half")
    : (["collapsed", "half", "full"].includes(nextState) ? nextState : "collapsed");

  drawerState = normalized;
  const expanded = drawerState !== "collapsed";
  itineraryOverlay.dataset.drawerState = drawerState;
  itineraryToggle.setAttribute("aria-expanded", String(expanded));
  itineraryPanel.hidden = !expanded;
  journeyApp.classList.toggle("is-itinerary-open", expanded);
  updateDrawerHeaderLabels();

  requestAnimationFrame(() => {
    if (map && typeof map.resize === "function") map.resize();
  });
}

function toggleItinerary(forceState) {
  if (typeof forceState === "boolean") {
    setDrawerState(forceState ? "half" : "collapsed");
    return;
  }
  setDrawerState(drawerState === "collapsed" ? "half" : "collapsed");
}

function initDrawerGestures() {
  let startY = 0;
  let startX = 0;
  let tracking = false;
  let fromContent = false;

  const begin = (event, isContent = false) => {
    if (!isMobileViewport() || event.touches.length !== 1) return;
    if (isContent && itineraryContent.scrollTop > 2) return;
    startY = event.touches[0].clientY;
    startX = event.touches[0].clientX;
    tracking = true;
    fromContent = isContent;
  };

  const finish = (event) => {
    if (!tracking || !event.changedTouches.length) return;
    tracking = false;
    const dy = event.changedTouches[0].clientY - startY;
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dy) < 34 || Math.abs(dy) < Math.abs(dx) * 1.15) return;

    if (fromContent) {
      if (dy > 52 && itineraryContent.scrollTop <= 2) {
        if (drawerState === "full") setDrawerState("half");
        else if (drawerState === "half") setDrawerState("collapsed");
      }
      return;
    }

    if (dy < -34) {
      if (drawerState === "collapsed") setDrawerState("half");
      else if (drawerState === "half") setDrawerState("full");
    } else if (dy > 34) {
      if (drawerState === "full") setDrawerState("half");
      else if (drawerState === "half") setDrawerState("collapsed");
    }
  };

  [itineraryToggle, drawerHandleArea, panelHeading].forEach((el) => {
    if (!el) return;
    el.addEventListener("touchstart", (e) => begin(e, false), { passive: true });
    el.addEventListener("touchend", finish, { passive: true });
  });

  if (itineraryContent) {
    itineraryContent.addEventListener("touchstart", (e) => begin(e, true), { passive: true });
    itineraryContent.addEventListener("touchend", finish, { passive: true });
  }

  if (drawerHandleArea) {
    drawerHandleArea.addEventListener("click", () => {
      if (!isMobileViewport()) return;
      setDrawerState(drawerState === "full" ? "half" : "full");
    });
    drawerHandleArea.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setDrawerState(drawerState === "full" ? "half" : "full");
      }
    });
  }
}

/* ===========================
   CHECKLIST (localStorage)
   =========================== */
function loadChecklistState() {
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveChecklistState(state) {
  try {
    localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function renderChecklist() {
  const listEl = document.querySelector("#departure-checklist");
  const progressEl = document.querySelector("#checklist-progress");
  if (!listEl) return;
  const state = loadChecklistState();
  let doneCount = 0;

  listEl.innerHTML = checklistItems.map((item) => {
    const checked = Boolean(state[item.id]);
    if (checked) doneCount += 1;
    return `
      <li class="${checked ? "is-checked" : ""}">
        <label>
          <input type="checkbox" data-checklist-id="${escapeHtml(item.id)}" ${checked ? "checked" : ""} />
          <span class="check-box" aria-hidden="true"><svg><use href="#icon-check"></use></svg></span>
          <span class="check-text">${escapeHtml(item.text)}</span>
        </label>
      </li>
    `;
  }).join("");

  if (progressEl) {
    progressEl.textContent = `已确认 ${doneCount} / ${checklistItems.length}`;
  }
}

/* ===========================
   ONE-PAGE PRINT / EXPORT SHEET
   =========================== */
function buildOnePageSheetMarkup() {
  const rows = tripDays.map((day) => {
    const dayStations = getDayStations(day);
    const regularStations = dayStations.filter((s) => s.tag !== "阴天方案").map((s) => s.name);
    const altStations = dayStations.filter((s) => s.tag === "阴天方案").map((s) => s.name);
    const stationText = altStations.length
      ? `${regularStations.join(" → ")}（阴天：${altStations.join(" → ")}）`
      : regularStations.join(" → ");
    const hotelLabel = day.hotel ? `${day.hotel.name}` : day.lodging;
    const anchorsText = (day.anchors || []).join(" · ");

    return `
      <tr>
        <td class="sheet-col-date"><strong>D${day.id}</strong><span>${escapeHtml(day.date)} ${escapeHtml(day.weekday)}</span></td>
        <td class="sheet-col-city">${escapeHtml(day.city)}</td>
        <td class="sheet-col-stations">${escapeHtml(stationText)}</td>
        <td class="sheet-col-lodging">${escapeHtml(hotelLabel)}</td>
        <td class="sheet-col-anchors">${escapeHtml(anchorsText)}</td>
      </tr>
    `;
  }).join("");

  const hotelFoot = Object.values(window.TRIP_DATA.hotels || {}).map((h) => `
    <div class="sheet-hotel-line">
      <strong>${escapeHtml(h.name)}</strong>（${escapeHtml(h.nights)}）· ${escapeHtml(h.address)} · ${escapeHtml(h.phone)}
    </div>
  `).join("");

  return `
    <div class="onepage-sheet">
      <header class="sheet-header">
        <div>
          <h1>冬、東へ。｜日本九天行程一页纸简洁版</h1>
          <p>2027.01.18 — 01.26 · 大阪进 · 东京出 · 去程 CA857（11:40→15:00）· 回程 CA930（15:00→17:35）</p>
        </div>
        <span class="sheet-badge">JPT 2027 · 9D8N</span>
      </header>
      <table class="sheet-table">
        <thead>
          <tr>
            <th>日期</th>
            <th>城市</th>
            <th>主要车站</th>
            <th>住宿</th>
            <th>锚点时间</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <footer class="sheet-footer">
        <div class="sheet-hotels">${hotelFoot}</div>
        <p class="sheet-footnote">说明：页面交通约价与步行分钟仅供参考，请以铁路/巴士官方及现场时刻为准。</p>
      </footer>
    </div>
  `;
}

function populatePrintSheet() {
  const html = buildOnePageSheetMarkup();
  if (printPreview) printPreview.innerHTML = html;
  if (printSheetRoot) printSheetRoot.innerHTML = html;
}

function openPrintDialog() {
  populatePrintSheet();
  if (notesDialog.open) notesDialog.close();
  printDialog.showModal();
}

function downloadOnePageHtml() {
  const sheetHtml = buildOnePageSheetMarkup();
  const fullDoc = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>JPT 2027 · 九天行程一页纸简洁版</title>
<style>
  @page { size: A4 landscape; margin: 9mm; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 14px; font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; color: #16232e; background: #fff; font-size: 12px; line-height: 1.45; }
  .onepage-sheet { max-width: 1060px; margin: 0 auto; }
  .sheet-header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #16232e; padding-bottom: 8px; margin-bottom: 10px; gap: 12px; }
  .sheet-header h1 { margin: 0; font-size: 18px; }
  .sheet-header p { margin: 3px 0 0; font-size: 11px; color: #4a5a66; }
  .sheet-badge { font-size: 11px; font-weight: 700; padding: 3px 8px; border: 1px solid #16232e; border-radius: 999px; white-space: nowrap; }
  .sheet-table { width: 100%; border-collapse: collapse; }
  .sheet-table th, .sheet-table td { border: 1px solid #cbd3d9; padding: 6px 8px; text-align: left; vertical-align: top; }
  .sheet-table th { background: #f2ece0; font-size: 11.5px; white-space: nowrap; }
  .sheet-col-date { white-space: nowrap; width: 78px; }
  .sheet-col-date strong { display: inline-block; margin-right: 4px; color: #c83e2b; }
  .sheet-col-city { white-space: nowrap; width: 90px; font-weight: 600; }
  .sheet-col-lodging { width: 180px; }
  .sheet-footer { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #aab4bc; font-size: 11px; color: #364552; }
  .sheet-hotel-line { margin-bottom: 3px; }
  .sheet-footnote { margin: 5px 0 0; color: #64717a; font-size: 10.5px; }
</style>
</head>
<body>${sheetHtml}</body>
</html>`;

  const blob = new Blob([fullDoc], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "JPT-2027-九天行程一页纸.html";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  const stationPill = event.target.closest("[data-station-index]");
  if (stationPill) {
    openStationCard(Number(stationPill.dataset.stationIndex), { scrollPill: true });
    return;
  }
  if (event.target.closest("[data-station-close]")) {
    openStationCard(null);
    return;
  }
  const jumpStationBtn = event.target.closest("[data-jump-station]");
  if (jumpStationBtn) {
    jumpToStation(Number(jumpStationBtn.dataset.jumpDay), jumpStationBtn.dataset.jumpStation);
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

document.addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-checklist-id]");
  if (!checkbox) return;
  const state = loadChecklistState();
  state[checkbox.dataset.checklistId] = checkbox.checked;
  saveChecklistState(state);
  renderChecklist();
});

const checklistResetBtn = document.querySelector("#checklist-reset");
if (checklistResetBtn) {
  checklistResetBtn.addEventListener("click", () => {
    saveChecklistState({});
    renderChecklist();
  });
}

function setLegendExpanded(expanded) {
  atlasLegendToggle.setAttribute("aria-expanded", String(expanded));
  atlasLegendBody.hidden = !expanded;
  atlasLegend.classList.toggle("is-collapsed", !expanded);
}

atlasLegendToggle.addEventListener("click", () => {
  const expanded = atlasLegendToggle.getAttribute("aria-expanded") !== "true";
  setLegendExpanded(expanded);
});

if (isMobileViewport()) {
  setLegendExpanded(false);
}

window.addEventListener("resize", () => {
  const nowMobile = isMobileViewport();
  if (nowMobile !== wasMobileViewport) {
    wasMobileViewport = nowMobile;
    if (nowMobile) {
      setLegendExpanded(false);
    } else if (drawerState === "full") {
      setDrawerState("half");
    }
  }
});

function enterJourney(options = {}) {
  if (!appEntered) {
    appEntered = true;
    document.querySelector("#welcome").hidden = true;
    journeyApp.hidden = false;
    document.body.classList.add("journey-open");
    if (!options.skipHash) {
      syncUrlHash(selectedDay);
    }
    if (mapReady) {
      map.resize();
      fitMap(selectedDay);
    } else if (!map) {
      map = true;
      initializeMap().catch(showMapError);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() => scrollActiveDayTabIntoView("instant"));
  }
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

/* Allow swiping up or scrolling down on the poster cover to enter the map */
let heroTouchY = 0;
welcomePoster.addEventListener("touchstart", (event) => {
  if (event.touches.length === 1) heroTouchY = event.touches[0].clientY;
}, { passive: true });
welcomePoster.addEventListener("touchend", (event) => {
  if (!appEntered && event.changedTouches.length === 1) {
    const dy = event.changedTouches[0].clientY - heroTouchY;
    if (dy < -48) enterJourney();
  }
}, { passive: true });
welcomePoster.addEventListener("wheel", (event) => {
  if (!appEntered && event.deltaY > 24) enterJourney();
}, { passive: true });

/* Sync bottom colophon city chips with poster SVG route nodes */
document.querySelectorAll(".city-chip").forEach((chip) => {
  const node = document.querySelector(`.poster-node[data-node="${chip.dataset.city}"]`);
  if (!node) return;
  chip.addEventListener("mouseenter", () => node.classList.add("is-highlighted"));
  chip.addEventListener("mouseleave", () => node.classList.remove("is-highlighted"));
});

/* Sync responsive portrait SVG viewBox so mobile frames Sun + Mt. Fuji + Tokyo Tower + Shinkansen cleanly */
(function syncPosterFraming() {
  const svg = document.querySelector(".poster-svg");
  if (!svg) return;
  function updateViewBox() {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    if (aspect < 0.72) {
      svg.setAttribute("viewBox", "670 -310 720 1320");
    } else if (aspect < 1.15) {
      svg.setAttribute("viewBox", "320 -110 1120 1050");
    } else {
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

itineraryToggle.addEventListener("click", () => toggleItinerary());
itineraryClose.addEventListener("click", () => setDrawerState("collapsed"));

document.querySelector("#open-notes").addEventListener("click", () => {
  renderChecklist();
  notesDialog.showModal();
});
document.querySelector("#close-notes").addEventListener("click", () => notesDialog.close());

function bindDialogBackdropClose(dialog) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        dialog.close();
      }
    }
  });
}
bindDialogBackdropClose(notesDialog);
bindDialogBackdropClose(printDialog);

["#open-print-sheet", "#panel-print-btn", "#notes-open-print"].forEach((sel) => {
  const btn = document.querySelector(sel);
  if (btn) btn.addEventListener("click", openPrintDialog);
});
const closePrintBtn = document.querySelector("#close-print");
if (closePrintBtn) closePrintBtn.addEventListener("click", () => printDialog.close());
const triggerPrintBtn = document.querySelector("#btn-trigger-print");
if (triggerPrintBtn) {
  triggerPrintBtn.addEventListener("click", () => {
    populatePrintSheet();
    printDialog.close();
    requestAnimationFrame(() => window.print());
  });
}
const downloadSheetBtn = document.querySelector("#btn-download-sheet");
if (downloadSheetBtn) downloadSheetBtn.addEventListener("click", downloadOnePageHtml);

window.addEventListener("beforeprint", populatePrintSheet);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (activeStopRef) {
      closeStopNote();
    } else if (drawerState !== "collapsed") {
      setDrawerState("collapsed");
    }
  }
});

/* Hash deep linking (#day1..#day9, #all, #journey) */
function parseRouteHash(hashString) {
  const raw = (hashString || "").trim().toLowerCase();
  const dayMatch = raw.match(/^#day([1-9])$/);
  if (dayMatch) {
    return { enter: true, dayId: Number(dayMatch[1]), openDrawer: true };
  }
  if (raw === "#journey" || raw === "#all") {
    return { enter: true, dayId: "all", openDrawer: false };
  }
  return { enter: false, dayId: "all", openDrawer: false };
}

function applyHashRoute(hashString) {
  const parsed = parseRouteHash(hashString);
  if (parsed.enter) {
    selectDay(parsed.dayId, true, { skipHash: true, instantTabScroll: true });
    enterJourney({ skipHash: true });
    if (parsed.openDrawer) {
      setDrawerState("half");
    }
  } else if (appEntered) {
    showWelcome();
  }
}

window.addEventListener("hashchange", () => {
  applyHashRoute(location.hash);
});

/* Offline banner & Service Worker registration */
function syncOnlineStatus() {
  if (!offlineBanner) return;
  offlineBanner.hidden = navigator.onLine;
}
window.addEventListener("online", syncOnlineStatus);
window.addEventListener("offline", syncOnlineStatus);
syncOnlineStatus();

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("Service Worker registration skipped:", err);
    });
  });
}

/* Initial Boot */
initDrawerGestures();
renderDayTabs();
renderChecklist();
populatePrintSheet();

const initialRoute = parseRouteHash(location.hash);
if (initialRoute.enter) {
  selectDay(initialRoute.dayId, false, { skipHash: true, instantTabScroll: true });
  enterJourney({ skipHash: true });
  if (initialRoute.openDrawer) setDrawerState("half");
} else if (todayDayId !== null) {
  selectDay(todayDayId, false, { skipHash: true, instantTabScroll: true });
  enterJourney();
  setDrawerState("half");
} else {
  selectDay("all", false, { skipHash: true });
}

function showMapError(error) {
  console.error("Map initialization failed", error);
  map = null;
  const loader = document.querySelector("#map-loading");
  if (!navigator.onLine) {
    loader.classList.add("is-hidden");
    if (offlineBanner) offlineBanner.hidden = false;
    setDrawerState(isMobileViewport() ? "full" : "half");
    return;
  }
  loader.innerHTML =
    "<strong>地図を読み込めませんでした</strong><span>通信状態を確認し、ページを再読込みしてください（旅程手帖はそのまま閲覧できます）</span>";
}
