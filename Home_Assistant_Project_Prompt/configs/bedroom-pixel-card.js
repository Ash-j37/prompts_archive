/**
 * Bedroom Pixel Window Card for Home Assistant Lovelace (Echo Show 5 · White Bezel)
 * High-detail hi-bit pixel-art bedroom window scenes with a reactive blue-grey cat,
 * live CSS/Canvas weather animations, breathing/blinking/happy expression sprites,
 * dynamic floating emoji thought bubble, compact white Now Playing card, and a
 * warm light 3D-beveled pixel button rail wired to all 6 Bedroom Echo actions.
 */

const BPC_TAG = "bedroom-pixel-card";
const BPC_VERSION = "2.7.3";

const BPC_DEFAULTS = {
  room_name: "Bedroom",
  weather_entity: "weather.home",
  sun_entity: "sun.sun",
  media_entity: "media_player.bedroom_echo",
  fan_entity: "switch.bedroom_bedroom_fan",
  lights_entity: "light.living_room_all_lights",
  lights_fairy_entity: "switch.living_room_dining_room_lights",
  lights_script: "script.toggle_all_house_lights",
  night_entity: "switch.bedroom_echo_screensaver_active",
  night_brightness_switch: "switch.bedroom_echo_screensaver_brightness",
  night_brightness_level: "number.bedroom_echo_screensaver_brightness_level",
  night_min_brightness: 1,
  night_normal_brightness: 20,
  screen_light_entity: "light.bedroom_echo_screen",
  adaptive_brightness_entity: "switch.bedroom_echo_adaptive_brightness",
  panel_brightness_entity: "sensor.bedroom_echo_panel_brightness",
  alarm_url: "ks://alarms",
  ambient_script: "script.play_random_ambient_nature",
  meditate_script: "script.play_random_meditation",
  asset_base: "/local/bedroom_cat",
};

const BPC_EMOJIS = {
  sunny: ["🌞", "😎", "🌻", "🦋", "✨"],
  cloudy: ["🪁", "🐤", "☁️", "🍃"],
  cloudy_golden: ["🌅", "🌇", "✨", "🍃"],
  cloudy_dusk: ["🌙", "✨", "🦉", "🍃"],
  rain: ["⛈️", "☔️", "💧", "☕️"],
  sleet: ["☃️", "🥶", "❄️", "🧣"],
  snow_dusk: ["❄️", "🌙", "🧣", "☕️"],
  snow_night: ["💤", "❄️", "🌙", "⭐"],
  night_awake: ["🌙", "⭐", "🦉", "✨"],
  day_sleep: ["💤", "😴", "☁️"],
  night: ["💤", "🌙", "⭐", "🦉"],
  nap: ["💤", "😴", "☁️"],
  meditate: ["🧘"],
  tap: ["😄", "😊", "😙", "🤗", "😻", "💖"],
  music: ["🎧", "🎵", "🎶"],
};

// Exact per-track ambient emoji reactions (verified from /bedroom-echo/ambient)
const BPC_AMBIENT_EMOJIS = [
  ["thunderstorm on the beach", ["⛈️", "🏖️", "⚡"]],
  ["crackling campfire", ["🔥", "🪵", "✨"]],
  ["blazing fireplace", ["🔥", "🏠", "🧣"]],
  ["sunset beach waves", ["🌊", "🌅", "🐚"]],
  ["rainforest storm", ["🌧️", "🌴", "⚡"]],
  ["daytime rainforest", ["🌿", "🦜", "🍃"]],
  ["mountain stream", ["💧", "⛰️", "🌲"]],
  ["rain on a tent", ["⛺", "🌧️", "💤"]],
];

const BPC_AMBIENT_TRACKS = [
  { title: "Thunderstorm on the Beach", emoji: "⛈️", url: "library://track/1366" },
  { title: "Crackling Campfire", emoji: "🔥", url: "library://track/1360" },
  { title: "Blazing Fireplace", emoji: "🪵", url: "library://track/1359" },
  { title: "Sunset Beach Waves", emoji: "🌊", url: "library://track/1365" },
  { title: "Rainforest Storm", emoji: "🌧️", url: "library://track/1364" },
  { title: "Daytime Rainforest", emoji: "🌿", url: "library://track/1361" },
  { title: "Mountain Stream", emoji: "⛰️", url: "library://track/1362" },
  { title: "Rain on a Tent", emoji: "⛺", url: "library://track/1363" },
];

const BPC_MEDITATE_TRACKS = [
  { title: "Box Breathing 4-4-4-4", meta: "5.5m", emoji: "🧘", url: "library://track/1342" },
  { title: "4-7-8 Sleep Breathing", meta: "5.2m", emoji: "🌙", url: "library://track/1344" },
  { title: "Breathing Meditation", meta: "5m", emoji: "🌬️", url: "library://track/1352" },
  { title: "Body Scan for Sleep", meta: "13m", emoji: "💤", url: "library://track/1351" },
  { title: "Short Body Scan", meta: "3m", emoji: "✨", url: "library://track/1349" },
  { title: "Breath, Sound, Body", meta: "12m", emoji: "🔔", url: "library://track/1353" },
  { title: "Complete Meditation", meta: "19m", emoji: "🪷", url: "library://track/1345" },
  { title: "Loving Kindness", meta: "9m", emoji: "💛", url: "library://track/1350" },
  { title: "Working with Difficulties", meta: "7m", emoji: "🌤️", url: "library://track/1346" },
  { title: "Body & Sound", meta: "3m", emoji: "🎵", url: "library://track/1354" },
  { title: "Health Body Scan", meta: "14m", emoji: "💚", url: "library://track/1356" },
  { title: "Loving Kindness", meta: "11m", emoji: "🤍", url: "library://track/1357" },
  { title: "Difficulties & Calm", meta: "8m", emoji: "🍃", url: "library://track/1347" },
  { title: "Tibetan Singing Bowls", meta: "8m", emoji: "🥣", url: "library://track/1348" },
  { title: "Guided Resonant Breathing", meta: "", emoji: "🌊", url: "library://track/1355" },
  { title: "Resonant Breathing Tones", meta: "20m", emoji: "🎧", url: "library://track/1358" },
];

const BPC_MEDITATE_KEYWORDS = [
  "meditat", "breathing", "body scan", "loving kindness",
  "difficulties", "singing bowls", "resonant", "breath, sound", "body & sound",
];

// RAM-lean painted scene registry (only active scene's PNGs stay decoded in memory)
const BPC_SCENES = {
  sunny: {
    base: "bedroom_cat_sunny.png",
    blink: "bedroom_cat_sunny_blink.png",
    happy: "bedroom_cat_sunny_happy.png",
    music: "bedroom_cat_sunny_music.png",
    inhale: null,
    overlay: "sunny",
    awake: true,
  },
  cloudy: {
    base: "bedroom_cat_cloudy.png",
    blink: "bedroom_cat_cloudy_blink.png",
    happy: "bedroom_cat_happy.png",
    music: "bedroom_cat_cloudy_music.png",
    inhale: null,
    overlay: "none",
    awake: true,
  },
  cloudy_golden: {
    base: "bedroom_cat_cloudy_golden.png",
    blink: "bedroom_cat_cloudy_golden_blink.png",
    happy: "bedroom_cat_cloudy_golden_happy.png",
    music: "bedroom_cat_cloudy_golden_music.png",
    inhale: null,
    overlay: "golden",
    awake: true,
  },
  cloudy_dusk: {
    base: "bedroom_cat_cloudy_dusk.png",
    blink: "bedroom_cat_cloudy_dusk_blink.png",
    happy: "bedroom_cat_cloudy_dusk_happy.png",
    music: "bedroom_cat_cloudy_dusk_music.png",
    inhale: null,
    overlay: "dusk",
    awake: true,
  },
  rain: {
    base: "bedroom_cat_rain.png",
    blink: "bedroom_cat_rain_blink.png",
    happy: "bedroom_cat_rain_happy.png",
    music: "bedroom_cat_rain_music.png",
    inhale: null,
    overlay: "rain",
    awake: true,
  },
  day_sleep: {
    base: "bedroom_cat_day_sleep.png",
    blink: null,
    happy: null,
    music: null,
    inhale: "bedroom_cat_day_sleep_inhale.png",
    overlay: "none",
    awake: false,
  },
  sleet: {
    base: "bedroom_cat_sleet.png",
    blink: null,
    happy: null,
    music: null,
    inhale: null,
    overlay: "sleet",
    awake: false,
  },
  snow_dusk: {
    base: "bedroom_cat_snow_dusk.png",
    blink: null,
    happy: null,
    music: null,
    inhale: null,
    overlay: "snow_dusk",
    awake: false,
  },
  snow_night: {
    base: "bedroom_cat_snow_night.png",
    blink: null,
    happy: null,
    music: null,
    inhale: "bedroom_cat_snow_night_inhale.png",
    overlay: "snow_night",
    awake: false,
  },
  night_awake: {
    base: "bedroom_cat_night_awake.png",
    blink: "bedroom_cat_night_awake_blink.png",
    happy: "bedroom_cat_night_awake_happy.png",
    music: "bedroom_cat_night_awake_music.png",
    inhale: null,
    overlay: "night",
    awake: true,
  },
  night: {
    base: "bedroom_cat_night.png?v=3",
    blink: null,
    happy: null,
    music: null,
    inhale: "bedroom_cat_night_inhale.png?v=3",
    overlay: "night",
    awake: false,
  },
};

const BPC_WEATHER_LABELS = {
  "clear-night": "Clear Night",
  cloudy: "Cloudy",
  exceptional: "Exceptional",
  fog: "Fog",
  hail: "Hail",
  lightning: "Lightning",
  "lightning-rainy": "Storm",
  partlycloudy: "Partly Cloudy",
  pouring: "Heavy Rain",
  rainy: "Rain",
  snowy: "Snow",
  "snowy-rainy": "Sleet",
  sunny: "Sunny",
  windy: "Windy",
  "windy-variant": "Breezy",
};

const BPC_ICONS = {
  fan: `<svg viewBox="0 0 24 24"><path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"/><circle cx="12" cy="12" r="1.5"/></svg>`,
  lights: `<svg viewBox="0 0 24 24"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
  night: `<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  alarm: `<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/></svg>`,
  ambient: `<svg viewBox="0 0 24 24"><path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M2 7c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/></svg>`,
  meditate: `<svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="2.2"/><path d="M12 10.5c-2.5 0-4.5 2-4.5 4.5 0 1.2 1 2 2.5 2h4c1.5 0 2.5-.8 2.5-2 0-2.5-2-4.5-4.5-4.5Z"/><path d="M4.5 18.5c2 0 3.5-1 5-1h5c1.5 0 3 1 5 1"/></svg>`,
  prev: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="none"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>`,
  next: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="none"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
  play: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="none"><path d="M8 5v14l11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="none"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>`,
  music: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  shuffle: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>`,
  repeat: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`,
};

// Star Ocean 2–style inline SVG emotion sprites (compositor-friendly transform/opacity animations)
const BPC_SO2_SVGS = {
  question: `<svg class="so2-svg so2-q" viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
    <path d="M12.5 14.2c0-4.6 3.5-7.7 8.4-7.7 4.7 0 8.1 2.9 8.1 7.2 0 3.1-1.6 5.2-4.6 6.8-2 1.1-2.5 1.9-2.5 3.6v1.1" fill="none" stroke="#5a3514" stroke-width="7.2" stroke-linecap="round"/>
    <path d="M12.5 14.2c0-4.6 3.5-7.7 8.4-7.7 4.7 0 8.1 2.9 8.1 7.2 0 3.1-1.6 5.2-4.6 6.8-2 1.1-2.5 1.9-2.5 3.6v1.1" fill="none" stroke="#f5a623" stroke-width="4" stroke-linecap="round"/>
    <circle cx="21.9" cy="31.8" r="3.4" fill="#5a3514"/>
    <circle cx="21.9" cy="31.8" r="1.9" fill="#f5a623"/>
  </svg>`,
  surprise: `<svg class="so2-svg so2-bang" viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
    <path d="M20 6.5v17.2" stroke="#5c1a16" stroke-width="8" stroke-linecap="round"/>
    <path d="M20 6.5v17.2" stroke="#f05a4a" stroke-width="4.6" stroke-linecap="round"/>
    <circle cx="20" cy="31.8" r="3.8" fill="#5c1a16"/>
    <circle cx="20" cy="31.8" r="2.2" fill="#f05a4a"/>
  </svg>`,
  heart: `<svg class="so2-svg so2-heart" viewBox="0 0 44 40" width="34" height="30" aria-hidden="true">
    <path d="M22 35.5C19.5 33.4 6 23.8 6 13.8 6 8.3 10.3 4.5 15.2 4.5c3 0 5.5 1.5 6.8 3.9 1.3-2.4 3.8-3.9 6.8-3.9 4.9 0 9.2 3.8 9.2 9.3 0 10-13.5 19.6-16 21.7Z" fill="#ff6b8b" stroke="#6b2b3a" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M13.5 10.2c-1.8.8-3 2.5-3 4.4" fill="none" stroke="#ffd6df" stroke-width="2.6" stroke-linecap="round"/>
    <circle class="so2-spark s1" cx="6.5" cy="6.5" r="2" fill="#ffcf56"/>
    <circle class="so2-spark s2" cx="38" cy="7.5" r="1.8" fill="#ff9eb5"/>
  </svg>`,
  music: `<svg class="so2-svg so2-music" viewBox="0 0 48 36" width="38" height="29" aria-hidden="true">
    <g class="so2-note-a">
      <path d="M14.5 23.5V9.2l11.5-2.6v14.1" fill="none" stroke="#4f3758" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14.5 12.6l11.5-2.6" stroke="#4f3758" stroke-width="3.2" stroke-linecap="round"/>
      <ellipse cx="11.2" cy="24.2" rx="4.2" ry="3.2" transform="rotate(-16 11.2 24.2)" fill="#e86e8a" stroke="#4f3758" stroke-width="2"/>
      <ellipse cx="22.7" cy="21.4" rx="4.2" ry="3.2" transform="rotate(-16 22.7 21.4)" fill="#5c9ce6" stroke="#4f3758" stroke-width="2"/>
    </g>
    <g class="so2-note-b">
      <path d="M36.5 25V12.5l6.5 2" fill="none" stroke="#4f3758" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="33.5" cy="25.6" rx="3.7" ry="2.8" transform="rotate(-16 33.5 25.6)" fill="#f3b444" stroke="#4f3758" stroke-width="2"/>
    </g>
  </svg>`,
  ellipsis: `<div class="so2-dots" aria-hidden="true">
    <span class="so2-dot d1"></span>
    <span class="so2-dot d2"></span>
    <span class="so2-dot d3"></span>
  </div>`,
  sleep: `<div class="so2-zzz" aria-hidden="true">
    <span class="so2-z z1">z</span>
    <span class="so2-z z2">Z</span>
  </div>`,
  sweat: `<svg class="so2-svg so2-sweat" viewBox="0 0 36 40" width="28" height="31" aria-hidden="true">
    <path d="M18 5c0 0-11 13.5-11 21.2C7 32.3 12 36.5 18 36.5s11-4.2 11-10.3C29 18.5 18 5 18 5Z" fill="#8fd3ff" stroke="#2f5678" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M13.5 25.5c0 2.7 1.4 4.8 3.6 5.6" fill="none" stroke="#eef9ff" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,
};

function bpcEnsureFonts() {
  const id = "bpc-fonts";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=Outfit:wght@400;500;600&display=swap";
  document.head.appendChild(link);
}

function bpcWeatherIcon(state) {
  const s = (state || "").toLowerCase();
  if (s === "sunny") {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#f6c945" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="#f6c945"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
  }
  if (s === "clear-night") {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="#a8c7fa"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }
  if (s === "rainy" || s === "pouring" || s === "lightning-rainy") {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#8ab4f8" stroke-width="2" stroke-linecap="round"><path d="M7 15h10a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8 7.2 3.5 3.5 0 0 0 7 15z" fill="#e6e9f0" stroke="none"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/></svg>`;
  }
  if (s === "snowy" || s === "snowy-rainy" || s === "hail") {
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M7 15h10a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8 7.2 3.5 3.5 0 0 0 7 15z" fill="#eef3f9"/><circle cx="9" cy="19" r="1.2" fill="#cfe4ff"/><circle cx="13" cy="20" r="1.2" fill="#cfe4ff"/><circle cx="16.5" cy="18.5" r="1.2" fill="#cfe4ff"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="16" height="16" fill="#eef3f9"><path d="M6.5 18h11a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.6 9a4 4 0 0 0-1.1 9z"/></svg>`;
}

function bpcFormatTime(d) {
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return { hm: `${h}:${m}`, ampm };
}

function bpcFormatDate(d) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function bpcSolarPhase(sunEntity) {
  if (!sunEntity) return { phase: "day", isAbove: true, nextLabel: "", nextIcon: "" };
  const attrs = sunEntity.attributes || {};
  const elev = typeof attrs.elevation === "number" ? attrs.elevation : (sunEntity.state === "below_horizon" ? -12 : 18);
  const rising = !!attrs.rising;
  const isAbove = sunEntity.state !== "below_horizon";

  let phase = "day";
  if (elev < -6) phase = "night";
  else if (elev < -0.8) phase = rising ? "dawn" : "dusk";
  else if (elev < 7) phase = rising ? "sunrise" : "sunset";

  const iso = isAbove ? attrs.next_setting : attrs.next_rising;
  let nextLabel = "";
  if (iso) {
    const d = new Date(iso);
    if (!isNaN(d.getTime())) {
      const { hm, ampm } = bpcFormatTime(d);
      nextLabel = `${hm} ${ampm}`;
    }
  }
  const nextIcon = isAbove
    ? `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ffb07a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3"/><path d="M4.9 10.1l2.1 2.1"/><path d="M19.1 10.1l-2.1 2.1"/><path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M9 7l3 3 3-3"/></svg>`
    : `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ffd27d" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3"/><path d="M4.9 10.1l2.1 2.1"/><path d="M19.1 10.1l-2.1 2.1"/><path d="M3 18h18"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M9 6l3-3 3 3"/></svg>`;
  return { phase, isAbove, nextLabel, nextIcon };
}

class BedroomPixelCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { ...BPC_DEFAULTS };
    this._hass = null;
    this._built = false;
    this._clockTimer = null;
    this._emojiTimer = null;
    this._bubbleCycleTimer = null;
    this._bubbleKey = "";
    this._wakeBurstUntil = 0;
    this._blinkTimer = null;
    this._happyTimer = null;
    this._napTimer = null;
    this._scene = null;
    this._overrideMode = null; // "tap" | null
    this._localSleep = false;
    this._isNapping = false;
    this._sleepPetCount = 0;
    this._sleepPetResetTimer = null;
    this._forceAwakeUntil = 0;
    this._isMeditating = false;
    this._ambientMatch = null;
    this._emojiIdx = 0;
    this._forecast = null;
    this._hourlySummary = "";
    this._forecastAt = 0;
    this._forecastLoading = false;
    this._isPlaying = false;
    this._solarPhase = "day";
  }

  setConfig(config) {
    this._config = { ...BPC_DEFAULTS, ...(config || {}) };
    if (this._built) this._updateAll();
  }

  getCardSize() { return 8; }

  static getStubConfig() { return { ...BPC_DEFAULTS }; }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) this._build();
    this._updateAll();
    this._maybeFetchForecast();
  }

  connectedCallback() {
    bpcEnsureFonts();
    if (!this._built) this._build();
    this._startTimers();
    this._bindStageResize();
    this._syncStageFrame();
  }

  disconnectedCallback() {
    if (this._stageRO) {
      this._stageRO.disconnect();
      this._stageRO = null;
    }
    if (this._onWinResize) {
      window.removeEventListener("resize", this._onWinResize);
      this._onWinResize = null;
    }
    clearInterval(this._clockTimer);
    clearInterval(this._emojiTimer);
    clearTimeout(this._bubbleCycleTimer);
    clearTimeout(this._blinkTimer);
    clearTimeout(this._happyTimer);
    clearTimeout(this._napTimer);
    clearTimeout(this._sleepPetResetTimer);
    this._clockTimer = null;
    this._emojiTimer = null;
    this._bubbleCycleTimer = null;
    this._blinkTimer = null;
    this._happyTimer = null;
    this._napTimer = null;
    this._sleepPetResetTimer = null;
  }

  _startTimers() {
    clearInterval(this._clockTimer);
    clearInterval(this._emojiTimer);
    clearTimeout(this._bubbleCycleTimer);
    clearTimeout(this._blinkTimer);
    clearTimeout(this._napTimer);

    this._updateClock();
    this._clockTimer = setInterval(() => this._updateClock(), 15000);
    this._scheduleBlink();
    this._scheduleNextNap();
    this._renderEmoji(true);
  }

  _scheduleNextNap() {
    clearTimeout(this._napTimer);
    // Random cozy daytime nap every 45–90 min lasting 15–28 min
    const delay = (45 + Math.random() * 45) * 60 * 1000;
    this._napTimer = setTimeout(() => {
      const def = BPC_SCENES[this._scene];
      const daytime = this._solarPhase === "day" || this._solarPhase === "sunrise" || this._solarPhase === "sunset";
      if (daytime && def && def.awake && def.blink && !this._isMeditating && !this._localSleep) {
        this._isNapping = true;
        this._updateAll();
        const dur = (15 + Math.random() * 13) * 60 * 1000;
        this._napTimer = setTimeout(() => {
          this._isNapping = false;
          this._updateAll();
          if (this.isConnected) this._scheduleNextNap();
        }, dur);
      } else if (this.isConnected) {
        this._scheduleNextNap();
      }
    }, delay);
  }

  _isMusicSmile() {
    const def = BPC_SCENES[this._scene];
    return Boolean(def?.awake && def?.music && this._isPlaying && !this._isMeditating && !this._isNapping);
  }

  _scheduleBlink() {
    clearTimeout(this._blinkTimer);
    const wait = 3800 + Math.random() * 2800;
    this._blinkTimer = setTimeout(() => {
      const def = BPC_SCENES[this._scene];
      const blinkLayer = this.shadowRoot?.getElementById("cat-blink");
      if (
        blinkLayer && def?.blink &&
        this._overrideMode !== "tap" && !this._isMeditating && !this._isNapping && !this._isMusicSmile()
      ) {
        blinkLayer.classList.add("show");
        setTimeout(() => {
          if (!this._isMeditating && !this._isNapping && !this._isMusicSmile() && this._overrideMode !== "tap") {
            blinkLayer.classList.remove("show");
          }
        }, 190);
      }
      if (this.isConnected) this._scheduleBlink();
    }, wait);
  }

  _build() {
    this._built = true;
    const base = this._config.asset_base;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100vh;
          height: 100dvh;
          overflow: hidden;
          background: #f4efe6;
          color: #2c2520;
          font-family: "Inter", system-ui, -apple-system, sans-serif;
          user-select: none;
          -webkit-user-select: none;
          box-sizing: border-box;
        }
        *, *::before, *::after { box-sizing: border-box; }

        /* Upper Cozy Pixel Window Stage */
        .scene-stage {
          position: relative;
          flex: 1 1 auto;
          min-height: 0;
          width: 100%;
          overflow: hidden;
          background: #232a3b;
        }

        .scene-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center bottom;
          opacity: 0;
          transition: opacity 700ms ease;
          pointer-events: none;
          transform-origin: 76% 86%;
        }
        .scene-img.active {
          opacity: 1;
        }
        /* Gentle chest breathe only for sleeping night sprite (keeps moon/stars/lamp locked) */
        .cat-sleep-breathe {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center bottom;
          pointer-events: none;
          opacity: 0;
          clip-path: inset(48% 8% 12% 54% round 36px);
          z-index: 2;
        }
        .cat-sleep-breathe.active {
          animation: sleepInhale 4.6s ease-in-out infinite;
        }
        @keyframes sleepInhale {
          0%, 100% { opacity: 0; }
          45%, 55% { opacity: 1; }
        }

        /* Seamless Cat Expression Layers (blink & joyful happy tap sprite)
           Pure pixel-aligned opacity crossfade with NO transform bounce or clip seam. */
        .cat-expr {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center bottom;
          pointer-events: none;
          opacity: 0;
          transition: opacity 140ms ease;
          z-index: 2;
        }
        .cat-expr.show {
          opacity: 1;
        }
        .thought-cloud.pop {
          animation: bubblePop 420ms cubic-bezier(0.22, 1.4, 0.36, 1) 1;
        }
        @keyframes bubblePop {
          0%   { transform: scale(1); }
          40%  { transform: scale(1.22) translateY(-4px); }
          100% { transform: scale(1); }
        }

        /* Soft readability feather for clock & weather */
        .hud-feather {
          position: absolute;
          top: 0;
          left: 0;
          width: 58%;
          height: 54%;
          z-index: 3;
          pointer-events: none;
          background: radial-gradient(ellipse 88% 82% at 0% 0%, rgba(12, 18, 30, 0.42) 0%, rgba(12, 18, 30, 0.14) 54%, rgba(12, 18, 30, 0) 100%);
        }

        /* Live CSS Weather Animation Overlay — locked to rendered 16:9 image frame */
        .wx-overlay {
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
          overflow: hidden;
        }
        .wx-frame {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .wx-clip-stars {
          position: absolute;
          inset: 0;
          pointer-events: none;
          clip-path: polygon(8.2% 27.1%, 48.8% 27.1%, 48.8% 34.7%, 44.0% 36.2%, 39.0% 38.4%, 35.5% 45.3%, 29.0% 47.1%, 22.0% 43.1%, 15.0% 39.8%, 8.2% 41.3%);
          -webkit-clip-path: polygon(8.2% 27.1%, 48.8% 27.1%, 48.8% 34.7%, 44.0% 36.2%, 39.0% 38.4%, 35.5% 45.3%, 29.0% 47.1%, 22.0% 43.1%, 15.0% 39.8%, 8.2% 41.3%);
        }
        .wx-clip-outdoor-left {
          position: absolute;
          inset: 0;
          pointer-events: none;
          clip-path: polygon(8.0% 27.1%, 49.3% 27.1%, 49.3% 53.3%, 40.0% 53.3%, 35.0% 59.2%, 34.0% 74.8%, 4.2% 74.8%);
          -webkit-clip-path: polygon(8.0% 27.1%, 49.3% 27.1%, 49.3% 53.3%, 40.0% 53.3%, 35.0% 59.2%, 34.0% 74.8%, 4.2% 74.8%);
        }
        .wx-clip-outdoor-right {
          position: absolute;
          inset: 0;
          pointer-events: none;
          clip-path: polygon(53.2% 27.1%, 75.5% 27.1%, 75.5% 41.7%, 82.8% 43.1%, 82.8% 51.9%, 74.5% 51.9%, 71.5% 46.0%, 66.0% 42.4%, 61.5% 47.5%, 59.0% 57.7%, 59.0% 74.8%, 53.2% 74.8%);
          -webkit-clip-path: polygon(53.2% 27.1%, 75.5% 27.1%, 75.5% 41.7%, 82.8% 43.1%, 82.8% 51.9%, 74.5% 51.9%, 71.5% 46.0%, 66.0% 42.4%, 61.5% 47.5%, 59.0% 57.7%, 59.0% 74.8%, 53.2% 74.8%);
        }
        @keyframes wxRain {
          0%   { transform: translate(16px, -24px) rotate(16deg); opacity: 0; }
          18%  { opacity: 0.65; }
          85%  { opacity: 0.55; }
          100% { transform: translate(-42px, 420px) rotate(16deg); opacity: 0; }
        }
        @keyframes wxSnow {
          0%   { transform: translate(8px, -16px); opacity: 0; }
          15%  { opacity: 0.85; }
          85%  { opacity: 0.72; }
          100% { transform: translate(-24px, 380px); opacity: 0; }
        }
        @keyframes wxMote {
          0%, 100% { transform: translate(0, 0); opacity: 0.25; }
          50% { transform: translate(10px, -14px); opacity: 0.78; }
        }
        @keyframes wxTwinkle {
          0%, 100% { opacity: 0.18; transform: scale(0.8); }
          50% { opacity: 0.95; transform: scale(1.25); }
        }
        @keyframes wxLamp {
          0%, 100% { opacity: 0.18; }
          50% { opacity: 0.32; }
        }
        @keyframes wxBeam {
          0%, 100% { opacity: 0.12; }
          50% { opacity: 0.24; }
        }
        .p-rain {
          position: absolute;
          width: 1.8px;
          height: 22px;
          border-radius: 99px;
          background: linear-gradient(to bottom, rgba(220,238,255,0), rgba(220,238,255,0.88));
          animation: wxRain linear infinite;
        }
        .p-sleet {
          position: absolute;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 0 6px rgba(215, 236, 255, 0.85);
          animation: wxSnow linear infinite;
        }
        .p-mote {
          position: absolute;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #fff6c2;
          box-shadow: 0 0 6px rgba(255, 236, 150, 0.85);
          animation: wxMote ease-in-out infinite;
        }
        .p-star {
          position: absolute;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #fffef0;
          box-shadow: 0 0 5px #ffffff;
          animation: wxTwinkle ease-in-out infinite;
        }
        .lamp-halo {
          position: absolute;
          right: -40px;
          bottom: 30px;
          width: 240px;
          height: 240px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 198, 108, 0.52) 0%, transparent 70%);
          animation: wxLamp 4.5s ease-in-out infinite;
        }
        .sun-sheen {
          position: absolute;
          top: -20%;
          right: 12%;
          width: 28%;
          height: 150%;
          transform: rotate(28deg);
          background: linear-gradient(90deg, transparent, rgba(255, 246, 190, 0.45), transparent);
          animation: wxBeam 6s ease-in-out infinite;
        }

        /* Interactive Hotspot over the Blue-Grey Cat */
        .cat-hotspot {
          position: absolute;
          right: 4%;
          bottom: 8%;
          width: 40%;
          height: 54%;
          z-index: 6;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        /* Subtle Pixel-Crisp Reaction Particles on Cat Tap (no raw emoji spam) */
        @keyframes fxDriftLeft {
          0%   { transform: translate(-50%, -20%) scale(0.45); opacity: 0; }
          20%  { transform: translate(-65%, -42%) scale(1.08); opacity: 1; }
          100% { transform: translate(-115%, -195%) scale(0.75); opacity: 0; }
        }
        @keyframes fxDriftRight {
          0%   { transform: translate(-50%, -20%) scale(0.4); opacity: 0; }
          22%  { transform: translate(-30%, -46%) scale(1.05); opacity: 0.95; }
          100% { transform: translate(28%, -185%) scale(0.65); opacity: 0; }
        }
        @keyframes fxDriftUp {
          0%   { transform: translate(-50%, -10%) scale(0.5); opacity: 0; }
          22%  { transform: translate(-50%, -40%) scale(1.05); opacity: 0.95; }
          100% { transform: translate(-42%, -185%) scale(0.8); opacity: 0; }
        }
        @keyframes fxWakePop {
          0%   { transform: translate(-50%, -50%) scale(0.3) rotate(0deg); opacity: 0; }
          28%  { transform: translate(var(--dx, 0px), var(--dy, -18px)) scale(1.1) rotate(18deg); opacity: 1; }
          100% { transform: translate(calc(var(--dx, 0px) * 1.45), calc(var(--dy, -18px) * 1.45)) scale(0.55) rotate(36deg); opacity: 0; }
        }
        .tap-fx {
          position: absolute;
          z-index: 7;
          pointer-events: none;
          display: flex;
          align-items: center;
          justify-content: center;
          will-change: transform, opacity;
        }
        .tap-fx.left  { animation: fxDriftLeft 880ms cubic-bezier(0.22, 0.85, 0.36, 1) forwards; }
        .tap-fx.right { animation: fxDriftRight 820ms cubic-bezier(0.22, 0.85, 0.36, 1) forwards; }
        .tap-fx.up    { animation: fxDriftUp 920ms ease-out forwards; }
        .tap-fx.wake  { animation: fxWakePop 640ms cubic-bezier(0.22, 1.3, 0.36, 1) forwards; }
        .tap-fx-z {
          font-family: "Outfit", "Inter", sans-serif;
          font-size: 13px;
          font-weight: 800;
          color: #5d73a3;
          text-shadow: 0 1px 0 rgba(255, 255, 255, 0.9);
          line-height: 1;
        }

        /* Star Ocean 2–style Animated Emotion Bubble */
        .thought-wrap {
          position: absolute;
          right: 19%;
          bottom: 57%;
          z-index: 5;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          transform-origin: 42% 100%;
          opacity: 0;
          transform: translateY(10px) scale(0.32);
          transition: opacity 220ms ease, transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .thought-wrap.visible {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        .thought-wrap.pop-in {
          animation: so2PopIn 360ms cubic-bezier(0.22, 1.55, 0.36, 1) forwards;
        }
        .thought-wrap.pop-out {
          animation: so2PopOut 260ms ease-in forwards;
        }
        @keyframes so2PopIn {
          0%   { opacity: 0; transform: translateY(12px) scale(0.25); }
          62%  { opacity: 1; transform: translateY(-4px) scale(1.12); }
          82%  { opacity: 1; transform: translateY(1px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes so2PopOut {
          0%   { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(6px) scale(0.45); }
        }
        .thought-cloud {
          min-width: 62px;
          height: 48px;
          padding: 0 12px;
          background: rgba(255, 253, 247, 0.97);
          border: 2.5px solid #5e4c3a;
          border-radius: 24px;
          box-shadow:
            inset 0 3px 0 #ffffff,
            inset 0 -3px 0 #eadfcd,
            0 4px 10px rgba(24, 18, 12, 0.28);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }
        .thought-content {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          line-height: 1;
        }
        .thought-cloud.so2-accent-bang {
          background: #fff8f6;
          border-color: #8f3b32;
        }
        .thought-cloud.so2-accent-heart {
          background: #fff7f9;
          border-color: #a84d62;
        }
        .thought-cloud.so2-accent-music {
          background: #fffdf7;
          border-color: #6b4f6e;
        }
        .thought-cloud.so2-accent-question {
          background: #fffbf0;
          border-color: #8a5b20;
        }
        .thought-cloud.so2-accent-sleep {
          background: #f6f8fd;
          border-color: #4f5c78;
        }
        .thought-cloud.pop {
          animation: so2TapBump 380ms cubic-bezier(0.22, 1.5, 0.36, 1) 1;
        }
        @keyframes so2TapBump {
          0%   { transform: scale(1); }
          40%  { transform: scale(1.2) translateY(-4px); }
          100% { transform: scale(1); }
        }
        .thought-d1 {
          width: 10px;
          height: 10px;
          background: #fffdf7;
          border: 2px solid #5e4c3a;
          border-radius: 50%;
          margin-top: 2px;
          margin-left: -18px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.16);
        }
        .thought-d2 {
          width: 6px;
          height: 6px;
          background: #fffdf7;
          border: 2px solid #5e4c3a;
          border-radius: 50%;
          margin-top: 2px;
          margin-left: -30px;
        }

        .so2-svg { display: block; overflow: visible; }
        /* ? Question bounce/tilt */
        .so2-q {
          transform-origin: 50% 80%;
          animation: so2Question 1.15s ease-in-out infinite;
        }
        @keyframes so2Question {
          0%, 100% { transform: rotate(-9deg) translateY(0); }
          25%      { transform: rotate(8deg) translateY(-3px); }
          50%      { transform: rotate(-5deg) translateY(0); }
          75%      { transform: rotate(7deg) translateY(-2px); }
        }
        /* ! Surprise double slam */
        .so2-bang {
          transform-origin: 50% 85%;
          animation: so2Bang 0.52s cubic-bezier(0.22, 1.6, 0.36, 1) infinite;
        }
        @keyframes so2Bang {
          0%, 100% { transform: translateY(0) scale(1); }
          35%      { transform: translateY(-4px) scale(1.16); }
          60%      { transform: translateY(0) scale(0.95); }
        }
        /* Heartbeat + sparkles */
        .so2-heart {
          transform-origin: 50% 55%;
          animation: so2Heart 0.95s ease-in-out infinite;
        }
        @keyframes so2Heart {
          0%, 100% { transform: scale(1); }
          18%      { transform: scale(1.18); }
          36%      { transform: scale(0.96); }
          54%      { transform: scale(1.12); }
          72%      { transform: scale(1); }
        }
        .so2-spark {
          animation: so2Spark 1.1s ease-in-out infinite;
          transform-origin: center;
        }
        .so2-spark.s2 { animation-delay: 0.45s; }
        @keyframes so2Spark {
          0%, 100% { opacity: 0.25; transform: scale(0.7); }
          50%      { opacity: 1; transform: scale(1.25); }
        }
        /* Musical notes alternating bounce */
        .so2-note-a {
          transform-origin: 18px 20px;
          animation: so2NoteA 1.1s ease-in-out infinite;
        }
        .so2-note-b {
          transform-origin: 36px 22px;
          animation: so2NoteB 1.1s ease-in-out infinite;
        }
        @keyframes so2NoteA {
          0%, 100% { transform: translateY(1px) rotate(-6deg); }
          50%      { transform: translateY(-4px) rotate(5deg); }
        }
        @keyframes so2NoteB {
          0%, 100% { transform: translateY(-3px) rotate(7deg); }
          50%      { transform: translateY(2px) rotate(-6deg); }
        }
        /* Sequential ... dots (meditating / thinking) */
        .so2-dots {
          display: flex;
          align-items: center;
          gap: 6px;
          height: 20px;
        }
        .so2-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #5b8f74;
          border: 1.5px solid #355947;
          animation: so2Dot 1.35s ease-in-out infinite;
        }
        .so2-dot.d2 { animation-delay: 0.22s; }
        .so2-dot.d3 { animation-delay: 0.44s; }
        @keyframes so2Dot {
          0%, 70%, 100% { transform: translateY(0) scale(0.88); opacity: 0.45; }
          30%           { transform: translateY(-5px) scale(1.16); opacity: 1; }
        }
        /* Stepped drifting Z z (sleep / nap) */
        .so2-zzz {
          position: relative;
          width: 36px;
          height: 28px;
          font-family: "Outfit", "Inter", sans-serif;
          font-weight: 800;
          color: #4f6491;
          text-shadow: 1px 1px 0 #ffffff;
        }
        .so2-z {
          position: absolute;
          line-height: 1;
          animation: so2ZFloat 2.1s ease-in-out infinite;
        }
        .so2-z.z1 {
          left: 4px;
          bottom: 2px;
          font-size: 14px;
        }
        .so2-z.z2 {
          right: 2px;
          top: 0;
          font-size: 20px;
          animation-delay: 0.8s;
        }
        @keyframes so2ZFloat {
          0%   { opacity: 0.15; transform: translate(0, 4px) rotate(-6deg) scale(0.88); }
          40%  { opacity: 1; transform: translate(2px, -1px) rotate(4deg) scale(1); }
          80%  { opacity: 0.85; transform: translate(4px, -5px) rotate(-2deg) scale(1.06); }
          100% { opacity: 0.15; transform: translate(5px, -7px) rotate(-6deg) scale(0.92); }
        }
        /* Cold sweat drop (waking sleeping cat) */
        .so2-sweat {
          animation: so2Sweat 1.15s ease-in-out infinite;
        }
        @keyframes so2Sweat {
          0%, 100% { transform: translateY(-2px) scaleY(0.96); }
          55%      { transform: translateY(3px) scaleY(1.08); }
        }
        @keyframes bpcEmojiFloat {
          0%, 100% { transform: translateY(1px) rotate(-4deg) scale(0.98); }
          50%      { transform: translateY(-2px) rotate(4deg) scale(1.04); }
        }
        .thought-emoji {
          font-size: 23px;
          line-height: 1;
          display: inline-block;
          transform-origin: center center;
          animation: bpcEmojiFloat 2.2s ease-in-out infinite;
          backface-visibility: hidden;
        }

        /* Top-left Clock & Weather Hero */
        .hero {
          position: absolute;
          top: 14px;
          left: 18px;
          z-index: 4;
          pointer-events: auto;
          cursor: pointer;
          color: #ffffff;
          text-shadow: 0 2px 12px rgba(10, 15, 28, 0.85), 0 1px 3px rgba(10, 15, 28, 0.8);
          -webkit-tap-highlight-color: transparent;
        }
        .hero-date {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.03em;
          opacity: 0.96;
        }
        .hero-clock {
          font-family: "Outfit", "Inter", system-ui, sans-serif;
          font-size: clamp(46px, 7.6vw, 66px);
          font-weight: 500;
          line-height: 0.96;
          letter-spacing: -0.02em;
          font-variant-numeric: tabular-nums;
          margin-top: 2px;
        }
        .hero-clock .ampm {
          font-size: 0.38em;
          font-weight: 500;
          margin-left: 4px;
          opacity: 0.95;
        }
        .hero-wx {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14.5px;
          font-weight: 600;
          margin-top: 4px;
          white-space: nowrap;
        }
        .hero-wx svg {
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.65));
          flex-shrink: 0;
        }
        .hero-sum {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          font-weight: 500;
          opacity: 0.96;
          margin-top: 2px;
          white-space: nowrap;
        }
        .hero-sum .sun-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
        }
        .hero-sum .sun-chip svg {
          flex-shrink: 0;
        }

        /* Compact Warm-White Now Playing Card on lower-left wooden sill */
        .player-card {
          position: absolute;
          left: 16px;
          bottom: 14px;
          z-index: 5;
          width: min(320px, 49%);
          background: rgba(255, 253, 249, 0.93);
          backdrop-filter: blur(8px);
          border: 2px solid #d7cbb8;
          border-radius: 14px;
          box-shadow: inset 0 2px 0 #ffffff, 0 5px 14px rgba(24, 18, 12, 0.28);
          padding: 7px 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          color: #362d25;
        }
        .player-art {
          width: 40px;
          height: 40px;
          border-radius: 9px;
          background: linear-gradient(135deg, #4b5d7a, #8b6a58);
          overflow: hidden;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border: 1.5px solid #c9bba6;
        }
        .player-art img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .player-meta {
          min-width: 0;
          flex: 1;
          cursor: pointer;
        }
        .player-title {
          font-size: 13.5px;
          font-weight: 700;
          line-height: 1.18;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: #2e261f;
        }
        .player-artist {
          font-size: 11px;
          color: #6b5d4f;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-top: 1px;
        }
        .player-ctrls {
          display: flex;
          align-items: center;
          gap: 2px;
          flex-shrink: 0;
        }
        .p-btn {
          appearance: none;
          border: 0;
          background: transparent;
          color: #4a3f34;
          width: 28px;
          height: 28px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .p-btn:active { transform: scale(0.92); }
        .p-btn.play {
          background: #4a3f34;
          color: #fffdf9;
          width: 32px;
          height: 32px;
          border-radius: 9px;
          box-shadow: 0 2px 0 #2c241d;
        }

        /* Warm Light 3D-Beveled Pixel Bottom Rail (matches white Echo Show 5) */
        .rail {
          flex: 0 0 74px;
          height: 74px;
          background: #f4efe6;
          border-top: 2px solid #d9cfc0;
          box-shadow: inset 0 2px 0 #fffdf9;
          padding: 8px 10px 10px;
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 8px;
          z-index: 8;
        }
        .bev-btn {
          appearance: none;
          border: 2px solid #c9bba6;
          border-radius: 10px;
          background: linear-gradient(180deg, #fffdf9 0%, #f5eee2 100%);
          color: #4a3f34;
          padding: 5px 4px 4px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          cursor: pointer;
          font-family: "Inter", sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: -0.01em;
          box-shadow:
            inset 0 2px 0 #ffffff,
            inset 2px 0 0 rgba(255,255,255,0.75),
            inset -2px 0 0 #e6dbca,
            inset 0 -3px 0 #dfd2be,
            0 3px 0 #b8a68e,
            0 5px 8px rgba(45, 34, 22, 0.14);
          transition: transform 80ms ease, box-shadow 80ms ease, background 140ms ease, border-color 140ms ease;
          -webkit-tap-highlight-color: transparent;
          white-space: nowrap;
        }
        .bev-btn:active {
          transform: translateY(2px);
          box-shadow:
            inset 0 2px 0 rgba(255,255,255,0.6),
            inset 0 -2px 0 #d8cab3,
            0 1px 0 #b8a68e;
        }
        .bev-btn svg {
          width: 20px;
          height: 20px;
          stroke-width: 2;
          fill: none;
          stroke: currentColor;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .bev-btn.on-blue {
          background: linear-gradient(180deg, #f3f7ff 0%, #e1ebfc 100%);
          border-color: #84a7e3;
          color: #21468c;
          box-shadow:
            inset 0 2px 0 #ffffff,
            inset 2px 0 0 rgba(255,255,255,0.75),
            inset -2px 0 0 #c9daf7,
            inset 0 -3px 0 #b8cdf2,
            0 3px 0 #6c8ec9,
            0 5px 8px rgba(33, 70, 140, 0.16);
        }
        .bev-btn.on-amber {
          background: linear-gradient(180deg, #fffdf0 0%, #fcefc7 100%);
          border-color: #deb24b;
          color: #7c5206;
          box-shadow:
            inset 0 2px 0 #ffffff,
            inset 2px 0 0 rgba(255,255,255,0.75),
            inset -2px 0 0 #f2dc9b,
            inset 0 -3px 0 #ebd083,
            0 3px 0 #c4972c,
            0 0 11px rgba(242, 198, 86, 0.52),
            0 5px 8px rgba(124, 82, 6, 0.18);
        }
        .bev-btn.on-mint {
          background: linear-gradient(180deg, #f2fbf6 0%, #dcf2e6 100%);
          border-color: #74ba97;
          color: #1c5c3f;
          box-shadow:
            inset 0 2px 0 #ffffff,
            inset 2px 0 0 rgba(255,255,255,0.75),
            inset -2px 0 0 #bfe2cf,
            inset 0 -3px 0 #aad5be,
            0 3px 0 #599d7b,
            0 5px 8px rgba(28, 92, 63, 0.15);
        }

        /* Left-side Pixel-Themed Ambient / Meditate Selector Drawer */
        .sound-drawer {
          position: absolute;
          top: 10px;
          left: 10px;
          bottom: 10px;
          width: 332px;
          max-width: 44%;
          display: none;
          flex-direction: column;
          background: rgba(244, 239, 230, 0.96);
          border: 2px solid #c9bba6;
          border-radius: 14px;
          box-shadow:
            inset 0 2px 0 #fffdf9,
            0 4px 0 #b8a68e,
            0 10px 22px rgba(32, 24, 16, 0.34);
          z-index: 12;
          overflow: hidden;
          font-family: "Inter", sans-serif;
        }
        .sound-drawer.open {
          display: flex;
        }
        .sd-hdr {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 8px 10px 7px;
          border-bottom: 2px solid #dfd2be;
          background: linear-gradient(180deg, #fffdf9 0%, #f4ede1 100%);
          flex-shrink: 0;
        }
        .sd-title {
          font-size: 13px;
          font-weight: 700;
          color: #4a3f34;
          letter-spacing: -0.01em;
          white-space: nowrap;
        }
        .sd-sub {
          font-size: 10px;
          font-weight: 600;
          color: #7d6d5b;
          margin-top: 1px;
        }
        .sd-actions {
          display: flex;
          align-items: center;
          gap: 5px;
          flex-shrink: 0;
        }
        .sd-btn {
          appearance: none;
          border: 2px solid #c9bba6;
          border-radius: 8px;
          background: linear-gradient(180deg, #fffdf9 0%, #f2e8d9 100%);
          color: #4a3f34;
          font-family: "Inter", sans-serif;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 8px;
          line-height: 1;
          cursor: pointer;
          box-shadow: inset 0 1px 0 #fff, 0 2px 0 #b8a68e;
          -webkit-tap-highlight-color: transparent;
        }
        .sd-btn:active {
          transform: translateY(1px);
          box-shadow: 0 1px 0 #b8a68e;
        }
        .sd-btn.close {
          padding: 4px 7px;
          font-size: 13px;
        }
        .sd-btn.icon {
          width: 28px;
          height: 26px;
          padding: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .sd-btn.on {
          background: linear-gradient(180deg, #fffdf0 0%, #fcefc7 100%);
          border-color: #deb24b;
          color: #7c5206;
          box-shadow:
            inset 0 1px 0 #fff,
            0 2px 0 #c4972c,
            0 0 9px rgba(242, 198, 86, 0.5);
        }
        .sd-list {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          padding: 7px 8px 9px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          -webkit-overflow-scrolling: touch;
        }
        .sd-list::-webkit-scrollbar {
          width: 6px;
        }
        .sd-list::-webkit-scrollbar-thumb {
          background: #c9bba6;
          border-radius: 99px;
        }
        .sd-item {
          appearance: none;
          width: 100%;
          text-align: left;
          border: 2px solid #d5c7b2;
          border-radius: 10px;
          background: linear-gradient(180deg, #fffdf9 0%, #f5eee2 100%);
          color: #4a3f34;
          padding: 7px 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-family: "Inter", sans-serif;
          box-shadow: inset 0 1px 0 #fff, 0 2px 0 #c5b49c;
          transition: transform 70ms ease, border-color 120ms ease, background 120ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .sd-item:active {
          transform: translateY(1px);
          box-shadow: 0 1px 0 #c5b49c;
        }
        .sd-item.active,
        .sd-item.active-med {
          background: linear-gradient(180deg, #fffdf0 0%, #fcefc7 100%);
          border-color: #deb24b;
          color: #7c5206;
          box-shadow:
            inset 0 1px 0 #fff,
            0 2px 0 #c4972c,
            0 0 9px rgba(242, 198, 86, 0.45);
        }
        .sd-emoji {
          font-size: 16px;
          line-height: 1;
          flex-shrink: 0;
          width: 22px;
          text-align: center;
        }
        .sd-name {
          flex: 1;
          min-width: 0;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sd-meta {
          font-size: 10px;
          font-weight: 700;
          color: #7d6d5b;
          background: #ebe2d3;
          padding: 2px 5px;
          border-radius: 6px;
          flex-shrink: 0;
        }
        .sd-item.active .sd-meta,
        .sd-item.active-med .sd-meta {
          background: rgba(196, 151, 44, 0.18);
          color: #7c5206;
        }

        /* Compact Left-side Retro Brightness Popover (toggled by tapping clock hero) */
        .brightness-drawer {
          position: absolute;
          top: 10px;
          left: 10px;
          width: 344px;
          max-width: 48%;
          display: none;
          flex-direction: column;
          background: rgba(244, 239, 230, 0.97);
          border: 2px solid #c9bba6;
          border-radius: 14px;
          box-shadow:
            inset 0 2px 0 #fffdf9,
            0 4px 0 #b8a68e,
            0 10px 22px rgba(32, 24, 16, 0.34);
          z-index: 12;
          overflow: hidden;
          font-family: "Inter", sans-serif;
        }
        .brightness-drawer.open {
          display: flex;
        }
        .bd-body {
          padding: 10px 12px 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .bd-row {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .bd-label-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          font-weight: 700;
          color: #5b4c3c;
        }
        .bd-val {
          font-size: 11px;
          font-weight: 700;
          color: #7c5206;
          background: #fcefc7;
          border: 1.5px solid #deb24b;
          border-radius: 6px;
          padding: 1px 6px;
          min-width: 38px;
          text-align: center;
        }
        .bd-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 14px;
          border-radius: 999px;
          border: 2px solid #c9bba6;
          background: #e6dbca;
          outline: none;
          cursor: pointer;
          box-shadow: inset 0 1px 2px rgba(45, 34, 22, 0.16);
        }
        .bd-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: linear-gradient(180deg, #fffdf0 0%, #fcefc7 100%);
          border: 2px solid #deb24b;
          box-shadow:
            inset 0 1px 0 #fff,
            0 2px 0 #c4972c,
            0 0 8px rgba(242, 198, 86, 0.55);
          cursor: pointer;
        }
        .bd-slider::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 8px;
          background: linear-gradient(180deg, #fffdf0 0%, #fcefc7 100%);
          border: 2px solid #deb24b;
          box-shadow:
            inset 0 1px 0 #fff,
            0 2px 0 #c4972c,
            0 0 8px rgba(242, 198, 86, 0.55);
          cursor: pointer;
        }
        .bd-presets {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 5px;
        }
        .bd-pill {
          appearance: none;
          border: 2px solid #d5c7b2;
          border-radius: 9px;
          background: linear-gradient(180deg, #fffdf9 0%, #f5eee2 100%);
          color: #4a3f34;
          font-family: "Inter", sans-serif;
          font-size: 10.5px;
          font-weight: 700;
          padding: 6px 2px;
          cursor: pointer;
          box-shadow: inset 0 1px 0 #fff, 0 2px 0 #c5b49c;
          -webkit-tap-highlight-color: transparent;
          white-space: nowrap;
        }
        .bd-pill:active {
          transform: translateY(1px);
          box-shadow: 0 1px 0 #c5b49c;
        }
        .bd-pill.on {
          background: linear-gradient(180deg, #fffdf0 0%, #fcefc7 100%);
          border-color: #deb24b;
          color: #7c5206;
          box-shadow:
            inset 0 1px 0 #fff,
            0 2px 0 #c4972c,
            0 0 8px rgba(242, 198, 86, 0.48);
        }
        .bd-sep {
          height: 1px;
          background: #dfd2be;
        }
      </style>

      <div class="scene-stage" id="scene-stage">
        <img class="scene-img active" id="img-base" src="${base}/bedroom_cat_cloudy.png" alt="Bedroom window" />
        <img class="cat-sleep-breathe" id="cat-inhale" alt="" />
        <img class="cat-expr" id="cat-blink" alt="" />
        <img class="cat-expr" id="cat-music" alt="" />
        <img class="cat-expr" id="cat-happy" alt="" />

        <div class="hud-feather"></div>
        <div class="wx-overlay" id="wx-overlay"></div>

        <div class="hero" id="hero-trigger" title="Tap for display brightness">
          <div class="hero-date" id="hero-date"></div>
          <div class="hero-clock" id="hero-clock"></div>
          <div class="hero-wx">
            <span id="w-icon"></span>
            <span id="w-main">--°</span>
          </div>
          <div class="hero-sum" id="hero-sum" style="display:none;"></div>
        </div>

        <div class="thought-wrap" id="thought-wrap">
          <div class="thought-cloud" id="thought-cloud">
            <div class="thought-content" id="thought-emoji"></div>
          </div>
          <div class="thought-d1"></div>
          <div class="thought-d2"></div>
        </div>

        <div class="cat-hotspot" id="cat-hotspot" title="Tap to pet"></div>

        <div class="sound-drawer" id="sound-drawer" role="dialog" aria-label="Sound selector">
          <div class="sd-hdr">
            <div class="sd-title" id="sd-title">Ambient Nature</div>
            <div class="sd-actions">
              <button class="sd-btn icon" id="sd-repeat" title="Toggle repeat">${BPC_ICONS.repeat}</button>
              <button class="sd-btn icon" id="sd-shuffle" title="Play random track">${BPC_ICONS.shuffle}</button>
              <button class="sd-btn close" id="sd-close" title="Close">×</button>
            </div>
          </div>
          <div class="sd-list" id="sd-list"></div>
        </div>

        <div class="brightness-drawer" id="brightness-drawer" role="dialog" aria-label="Display brightness">
          <div class="sd-hdr">
            <div class="sd-title">Display</div>
            <div class="sd-actions">
              <button class="sd-btn close" id="bd-close" title="Close">×</button>
            </div>
          </div>
          <div class="bd-body">
            <div class="bd-row">
              <div class="bd-label-row">
                <span>Screen</span>
                <span class="bd-val" id="bd-screen-val">--%</span>
              </div>
              <input class="bd-slider" id="bd-screen-slider" type="range" min="1" max="100" value="50" />
            </div>
            <div class="bd-presets">
              <button class="bd-pill" data-pct="1">Night</button>
              <button class="bd-pill" data-pct="15">Low</button>
              <button class="bd-pill" data-pct="45">Cozy</button>
              <button class="bd-pill" data-pct="100">Bright</button>
              <button class="bd-pill" id="bd-auto">Auto</button>
            </div>
            <div class="bd-sep"></div>
            <div class="bd-row">
              <div class="bd-label-row">
                <span>Night Clock</span>
                <span class="bd-val" id="bd-night-val">--</span>
              </div>
              <input class="bd-slider" id="bd-night-slider" type="range" min="1" max="100" value="1" />
            </div>
          </div>
        </div>

        <div class="player-card">
          <div class="player-art" id="player-art">${BPC_ICONS.music}</div>
          <div class="player-meta" id="player-meta">
            <div class="player-title" id="player-title">Not playing</div>
            <div class="player-artist" id="player-artist">Bedroom Echo</div>
          </div>
          <div class="player-ctrls">
            <button class="p-btn" id="btn-prev" title="Previous">${BPC_ICONS.prev}</button>
            <button class="p-btn play" id="btn-play" title="Play / Pause">${BPC_ICONS.play}</button>
            <button class="p-btn" id="btn-next" title="Next">${BPC_ICONS.next}</button>
          </div>
        </div>
      </div>

      <div class="rail">
        <button class="bev-btn" id="btn-fan">${BPC_ICONS.fan}<span>Bedroom Fan</span></button>
        <button class="bev-btn" id="btn-lights">${BPC_ICONS.lights}<span>All Lights</span></button>
        <button class="bev-btn" id="btn-night" title="Tap: cat sleep + 1% brightness · Hold: Night Clock screensaver">${BPC_ICONS.night}<span>Night Clock</span></button>
        <button class="bev-btn" id="btn-alarm">${BPC_ICONS.alarm}<span>Set Alarm</span></button>
        <button class="bev-btn" id="btn-ambient">${BPC_ICONS.ambient}<span>Ambient</span></button>
        <button class="bev-btn" id="btn-meditate">${BPC_ICONS.meditate}<span>Meditate</span></button>
      </div>
    `;

    this._bindEvents();
    this._updateClock();
    this._updateScene("cloudy");
  }

  _bindEvents() {
    const $ = (id) => this.shadowRoot.getElementById(id);

    $("btn-fan").addEventListener("click", () => this._toggle(this._config.fan_entity));
    $("btn-lights").addEventListener("click", () => this._callScript(this._config.lights_script));
    this._bindTapHold($("btn-night"),
      () => {
        this._forceAwakeUntil = 0;
        this._sleepPetCount = 0;
        this._localSleep = !this._localSleep;
        if (this._localSleep) {
          const cur = this._getScreenBrightnessPct();
          if (cur !== null && cur > 2) this._preNightBrightnessPct = cur;
          this._setScreenBrightness(1, true);
        } else {
          const restore = this._preNightBrightnessPct || 45;
          this._preNightBrightnessPct = null;
          this._setScreenBrightness(restore, false);
        }
        this._updateAll();
      },
      () => this._toggleNightClock()
    );
    $("btn-alarm").addEventListener("click", () => {
      window.location.href = this._config.alarm_url;
    });

    this._bindTapHold($("btn-ambient"),
      () => this._callScript(this._config.ambient_script),
      () => this._toggleSoundMenu("ambient")
    );
    this._bindTapHold($("btn-meditate"),
      () => this._callScript(this._config.meditate_script),
      () => this._toggleSoundMenu("meditate")
    );

    $("sd-close").addEventListener("click", () => this._closeSoundMenu());
    $("sd-repeat").addEventListener("click", () => this._toggleSoundRepeat());
    $("sd-shuffle").addEventListener("click", () => {
      const mode = this._soundMenuMode || "ambient";
      const script = mode === "meditate"
        ? this._config.meditate_script
        : this._config.ambient_script;
      this._callScript(script);
      // Apply the menu's current repeat setting after random selection starts
      const rep = this._getModeRepeat(mode) ? "one" : "off";
      setTimeout(() => {
        if (this._hass) {
          this._hass.callService("media_player", "repeat_set", {
            repeat: rep,
          }, { entity_id: this._config.media_entity });
        }
      }, 600);
    });

    $("btn-prev").addEventListener("click", () => this._mediaCall("media_previous_track"));
    $("btn-play").addEventListener("click", () => this._mediaCall("media_play_pause"));
    $("btn-next").addEventListener("click", () => this._mediaCall("media_next_track"));
    $("player-art").addEventListener("click", () => this._openMoreInfo(this._config.media_entity));
    $("player-meta").addEventListener("click", () => this._openMoreInfo(this._config.media_entity));

    $("cat-hotspot").addEventListener("click", (ev) => this._petCat(ev));

    $("hero-trigger").addEventListener("click", () => this._toggleBrightnessMenu());
    $("bd-close").addEventListener("click", () => this._closeBrightnessMenu());

    const screenSlider = $("bd-screen-slider");
    screenSlider.addEventListener("input", () => {
      const pct = Number(screenSlider.value);
      $("bd-screen-val").textContent = `${pct}%`;
      this._styleSliderFill(screenSlider, pct, 1, 100);
    });
    screenSlider.addEventListener("change", () => {
      if (!this._hass) return;
      const pct = Number(screenSlider.value);
      this._hass.callService("light", "turn_on", {
        entity_id: this._config.screen_light_entity,
        brightness_pct: pct,
      });
    });

    const nightSlider = $("bd-night-slider");
    nightSlider.addEventListener("input", () => {
      const v = Number(nightSlider.value);
      $("bd-night-val").textContent = `${v}`;
      this._styleSliderFill(nightSlider, v, Number(nightSlider.min) || 1, Number(nightSlider.max) || 100);
    });
    nightSlider.addEventListener("change", () => {
      if (!this._hass) return;
      this._hass.callService("number", "set_value", {
        entity_id: this._config.night_brightness_level,
        value: Number(nightSlider.value),
      });
    });

    this.shadowRoot.querySelectorAll(".bd-pill[data-pct]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!this._hass) return;
        const pct = Number(btn.dataset.pct);
        this._setScreenBrightness(pct, pct === 1);
      });
    });

    $("bd-auto").addEventListener("click", () => {
      this._toggle(this._config.adaptive_brightness_entity);
    });

    $("scene-stage").addEventListener("click", (ev) => {
      if (!this._soundMenuMode && !this._brightnessOpen) return;
      const path = ev.composedPath ? ev.composedPath() : [];
      const drawer = $("sound-drawer");
      const bDrawer = $("brightness-drawer");
      const hero = $("hero-trigger");
      const cat = $("cat-hotspot");
      if (cat && path.includes(cat)) return;
      if (this._soundMenuMode && !(drawer && path.includes(drawer))) {
        this._closeSoundMenu();
      }
      if (this._brightnessOpen && !(bDrawer && path.includes(bDrawer)) && !(hero && path.includes(hero))) {
        this._closeBrightnessMenu();
      }
    });
  }

  _bindTapHold(el, onTap, onHold) {
    let timer = null;
    let held = false;
    const start = () => {
      held = false;
      timer = setTimeout(() => {
        held = true;
        onHold();
      }, 600);
    };
    const end = () => {
      clearTimeout(timer);
      if (!held) onTap();
    };
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", () => clearTimeout(timer));
    el.addEventListener("pointerleave", () => clearTimeout(timer));
  }

  _toggleNightClock() {
    if (!this._hass) return;
    const isOn = this._hass.states[this._config.night_entity]?.state === "on";
    if (!isOn) {
      // Match bedtime_mode automation: enable screensaver brightness override, set minimum level (1), then activate
      this._hass.callService("switch", "turn_on", {
        entity_id: this._config.night_brightness_switch,
      });
      this._hass.callService("number", "set_value", {
        entity_id: this._config.night_brightness_level,
        value: this._config.night_min_brightness ?? 1,
      });
      this._hass.callService("switch", "turn_on", {
        entity_id: this._config.night_entity,
      });
    } else {
      // Restore normal screensaver brightness when turning Night Clock off
      this._hass.callService("switch", "turn_off", {
        entity_id: this._config.night_entity,
      });
      this._hass.callService("switch", "turn_off", {
        entity_id: this._config.night_brightness_switch,
      });
      this._hass.callService("number", "set_value", {
        entity_id: this._config.night_brightness_level,
        value: this._config.night_normal_brightness ?? 20,
      });
    }
  }

  _toggleBrightnessMenu() {
    if (this._brightnessOpen) {
      this._closeBrightnessMenu();
      return;
    }
    this._closeSoundMenu();
    this._brightnessOpen = true;
    const drawer = this.shadowRoot?.getElementById("brightness-drawer");
    if (drawer) drawer.classList.add("open");
    this._syncBrightnessMenu();
  }

  _closeBrightnessMenu() {
    this._brightnessOpen = false;
    const drawer = this.shadowRoot?.getElementById("brightness-drawer");
    if (drawer) drawer.classList.remove("open");
  }

  _styleSliderFill(el, value, min, max) {
    if (!el) return;
    const span = Math.max(1, max - min);
    const pct = Math.max(0, Math.min(100, ((value - min) / span) * 100));
    el.style.background = `linear-gradient(90deg, #f3cd66 0%, #deb24b ${pct}%, #e6dbca ${pct}%, #e6dbca 100%)`;
  }

  _getScreenBrightnessPct() {
    if (!this._hass) return null;
    const screenEnt = this._hass.states[this._config.screen_light_entity];
    const panelEnt = this._hass.states[this._config.panel_brightness_entity];
    if (screenEnt?.attributes?.brightness !== undefined && screenEnt.attributes.brightness !== null) {
      return Math.max(1, Math.min(100, Math.round((Number(screenEnt.attributes.brightness) / 255) * 100)));
    }
    if (panelEnt && !Number.isNaN(Number(panelEnt.state))) {
      const raw = Number(panelEnt.state);
      const pct = raw > 100 ? Math.round((raw / 255) * 100) : Math.round(raw);
      return Math.max(1, Math.min(100, pct));
    }
    return null;
  }

  _setScreenBrightness(pct, disableAuto = false) {
    if (!this._hass) return;
    const clamped = Math.max(1, Math.min(100, Math.round(Number(pct))));
    const screenSlider = this.shadowRoot?.getElementById("bd-screen-slider");
    const screenVal = this.shadowRoot?.getElementById("bd-screen-val");
    if (screenSlider && screenVal) {
      screenSlider.value = clamped;
      screenVal.textContent = `${clamped}%`;
      this._styleSliderFill(screenSlider, clamped, 1, 100);
    }
    if (disableAuto) {
      const autoEnt = this._hass.states[this._config.adaptive_brightness_entity];
      if (autoEnt?.state === "on") {
        this._hass.callService("switch", "turn_off", {
          entity_id: this._config.adaptive_brightness_entity,
        });
      }
    }
    this._hass.callService("light", "turn_on", {
      entity_id: this._config.screen_light_entity,
      brightness_pct: clamped,
    });
  }

  _syncBrightnessMenu() {
    if (!this._hass || !this._brightnessOpen) return;
    const $ = (id) => this.shadowRoot.getElementById(id);
    const autoEnt = this._hass.states[this._config.adaptive_brightness_entity];
    const nightEnt = this._hass.states[this._config.night_brightness_level];

    const pct = this._getScreenBrightnessPct();
    const screenSlider = $("bd-screen-slider");
    const screenVal = $("bd-screen-val");
    if (pct !== null && screenSlider && screenVal) {
      if (this.shadowRoot.activeElement !== screenSlider) {
        screenSlider.value = pct;
      }
      screenVal.textContent = `${pct}%`;
      this._styleSliderFill(screenSlider, pct, 1, 100);
    }

    const autoOn = autoEnt?.state === "on";
    $("bd-auto")?.classList.toggle("on", autoOn);
    this.shadowRoot.querySelectorAll(".bd-pill[data-pct]").forEach((btn) => {
      const target = Number(btn.dataset.pct);
      const active = target === 1
        ? (!autoOn && pct !== null && pct <= 2)
        : (!autoOn && pct !== null && pct > 2 && Math.abs(pct - target) <= 4);
      btn.classList.toggle("on", active);
    });

    const nightSlider = $("bd-night-slider");
    const nightVal = $("bd-night-val");
    if (nightEnt && nightSlider && nightVal) {
      const min = Number(nightEnt.attributes?.min ?? 1);
      const max = Number(nightEnt.attributes?.max ?? 100);
      const cur = Number(nightEnt.state);
      nightSlider.min = min;
      nightSlider.max = max;
      if (!Number.isNaN(cur)) {
        if (this.shadowRoot.activeElement !== nightSlider) {
          nightSlider.value = cur;
        }
        nightVal.textContent = `${Math.round(cur)}`;
        this._styleSliderFill(nightSlider, cur, min, max);
      }
    }
  }

  _toggleSoundMenu(mode) {
    if (this._soundMenuMode === mode) {
      this._closeSoundMenu();
      return;
    }
    this._closeBrightnessMenu();
    this._soundMenuMode = mode;
    const drawer = this.shadowRoot.getElementById("sound-drawer");
    if (drawer) drawer.classList.add("open");
    this._renderSoundMenu();
    this._renderEmoji();
  }

  _closeSoundMenu() {
    this._soundMenuMode = null;
    const drawer = this.shadowRoot.getElementById("sound-drawer");
    if (drawer) drawer.classList.remove("open");
    this._renderEmoji();
  }

  _getModeRepeat(mode) {
    if (mode === "meditate") {
      return this._repeatMeditate !== undefined ? this._repeatMeditate : false;
    }
    return this._repeatAmbient !== undefined ? this._repeatAmbient : true;
  }

  _toggleSoundRepeat() {
    const mode = this._soundMenuMode || "ambient";
    const next = !this._getModeRepeat(mode);
    if (mode === "meditate") {
      this._repeatMeditate = next;
    } else {
      this._repeatAmbient = next;
    }
    this._syncRepeatBtn();
    // Apply immediately to the player if a track from this mode is active/playing
    if (this._hass) {
      this._hass.callService("media_player", "repeat_set", {
        repeat: next ? "one" : "off",
      }, { entity_id: this._config.media_entity });
    }
  }

  _syncRepeatBtn() {
    const btn = this.shadowRoot?.getElementById("sd-repeat");
    if (!btn) return;
    const mode = this._soundMenuMode || "ambient";
    const on = this._getModeRepeat(mode);
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.title = on ? "Repeat: On (tap to turn off)" : "Repeat: Off (tap to turn on)";
  }

  _renderSoundMenu() {
    const mode = this._soundMenuMode;
    if (!mode) return;
    const titleEl = this.shadowRoot.getElementById("sd-title");
    const listEl = this.shadowRoot.getElementById("sd-list");
    if (!titleEl || !listEl) return;

    const isMed = mode === "meditate";
    titleEl.textContent = isMed ? "Meditate" : "Ambient Nature";
    this._syncRepeatBtn();

    const items = isMed ? BPC_MEDITATE_TRACKS : BPC_AMBIENT_TRACKS;
    const mp = this._hass?.states?.[this._config.media_entity];
    const currentId = (mp?.attributes?.media_content_id || "").trim();

    listEl.innerHTML = items.map((item, idx) => {
      const active = currentId === item.url;
      const activeCls = active ? (isMed ? " active-med" : " active") : "";
      const metaHtml = item.meta ? `<span class="sd-meta">${item.meta}</span>` : "";
      return `<button class="sd-item${activeCls}" data-idx="${idx}">
        <span class="sd-emoji">${item.emoji}</span>
        <span class="sd-name">${item.title}</span>
        ${metaHtml}
      </button>`;
    }).join("");

    listEl.querySelectorAll(".sd-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = items[Number(btn.dataset.idx)];
        if (item) this._playSoundItem(item, mode);
      });
    });
  }

  _playSoundItem(item, mode) {
    if (!this._hass || !item) return;
    const entityId = this._config.media_entity;
    const repeatMode = this._getModeRepeat(mode) ? "one" : "off";
    this._hass.callService("music_assistant", "play_media", {
      media_id: item.url,
      media_type: "track",
      enqueue: "replace",
      radio_mode: false,
    }, { entity_id: entityId });
    this._hass.callService("media_player", "repeat_set", {
      repeat: repeatMode,
    }, { entity_id: entityId });
    // Stay on Bedroom Pixel dashboard and keep the left-side menu open so user can switch tracks easily
    this._renderSoundMenu();
  }

  _spawnPetFx(stage, x, y, kind) {
    if (!stage) return;
    const now = Date.now();
    // Gentle throttle on wake/repeat taps so rapid petting stays tidy
    if (kind !== "wake" && this._lastPetFxAt && now - this._lastPetFxAt < 220) return;
    this._lastPetFxAt = now;

    // Cap live touch particles so the screen never gets cluttered
    const live = stage.querySelectorAll(".tap-fx");
    if (live.length >= 4) {
      for (let i = 0; i <= live.length - 4; i++) live[i].remove();
    }

    const heartSvg = `<svg viewBox="0 0 24 22" width="15" height="14" aria-hidden="true"><path d="M12 20C10.5 18.8 2.5 13 2.5 7.3 2.5 4 5 1.8 7.9 1.8c1.8 0 3.3.9 4.1 2.4.8-1.5 2.3-2.4 4.1-2.4 2.9 0 5.4 2.2 5.4 5.5 0 5.7-8 11.5-9.5 12.7Z" fill="#ff7d9b" stroke="#753344" stroke-width="2" stroke-linejoin="round"/></svg>`;
    const starSvg = (sz = 12, fill = "#ffd369") =>
      `<svg viewBox="0 0 20 20" width="${sz}" height="${sz}" aria-hidden="true"><path d="M10 1l2.2 6.8L19 10l-6.8 2.2L10 19l-2.2-6.8L1 10l6.8-2.2Z" fill="${fill}" stroke="#755218" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
    const dropSvg = `<svg viewBox="0 0 20 24" width="11" height="13" aria-hidden="true"><path d="M10 2S3.5 10.2 3.5 15a6.5 6.5 0 0 0 13 0C16.5 10.2 10 2 10 2Z" fill="#8fd3ff" stroke="#2f5678" stroke-width="1.8" stroke-linejoin="round"/></svg>`;

    const add = (cls, html, ox, oy, delayMs = 0, lifeMs = 950, dx = 0, dy = 0) => {
      const fx = document.createElement("div");
      fx.className = `tap-fx ${cls}`;
      fx.innerHTML = html;
      fx.style.left = `${x + ox}px`;
      fx.style.top = `${y + oy}px`;
      if (delayMs) fx.style.animationDelay = `${delayMs}ms`;
      if (cls === "wake") {
        fx.style.setProperty("--dx", `${dx}px`);
        fx.style.setProperty("--dy", `${dy}px`);
      }
      stage.appendChild(fx);
      setTimeout(() => fx.remove(), lifeMs + delayMs);
    };

    if (kind === "wake") {
      add("wake", starSvg(14, "#ffcf56"), 0, 0, 0, 680, -24, -22);
      add("wake", starSvg(11, "#fff0a8"), 0, 0, 40, 680, 26, -18);
      add("wake", starSvg(13, "#ff9eb5"), 0, 0, 70, 680, 2, -32);
    } else if (kind === "sleep") {
      add("up", `<span class="tap-fx-z">z</span>`, 0, -10, 0, 940);
    } else if (kind === "sweat") {
      add("right", dropSvg, 8, -8, 0, 840);
    } else {
      // Awake gentle pet: just 1 small heart + 1 tiny gold sparkle
      add("left", heartSvg, -6, -8, 0, 900);
      add("right", starSvg(11, "#ffd369"), 10, -12, 70, 860);
    }
  }

  _petCat(ev) {
    const def = BPC_SCENES[this._scene];
    const happy = this.shadowRoot.getElementById("cat-happy");
    const blink = this.shadowRoot.getElementById("cat-blink");
    const music = this.shadowRoot.getElementById("cat-music");
    const bubble = this.shadowRoot.getElementById("thought-cloud");
    const stage = this.shadowRoot.getElementById("scene-stage");
    const rect = stage.getBoundingClientRect();
    const x = ev ? ev.clientX - rect.left : rect.width * 0.72;
    const y = ev ? ev.clientY - rect.top : rect.height * 0.56;

    // Petting a sleeping cat 10 times wakes it up into its matching awake state
    if (!def?.awake) {
      this._sleepPetCount++;
      clearTimeout(this._sleepPetResetTimer);
      this._sleepPetResetTimer = setTimeout(() => {
        this._sleepPetCount = 0;
        this._renderEmoji(true);
      }, 8000);

      if (bubble) {
        bubble.classList.remove("pop");
        void bubble.offsetWidth;
        bubble.classList.add("pop");
      }

      if (this._sleepPetCount < 10) {
        const waking = this._sleepPetCount >= 7;
        this._showBubbleContent(
          waking ? "sweat" : "sleep",
          waking ? BPC_SO2_SVGS.sweat : BPC_SO2_SVGS.sleep,
          waking ? "sweat" : "sleep",
          true
        );
        this._spawnPetFx(stage, x, y, waking ? "sweat" : "sleep");
        return;
      }

      // 10th pet: wake the cat up for 15 minutes with a Star Ocean 2 "!" surprise burst
      this._sleepPetCount = 0;
      clearTimeout(this._sleepPetResetTimer);
      this._localSleep = false;
      this._isNapping = false;
      this._forceAwakeUntil = Date.now() + 15 * 60 * 1000;
      this._wakeBurstUntil = Date.now() + 1350;
      this._scheduleNextNap();
      this._updateAll();
      this._spawnPetFx(stage, x, y, "wake");
      setTimeout(() => this._renderEmoji(true), 1400);
    }

    const activeDef = BPC_SCENES[this._scene];
    if (blink) blink.classList.remove("show");
    if (music) music.classList.remove("show");
    if (happy && activeDef?.happy) {
      happy.classList.add("show");
    }
    if (bubble) {
      bubble.classList.remove("pop");
      void bubble.offsetWidth;
      bubble.classList.add("pop");
    }
    this._overrideMode = "tap";
    this._emojiIdx = Math.floor(Math.random() * BPC_EMOJIS.tap.length);
    this._renderEmoji(true);

    if (Date.now() >= this._wakeBurstUntil) {
      this._spawnPetFx(stage, x, y, "happy");
    }

    clearTimeout(this._happyTimer);
    this._happyTimer = setTimeout(() => {
      if (happy) happy.classList.remove("show");
      this._overrideMode = null;
      this._syncExpressionState();
      this._renderEmoji(true);
    }, 1800);
  }

  _toggle(entityId) {
    if (!this._hass || !entityId) return;
    this._hass.callService("homeassistant", "toggle", { entity_id: entityId });
  }

  _callScript(scriptId) {
    if (!this._hass || !scriptId) return;
    const name = scriptId.replace(/^script\./, "");
    this._hass.callService("script", name, {});
  }

  _mediaCall(service) {
    if (!this._hass) return;
    this._hass.callService("media_player", service, { entity_id: this._config.media_entity });
  }

  _navigate(path) {
    if (!path) return;
    window.history.pushState(null, "", path);
    window.dispatchEvent(new Event("location-changed"));
  }

  _openMoreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      bubbles: true,
      composed: true,
      detail: { entityId },
    }));
  }

  _updateClock() {
    const now = new Date();
    const dateEl = this.shadowRoot.getElementById("hero-date");
    const clockEl = this.shadowRoot.getElementById("hero-clock");
    if (dateEl) dateEl.textContent = `${bpcFormatDate(now)} · ${this._config.room_name}`;
    if (clockEl) {
      const { hm, ampm } = bpcFormatTime(now);
      clockEl.innerHTML = `${hm}<span class="ampm">${ampm}</span>`;
    }
  }

  _updateAll() {
    if (!this._hass) return;
    const $ = (id) => this.shadowRoot.getElementById(id);

    // Buttons live state
    const fanSt = this._hass.states[this._config.fan_entity]?.state;
    const lightsSt = (this._hass.states[this._config.lights_entity]?.state === "on" || this._hass.states[this._config.lights_fairy_entity]?.state === "on") ? "on" : "off";
    const nightSt = this._hass.states[this._config.night_entity]?.state;
    $("btn-fan").classList.toggle("on-amber", fanSt === "on");
    $("btn-lights").classList.toggle("on-amber", lightsSt === "on");
    $("btn-night").classList.toggle("on-amber", nightSt === "on" || !!this._localSleep);
    if (this._brightnessOpen) this._syncBrightnessMenu();

    // Solar phase (6 states: dawn, sunrise, day, sunset, dusk, night) + next sunrise/sunset
    const sunEnt = this._hass.states[this._config.sun_entity];
    const solar = bpcSolarPhase(sunEnt);
    this._solarPhase = solar.phase;

    // Weather & Painted Scene Selection (no fake CSS darkening spotlights)
    const w = this._hass.states[this._config.weather_entity];
    const ws = (w?.state || "cloudy").toLowerCase();
    const isSnow = ws === "snowy" || ws === "snowy-rainy" || ws === "hail";
    const isRain = ws === "rainy" || ws === "pouring" || ws === "lightning" || ws === "lightning-rainy";
    const isSun = ws === "sunny";

    let targetScene = "cloudy";
    const hr = new Date().getHours();
    const lateNight = hr >= 22 || hr < 6;
    const forceAwake = Date.now() < this._forceAwakeUntil;
    if ((this._localSleep || nightSt === "on") && !forceAwake) {
      targetScene = isSnow ? "snow_night" : "night";
    } else if (solar.phase === "night" || ws === "clear-night") {
      if (isSnow && !forceAwake) targetScene = "snow_night";
      else if (this._isMeditating || forceAwake) targetScene = "night_awake";
      else targetScene = lateNight ? "night" : "night_awake";
    } else if (solar.phase === "dawn" || solar.phase === "dusk") {
      targetScene = isSnow ? "snow_dusk" : "cloudy_dusk";
    } else if (this._isNapping && !forceAwake && !isSnow && !isRain && !this._isMeditating) {
      targetScene = "day_sleep";
    } else if (solar.phase === "sunrise" || solar.phase === "sunset") {
      if (isSnow) targetScene = "sleet";
      else if (isRain) targetScene = "rain";
      else targetScene = "cloudy_golden";
    } else {
      if (isSnow) targetScene = "sleet";
      else if (isRain) targetScene = "rain";
      else if (isSun) targetScene = "sunny";
      else targetScene = "cloudy";
    }
    this._updateScene(targetScene);

    if (w) {
      const temp = w.attributes?.temperature;
      const tStr = temp !== undefined && temp !== null ? `${Math.round(temp)}°` : "--°";
      const label = BPC_WEATHER_LABELS[w.state] || ws;
      const hilo = this._forecast && this._forecast.templow !== undefined && this._forecast.temperature !== undefined
        ? ` · H ${Math.round(this._forecast.temperature)}° L ${Math.round(this._forecast.templow)}°`
        : "";
      $("w-icon").innerHTML = bpcWeatherIcon(w.state);
      $("w-main").textContent = `${tStr} ${label}${hilo}`;
    }

    const sumEl = $("hero-sum");
    if (sumEl) {
      const parts = [];
      if (solar.nextLabel) {
        parts.push(`<span class="sun-chip">${solar.nextIcon}<span>${solar.nextLabel}</span></span>`);
      }
      if (this._hourlySummary) {
        parts.push(`<span>${this._hourlySummary}</span>`);
      }
      if (parts.length > 0) {
        sumEl.style.display = "flex";
        sumEl.innerHTML = parts.join(`<span style="opacity:0.7">·</span>`);
      } else {
        sumEl.style.display = "none";
      }
    }

    // Media Player + Meditation & Ambient Track Detection
    const mp = this._hass.states[this._config.media_entity];
    if (mp) {
      const playing = mp.state === "playing";
      const changedPlay = playing !== this._isPlaying;
      this._isPlaying = playing;
      const attrs = mp.attributes || {};
      const rawTitle = (attrs.media_title || "").trim();
      const lowerTitle = rawTitle.toLowerCase();

      // Detect ambient track match
      let newAmbient = null;
      if (playing && lowerTitle) {
        const hit = BPC_AMBIENT_EMOJIS.find(([key]) => lowerTitle.includes(key));
        if (hit) newAmbient = hit[1];
      }
      // Detect meditation playback (hold closed eyes + meditation emoji when awake)
      const newMed = playing && !newAmbient && BPC_MEDITATE_KEYWORDS.some((kw) => lowerTitle.includes(kw));
      const changedMode = newMed !== this._isMeditating || JSON.stringify(newAmbient) !== JSON.stringify(this._ambientMatch);
      this._isMeditating = newMed;
      this._ambientMatch = newAmbient;
      if (newMed && this._isNapping) this._isNapping = false;

      const isAmbientTitle = lowerTitle && BPC_AMBIENT_EMOJIS.some(([key]) => lowerTitle.includes(key));
      const displayTitle = isAmbientTitle
        ? rawTitle.replace(/\s*\(\d+(?:\.\d+)?h\)\s*$/i, "").trim()
        : rawTitle;
      $("player-title").textContent = displayTitle || (playing ? "Playing" : "Not playing");
      if (this._soundMenuMode) this._renderSoundMenu();
      $("player-artist").textContent = attrs.media_artist
        ? `${attrs.media_artist} · ${this._config.room_name}`
        : `${this._config.room_name} Echo`;
      $("btn-play").innerHTML = playing ? BPC_ICONS.pause : BPC_ICONS.play;

      const artEl = $("player-art");
      const pic = attrs.entity_picture;
      if (pic) {
        if (artEl.dataset.src !== pic) {
          artEl.dataset.src = pic;
          artEl.innerHTML = `<img src="${pic}" alt="" />`;
        }
      } else if (artEl.dataset.src) {
        artEl.dataset.src = "";
        artEl.innerHTML = BPC_ICONS.music;
      }
      if (changedPlay || changedMode) {
        this._syncExpressionState();
        this._renderEmoji();
      }
    }
  }

  _updateScene(nextScene) {
    if (this._scene === nextScene) return;
    this._scene = nextScene;
    const def = BPC_SCENES[nextScene] || BPC_SCENES.cloudy;
    const base = this._config.asset_base;

    // RAM-lean dynamic slot swapping (only active scene's 1-3 frames stay decoded)
    const imgBase = this.shadowRoot.getElementById("img-base");
    if (imgBase && imgBase.getAttribute("src") !== `${base}/${def.base}`) {
      imgBase.src = `${base}/${def.base}`;
    }

    const inhale = this.shadowRoot.getElementById("cat-inhale");
    if (inhale) {
      if (def.inhale) {
        const want = `${base}/${def.inhale}`;
        if (inhale.getAttribute("src") !== want) inhale.src = want;
        inhale.classList.add("active");
      } else {
        inhale.classList.remove("active");
        inhale.removeAttribute("src");
      }
    }

    const blink = this.shadowRoot.getElementById("cat-blink");
    if (blink) {
      blink.classList.remove("show");
      if (def.blink) {
        const want = `${base}/${def.blink}`;
        if (blink.getAttribute("src") !== want) blink.src = want;
      } else {
        blink.removeAttribute("src");
      }
    }

    const music = this.shadowRoot.getElementById("cat-music");
    if (music) {
      music.classList.remove("show");
      if (def.music) {
        const want = `${base}/${def.music}`;
        if (music.getAttribute("src") !== want) music.src = want;
      } else {
        music.removeAttribute("src");
      }
    }

    const happy = this.shadowRoot.getElementById("cat-happy");
    if (happy) {
      happy.classList.remove("show");
      if (def.happy) {
        const want = `${base}/${def.happy}`;
        if (happy.getAttribute("src") !== want) happy.src = want;
      } else {
        happy.removeAttribute("src");
      }
    }

    if (!def.awake && this._isNapping && nextScene !== "day_sleep") this._isNapping = false;
    this._syncExpressionState();
    this._buildWeatherOverlay(def.overlay);
    this._renderEmoji(true);
  }

  _syncExpressionState() {
    const def = BPC_SCENES[this._scene];
    const blink = this.shadowRoot?.getElementById("cat-blink");
    const music = this.shadowRoot?.getElementById("cat-music");
    if (this._overrideMode === "tap") {
      if (blink) blink.classList.remove("show");
      if (music) music.classList.remove("show");
      return;
    }
    const holdClosed = Boolean(def?.awake && (this._isMeditating || this._isNapping));
    const showMusic = Boolean(!holdClosed && this._isMusicSmile());
    if (music && def?.music) {
      music.classList.toggle("show", showMusic);
    } else if (music) {
      music.classList.remove("show");
    }
    if (blink && def?.blink) {
      blink.classList.toggle("show", holdClosed);
    }
  }

  _bindStageResize() {
    const stage = this.shadowRoot && this.shadowRoot.getElementById("scene-stage");
    if (!stage) return;
    if (typeof ResizeObserver !== "undefined" && !this._stageRO) {
      this._stageRO = new ResizeObserver(() => this._syncStageFrame());
      this._stageRO.observe(stage);
    }
    if (!this._onWinResize) {
      this._onWinResize = () => this._syncStageFrame();
      window.addEventListener("resize", this._onWinResize);
    }
  }

  _syncStageFrame() {
    const stage = this.shadowRoot && this.shadowRoot.getElementById("scene-stage");
    const frame = this.shadowRoot && this.shadowRoot.getElementById("wx-frame");
    if (!stage || !frame) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (!sw || !sh) return;
    const IMG_RATIO = 1672 / 941;
    let rw, rh, left, top;
    if (sw / sh > IMG_RATIO) {
      rw = sw;
      rh = sw / IMG_RATIO;
      left = 0;
      top = sh - rh;
    } else {
      rh = sh;
      rw = sh * IMG_RATIO;
      left = (sw - rw) / 2;
      top = 0;
    }
    frame.style.left = `${left.toFixed(1)}px`;
    frame.style.top = `${top.toFixed(1)}px`;
    frame.style.width = `${rw.toFixed(1)}px`;
    frame.style.height = `${rh.toFixed(1)}px`;
  }

  _makeOutdoorPanes(frame) {
    const leftPane = document.createElement("div");
    leftPane.className = "wx-clip-outdoor-left";
    const rightPane = document.createElement("div");
    rightPane.className = "wx-clip-outdoor-right";
    frame.appendChild(leftPane);
    frame.appendChild(rightPane);
    return [leftPane, rightPane];
  }

  _addStars(frame, opacityScale) {
    // Twinkling stars strictly inside open night sky above trees in left window pane
    const layer = document.createElement("div");
    layer.className = "wx-clip-stars";
    const coords = [
      [11.0, 31.5], [15.5, 36.2], [20.0, 30.4], [24.5, 37.6],
      [28.5, 32.5], [31.5, 40.6], [34.5, 35.5], [37.5, 30.1],
      [41.5, 33.6], [46.0, 31.1], [47.0, 34.2], [27.5, 43.8],
      [19.0, 39.1], [33.0, 44.2],
    ];
    coords.forEach(([x, y], i) => {
      const st = document.createElement("div");
      st.className = "p-star";
      st.style.left = `${x}%`;
      st.style.top = `${y}%`;
      st.style.opacity = `${(opacityScale * (i % 2 === 0 ? 1 : 0.72)).toFixed(2)}`;
      st.style.animationDuration = `${2.2 + (i % 4) * 0.7}s`;
      st.style.animationDelay = `${(i * 0.27) % 2}s`;
      layer.appendChild(st);
    });
    frame.appendChild(layer);
  }

  _addSnow(panes) {
    const ranges = [
      { minX: 4, maxX: 50, count: 18 },
      { minX: 53, maxX: 83, count: 12 },
    ];
    panes.forEach((pane, pIdx) => {
      const cfg = ranges[pIdx];
      for (let i = 0; i < cfg.count; i++) {
        const f = document.createElement("div");
        f.className = "p-sleet";
        const s = 2 + (i % 3);
        f.style.width = `${s}px`;
        f.style.height = `${s}px`;
        f.style.left = `${cfg.minX + ((i * 17) % (cfg.maxX - cfg.minX))}%`;
        f.style.top = `${16 + (i % 5) * 9}%`;
        f.style.animationDuration = `${2.4 + (i % 4) * 0.6}s`;
        f.style.animationDelay = `${(i * 0.18 + pIdx * 0.25) % 2.4}s`;
        pane.appendChild(f);
      }
    });
  }

  _addRain(panes) {
    const ranges = [
      { minX: 4, maxX: 50, count: 18 },
      { minX: 53, maxX: 83, count: 12 },
    ];
    panes.forEach((pane, pIdx) => {
      const cfg = ranges[pIdx];
      for (let i = 0; i < cfg.count; i++) {
        const d = document.createElement("div");
        d.className = "p-rain";
        d.style.left = `${cfg.minX + ((i * 13) % (cfg.maxX - cfg.minX))}%`;
        d.style.top = `${14 + (i % 5) * 9}%`;
        d.style.animationDuration = `${0.8 + (i % 4) * 0.2}s`;
        d.style.animationDelay = `${(i * 0.11 + pIdx * 0.17) % 1.2}s`;
        pane.appendChild(d);
      }
    });
  }

  _buildWeatherOverlay(mode) {
    const ov = this.shadowRoot.getElementById("wx-overlay");
    if (!ov) return;
    ov.innerHTML = "";
    const frame = document.createElement("div");
    frame.className = "wx-frame";
    frame.id = "wx-frame";
    ov.appendChild(frame);
    this._syncStageFrame();

    if (mode === "rain") {
      this._addRain(this._makeOutdoorPanes(frame));
    } else if (mode === "sleet") {
      this._addSnow(this._makeOutdoorPanes(frame));
    } else if (mode === "sunny" || mode === "golden") {
      const panes = this._makeOutdoorPanes(frame);
      panes.forEach((pane) => {
        const sheen = document.createElement("div");
        sheen.className = "sun-sheen";
        pane.appendChild(sheen);
      });
      for (let i = 0; i < 12; i++) {
        const m = document.createElement("div");
        m.className = "p-mote";
        m.style.left = `${20 + (i * 23) % 62}%`;
        m.style.top = `${32 + (i * 19) % 42}%`;
        m.style.animationDuration = `${3.6 + (i % 3) * 1.1}s`;
        m.style.animationDelay = `${(i * 0.37) % 3}s`;
        frame.appendChild(m);
      }
    } else if (mode === "dusk") {
      const lamp = document.createElement("div");
      lamp.className = "lamp-halo";
      ov.appendChild(lamp);
      this._addStars(frame, 0.72);
    } else if (mode === "snow_dusk") {
      const lamp = document.createElement("div");
      lamp.className = "lamp-halo";
      ov.appendChild(lamp);
      this._addStars(frame, 0.72);
      this._addSnow(this._makeOutdoorPanes(frame));
    } else if (mode === "snow_night") {
      const lamp = document.createElement("div");
      lamp.className = "lamp-halo";
      ov.appendChild(lamp);
      this._addStars(frame, 1);
      this._addSnow(this._makeOutdoorPanes(frame));
    } else if (mode === "night") {
      const lamp = document.createElement("div");
      lamp.className = "lamp-halo";
      ov.appendChild(lamp);
      this._addStars(frame, 1);
    }
  }

  _showBubbleContent(key, html, accent, forcePop = false) {
    const wrap = this.shadowRoot?.getElementById("thought-wrap");
    const cloud = this.shadowRoot?.getElementById("thought-cloud");
    const el = this.shadowRoot?.getElementById("thought-emoji");
    if (!wrap || !cloud || !el) return;

    const changed = this._bubbleKey !== key;
    this._bubbleKey = key;

    if (changed || forcePop) {
      el.innerHTML = html;
      cloud.className = "thought-cloud";
      if (accent === "bang") cloud.classList.add("so2-accent-bang");
      else if (accent === "heart") cloud.classList.add("so2-accent-heart");
      else if (accent === "music") cloud.classList.add("so2-accent-music");
      else if (accent === "question") cloud.classList.add("so2-accent-question");
      else if (accent === "sleep") cloud.classList.add("so2-accent-sleep");

      wrap.classList.remove("pop-out", "pop-in");
      void wrap.offsetWidth;
      wrap.classList.add("visible", "pop-in");
    } else if (!wrap.classList.contains("visible")) {
      wrap.classList.remove("pop-out");
      wrap.classList.add("visible", "pop-in");
    }
  }

  _hideBubble() {
    const wrap = this.shadowRoot?.getElementById("thought-wrap");
    if (!wrap || !wrap.classList.contains("visible")) return;
    wrap.classList.remove("pop-in", "visible");
    wrap.classList.add("pop-out");
  }

  _scheduleIdleBubble(pool, cycleMs = 4200, restMs = 5200) {
    clearTimeout(this._bubbleCycleTimer);
    if (!this.isConnected) return;
    const item = pool[this._emojiIdx % pool.length];
    this._showBubbleContent(`mood:${item}`, `<span class="thought-emoji">${item}</span>`, "mood", false);
    this._bubbleCycleTimer = setTimeout(() => {
      if (!this.isConnected) return;
      this._hideBubble();
      this._bubbleCycleTimer = setTimeout(() => {
        if (!this.isConnected) return;
        this._emojiIdx++;
        this._renderEmoji(false);
      }, restMs);
    }, cycleMs);
  }

  _renderEmoji(forcePop = false) {
    const el = this.shadowRoot?.getElementById("thought-emoji");
    if (!el) return;
    const def = BPC_SCENES[this._scene];

    // 1. Surprise "!" immediately after waking a sleeping cat on the 10th pet
    if (Date.now() < this._wakeBurstUntil) {
      clearTimeout(this._bubbleCycleTimer);
      this._showBubbleContent("surprise", BPC_SO2_SVGS.surprise, "bang", forcePop);
      return;
    }
    // 2. Joyful heart pulse while petting an awake cat
    if (this._overrideMode === "tap") {
      clearTimeout(this._bubbleCycleTimer);
      this._showBubbleContent("heart", BPC_SO2_SVGS.heart, "heart", forcePop);
      return;
    }
    // 3. Curious "?" while picking from Ambient/Meditate menu when awake
    if (this._soundMenuMode && def?.awake && !this._isNapping) {
      clearTimeout(this._bubbleCycleTimer);
      this._showBubbleContent("question", BPC_SO2_SVGS.question, "question", forcePop);
      return;
    }
    // 4. Stepped drifting Z z when sleeping or daytime napping
    if (this._isNapping || !def?.awake) {
      clearTimeout(this._bubbleCycleTimer);
      this._showBubbleContent("sleep", BPC_SO2_SVGS.sleep, "sleep", forcePop);
      return;
    }
    // 5. Calm sequential ... dots while meditating
    if (this._isMeditating && def?.awake) {
      clearTimeout(this._bubbleCycleTimer);
      this._showBubbleContent("ellipsis", BPC_SO2_SVGS.ellipsis, "mood", forcePop);
      return;
    }
    // 6. Ambient track reaction icons cycling with SO2 pop-in / rest rhythm
    if (this._ambientMatch && def?.awake) {
      this._scheduleIdleBubble(this._ambientMatch, 3800, 2600);
      return;
    }
    // 7. Twin bouncing musical notes while music plays
    if (this._isPlaying && def?.awake) {
      clearTimeout(this._bubbleCycleTimer);
      this._showBubbleContent("music", BPC_SO2_SVGS.music, "music", forcePop);
      return;
    }
    // 8. Weather / time-of-day idle icons with classic pop-in / hold / rest rhythm
    const pool = BPC_EMOJIS[this._scene] || BPC_EMOJIS.cloudy;
    this._scheduleIdleBubble(pool, 4200, 5200);
  }

  async _maybeFetchForecast() {
    if (!this._hass || this._forecastLoading) return;
    if (Date.now() - this._forecastAt < 30 * 60 * 1000 && this._forecast) return;
    this._forecastLoading = true;
    try {
      const [dailyResp, hourlyResp] = await Promise.all([
        this._hass.callWS({
          type: "call_service",
          domain: "weather",
          service: "get_forecasts",
          service_data: { type: "daily" },
          target: { entity_id: this._config.weather_entity },
          return_response: true,
        }),
        this._hass.callWS({
          type: "call_service",
          domain: "weather",
          service: "get_forecasts",
          service_data: { type: "hourly" },
          target: { entity_id: this._config.weather_entity },
          return_response: true,
        }).catch(() => null),
      ]);
      const list = dailyResp?.response?.[this._config.weather_entity]?.forecast;
      if (Array.isArray(list) && list.length > 0) this._forecast = list[0];
      const hourlyList = hourlyResp?.response?.[this._config.weather_entity]?.forecast;
      if (Array.isArray(hourlyList) && hourlyList.length > 0) {
        const cur = (this._hass.states[this._config.weather_entity]?.state || "").toLowerCase();
        this._hourlySummary = this._computeSummary(cur, hourlyList);
      }
      this._forecastAt = Date.now();
      this._updateAll();
    } catch (_err) {
      // Ignore if weather entity doesn't expose get_forecasts
    } finally {
      this._forecastLoading = false;
    }
  }

  _computeSummary(cur, list) {
    const PRECIP = new Set(["rainy", "pouring", "snowy", "snowy-rainy", "hail", "lightning", "lightning-rainy"]);
    const LABEL = {
      "snowy-rainy": "Sleet", rainy: "Rain", pouring: "Heavy rain", snowy: "Snow",
      hail: "Hail", lightning: "Thunder", "lightning-rainy": "Storms", fog: "Fog",
      windy: "Windy", "windy-variant": "Windy", sunny: "Clear", "clear-night": "Clear",
      partlycloudy: "Partly cloudy", cloudy: "Cloudy",
    };
    const nowMs = Date.now();
    const upcoming = list.filter((h) => h?.datetime && new Date(h.datetime).getTime() >= nowMs - 10 * 60 * 1000).slice(0, 24);
    const fmt = (iso) => {
      const d = new Date(iso);
      const h = d.getHours();
      return `${h % 12 || 12} ${h >= 12 ? "PM" : "AM"}`;
    };
    if (!PRECIP.has(cur)) {
      const nextP = upcoming.find((h) => PRECIP.has((h.condition || "").toLowerCase()));
      if (nextP) return `${LABEL[(nextP.condition || "").toLowerCase()] || "Precip"} from ${fmt(nextP.datetime)}`;
    } else {
      const stop = upcoming.find((h) => !PRECIP.has((h.condition || "").toLowerCase()));
      if (stop) return `${LABEL[cur] || "Precip"} until ${fmt(stop.datetime)}`;
    }
    const chg = upcoming.find((h) => h.condition && h.condition.toLowerCase() !== cur);
    return chg ? `${LABEL[chg.condition.toLowerCase()] || ""} from ${fmt(chg.datetime)}`.trim() : "";
  }
}

if (!customElements.get(BPC_TAG)) {
  customElements.define(BPC_TAG, BedroomPixelCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === BPC_TAG)) {
  window.customCards.push({
    type: BPC_TAG,
    name: "Bedroom Pixel Window Card",
    description: "Hi-bit pixel-art bedroom window with reactive blue-grey cat and warm 3D-beveled rail.",
  });
}
