const clock = document.querySelector("#tokyo-clock");
const period = document.querySelector("#scene-period");
const hero = document.querySelector("#welcome");
const weatherButtons = [...document.querySelectorAll(".weather-option")];
const timeFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Tokyo",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23"
});

function updateLocalTime() {
  const now = new Date();
  const tokyoHour = Number(new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Tokyo",
    hour: "2-digit",
    hourCycle: "h23"
  }).format(now));
  clock.textContent = timeFormatter.format(now);
  const phase = tokyoHour >= 6 && tokyoHour < 17 ? "daylight" : tokyoHour < 19 && tokyoHour >= 17 ? "dusk" : "evening";
  period.textContent = `WINTER · ${phase.toUpperCase()}`;
  hero.dataset.time = phase;
}

weatherButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const weather = button.dataset.weather;
    hero.dataset.weather = weather;
    weatherButtons.forEach((option) => {
      const active = option === button;
      option.classList.toggle("is-active", active);
      option.setAttribute("aria-pressed", String(active));
    });
  });
});

hero.dataset.weather = "snow";
updateLocalTime();
setInterval(updateLocalTime, 30000);
