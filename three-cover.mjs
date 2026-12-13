import * as THREE from "./assets/vendor/three.module.mjs";

const canvas = document.querySelector("#three-cover");
const hero = document.querySelector("#welcome");
const clock = document.querySelector("#tokyo-clock");
const period = document.querySelector("#scene-period");
const weatherButtons = [...document.querySelectorAll(".weather-option")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
const clockTimer = new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const palette = { day: new THREE.Color("#c4d9d8"), dusk: new THREE.Color("#e2a486"), night: new THREE.Color("#203a52") };
let weather = "snow";
let targetPointer = { x: 0, y: 0 };
let pointer = { x: 0, y: 0 };
let frameId;
let disposed = false;

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(hero.clientWidth, hero.clientHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = .82;
renderer.setClearColor(0x000000, 0);
camera.position.set(0, 4.3, 17);
camera.lookAt(0, 1.4, 0);

scene.add(new THREE.HemisphereLight(0xbdd9ec, 0x152330, 2.05));
const keyLight = new THREE.DirectionalLight(0xffd4a8, 3.4);
keyLight.position.set(-4, 8, 6);
scene.add(keyLight);

const nightSky = new THREE.Mesh(new THREE.SphereGeometry(55, 32, 24), new THREE.MeshBasicMaterial({ color: 0x192d40, side: THREE.BackSide }));
scene.add(nightSky);
const moon = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24), new THREE.MeshBasicMaterial({ color: 0xf5cfa1 }));
moon.position.set(5.1, 6.3, -7);
scene.add(moon);
const moonGlow = new THREE.PointLight(0xe6a982, 36, 19);
moonGlow.position.copy(moon.position);
scene.add(moonGlow);

const materials = {
  snow: new THREE.MeshStandardMaterial({ color: 0xd9e4df, roughness: .84, flatShading: true }),
  shadowSnow: new THREE.MeshStandardMaterial({ color: 0x8fa6a7, roughness: .92, flatShading: true }),
  dark: new THREE.MeshStandardMaterial({ color: 0x263b48, roughness: .82, flatShading: true }),
  roof: new THREE.MeshStandardMaterial({ color: 0xb84c3d, roughness: .68, flatShading: true }),
  lit: new THREE.MeshStandardMaterial({ color: 0xf2c78c, emissive: 0x7d421d, emissiveIntensity: .48, roughness: .55 }),
  mountain: new THREE.MeshStandardMaterial({ color: 0xb5c4bf, roughness: .97, flatShading: true })
};
const world = new THREE.Group();
scene.add(world);

function addBox(parent, width, height, depth, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y + height / 2, z);
  parent.add(mesh);
  return mesh;
}

function addTieredRoof(parent, width, depth, y, z, material = materials.dark) {
  const roof = new THREE.Mesh(new THREE.ConeGeometry(width * .68, .34, 4), material);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, .52, depth / width);
  roof.position.set(0, y, z);
  parent.add(roof);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(width * 1.05, .08, depth * 1.05), material);
  edge.position.set(0, y - .1, z);
  parent.add(edge);
}

function addOsakaCastle() {
  const castle = new THREE.Group();
  castle.position.set(-9.5, -.2, -2.8);
  castle.scale.setScalar(.82);
  const tiers = [1.65, 1.42, 1.2, .98, .76];
  tiers.forEach((width, index) => {
    const y = index * .77;
    addBox(castle, width, .75, width * .78, materials.snow, 0, y, 0);
    addTieredRoof(castle, width * 1.18, width, y + .77, 0, index % 2 ? materials.dark : materials.roof);
    const window = addBox(castle, width * .42, .2, .035, materials.lit, 0, y + .3, width * .395);
    window.rotation.x = 0;
  });
  const spire = new THREE.Mesh(new THREE.ConeGeometry(.18, .48, 4), materials.roof);
  spire.position.y = 4.32;
  castle.add(spire);
  world.add(castle);
}

function addPagoda() {
  const pagoda = new THREE.Group();
  pagoda.position.set(-1.4, -.25, -1.4);
  pagoda.scale.setScalar(.84);
  for (let tier = 0; tier < 5; tier += 1) {
    const width = 1.15 - tier * .17;
    addBox(pagoda, width * .68, .63, width * .68, tier % 2 ? materials.roof : materials.dark, 0, tier * .76, 0);
    addTieredRoof(pagoda, width, width, tier * .76 + .66, 0, materials.roof);
  }
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(.025, .07, .72, 7), materials.lit);
  finial.position.y = 4.3;
  pagoda.add(finial);
  world.add(pagoda);
}

function addTokyoTower() {
  const tower = new THREE.Group();
  tower.position.set(7.3, -.25, -1.5);
  tower.scale.setScalar(.86);
  const levels = [3.1, 2.1, 1.1, .22];
  levels.forEach((width, index) => {
    const height = index < 2 ? 1.48 : .95;
    const y = index * 1.2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(width * .055, width * .22, height, 4), materials.roof);
    body.position.y = y + height / 2;
    tower.add(body);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, .16, width * .24), materials.lit);
    deck.position.y = y + height;
    tower.add(deck);
  });
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(.018, .08, 1.35, 6), materials.roof);
  antenna.position.y = 5.65;
  tower.add(antenna);
  world.add(tower);
}

function addFuji() {
  const fuji = new THREE.Group();
  fuji.position.set(3.3, -.35, -5.1);
  fuji.scale.setScalar(.86);
  const mountain = new THREE.Mesh(new THREE.ConeGeometry(3.25, 4.9, 7), materials.mountain);
  mountain.rotation.y = .2;
  mountain.position.y = 2.4;
  fuji.add(mountain);
  const snowcap = new THREE.Mesh(new THREE.ConeGeometry(1.27, 1.8, 7), materials.snow);
  snowcap.rotation.y = .2;
  snowcap.position.y = 4.02;
  fuji.add(snowcap);
  world.add(fuji);
}

function addStreet() {
  addBox(world, 25, .22, 8, materials.dark, 0, -.25, 1.2);
  for (let index = 0; index < 20; index += 1) {
    const x = -10 + Math.random() * 20;
    const z = -2 + Math.random() * 2;
    const height = .9 + Math.random() * 2.1;
    const width = .45 + Math.random() * .8;
    const building = new THREE.Group();
    building.position.set(x, -.2, z);
    addBox(building, width, height, .65, index % 4 === 0 ? materials.roof : materials.dark, 0, 0, 0);
    const lights = new THREE.Mesh(new THREE.BoxGeometry(width * .58, .09, .035), materials.lit);
    lights.position.set(0, .42 + Math.random() * (height * .65), .345);
    building.add(lights);
    world.add(building);
  }
  for (let index = 0; index < 13; index += 1) {
    const tree = new THREE.Group();
    tree.position.set(-10 + index * 1.65, -.08, 3.7 + Math.sin(index * 1.9) * .5);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.045, .08, .58, 5), materials.dark);
    trunk.position.y = .29;
    tree.add(trunk);
    const foliage = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.2, 6), materials.snow);
    foliage.position.y = .96;
    tree.add(foliage);
    world.add(tree);
  }
}

function addRail() {
  const points = [new THREE.Vector3(-10, .1, 4.7), new THREE.Vector3(-3, .1, 3.9), new THREE.Vector3(4, .1, 3.5), new THREE.Vector3(10, .1, 4.1)];
  const curve = new THREE.CatmullRomCurve3(points);
  const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, .025, 5, false), materials.lit);
  world.add(rail);
  const train = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, .42, .48), materials.snow);
  body.position.y = .35;
  train.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.34, .52, 4), materials.roof);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(.83, .35, 0);
  train.add(nose);
  const windows = new THREE.Mesh(new THREE.BoxGeometry(.98, .12, .5), materials.lit);
  windows.position.y = .44;
  train.add(windows);
  train.userData.curve = curve;
  world.add(train);
  return train;
}

addFuji();
addOsakaCastle();
addPagoda();
addTokyoTower();
addStreet();
const train = addRail();

const snowCount = 720;
const snowPositions = new Float32Array(snowCount * 3);
for (let index = 0; index < snowCount; index += 1) {
  snowPositions[index * 3] = (Math.random() - .5) * 28;
  snowPositions[index * 3 + 1] = Math.random() * 13;
  snowPositions[index * 3 + 2] = (Math.random() - .5) * 18;
}
const snowGeometry = new THREE.BufferGeometry();
snowGeometry.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
const snowMaterial = new THREE.PointsMaterial({ color: 0xf5f4ec, size: .045, transparent: true, opacity: .88, depthWrite: false });
const snow = new THREE.Points(snowGeometry, snowMaterial);
scene.add(snow);

const rainPositions = new Float32Array(snowCount * 3);
for (let index = 0; index < snowCount; index += 1) {
  rainPositions[index * 3] = snowPositions[index * 3];
  rainPositions[index * 3 + 1] = snowPositions[index * 3 + 1];
  rainPositions[index * 3 + 2] = snowPositions[index * 3 + 2];
}
const rainGeometry = new THREE.BufferGeometry();
rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
const rain = new THREE.Points(rainGeometry, new THREE.PointsMaterial({ color: 0xb5d7e9, size: .035, transparent: true, opacity: .62, depthWrite: false }));
rain.visible = false;
scene.add(rain);

function setWeather(nextWeather) {
  weather = nextWeather;
  snow.visible = weather === "snow";
  rain.visible = weather === "rain";
  weatherButtons.forEach((button) => {
    const active = button.dataset.weather === weather;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

weatherButtons.forEach((button) => button.addEventListener("click", (event) => {
  event.stopPropagation();
  setWeather(button.dataset.weather);
}));

function updateLocalTime() {
  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Tokyo", hour: "2-digit", hourCycle: "h23" }).format(now));
  if (clock) clock.textContent = clockTimer.format(now);
  const isDay = hour >= 6 && hour < 17;
  const isDusk = hour >= 17 && hour < 19;
  scene.fog = new THREE.Fog(isDay ? 0x9bb5bf : isDusk ? 0x785d61 : 0x182b3a, 18, 38);
  if (period) period.textContent = isDay ? "WINTER · DAYLIGHT" : isDusk ? "WINTER · DUSK" : "WINTER · EVENING";
  scene.background = null;
  nightSky.material.color.copy(isDay ? palette.day : isDusk ? palette.dusk : palette.night);
  moon.material.color.set(isDay ? "#eef3df" : isDusk ? "#f5c692" : "#f1d3a7");
  moonGlow.intensity = isDay ? 12 : isDusk ? 25 : 36;
  keyLight.color.set(isDay ? "#e3f3ff" : isDusk ? "#ffd0a0" : "#93b9df");
  keyLight.intensity = isDay ? 2.2 : isDusk ? 3 : 3.4;
}

function resize() {
  const width = hero.clientWidth;
  const height = hero.clientHeight;
  if (!width || !height) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, width < 700 ? 1.2 : 1.6));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.position.x = width < 700 ? 0 : 0;
  camera.position.z = width < 700 ? 22 : 17;
  camera.fov = width < 700 ? 43 : 36;
  camera.updateProjectionMatrix();
}

function onPointerMove(event) {
  const bounds = hero.getBoundingClientRect();
  targetPointer.x = (event.clientX - bounds.left) / bounds.width - .5;
  targetPointer.y = (event.clientY - bounds.top) / bounds.height - .5;
}

function animate(now) {
  if (disposed) return;
  if (hero.hidden) return;
  frameId = requestAnimationFrame(animate);
  pointer.x += (targetPointer.x - pointer.x) * .025;
  pointer.y += (targetPointer.y - pointer.y) * .025;
  world.position.x = -pointer.x * .48;
  world.rotation.y = -pointer.x * .025;
  camera.position.y = (hero.clientWidth < 700 ? 4.7 : 4.3) - pointer.y * .3;
  camera.lookAt(0, 1.35, 0);
  const point = train.userData.curve.getPoint(reducedMotion.matches ? .35 : (now * .000025) % 1);
  train.position.copy(point);
  train.rotation.y = -.035;

  if (weather === "snow" && !reducedMotion.matches) {
    const positions = snow.geometry.attributes.position.array;
    for (let index = 0; index < snowCount; index += 1) {
      const offset = index * 3;
      positions[offset + 1] -= .012 + (index % 5) * .0015;
      positions[offset] += Math.sin(now * .0003 + index) * .0015;
      if (positions[offset + 1] < -.3) positions[offset + 1] = 13;
    }
    snow.geometry.attributes.position.needsUpdate = true;
  }
  if (weather === "rain" && !reducedMotion.matches) {
    const positions = rain.geometry.attributes.position.array;
    for (let index = 0; index < snowCount; index += 1) {
      const offset = index * 3;
      positions[offset + 1] -= .09;
      positions[offset] += .018;
      if (positions[offset + 1] < -.3) positions[offset + 1] = 13;
    }
    rain.geometry.attributes.position.needsUpdate = true;
  }
  moon.position.y = 6.15 + Math.sin(now * .0002) * .08;
  renderer.render(scene, camera);
}

const observer = new ResizeObserver(resize);
observer.observe(hero);
const visibilityObserver = new MutationObserver(() => {
  if (hero.hidden) cancelAnimationFrame(frameId);
  else if (!disposed) frameId = requestAnimationFrame(animate);
});
visibilityObserver.observe(hero, { attributes: true, attributeFilter: ["hidden"] });
hero.addEventListener("pointermove", onPointerMove, { passive: true });
hero.addEventListener("pointerleave", () => { targetPointer.x = 0; targetPointer.y = 0; }, { passive: true });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelAnimationFrame(frameId);
  else if (!disposed) frameId = requestAnimationFrame(animate);
});
reducedMotion.addEventListener?.("change", () => { targetPointer = { x: 0, y: 0 }; });
updateLocalTime();
setInterval(updateLocalTime, 30000);
setWeather("snow");
resize();
frameId = requestAnimationFrame(animate);

window.addEventListener("pagehide", () => {
  disposed = true;
  cancelAnimationFrame(frameId);
  observer.disconnect();
  visibilityObserver.disconnect();
  renderer.dispose();
  snowGeometry.dispose();
  rainGeometry.dispose();
}, { once: true });
