/**
 * Photo-Frame Lounge Card for Home Assistant Lovelace
 * Layers custom:album-slideshow-card (with blur-fill backdrop) directly behind
 * the Material 3 Photo-Frame Lounge UI matching photo-frame-lounge.ksdashboard.json.
 */

const CARD_TAG = "photo-frame-lounge-card";
const CARD_VERSION = "2.9.8";

const DEFAULT_CONFIG = {
  room_name: "Living Room",
  camera_entity: "camera.album_slideshow_living_room_photos",
  weather_entity: "weather.home",
  sun_entity: "sun.sun",
  media_entity: "media_player.living_room_echo",
  lights_entity: "light.living_room_all_lights",
  lights_left_entity: "light.living_room_left",
  lights_right_entity: "light.living_room_right",
  lights_tv_entity: "light.tv_lights",
  music_mode_entity: "input_boolean.living_room_music_mode",
  music_style_entity: "input_select.living_room_music_style",
  music_min_bri_entity: "input_number.living_room_music_min_brightness",
  music_max_bri_entity: "input_number.living_room_music_max_brightness",
  music_palette_entity: "sensor.living_room_music_palette",
  fairy_entity: "switch.living_room_dining_room_lights",
  night_entity: "switch.living_room_echo_screensaver_active",
  timer_entity: "timer.10_min_timer",
  plant_entity: "sensor.plant_care_summary",
  transition: "fade",
  duration: 800,
};

const WEATHER_LABELS = {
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

function weatherIconSvg(state) {
  const s = (state || "").toLowerCase();
  if (s === "sunny") {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#f6c945" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" fill="#f6c945"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
  }
  if (s === "clear-night") {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="#a8c7fa"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }
  if (s === "partlycloudy") {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none"><circle cx="9.5" cy="9" r="3.5" fill="#f6c945"/><path d="M7.5 19h9.5a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8 11.2a3.5 3.5 0 0 0-.5 7.8z" fill="#e6e9f0"/></svg>`;
  }
  if (s === "rainy" || s === "pouring" || s === "lightning-rainy") {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#8ab4f8" stroke-width="2" stroke-linecap="round"><path d="M7 15h10a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8 7.2 3.5 3.5 0 0 0 7 15z" fill="#cfd8e3" stroke="none"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/></svg>`;
  }
  if (s === "snowy" || s === "snowy-rainy") {
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#cfe4ff" stroke-width="2" stroke-linecap="round"><path d="M7 15h10a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 8 7.2 3.5 3.5 0 0 0 7 15z" fill="#e6e9f0" stroke="none"/><circle cx="9" cy="19" r="1" fill="#cfe4ff"/><circle cx="13" cy="20" r="1" fill="#cfe4ff"/><circle cx="16.5" cy="18.5" r="1" fill="#cfe4ff"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="#e6e9f0"><path d="M6.5 18h11a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.6 9a4 4 0 0 0-1.1 9z"/></svg>`;
}

const ICONS = {
  sunrise: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#f6c945" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v5M9 5l3-2 3 2M4 17h16M7 17a5 5 0 0 1 10 0M5 20h14"/></svg>`,
  sunset: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ff9e66" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V3M9 6l3 2 3-2M4 17h16M7 17a5 5 0 0 1 10 0M5 20h14"/></svg>`,
  lightbulbOff: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2z"/></svg>`,
  lightbulbOn: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" opacity="0.95"><path d="M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2zM9 18.5h6V20H9zM10 21h4v1.5h-4z"/></svg>`,
  fairy: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8c4 4 14 4 18 0"/><circle cx="6.5" cy="11.5" r="2"/><circle cx="12" cy="13" r="2"/><circle cx="17.5" cy="11.5" r="2"/><path d="M6.5 9.5V8M12 11V9.5M17.5 9.5V8"/></svg>`,
  fairyOn: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8c4 4 14 4 18 0"/><circle cx="6.5" cy="11.5" r="2.2" fill="currentColor"/><circle cx="12" cy="13" r="2.2" fill="currentColor"/><circle cx="17.5" cy="11.5" r="2.2" fill="currentColor"/><path d="M6.5 9.5V8M12 11V9.5M17.5 9.5V8"/></svg>`,
  night: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  timer: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M16 2v4M8 2v4M3 10h18M8 14h4"/></svg>`,
  todo: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1.2 1.2L7 5.2M4 12l1.2 1.2L7 11.2M4 18l1.2 1.2L7 17.2"/></svg>`,
  shopping: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2.2l2.1 10.6a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.1L21 7H6.2"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>`,
  chevronDown: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
  prev: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>`,
  next: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>`,
  play: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>`,
  volume: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  music: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="rgba(230,233,240,0.65)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  plant: `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-9"/><path d="M12 13C12 8.5 8 5 3 5c0 5 3.5 9 9 8Z"/><path d="M12 11c0-4.5 4-8 9-8 0 5-3.5 9-9 8Z"/></svg>`,
  drop: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2.5C9.4 6.2 5.5 10.6 5.5 14.5a6.5 6.5 0 0 0 13 0c0-3.9-3.9-8.3-6.5-12Z"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2Z"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  power: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v10"/><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/></svg>`,
  sunSmall: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  warmth: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
  musicWave: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
};

function ensureLoungeFonts() {
  const id = "pfl-lounge-fonts";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@400;500;600&display=swap";
  document.head.appendChild(link);
}

function formatTime12(dateObj) {
  let h = dateObj.getHours();
  const m = String(dateObj.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return { hm: `${h}:${m}`, ampm };
}

function formatShortDate(dateObj) {
  return dateObj.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatIsoTime12(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const { hm, ampm } = formatTime12(d);
  return `${hm} ${ampm}`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

class PhotoFrameLoungeCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { ...DEFAULT_CONFIG };
    this._hass = null;
    this._built = false;
    this._clockTimer = null;
    this._forecast = null;
    this._hourlySummary = "";
    this._forecastFetchedAt = 0;
    this._forecastLoading = false;
    this._activeModal = null;
    this._calendarEvents = [];
    this._calendarLoading = false;
    this._plantTab = "list";
    this._editingPlantId = null;
    this._timerEditMode = false;
    this._lightsGroup = "all";
    this._sceneEditMode = false;
    this._sceneFilter = "";
    this._lightsDebounce = {};
    this._lightsDragging = false;
    try {
      this._collapsedTodoLists = new Set(JSON.parse(localStorage.getItem("pfl_todo_collapsed") || "[]"));
    } catch (_e) {
      this._collapsedTodoLists = new Set();
    }
    this._bgCard = null;
    this._currentWeatherAnim = null;
  }

  setConfig(config) {
    this._config = { ...DEFAULT_CONFIG, ...(config || {}) };
    if (this._built) {
      this._mountSlideshow();
      this._updateAll();
    }
  }

  getCardSize() {
    return 12;
  }

  static getStubConfig() {
    return { ...DEFAULT_CONFIG };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._built) {
      this._build();
    }
    this._updateSlideshowHass();
    this._updateAll();
    this._maybeFetchForecast();
  }

  connectedCallback() {
    ensureLoungeFonts();
    if (!this._built) {
      this._build();
    } else if (!this._bgCard || !this._bgCard.isConnected) {
      this._mountSlideshow();
    }
    this._startClock();
  }

  disconnectedCallback() {
    if (this._clockTimer) {
      clearInterval(this._clockTimer);
      this._clockTimer = null;
    }
    if (this._bgMountTimer) {
      clearTimeout(this._bgMountTimer);
      this._bgMountTimer = null;
    }
  }

  _startClock() {
    if (this._clockTimer) clearInterval(this._clockTimer);
    this._updateClock();
    this._clockTimer = setInterval(() => this._updateClock(), 15000);
  }

  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: flex;
          flex-direction: row;
          width: 100%;
          height: 100vh;
          height: 100dvh;
          min-height: 100%;
          position: relative;
          overflow: hidden;
          background: #11141c;
          color: #f4f6fa;
          font-family: "Inter", Roboto, "Noto Sans", system-ui, -apple-system, sans-serif;
          user-select: none;
          -webkit-user-select: none;
          box-sizing: border-box;
        }
        *, *::before, *::after { box-sizing: border-box; }

        /* Left Photo Canvas — NEVER overlapped by right dock */
        .photo-canvas {
          position: relative;
          flex: 1 1 auto;
          min-width: 0;
          height: 100%;
          overflow: hidden;
          background: #0d1016;
        }

        /* Layer 0: Blurred-fill Google Photos album inside photo canvas only */
        .bg-layer {
          position: absolute;
          inset: 0;
          z-index: 0;
          background: #0d1016;
          overflow: hidden;
        }
        .bg-layer album-slideshow-card {
          display: block;
          width: 100%;
          height: 100%;
          --ha-card-border-radius: 0px;
          --ha-card-border-width: 0px;
          --ha-card-background: #0d1016;
          --album-slideshow-blur-brightness: 0.72;
        }
        .bg-fallback {
          position: absolute;
          inset: 0;
          display: none;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #1b2434 0%, #2b3a55 50%, #1d1e2b 100%);
        }

        /* Layer 1: Soft boxless corner feather for readability over bright skies */
        .hero-feather {
          position: absolute;
          top: 0;
          left: 0;
          width: 68%;
          height: 52%;
          z-index: 1;
          pointer-events: none;
          background: radial-gradient(ellipse 88% 82% at 0% 0%, rgba(8, 12, 20, 0.42) 0%, rgba(8, 12, 20, 0.16) 50%, rgba(8, 12, 20, 0) 100%);
        }

        /* Layer 2: Subtle live weather animation masked into top-left corner */
        .weather-anim {
          position: absolute;
          top: 0;
          left: 0;
          width: 64%;
          height: 50%;
          z-index: 2;
          pointer-events: none;
          overflow: hidden;
          -webkit-mask-image: radial-gradient(ellipse 92% 88% at 8% 8%, #000 38%, transparent 94%);
                  mask-image: radial-gradient(ellipse 92% 88% at 8% 8%, #000 38%, transparent 94%);
        }

        @keyframes pflRainFall {
          0% { transform: translate(18px, -22px) rotate(14deg); opacity: 0; }
          15% { opacity: 0.65; }
          85% { opacity: 0.55; }
          100% { transform: translate(-34px, 260px) rotate(14deg); opacity: 0; }
        }
        @keyframes pflCloudDrift {
          0% { transform: translateX(-22px); }
          50% { transform: translateX(30px); }
          100% { transform: translateX(-22px); }
        }
        @keyframes pflSunSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pflSunPulse {
          0%, 100% { opacity: 0.52; transform: scale(1); }
          50% { opacity: 0.82; transform: scale(1.08); }
        }
        @keyframes pflSleetFall {
          0% { transform: translate(16px, -20px); opacity: 0; }
          18% { opacity: 0.78; }
          80% { opacity: 0.55; }
          100% { transform: translate(-30px, 250px); opacity: 0; }
        }

        .rain-drop {
          position: absolute;
          width: 1.8px;
          height: 22px;
          border-radius: 99px;
          background: linear-gradient(to bottom, rgba(215, 235, 255, 0), rgba(215, 235, 255, 0.85));
          animation: pflRainFall linear infinite;
        }
        .sleet-flake {
          position: absolute;
          border-radius: 99px;
          background: rgba(235, 244, 255, 0.92);
          box-shadow: 0 0 6px rgba(200, 225, 255, 0.72);
          animation: pflSleetFall linear infinite;
        }
        .anim-cloud {
          position: absolute;
          opacity: 0.34;
          animation: pflCloudDrift ease-in-out infinite;
          filter: blur(1px);
        }
        .sun-glow {
          position: absolute;
          top: -72px;
          left: -72px;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 222, 120, 0.68) 0%, rgba(255, 196, 88, 0.22) 44%, transparent 72%);
          animation: pflSunPulse 5s ease-in-out infinite;
        }
        .sun-rays {
          position: absolute;
          top: -92px;
          left: -92px;
          width: 320px;
          height: 320px;
          opacity: 0.24;
          animation: pflSunSpin 44s linear infinite;
        }

        /* Layer 3: Foreground UI inside photo canvas */
        .ui-layer {
          position: relative;
          z-index: 3;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: flex-start;
          padding: 14px 16px;
        }

        .left-col {
          width: 100%;
          height: 100%;
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: flex-start;
        }

        /* Top-left Hero: Date + Hi/Lo bar, Outfit Clock + Stacked indicators, Combined weather line (1.2x scale) */
        .hero-wrap {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 5px;
          max-width: 100%;
          margin: 0;
          padding: 0;
        }

        .hero-top-line {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 14px;
          flex-wrap: nowrap;
          margin: 0;
          padding: 0;
          line-height: 1.2;
        }

        .hero-date {
          font-size: 17.5px;
          font-weight: 500;
          letter-spacing: 0.01em;
          color: #ffffff;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.78), 0 1px 3px rgba(0, 0, 0, 0.65);
          line-height: 1.2;
          white-space: nowrap;
          margin: 0;
          padding: 0;
        }

        .hero-hilo {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 15.5px;
          font-weight: 500;
          color: #ffffff;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.78), 0 1px 3px rgba(0, 0, 0, 0.65);
          white-space: nowrap;
          margin: 0;
          padding: 0;
        }
        .fc-bar {
          position: relative;
          width: 77px;
          height: 5px;
          border-radius: 999px;
          background: linear-gradient(90deg, #64b5f6 0%, #f6c945 100%);
          box-shadow: 0 1px 6px rgba(0, 0, 0, 0.65);
        }
        .fc-dot {
          position: absolute;
          top: 50%;
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: #ffffff;
          border: 1.5px solid rgba(20, 24, 32, 0.85);
          transform: translate(-50%, -50%);
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
        }
        .fc-temp { font-variant-numeric: tabular-nums; font-weight: 500; }
        .fc-temp.low { opacity: 0.9; }

        .hero-mid {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 24px;
          flex-wrap: nowrap;
          margin: 0;
          padding: 0;
        }

        .hero-clock {
          font-family: "Outfit", "Inter", system-ui, sans-serif;
          font-size: clamp(67px, 9.8vw, 91px);
          font-weight: 500;
          font-variant-numeric: tabular-nums;
          line-height: 0.95;
          letter-spacing: -0.02em;
          color: #ffffff;
          text-shadow: 0 3px 16px rgba(0, 0, 0, 0.78), 0 1px 4px rgba(0, 0, 0, 0.65);
          white-space: nowrap;
          margin: 0;
          padding: 0;
        }
        .hero-clock .ampm {
          font-size: 0.4em;
          font-weight: 500;
          letter-spacing: 0.03em;
          margin-left: 6px;
          opacity: 0.95;
          vertical-align: baseline;
        }

        .hero-indicators {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 7px;
          padding-top: 0;
        }
        .ind-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 15.5px;
          line-height: 1.15;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.8), 0 1px 3px rgba(0, 0, 0, 0.65);
          white-space: nowrap;
        }
        .ind-icon {
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.75));
          flex-shrink: 0;
        }
        .ind-icon svg {
          width: 24px;
          height: 24px;
        }
        .ind-primary {
          font-weight: 600;
          color: #ffffff;
          font-size: 16px;
          font-variant-numeric: tabular-nums;
        }
        .ind-secondary {
          font-weight: 400;
          color: rgba(255, 255, 255, 0.9);
          font-size: 15px;
        }

        .hero-summary-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: nowrap;
          font-size: 21.5px;
          font-weight: 500;
          letter-spacing: 0.005em;
          color: #ffffff;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.85), 0 1px 4px rgba(0, 0, 0, 0.72);
          line-height: 1.2;
          margin: 5px 0 0 0;
          padding: 0;
          white-space: nowrap;
        }
        .hero-cur-weather {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }
        .hero-cur-weather .w-icon {
          width: 31px;
          height: 31px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.78));
          flex-shrink: 0;
        }
        .hero-cur-weather .w-icon svg {
          width: 31px;
          height: 31px;
        }
        .hero-cur-weather .w-temp {
          font-size: 23px;
          font-weight: 600;
          color: #ffffff;
          font-variant-numeric: tabular-nums;
        }
        .hero-cur-weather .w-cond {
          font-size: 21px;
          font-weight: 400;
          color: rgba(255, 255, 255, 0.94);
        }
        .hero-summary-sep {
          opacity: 0.75;
          font-weight: 600;
        }
        .hero-summary {
          font-size: 21.5px;
          font-weight: 500;
          color: #ffffff;
        }

        /* Concept C: Compact Bottom-left Now Playing Player (no inline volume bar) */
        .player-card {
          width: min(410px, 92%);
          background: #1b1e26;
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 16px;
          padding: 9px 11px;
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.48);
          display: flex;
          flex-direction: column;
        }

        .player-top {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
        }

        .player-art {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: #2b2f3a;
          overflow: hidden;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .player-art img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .player-meta {
          flex: 1 1 auto;
          min-width: 0;
          cursor: pointer;
        }
        .player-title {
          font-size: 15px;
          font-weight: 600;
          color: #f4f6fa;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.25;
        }
        .player-artist {
          font-size: 12.5px;
          color: rgba(230, 233, 240, 0.72);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.3;
        }
        .player-source {
          font-size: 11px;
          color: rgba(230, 233, 240, 0.5);
          margin-top: 1px;
        }

        .player-controls {
          display: flex;
          align-items: center;
          gap: 4px;
          flex-shrink: 0;
        }
        .pbtn {
          appearance: none;
          border: none;
          background: transparent;
          color: #e6e9f0;
          width: 38px;
          height: 38px;
          border-radius: 999px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 140ms ease, transform 120ms ease;
        }
        .pbtn:hover { background: rgba(255, 255, 255, 0.08); }
        .pbtn:active { transform: scale(0.92); }
        .pbtn.play-main {
          width: 44px;
          height: 44px;
          background: #e6e9f0;
          color: #16181f;
        }
        .pbtn.play-main:hover { background: #ffffff; }

        .player-vol-row {
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgba(230, 233, 240, 0.72);
          padding: 0 2px;
        }
        .vol-slider {
          flex: 1 1 auto;
          appearance: none;
          -webkit-appearance: none;
          height: 4px;
          border-radius: 999px;
          background: #363b47;
          outline: none;
          cursor: pointer;
        }
        .vol-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #e6e9f0;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
        }
        .vol-slider::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border: none;
          border-radius: 50%;
          background: #e6e9f0;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
        }
        .vol-pct {
          font-size: 11px;
          min-width: 30px;
          text-align: right;
          font-variant-numeric: tabular-nums;
        }

        /* Concept C: Dedicated Slim Icon-Only Side Dock Panel (zero photo cropping) */
        .right-dock {
          position: relative;
          z-index: 4;
          flex: 0 0 84px;
          width: 84px;
          height: 100%;
          background: #11141c;
          border-left: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 8px 9px;
          gap: 6px;
        }

        .dock-btn {
          flex: 1 1 0;
          min-height: 44px;
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 14px;
          background: #202530;
          color: #e6e9f0;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.32);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-family: inherit;
          transition: background 180ms ease, color 180ms ease, border-color 180ms ease, transform 110ms ease, box-shadow 180ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .dock-btn:active {
          transform: scale(0.94);
        }
        .dock-btn.on-amber {
          background: #4f4120;
          color: #f6c945;
          border-color: rgba(246, 201, 69, 0.45);
          box-shadow: 0 4px 18px rgba(246, 201, 69, 0.18), 0 4px 12px rgba(0, 0, 0, 0.36);
        }
        .dock-btn.on-night {
          background: #223452;
          color: #8ab4f8;
          border-color: rgba(138, 180, 248, 0.45);
          box-shadow: 0 4px 18px rgba(138, 180, 248, 0.18), 0 4px 12px rgba(0, 0, 0, 0.36);
        }
        .dock-btn.unavailable {
          opacity: 0.45;
        }
        .dock-icon {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Modal for Timers / Calendar */
        .modal-backdrop {
          position: absolute;
          inset: 0;
          z-index: 20;
          background: rgba(8, 10, 14, 0.55);
          backdrop-filter: blur(10px);
          display: none;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .modal-backdrop.open { display: flex; }
        .modal-card {
          width: min(980px, 94vw);
          max-height: 88%;
          overflow: auto;
          background: #1e2028;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 18px 20px 20px;
          box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55);
          transition: width 160ms ease;
        }
        #modal-body { max-height: 70vh; overflow-y: auto; -webkit-overflow-scrolling: touch; }
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }
        .modal-title {
          font-size: 18px;
          font-weight: 600;
          color: #f4f6fa;
        }
        .timer-top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .timer-manage-btn {
          flex: 0 0 auto;
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: #2b303c;
          color: #e6e9f0;
          border-radius: 12px;
          width: 40px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .timer-manage-btn.active {
          background: rgba(246, 201, 69, 0.18);
          border-color: rgba(246, 201, 69, 0.65);
          color: #f6c945;
        }
        .timer-add-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 14px;
        }
        .timer-add-bar .todo-add-input {
          max-width: 220px;
        }
        .timer-reset-btn {
          margin-left: auto;
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: transparent;
          color: rgba(230, 233, 240, 0.72);
          border-radius: 10px;
          padding: 0 12px;
          height: 40px;
          font-size: 13px;
          cursor: pointer;
        }
        .timer-chip-wrap {
          position: relative;
          display: flex;
        }
        .timer-chip-wrap .chip-btn {
          width: 100%;
        }
        .timer-del-badge {
          position: absolute;
          top: -7px;
          right: -7px;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 1px solid rgba(255, 158, 158, 0.55);
          background: #61262c;
          color: #ffd3cc;
          font-size: 15px;
          font-weight: 700;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.4);
        }
        .timer-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));
          gap: 14px;
          margin-top: 16px;
        }
        .chip-btn {
          appearance: none;
          border: 1px solid rgba(255,255,255,0.16);
          background: #2b303c;
          color: #f4f6fa;
          border-radius: 16px;
          padding: 20px 18px;
          min-height: 76px;
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.01em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: background 140ms ease, border-color 140ms ease, transform 120ms ease, box-shadow 140ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .chip-btn:hover {
          background: #373d4c;
          border-color: rgba(246, 201, 69, 0.55);
          box-shadow: 0 0 0 1px rgba(246, 201, 69, 0.25);
        }
        .chip-btn:active {
          transform: scale(0.97);
          background: rgba(246, 201, 69, 0.18);
          border-color: rgba(246, 201, 69, 0.8);
          color: #ffe285;
        }
        .chip-btn.danger {
          width: 100%;
          min-height: 60px;
          margin-top: 14px;
          font-size: 18px;
          background: #4a2328;
          color: #ffb0a5;
          border-color: rgba(255,158,158,0.42);
        }
        .chip-btn.danger:active {
          background: #612c33;
          border-color: rgba(255,158,158,0.75);
        }
        .modal-row {
          padding: 10px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        }
        .modal-row:last-child { border-bottom: none; }
        .modal-sub { font-size: 13px; color: rgba(230,233,240,0.68); margin-top: 2px; }
        .todo-group-title {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: rgba(230, 233, 240, 0.62);
          padding: 12px 0 6px;
        }
        .todo-group-title:first-child { padding-top: 2px; }
        .todo-item {
          width: 100%;
          appearance: none;
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          color: #f4f6fa;
          font-family: inherit;
          font-size: 15px;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 4px;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .todo-item:last-child { border-bottom: none; }
        .todo-item:active { opacity: 0.72; }
        .todo-check {
          flex: 0 0 24px;
          width: 24px;
          height: 24px;
          border-radius: 7px;
          border: 2px solid rgba(230, 233, 240, 0.42);
          display: flex;
          align-items: center;
          justify-content: center;
          color: transparent;
          transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
        }
        .todo-label { flex: 1 1 auto; line-height: 1.3; }
        .todo-item.done .todo-check {
          background: #4f4120;
          border-color: #f6c945;
          color: #f6c945;
        }
        .todo-item.done .todo-label {
          text-decoration: line-through;
          opacity: 0.48;
        }
        .todo-empty {
          font-size: 14px;
          color: rgba(230, 233, 240, 0.56);
          padding: 6px 0 10px;
        }
        .todo-add-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 4px 0 10px;
        }
        .todo-add-input {
          flex: 1 1 auto;
          min-width: 0;
          height: 40px;
          padding: 0 12px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.06);
          color: #f3f5f8;
          font-family: "Inter", sans-serif;
          font-size: 14px;
          outline: none;
          transition: border-color 150ms ease, background 150ms ease;
        }
        .todo-add-input::placeholder {
          color: rgba(230, 233, 240, 0.42);
        }
        .todo-add-input:focus {
          border-color: rgba(246, 201, 69, 0.65);
          background: rgba(255, 255, 255, 0.09);
        }
        .todo-add-input.error {
          border-color: rgba(244, 102, 86, 0.85);
        }
        .todo-add-btn {
          flex: 0 0 40px;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid rgba(246, 201, 69, 0.55);
          background: rgba(246, 201, 69, 0.16);
          color: #f6c945;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 150ms ease, transform 120ms ease;
          -webkit-tap-highlight-color: transparent;
        }
        .todo-add-btn:active {
          transform: scale(0.95);
          background: rgba(246, 201, 69, 0.28);
        }
        .todo-add-btn:disabled {
          opacity: 0.45;
          cursor: default;
        }
        .todo-new-list-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 2px 0 14px;
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .todo-new-list-row .todo-add-btn {
          background: rgba(114, 198, 134, 0.16);
          border-color: rgba(114, 198, 134, 0.55);
          color: #9ce0ad;
        }
        .todo-new-list-row .todo-add-btn:active {
          background: rgba(114, 198, 134, 0.28);
        }
        .todo-section {
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.03);
          margin-bottom: 10px;
          overflow: hidden;
        }
        .todo-section:last-child {
          margin-bottom: 0;
        }
        .todo-section-header {
          width: 100%;
          appearance: none;
          border: none;
          background: transparent;
          color: #f3f5f8;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          font-family: "Inter", sans-serif;
          font-size: 15px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .todo-section-header:active {
          background: rgba(255, 255, 255, 0.05);
        }
        .todo-section-chevron {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: rgba(230, 233, 240, 0.65);
          flex: 0 0 16px;
        }
        .todo-section-title {
          flex: 1 1 auto;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .todo-section-count {
          flex: 0 0 auto;
          min-width: 22px;
          height: 22px;
          padding: 0 7px;
          border-radius: 999px;
          background: rgba(246, 201, 69, 0.16);
          border: 1px solid rgba(246, 201, 69, 0.35);
          color: #f6c945;
          font-size: 12px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .todo-section-count.zero {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.12);
          color: rgba(230, 233, 240, 0.45);
        }
        .todo-section-body {
          padding: 0 14px 10px;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
        }
        .todo-section.collapsed .todo-section-body {
          display: none;
        }
        .todo-new-error {
          font-size: 12px;
          color: #ffb0a5;
          margin: -8px 0 10px;
        }

        /* Persistent Plant Care Edge Flash Overlay */
        .plant-edge-flash {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 6;
          opacity: 0;
          transition: opacity 300ms ease;
        }
        .plant-edge-flash.due-today {
          opacity: 1;
          box-shadow:
            inset 0 0 0 5px rgba(246, 201, 69, 0.72),
            inset 0 0 42px rgba(246, 201, 69, 0.42);
          animation: pflEdgeFlashAmber 2.6s ease-in-out infinite;
        }
        .plant-edge-flash.overdue {
          opacity: 1;
          box-shadow:
            inset 0 0 0 6px rgba(244, 102, 86, 0.85),
            inset 0 0 52px rgba(244, 102, 86, 0.5);
          animation: pflEdgeFlashRed 1.9s ease-in-out infinite;
        }
        @keyframes pflEdgeFlashAmber {
          0%, 100% { opacity: 0.35; }
          50%      { opacity: 1; }
        }
        @keyframes pflEdgeFlashRed {
          0%, 100% { opacity: 0.32; }
          50%      { opacity: 1; }
        }

        /* Text under the clock summarizing due plants */
        .plant-clock-note {
          display: none;
          align-items: center;
          gap: 7px;
          margin-top: 8px;
          width: fit-content;
          max-width: 100%;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(18, 22, 30, 0.62);
          border: 1px solid rgba(246, 201, 69, 0.48);
          color: #fde9a6;
          font-family: "Inter", sans-serif;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.01em;
          cursor: pointer;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .plant-clock-note.visible { display: inline-flex; }
        .plant-clock-note.overdue {
          border-color: rgba(244, 102, 86, 0.72);
          color: #ffd3cc;
          background: rgba(48, 18, 18, 0.68);
        }
        .plant-clock-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #f6c945;
          flex: 0 0 7px;
        }
        .plant-clock-note.overdue .plant-clock-dot {
          background: #f46656;
        }

        /* Plants dock badge & glow */
        .dock-btn { position: relative; }
        .dock-badge {
          position: absolute;
          top: 4px;
          right: 4px;
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          border-radius: 999px;
          background: #f6c945;
          color: #1f1a0a;
          font-family: "Inter", sans-serif;
          font-size: 10px;
          font-weight: 700;
          display: none;
          align-items: center;
          justify-content: center;
          line-height: 1;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
        }
        .dock-badge.visible { display: inline-flex; }
        .dock-badge.overdue {
          background: #f46656;
          color: #fff;
        }
        .dock-btn.on-plant-due {
          border-color: rgba(246, 201, 69, 0.65);
          color: #f6c945;
          box-shadow: 0 0 14px rgba(246, 201, 69, 0.25);
        }
        .dock-btn.on-plant-overdue {
          border-color: rgba(244, 102, 86, 0.78);
          color: #ff8e80;
          box-shadow: 0 0 16px rgba(244, 102, 86, 0.32);
        }

        /* Plant Care Modal UI */
        .pc-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 12px;
        }
        .pc-tab {
          appearance: none;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.06);
          color: rgba(230, 233, 240, 0.78);
          border-radius: 10px;
          padding: 7px 14px;
          font-family: "Inter", sans-serif;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .pc-tab.active {
          background: rgba(124, 196, 138, 0.2);
          border-color: rgba(124, 196, 138, 0.55);
          color: #d8f5dd;
        }
        .pc-bulk {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }
        .pc-btn {
          appearance: none;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
          color: #eef1f6;
          border-radius: 9px;
          padding: 6px 10px;
          font-family: "Inter", sans-serif;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .pc-btn:active { transform: translateY(1px); }
        .pc-btn.water {
          background: rgba(86, 174, 245, 0.18);
          border-color: rgba(86, 174, 245, 0.45);
          color: #bfe2ff;
        }
        .pc-btn.feed {
          background: rgba(142, 212, 130, 0.18);
          border-color: rgba(142, 212, 130, 0.45);
          color: #cef5c6;
        }
        .pc-btn.clear {
          background: rgba(246, 201, 69, 0.16);
          border-color: rgba(246, 201, 69, 0.45);
          color: #fde9a6;
        }
        .pc-btn.danger {
          background: rgba(244, 102, 86, 0.18);
          border-color: rgba(244, 102, 86, 0.48);
          color: #ffd0c9;
        }
        .pc-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 10px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .pc-row:last-child { border-bottom: none; }
        .pc-info { min-width: 0; flex: 1; }
        .pc-name {
          font-size: 15px;
          font-weight: 600;
          color: #eef1f6;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .pc-meta {
          font-size: 12px;
          color: rgba(230, 233, 240, 0.62);
          margin-top: 2px;
        }
        .pc-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 6px;
        }
        .pc-chip {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          color: rgba(230, 233, 240, 0.8);
        }
        .pc-chip.due_today {
          background: rgba(246, 201, 69, 0.22);
          color: #fde9a6;
        }
        .pc-chip.overdue {
          background: rgba(244, 102, 86, 0.26);
          color: #ffc5bd;
        }
        .pc-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }
        .pc-table-wrap {
          width: 100%;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          background: rgba(14, 18, 25, 0.42);
        }
        .pc-table {
          width: 100%;
          border-collapse: collapse;
          font-family: "Inter", sans-serif;
          font-size: 13px;
          color: #eef1f6;
        }
        .pc-table thead th {
          position: sticky;
          top: 0;
          background: rgba(24, 29, 39, 0.96);
          text-align: left;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: rgba(230, 233, 240, 0.65);
          padding: 9px 10px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
          white-space: nowrap;
        }
        .pc-table thead th.pc-col-num,
        .pc-table tbody td.pc-col-num {
          text-align: center;
          width: 146px;
        }
        .pc-table thead th.pc-col-edit,
        .pc-table tbody td.pc-col-edit {
          text-align: center;
          width: 44px;
        }
        .pc-table tbody tr {
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          transition: background 140ms ease;
        }
        .pc-table tbody tr:last-child { border-bottom: none; }
        .pc-table tbody tr.is-due { background: rgba(246, 201, 69, 0.06); }
        .pc-table tbody tr.is-overdue { background: rgba(244, 102, 86, 0.08); }
        .pc-table tbody td {
          padding: 10px;
          vertical-align: top;
        }
        .pc-cell-name {
          font-size: 14px;
          font-weight: 600;
          color: #f4f6fa;
          line-height: 1.25;
        }
        .pc-cell-notes {
          font-size: 12px;
          line-height: 1.35;
          color: rgba(230, 233, 240, 0.62);
          margin-top: 3px;
        }
        .pc-cell-care {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
        }
        .pc-interval-badge {
          font-size: 15px;
          font-weight: 700;
          letter-spacing: -0.01em;
          color: #f6c945;
          line-height: 1.1;
        }
        .pc-interval-badge.is-default {
          color: rgba(230, 233, 240, 0.78);
        }
        .pc-interval-badge small {
          font-size: 10px;
          font-weight: 500;
          color: rgba(230, 233, 240, 0.52);
          margin-left: 2px;
        }
        .pc-care-line {
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .pc-last-meta {
          font-size: 11px;
          color: rgba(230, 233, 240, 0.56);
          line-height: 1.1;
          white-space: nowrap;
        }
        .pc-btn.reset-all {
          margin-left: auto;
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.16);
          color: rgba(230, 233, 240, 0.85);
        }
        .pc-btn.reset-all.confirm {
          background: rgba(244, 102, 86, 0.22);
          border-color: rgba(244, 102, 86, 0.65);
          color: #ffd3cc;
        }
        .pc-btn.icon-only {
          padding: 5px 7px;
          min-width: 30px;
          height: 30px;
          justify-content: center;
        }
        .pc-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 4px 0 8px;
        }
        .pc-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .pc-field label {
          font-size: 12px;
          color: rgba(230, 233, 240, 0.72);
          font-weight: 600;
        }
        .pc-field input {
          background: rgba(255, 255, 255, 0.07);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 9px;
          color: #eef1f6;
          padding: 8px 10px;
          font-family: "Inter", sans-serif;
          font-size: 13px;
          outline: none;
        }
        .pc-grid2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .pc-section-title {
          font-size: 13px;
          font-weight: 700;
          color: #eef1f6;
          margin: 8px 0 4px;
        }

        @media (max-width: 720px) {
          .hero-mid { gap: 12px; flex-wrap: wrap; }
          .right-dock { width: 68px; flex: 0 0 68px; gap: 5px; padding: 6px 6px; }
          .dock-btn { min-height: 38px; border-radius: 12px; }
          .player-card { width: 100%; }
        }

        /* Lights Modal */
        .lm-groups {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 14px;
        }
        .lm-group-pill {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          background: #2b303c;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 14px;
          padding: 6px 6px 6px 14px;
          min-height: 54px;
          transition: background 140ms ease, border-color 140ms ease;
          min-width: 0;
        }
        .lm-group-pill.selected {
          background: #3a4254;
          border-color: rgba(246, 201, 69, 0.7);
          box-shadow: 0 0 0 1px rgba(246, 201, 69, 0.25);
        }
        .lm-group-sel {
          flex: 1;
          min-width: 0;
          background: transparent;
          border: 0;
          color: #f4f6fa;
          font-size: 16px;
          font-weight: 700;
          text-align: left;
          cursor: pointer;
          padding: 8px 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-family: inherit;
        }
        .lm-group-pwr {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
          color: rgba(230, 233, 240, 0.7);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          padding: 0;
        }
        .lm-group-pwr.on {
          background: rgba(246, 201, 69, 0.28);
          border-color: rgba(246, 201, 69, 0.8);
          color: #ffe285;
        }
        .lm-sliders {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 14px;
        }
        .lm-slider-box {
          background: #2b303c;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 14px;
          padding: 12px 14px 14px;
        }
        .lm-slider-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 14px;
          color: rgba(230, 233, 240, 0.9);
          margin-bottom: 10px;
        }
        .lm-slider-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-weight: 700;
        }
        .lm-slider-val {
          font-variant-numeric: tabular-nums;
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
        }
        .lm-range {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 28px;
          border-radius: 10px;
          outline: none;
          cursor: pointer;
          touch-action: pan-y;
        }
        .lm-range.bright {
          background: linear-gradient(90deg, #353844 0%, #f5d393 100%);
        }
        .lm-range.warmth {
          background: linear-gradient(90deg, #ff9d42 0%, #ffd9a8 32%, #fff8ef 58%, #b9d8ff 100%);
        }
        .lm-range.minbri {
          background: linear-gradient(90deg, #2d3242 0%, #7aa2ff 100%);
        }
        .lm-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 30px;
          height: 36px;
          border-radius: 9px;
          background: #ffffff;
          border: 2px solid rgba(20, 22, 28, 0.9);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.48);
        }
        .lm-music-bar {
          display: grid;
          grid-template-columns: auto auto auto 1fr;
          align-items: center;
          gap: 10px;
          background: #2b303c;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 14px;
          padding: 10px 12px;
          margin-bottom: 14px;
        }
        .lm-music-bar.on {
          border-color: rgba(145, 130, 255, 0.72);
          background: rgba(118, 98, 255, 0.18);
        }
        .lm-music-toggle, .lm-default-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 48px;
          padding: 0 16px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: #373d4c;
          color: #f4f6fa;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
        }
        .lm-default-btn:active {
          transform: scale(0.97);
          background: rgba(255, 248, 235, 0.24);
          border-color: rgba(255, 248, 235, 0.8);
        }
        .lm-music-toggle.on {
          background: rgba(140, 118, 255, 0.38);
          border-color: rgba(168, 152, 255, 0.85);
          color: #ffffff;
        }
        .lm-style-pills {
          display: inline-flex;
          background: rgba(0, 0, 0, 0.28);
          border-radius: 12px;
          padding: 3px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .lm-style-btn {
          border: 0;
          background: transparent;
          color: rgba(230, 233, 240, 0.75);
          font-size: 14px;
          font-weight: 700;
          min-height: 42px;
          padding: 0 14px;
          border-radius: 9px;
          cursor: pointer;
          font-family: inherit;
        }
        .lm-style-btn.active {
          background: rgba(255, 255, 255, 0.22);
          color: #ffffff;
        }
        .lm-min-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .lm-min-label {
          font-size: 13px;
          font-weight: 700;
          color: rgba(230, 233, 240, 0.82);
          white-space: nowrap;
        }
        .lm-swatches {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-left: 2px;
        }
        .lm-swatch {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
        .lm-section-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .lm-section-label {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: rgba(230, 233, 240, 0.7);
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .lm-scenes {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(145px, 1fr));
          gap: 10px;
        }
        .lm-scene {
          position: relative;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: #2b303c;
          color: rgba(244, 246, 250, 0.96);
          border-radius: 14px;
          padding: 12px 14px;
          min-height: 52px;
          font-size: 15px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 9px;
          cursor: pointer;
          text-align: left;
          min-width: 0;
          font-family: inherit;
        }
        .lm-scene:active {
          transform: scale(0.97);
          background: #373d4c;
          border-color: rgba(246, 201, 69, 0.75);
        }
        .lm-scene.active {
          background: #3a4254;
          border-color: rgba(246, 201, 69, 0.7);
          color: #ffffff;
        }
        .lm-scene-del {
          margin-left: auto;
          color: #ff9c92;
          font-weight: 700;
          font-size: 18px;
          line-height: 1;
          padding-left: 6px;
        }
        .lm-dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .lm-scene-name {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .lm-picker {
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .lm-search {
          width: 100%;
          box-sizing: border-box;
          height: 36px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(0, 0, 0, 0.25);
          color: #f4f6fa;
          padding: 0 12px;
          font-size: 13px;
          margin-bottom: 8px;
          outline: none;
          font-family: inherit;
        }
        .lm-picker-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
          gap: 6px;
          max-height: 165px;
          overflow-y: auto;
        }
        .lm-pick-btn {
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.035);
          color: rgba(230, 233, 240, 0.85);
          border-radius: 10px;
          padding: 6px 9px;
          font-size: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          cursor: pointer;
          font-family: inherit;
          min-width: 0;
        }
        .lm-pick-btn.pinned {
          background: rgba(118, 212, 160, 0.16);
          border-color: rgba(118, 212, 160, 0.5);
          color: #d8ffe9;
        }
      </style>

      <div class="plant-edge-flash" id="plant-edge-flash" aria-hidden="true"></div>

      <div class="photo-canvas">
        <div class="bg-layer" id="bg-layer">
          <div class="bg-fallback" id="bg-fallback"></div>
        </div>

        <div class="hero-feather"></div>
        <div class="weather-anim" id="weather-anim"></div>

        <div class="ui-layer">
          <div class="left-col">
            <div class="hero-wrap">
              <div class="hero-top-line">
                <span class="hero-date" id="hero-date"></span>
                <span class="hero-hilo" id="hero-hilo" style="display:none;"></span>
              </div>
              <div class="hero-mid">
                <div class="hero-clock" id="hero-clock"></div>
                <div class="hero-indicators">
                  <div class="ind-row">
                    <span class="ind-icon">${ICONS.sunrise}</span>
                    <span class="ind-primary" id="sun-rise">—</span>
                    <span class="ind-secondary">Sunrise</span>
                  </div>
                  <div class="ind-row">
                    <span class="ind-icon">${ICONS.sunset}</span>
                    <span class="ind-primary" id="sun-set">—</span>
                    <span class="ind-secondary">Sunset</span>
                  </div>
                </div>
              </div>
              <div class="hero-summary-row">
                <span class="hero-cur-weather">
                  <span class="w-icon" id="w-icon"></span>
                  <span class="w-temp" id="w-temp">--°</span>
                  <span class="w-cond" id="w-cond"></span>
                </span>
                <span class="hero-summary-sep" id="hero-sep" style="display:none;">·</span>
                <span class="hero-summary" id="hero-summary" style="display:none;"></span>
              </div>
              <button class="plant-clock-note" id="plant-clock-note" type="button" title="Open Plant Care">
                <span class="plant-clock-dot"></span>
                <span id="plant-clock-text"></span>
              </button>
            </div>

            <div class="player-card">
              <div class="player-top">
                <div class="player-art" id="player-art">${ICONS.music}</div>
                <div class="player-meta" id="player-meta">
                  <div class="player-title" id="player-title">Not playing</div>
                  <div class="player-artist" id="player-artist">Tap for controls &amp; volume</div>
                </div>
                <div class="player-controls">
                  <button class="pbtn" id="btn-prev" title="Previous">${ICONS.prev}</button>
                  <button class="pbtn play-main" id="btn-play" title="Play / Pause">${ICONS.play}</button>
                  <button class="pbtn" id="btn-next" title="Next">${ICONS.next}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="right-dock" role="toolbar" aria-label="Quick controls">
        <button class="dock-btn" id="btn-lights" title="Lights" aria-label="Lights">
          <span class="dock-icon">${ICONS.lightbulbOff}</span>
        </button>
        <button class="dock-btn" id="btn-fairy" title="Fairy" aria-label="Fairy">
          <span class="dock-icon">${ICONS.fairy}</span>
        </button>
        <button class="dock-btn" id="btn-night" title="Night" aria-label="Night">
          <span class="dock-icon">${ICONS.night}</span>
        </button>
        <button class="dock-btn" id="btn-timers" title="Timers" aria-label="Timers">
          <span class="dock-icon">${ICONS.timer}</span>
        </button>
        <button class="dock-btn" id="btn-plants" title="Plants" aria-label="Plants">
          <span class="dock-icon">${ICONS.plant}</span>
          <span class="dock-badge" id="plant-badge"></span>
        </button>
        <button class="dock-btn" id="btn-todo" title="To-Do" aria-label="To-Do">
          <span class="dock-icon">${ICONS.todo}</span>
        </button>
        <button class="dock-btn" id="btn-shopping" title="Shopping List" aria-label="Shopping List">
          <span class="dock-icon">${ICONS.shopping}</span>
        </button>
      </div>

      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-card" id="modal-card">
          <div class="modal-header">
            <div class="modal-title" id="modal-title"></div>
            <button class="pbtn" id="modal-close" title="Close">${ICONS.close}</button>
          </div>
          <div id="modal-body"></div>
        </div>
      </div>
    `;

    this._bindEvents();
    this._mountSlideshow();
    this._updateClock();
    this._updateAll();
  }

  _bindEvents() {
    const $ = (id) => this.shadowRoot.getElementById(id);

    const lightsBtn = $("btn-lights");
    let lightsHoldTimer = null;
    let lightsHoldFired = false;
    const clearLightsHold = () => {
      if (lightsHoldTimer) { clearTimeout(lightsHoldTimer); lightsHoldTimer = null; }
    };
    lightsBtn.addEventListener("contextmenu", (e) => e.preventDefault());
    lightsBtn.addEventListener("pointerdown", () => {
      lightsHoldFired = false;
      clearLightsHold();
      lightsHoldTimer = setTimeout(() => {
        lightsHoldTimer = null;
        lightsHoldFired = true;
        this._sceneEditMode = false;
        this._openModal("lights");
      }, 450);
    });
    lightsBtn.addEventListener("pointerup", () => {
      clearLightsHold();
      if (!lightsHoldFired) {
        this._toggleGroupAvailable("all");
      }
    });
    lightsBtn.addEventListener("pointercancel", clearLightsHold);
    lightsBtn.addEventListener("pointerleave", clearLightsHold);
    $("btn-fairy").addEventListener("click", () => this._toggle(this._config.fairy_entity));
    $("btn-night").addEventListener("click", () => this._toggle(this._config.night_entity));
    $("btn-timers").addEventListener("click", () => this._openModal("timers"));
    $("btn-plants").addEventListener("click", () => {
      this._plantTab = "list";
      this._editingPlantId = null;
      this._openModal("plants");
    });
    $("plant-clock-note").addEventListener("click", () => {
      this._plantTab = "list";
      this._editingPlantId = null;
      this._openModal("plants");
    });
    $("btn-todo").addEventListener("click", () => this._openModal("todo"));
    $("btn-shopping").addEventListener("click", () => this._openModal("shopping"));

    $("btn-prev").addEventListener("click", () => this._mediaCall("media_previous_track"));
    $("btn-play").addEventListener("click", () => this._mediaCall("media_play_pause"));
    $("btn-next").addEventListener("click", () => this._mediaCall("media_next_track"));

    $("player-art").addEventListener("click", () => this._openMoreInfo(this._config.media_entity));
    $("player-meta").addEventListener("click", () => this._openMoreInfo(this._config.media_entity));

    $("modal-close").addEventListener("click", () => this._closeModal());
    $("modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("modal-backdrop")) this._closeModal();
    });
  }

  _mountSlideshow() {
    const bgLayer = this.shadowRoot.getElementById("bg-layer");
    if (!bgLayer) return;
    if (this._bgMountTimer) {
      clearTimeout(this._bgMountTimer);
      this._bgMountTimer = null;
    }
    if (this._bgCard) {
      this._bgCard.remove();
      this._bgCard = null;
    }

    const createCard = () => {
      if (!customElements.get("album-slideshow-card")) return false;
      const layer = this.shadowRoot.getElementById("bg-layer");
      if (!layer) return false;
      if (this._bgCard && this._bgCard.isConnected) return true;
      const card = document.createElement("album-slideshow-card");
      card.setConfig({
        type: "custom:album-slideshow-card",
        entity: this._config.camera_entity,
        fit: "cover",
        aspect_ratio: "auto",
        transition: this._config.transition || "fade",
        duration: this._config.duration || 800,
        photo_controls: "off",
        tap_action: "none",
        videos: true,
        background: "#0d1016",
      });
      // Force full viewport stretch inside shadow DOM (removes aspect-ratio gap)
      card.style.position = "absolute";
      card.style.inset = "0";
      card.style.width = "100%";
      card.style.height = "100%";
      layer.appendChild(card);
      this._bgCard = card;
      this._bgMountAttempts = 0;
      this._bgMountPending = false;
      if (this._bgMountTimer) {
        clearTimeout(this._bgMountTimer);
        this._bgMountTimer = null;
      }
      this._patchBgCardShadow();
      this._updateSlideshowHass();
      return true;
    };

    if (createCard()) return;

    const scheduleRetry = () => {
      if (this._bgCard || this._bgMountTimer) return;
      const attempts = this._bgMountAttempts || 0;
      if (attempts >= 15) return;
      this._bgMountAttempts = attempts + 1;
      this._bgMountTimer = setTimeout(() => {
        this._bgMountTimer = null;
        if (!this._bgCard && !createCard()) scheduleRetry();
      }, 2000);
    };

    if (customElements.whenDefined && !this._bgMountPending) {
      this._bgMountPending = true;
      customElements.whenDefined("album-slideshow-card").then(() => {
        this._bgMountPending = false;
        if (!this._bgCard && !createCard()) scheduleRetry();
      }).catch(() => {
        this._bgMountPending = false;
        scheduleRetry();
      });
    }
    scheduleRetry();
  }

  _patchBgCardShadow() {
    const sr = this._bgCard?.shadowRoot;
    if (!sr || sr.getElementById("pfl-bg-override")) return;
    const style = document.createElement("style");
    style.id = "pfl-bg-override";
    style.textContent = `
      :host { display: block !important; width: 100% !important; height: 100% !important; }
      ha-card {
        width: 100% !important;
        height: 100% !important;
        aspect-ratio: auto !important;
        border: 0 !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
      .stage, .layer, .video {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
      }
    `;
    sr.appendChild(style);
  }

  _updateSlideshowHass() {
    if (!this._hass) return;
    if (!this._bgCard || (this.isConnected && !this._bgCard.isConnected)) {
      if (customElements.get("album-slideshow-card")) {
        this._mountSlideshow();
        return;
      }
      if (!this._bgMountPending && !this._bgMountTimer) {
        this._mountSlideshow();
      }
      return;
    }
    this._patchBgCardShadow();
    this._bgCard.hass = this._hass;
  }

  _updateClock() {
    const now = new Date();
    const dateEl = this.shadowRoot.getElementById("hero-date");
    const clockEl = this.shadowRoot.getElementById("hero-clock");
    if (dateEl) {
      dateEl.textContent = `${formatShortDate(now)} · ${this._config.room_name}`;
    }
    if (clockEl) {
      const { hm, ampm } = formatTime12(now);
      clockEl.innerHTML = `${hm}<span class="ampm">${ampm}</span>`;
    }
  }

  _updateAll() {
    if (!this._hass) return;
    this._updateWeatherAndSun();
    this._updateDock();
    this._updatePlants();
    this._updatePlayer();
    if (this._activeModal === "lights") {
      if (!this._lightsDragging && !this._sceneEditMode) this._syncLightsModalState();
    } else if (this._activeModal === "timers") {
      this._renderTimersModal();
    } else if (this._activeModal === "plants" && this._plantTab === "list") {
      this._renderPlantsModal();
    }
  }

  _updateWeatherAndSun() {
    const $ = (id) => this.shadowRoot.getElementById(id);
    const w = this._hass.states[this._config.weather_entity];
    if (w) {
      const temp = w.attributes?.temperature;
      const unit = w.attributes?.temperature_unit || "°";
      $("w-temp").textContent = temp !== undefined && temp !== null ? `${Math.round(temp)}°` : "--°";
      $("w-cond").textContent = WEATHER_LABELS[w.state] || (w.state || "").replace(/_/g, " ");
      $("w-icon").innerHTML = weatherIconSvg(w.state);
      this._updateWeatherAnimation(w.state);
      this._renderForecastBar(w, unit);
    }

    const sun = this._hass.states[this._config.sun_entity];
    if (sun) {
      $("sun-rise").textContent = formatIsoTime12(sun.attributes?.next_rising);
      $("sun-set").textContent = formatIsoTime12(sun.attributes?.next_setting);
    }
  }

  async _maybeFetchForecast() {
    if (!this._hass || this._forecastLoading) return;
    if (Date.now() - this._forecastFetchedAt < 30 * 60 * 1000 && this._forecast) return;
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
        this._hass
          .callWS({
            type: "call_service",
            domain: "weather",
            service: "get_forecasts",
            service_data: { type: "hourly" },
            target: { entity_id: this._config.weather_entity },
            return_response: true,
          })
          .catch(() => null),
      ]);
      const list = dailyResp?.response?.[this._config.weather_entity]?.forecast;
      if (Array.isArray(list) && list.length > 0) {
        this._forecast = list[0];
      }
      const hourlyList = hourlyResp?.response?.[this._config.weather_entity]?.forecast;
      const curState = this._hass.states[this._config.weather_entity]?.state;
      if (Array.isArray(hourlyList) && hourlyList.length > 0) {
        this._hourlySummary = this._computeHourlySummary(curState, hourlyList);
      }
      this._forecastFetchedAt = Date.now();
      const w = this._hass.states[this._config.weather_entity];
      if (w) this._renderForecastBar(w, w.attributes?.temperature_unit || "°F");
    } catch (_err) {
      // Silently ignore if weather entity does not support get_forecasts
    } finally {
      this._forecastLoading = false;
    }
  }

  _computeHourlySummary(currentCondition, hourlyList) {
    const PRECIP = new Set([
      "rainy",
      "pouring",
      "snowy",
      "snowy-rainy",
      "hail",
      "lightning",
      "lightning-rainy",
    ]);
    const SHORT_LABEL = {
      "snowy-rainy": "Sleet",
      rainy: "Rain",
      pouring: "Heavy rain",
      snowy: "Snow",
      hail: "Hail",
      lightning: "Thunder",
      "lightning-rainy": "Storms",
      fog: "Fog",
      windy: "Windy",
      "windy-variant": "Windy",
      sunny: "Clear",
      "clear-night": "Clear",
      partlycloudy: "Partly cloudy",
      cloudy: "Cloudy",
    };
    const nowMs = Date.now();
    const upcoming = hourlyList
      .filter((h) => h && h.datetime && new Date(h.datetime).getTime() >= nowMs - 10 * 60 * 1000)
      .slice(0, 24);
    if (upcoming.length === 0) return "";

    const cur = (currentCondition || "").toLowerCase();
    const formatHour = (iso) => {
      const d = new Date(iso);
      const h = d.getHours();
      const ampm = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 || 12;
      return `${h12} ${ampm}`;
    };

    // Prefer upcoming precipitation if currently dry
    if (!PRECIP.has(cur)) {
      const nextPrecip = upcoming.find((h) => PRECIP.has((h.condition || "").toLowerCase()));
      if (nextPrecip) {
        const label = SHORT_LABEL[(nextPrecip.condition || "").toLowerCase()] || "Precipitation";
        return `${label} from ${formatHour(nextPrecip.datetime)}`;
      }
    } else {
      // If currently precipitating, note when it clears/stops
      const stop = upcoming.find((h) => !PRECIP.has((h.condition || "").toLowerCase()));
      if (stop) {
        return `${SHORT_LABEL[cur] || "Precip"} until ${formatHour(stop.datetime)}`;
      }
    }

    // Otherwise note the next meaningful sky change
    const nextChange = upcoming.find((h) => {
      const c = (h.condition || "").toLowerCase();
      return c && c !== cur;
    });
    if (nextChange) {
      const label = SHORT_LABEL[(nextChange.condition || "").toLowerCase()] || "";
      if (label) return `${label} from ${formatHour(nextChange.datetime)}`;
    }
    return "";
  }

  _renderForecastBar(weatherState, unit) {
    const hiloEl = this.shadowRoot.getElementById("hero-hilo");
    const summaryEl = this.shadowRoot.getElementById("hero-summary");
    if (hiloEl) {
      if (this._forecast && this._forecast.templow !== undefined && this._forecast.temperature !== undefined) {
        const low = this._forecast.templow;
        const high = this._forecast.temperature;
        const cur = weatherState?.attributes?.temperature;
        const span = Math.max(1, high - low);
        const pct = cur !== undefined ? Math.max(0, Math.min(100, ((cur - low) / span) * 100)) : 50;
        const u = unit === "°C" ? "°C" : "°F";
        hiloEl.style.display = "inline-flex";
        hiloEl.innerHTML = `
          <span class="fc-temp low">${Math.round(low)}${u}</span>
          <span class="fc-bar"><span class="fc-dot" style="left:${pct}%;"></span></span>
          <span class="fc-temp">${Math.round(high)}${u}</span>
        `;
      } else {
        hiloEl.style.display = "none";
      }
    }
    const sepEl = this.shadowRoot.getElementById("hero-sep");
    if (summaryEl) {
      if (this._hourlySummary) {
        if (sepEl) sepEl.style.display = "inline";
        summaryEl.style.display = "inline";
        summaryEl.textContent = this._hourlySummary;
      } else {
        if (sepEl) sepEl.style.display = "none";
        summaryEl.style.display = "none";
      }
    }
  }

  _updateWeatherAnimation(weatherState) {
    const s = (weatherState || "").toLowerCase();
    let kind = "none";
    if (s === "snowy-rainy" || s === "snowy" || s === "hail") {
      kind = "sleet";
    } else if (s === "rainy" || s === "pouring" || s === "lightning" || s === "lightning-rainy") {
      kind = "rain";
    } else if (s === "cloudy" || s === "partlycloudy" || s === "fog" || s === "windy" || s === "windy-variant") {
      kind = "cloudy";
    } else if (s === "sunny") {
      kind = "sunny";
    }
    if (this._currentWeatherAnim === kind) return;
    this._currentWeatherAnim = kind;

    const animLayer = this.shadowRoot.getElementById("weather-anim");
    if (!animLayer) return;
    animLayer.innerHTML = "";

    if (kind === "rain") {
      for (let i = 0; i < 18; i++) {
        const d = document.createElement("div");
        d.className = "rain-drop";
        d.style.left = `${(i * 19) % 100}%`;
        d.style.top = `${-10 - (i % 5) * 14}%`;
        d.style.animationDuration = `${0.95 + (i % 4) * 0.22}s`;
        d.style.animationDelay = `${(i * 0.13) % 1.4}s`;
        animLayer.appendChild(d);
      }
    } else if (kind === "sleet") {
      for (let i = 0; i < 20; i++) {
        const f = document.createElement("div");
        f.className = "sleet-flake";
        const isStreak = i % 3 === 0;
        f.style.width = isStreak ? "1.8px" : `${2.5 + (i % 3)}px`;
        f.style.height = isStreak ? "13px" : `${2.5 + (i % 3)}px`;
        f.style.left = `${(i * 17) % 98}%`;
        f.style.top = `${-8 - (i % 4) * 15}%`;
        f.style.animationDuration = `${1.8 + (i % 5) * 0.45}s`;
        f.style.animationDelay = `${(i * 0.19) % 2.4}s`;
        animLayer.appendChild(f);
      }
    } else if (kind === "cloudy") {
      const clouds = [
        { top: "8px", left: "12px", w: 165, dur: "16s" },
        { top: "54px", left: "130px", w: 135, dur: "22s" },
      ];
      clouds.forEach((c) => {
        const el = document.createElement("div");
        el.className = "anim-cloud";
        el.style.top = c.top;
        el.style.left = c.left;
        el.style.animationDuration = c.dur;
        el.innerHTML = `<svg viewBox="0 0 120 48" width="${c.w}" fill="#eef2f7"><path d="M24 44h74a16 16 0 0 0 3-31.7A24 24 0 0 0 54 6a20 20 0 0 0-30 17A13 13 0 0 0 24 44z"/></svg>`;
        animLayer.appendChild(el);
      });
    } else if (kind === "sunny") {
      const glow = document.createElement("div");
      glow.className = "sun-glow";
      animLayer.appendChild(glow);
      const rays = document.createElement("div");
      rays.className = "sun-rays";
      rays.innerHTML = `<svg viewBox="0 0 200 200" width="320" height="320" stroke="#ffe082" stroke-width="2" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = 100 + Math.cos(a) * 52;
        const y1 = 100 + Math.sin(a) * 52;
        const x2 = 100 + Math.cos(a) * 92;
        const y2 = 100 + Math.sin(a) * 92;
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />`;
      }).join("")}</svg>`;
      animLayer.appendChild(rays);
    }
  }

  _updateDock() {
    const anyLightsOn = this._isGroupAnyOn("all")
      || this._hass?.states?.[this._config.music_mode_entity]?.state === "on";
    const lightsBtn = this.shadowRoot.getElementById("btn-lights");
    if (lightsBtn) {
      lightsBtn.classList.toggle("on-amber", !!anyLightsOn);
      const iconEl = lightsBtn.querySelector(".dock-icon");
      if (iconEl) iconEl.innerHTML = anyLightsOn ? ICONS.lightbulbOn : ICONS.lightbulbOff;
    }
    this._applyDockState("fairy", this._config.fairy_entity, "on-amber", ICONS.fairyOn, ICONS.fairy);
    this._applyDockState("night", this._config.night_entity, "on-night", ICONS.night, ICONS.night);
  }

  _applyDockState(key, entityId, activeClass, iconOn, iconOff) {
    const btn = this.shadowRoot.getElementById(`btn-${key}`);
    if (!btn) return;
    const st = this._hass.states[entityId];
    const iconSpan = btn.querySelector(".dock-icon");
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    btn.classList.remove("on-amber", "on-night", "unavailable");
    if (!st || st.state === "unavailable" || st.state === "unknown") {
      btn.classList.add("unavailable");
      btn.title = `${label} (Unavailable)`;
      if (iconSpan) iconSpan.innerHTML = iconOff;
      return;
    }
    const isOn = st.state === "on";
    if (isOn) {
      btn.classList.add(activeClass);
      btn.title = `${label} (On)`;
      if (iconSpan) iconSpan.innerHTML = iconOn;
    } else {
      btn.title = `${label} (Off)`;
      if (iconSpan) iconSpan.innerHTML = iconOff;
    }
  }

  _updatePlayer() {
    const $ = (id) => this.shadowRoot.getElementById(id);
    const mp = this._hass.states[this._config.media_entity];
    if (!mp) return;
    const attrs = mp.attributes || {};
    const playing = mp.state === "playing";
    const title = attrs.media_title || (mp.state === "idle" || mp.state === "off" ? "Nothing playing" : mp.state);
    const artist = attrs.media_artist || attrs.media_album_name || (playing ? "Playing" : "Ready");
    const source = attrs.friendly_name || "Living Room Echo";
    $("player-title").textContent = title;
    $("player-artist").textContent = `${artist} · ${source}`;
    $("btn-play").innerHTML = playing ? ICONS.pause : ICONS.play;

    const artEl = $("player-art");
    const pic = attrs.entity_picture;
    if (pic) {
      const existing = artEl.querySelector("img");
      if (!existing || existing.getAttribute("src") !== pic) {
        artEl.innerHTML = `<img src="${escapeHtml(pic)}" alt="" />`;
      }
    } else if (artEl.querySelector("img") || !artEl.innerHTML.trim()) {
      artEl.innerHTML = ICONS.music;
    }
  }

  _toggle(entityId) {
    if (!this._hass || !entityId) return;
    const domain = entityId.split(".")[0];
    this._hass.callService(domain, "toggle", { entity_id: entityId });
  }

  _mediaCall(service) {
    if (!this._hass || !this._config.media_entity) return;
    this._hass.callService("media_player", service, { entity_id: this._config.media_entity });
  }

  _openMoreInfo(entityId) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId },
      })
    );
  }

  _openModal(kind) {
    this._activeModal = kind;
    const backdrop = this.shadowRoot.getElementById("modal-backdrop");
    backdrop.classList.add("open");
    if (kind === "lights") {
      this._renderLightsModal();
    } else if (kind === "timers") {
      this._renderTimersModal();
    } else if (kind === "plants") {
      this._renderPlantsModal();
    } else if (kind === "todo") {
      this._renderTodoModal("todo");
    } else if (kind === "shopping") {
      this._renderTodoModal("shopping");
    } else {
      this._renderCalendarModal();
    }
  }

  _closeModal() {
    this._activeModal = null;
    this.shadowRoot.getElementById("modal-backdrop").classList.remove("open");
  }

  _defaultTimerPresets() {
    return [1, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180];
  }

  _getTimerPresets() {
    try {
      const raw = JSON.parse(localStorage.getItem("pfl_timer_presets") || "null");
      if (Array.isArray(raw)) {
        const clean = [...new Set(raw.map((v) => Math.round(Number(v))).filter((v) => Number.isFinite(v) && v >= 1 && v <= 720))].sort((a, b) => a - b);
        if (clean.length > 0) return clean;
      }
    } catch (_e) {
      // Ignore storage errors
    }
    return this._defaultTimerPresets();
  }

  _saveTimerPresets(list) {
    try {
      const clean = [...new Set(list.map((v) => Math.round(Number(v))).filter((v) => Number.isFinite(v) && v >= 1 && v <= 720))].sort((a, b) => a - b);
      localStorage.setItem("pfl_timer_presets", JSON.stringify(clean));
    } catch (_e) {
      // Ignore storage errors
    }
  }

  _formatTimerLabel(mins) {
    if (mins < 60) return `${mins} min`;
    const hrs = mins / 60;
    if (Number.isInteger(hrs)) return `${hrs} hr`;
    return `${parseFloat(hrs.toFixed(2))} hr`;
  }


  _defaultSceneHotlist() {
    return [
      "White",
      "Aurora",
      "Candlelight",
      "Sunset Glow",
      "Fire",
      "Night Light",
      "Reading",
      "Relax",
      "Movie",
      "Meditation",
      "Rainbow",
      "Party",
    ];
  }

  _getSceneHotlist() {
    try {
      const raw = JSON.parse(localStorage.getItem("pfl_scene_hotlist") || "null");
      if (Array.isArray(raw)) {
        const clean = [...new Set(raw.map((s) => String(s).trim()).filter(Boolean))];
        if (!clean.includes("White")) clean.unshift("White");
        if (clean.length > 0) return clean;
      }
    } catch (_e) {
      // Ignore storage errors
    }
    return this._defaultSceneHotlist();
  }

  _saveSceneHotlist(list) {
    try {
      const clean = [...new Set(list.map((s) => String(s).trim()).filter(Boolean))];
      if (!clean.includes("White")) clean.unshift("White");
      localStorage.setItem("pfl_scene_hotlist", JSON.stringify(clean));
    } catch (_e) {
      // Ignore storage errors
    }
  }

  _sceneDotStyle(name) {
    const map = {
      "White": "#ffd9a8",
      "Aurora": "linear-gradient(135deg,#45d9b6,#6d5dfc)",
      "Candlelight": "#ff9933",
      "Sunset Glow": "linear-gradient(135deg,#ff6b4a,#ffb84d)",
      "Fire": "#ff4d2e",
      "Night Light": "#8a6234",
      "Reading": "#ffe7c7",
      "Relax": "#c39bff",
      "Movie": "#5c7cfa",
      "Meditation": "#76c7c0",
      "Forest": "#4caf50",
      "Starry Sky": "linear-gradient(135deg,#3b5bdb,#b197fc)",
      "Rainbow": "linear-gradient(135deg,#ff6b6b,#ffd43b,#51cf66,#339af0)",
      "Party": "linear-gradient(135deg,#ff4dff,#00d4ff)",
      "Christmas": "linear-gradient(135deg,#e03131,#2f9e44)",
      "Halloween": "linear-gradient(135deg,#f76707,#7048e8)",
      "Warm": "#ffb36b",
      "White Light": "#f5f7ff",
      "Morning": "#ffe0a3",
      "Dusk": "#d97a54",
      "Romance": "#ff6b9d",
      "Romantic": "#ff6b9d",
      "Dance Party": "linear-gradient(135deg,#ff00aa,#00e5ff)",
      "Candy": "linear-gradient(135deg,#ff80b5,#7ae7ff)",
      "Snowing": "#b8dfff",
      "Thunderstorm": "linear-gradient(135deg,#495057,#ffd43b)",
    };
    if (map[name]) return map[name];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 360;
    return `hsl(${hash}, 78%, 62%)`;
  }

  _getGroupMembers(groupKey) {
    const left = [
      "light.living_room_left_tree_light_hi",
      "light.living_room_left_tree_light_mid",
      "light.living_room_left_tree_light_low",
    ];
    const right = [
      "light.right_tree_light_hi",
      "light.right_tree_light_mid",
      "light.right_tree_light_low",
    ];
    const tv = [this._config.lights_tv_entity];
    if (groupKey === "left") return left;
    if (groupKey === "right") return right;
    if (groupKey === "tv") return tv;
    return [...left, ...right, ...tv];
  }

  _isLightOnline(entityId) {
    const st = this._hass?.states?.[entityId];
    if (!st || st.state === "unavailable" || st.state === "unknown") return false;
    const slug = entityId.split(".")[1] || "";
    const statusSt = this._hass?.states?.[`sensor.${slug}_status`];
    if (statusSt) {
      const s = String(statusSt.state || "").trim().toLowerCase();
      if (s === "offline" || s === "unavailable" || s === "unknown") return false;
    }
    return true;
  }

  _getAvailableMembers(groupKey, effectName = null) {
    return this._getGroupMembers(groupKey).filter((eid) => {
      if (!this._isLightOnline(eid)) return false;
      if (effectName) {
        const list = this._hass?.states?.[eid]?.attributes?.effect_list || [];
        return list.includes(effectName);
      }
      return true;
    });
  }

  _isGroupAnyOn(groupKey) {
    const members = this._getAvailableMembers(groupKey);
    return members.some((eid) => this._hass?.states?.[eid]?.state === "on");
  }

  _toggleGroupAvailable(groupKey) {
    if (!this._hass) return;
    const targets = this._getAvailableMembers(groupKey);
    if (targets.length === 0) return;
    const anyOn = targets.some((eid) => this._hass?.states?.[eid]?.state === "on");
    if (anyOn) {
      if (groupKey === "all" && this._hass?.states?.[this._config.music_mode_entity]?.state === "on") {
        this._hass.callService("input_boolean", "turn_off", { entity_id: this._config.music_mode_entity });
      }
      this._dispatchLights(targets, "turn_off", {});
    } else {
      this._dispatchLights(targets, "turn_on", {});
    }
  }

  _getLightsGroups() {
    return [
      { key: "all", label: "All Lights", entity: this._config.lights_entity, sampleEntity: "light.right_tree_light_mid" },
      { key: "left", label: "Left", entity: this._config.lights_left_entity, sampleEntity: "light.living_room_left_tree_light_mid" },
      { key: "right", label: "Right", entity: this._config.lights_right_entity, sampleEntity: "light.right_tree_light_mid" },
      { key: "tv", label: "TV", entity: this._config.lights_tv_entity, sampleEntity: this._config.lights_tv_entity },
    ];
  }

  _getSelectedLightsGroup() {
    const groups = this._getLightsGroups();
    return groups.find((g) => g.key === this._lightsGroup) || groups[0];
  }

  _getAvailableScenes(group) {
    const st = this._hass?.states?.[group.sampleEntity] || this._hass?.states?.[group.entity];
    const list = st?.attributes?.effect_list || [];
    return list.filter((name) => name && name !== "None");
  }

  _debounceCall(key, fn, delayMs = 140) {
    if (this._lightsDebounce[key]) clearTimeout(this._lightsDebounce[key]);
    this._lightsDebounce[key] = setTimeout(() => {
      delete this._lightsDebounce[key];
      fn();
    }, delayMs);
  }

  _syncLightsModalState() {
    if (this._activeModal !== "lights") return;
    const root = this.shadowRoot;
    const groups = this._getLightsGroups();
    groups.forEach((g) => {
      const btn = root.querySelector(`.lm-group-pwr[data-group="${g.key}"]`);
      if (btn) {
        const isOn = this._isGroupAnyOn(g.key);
        btn.classList.toggle("on", isOn);
      }
    });
    const active = this._getSelectedLightsGroup();
    const st = this._hass?.states?.[active.sampleEntity] || this._hass?.states?.[active.entity];
    const briPct = st?.attributes?.brightness != null ? Math.max(1, Math.min(100, Math.round((st.attributes.brightness / 255) * 100))) : 50;
    const kelvin = st?.attributes?.color_temp_kelvin || 3000;
    const effect = st?.attributes?.effect || "White";
    const briEl = root.getElementById("lm-bright");
    const briVal = root.getElementById("lm-bright-val");
    const kEl = root.getElementById("lm-kelvin");
    const kVal = root.getElementById("lm-kelvin-val");
    if (briEl && briVal) { briEl.value = String(briPct); briVal.textContent = `${briPct}%`; }
    if (kEl && kVal) { kEl.value = String(kelvin); kVal.textContent = `${kelvin}K`; }

    root.querySelectorAll(".lm-scene").forEach((el) => {
      const name = el.dataset.scene;
      const isActive = (name === "White" && (!effect || effect === "None" || effect === "White")) || effect === name;
      el.classList.toggle("active", isActive);
    });

    const musicOn = this._hass?.states?.[this._config.music_mode_entity]?.state === "on";
    const musicStyle = this._hass?.states?.[this._config.music_style_entity]?.state || "Party";
    const minBri = Math.round(Number(this._hass?.states?.[this._config.music_min_bri_entity]?.state || 35));
    const musicBar = root.getElementById("lm-music-bar");
    const musicBtn = root.getElementById("lm-music-toggle");
    if (musicBar) musicBar.classList.toggle("on", musicOn);
    if (musicBtn) musicBtn.classList.toggle("on", musicOn);
    root.querySelectorAll(".lm-style-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.style === musicStyle);
    });
    const minEl = root.getElementById("lm-min-bri");
    const minVal = root.getElementById("lm-min-bri-val");
    if (minEl && minVal) { minEl.value = String(minBri); minVal.textContent = `${minBri}%`; }

    const swatchesEl = root.getElementById("lm-swatches");
    const palette = this._hass?.states?.[this._config.music_palette_entity]?.attributes?.colors || [];
    if (swatchesEl) {
      swatchesEl.innerHTML = (musicOn ? palette.slice(0, 4) : []).map((c) => `<span class="lm-swatch" style="background:${escapeHtml(c)}"></span>`).join("");
    }
  }

  _cancelTvQueue() {
    if (this._tvQueueTimer) {
      clearTimeout(this._tvQueueTimer);
      this._tvQueueTimer = null;
    }
    this._tvQueuedCmd = null;
  }

  _enqueueTvCommand(service, payload) {
    const minGapMs = 3500;
    this._tvQueuedCmd = { service, payload: { ...payload, entity_id: "light.tv_lights" } };
    const now = Date.now();
    const elapsed = now - (this._tvLastSentAt || 0);
    if (elapsed >= minGapMs && !this._tvQueueTimer) {
      this._flushTvQueue();
      return;
    }
    if (!this._tvQueueTimer) {
      const waitMs = Math.max(250, minGapMs - elapsed);
      this._tvQueueTimer = setTimeout(() => {
        this._tvQueueTimer = null;
        this._flushTvQueue();
      }, waitMs);
    }
  }

  _flushTvQueue() {
    const cmd = this._tvQueuedCmd;
    this._tvQueuedCmd = null;
    if (!cmd) return;
    if (cmd.service === "turn_on" && this._hass?.states?.[this._config.music_mode_entity]?.state === "on") {
      return;
    }
    const tvState = this._hass?.states?.["light.tv_lights"];
    if (!tvState || tvState.state === "unavailable" || tvState.state === "unknown") return;
    this._tvLastSentAt = Date.now();
    this._hass?.callService("light", cmd.service, cmd.payload);
  }

  _dispatchLights(targets, service, payload = {}) {
    if (!targets || targets.length === 0) return;
    const lanTargets = targets.filter((id) => id !== "light.tv_lights");
    const hasTv = targets.includes("light.tv_lights");
    if (lanTargets.length > 0) {
      this._hass?.callService("light", service, { ...payload, entity_id: lanTargets });
    }
    if (hasTv) {
      this._enqueueTvCommand(service, payload);
    }
  }

  _renderLightsModal() {
    const titleEl = this.shadowRoot.getElementById("modal-title");
    const bodyEl = this.shadowRoot.getElementById("modal-body");
    titleEl.textContent = "Lights";

    const groups = this._getLightsGroups();
    const active = this._getSelectedLightsGroup();
    const st = this._hass?.states?.[active.sampleEntity] || this._hass?.states?.[active.entity];
    const briPct = st?.attributes?.brightness != null ? Math.max(1, Math.min(100, Math.round((st.attributes.brightness / 255) * 100))) : 50;
    const kelvin = st?.attributes?.color_temp_kelvin || 3000;
    const effect = st?.attributes?.effect || "White";

    const musicOn = this._hass?.states?.[this._config.music_mode_entity]?.state === "on";
    const musicStyle = this._hass?.states?.[this._config.music_style_entity]?.state || "Party";
    const minBri = Math.round(Number(this._hass?.states?.[this._config.music_min_bri_entity]?.state || 35));
    const palette = this._hass?.states?.[this._config.music_palette_entity]?.attributes?.colors || [];

    const hotlist = this._getSceneHotlist();
    const allScenes = this._getAvailableScenes(active);
    const filter = (this._sceneFilter || "").trim().toLowerCase();
    const filteredScenes = filter ? allScenes.filter((s) => s.toLowerCase().includes(filter)) : allScenes;

    bodyEl.innerHTML = `
      <div class="lm-groups">
        ${groups.map((g) => {
          const isOn = this._isGroupAnyOn(g.key);
          return `
            <div class="lm-group-pill${g.key === active.key ? " selected" : ""}">
              <button class="lm-group-sel" type="button" data-group="${g.key}">${escapeHtml(g.label)}</button>
              <button class="lm-group-pwr${isOn ? " on" : ""}" type="button" data-group="${g.key}" data-entity="${escapeHtml(g.entity)}" aria-label="Toggle ${escapeHtml(g.label)}">${ICONS.power}</button>
            </div>
          `;
        }).join("")}
      </div>

      <div class="lm-sliders">
        <div class="lm-slider-box">
          <div class="lm-slider-top">
            <span class="lm-slider-label">${ICONS.sunSmall} Brightness</span>
            <span class="lm-slider-val" id="lm-bright-val">${briPct}%</span>
          </div>
          <input class="lm-range bright" id="lm-bright" type="range" min="1" max="100" value="${briPct}" aria-label="Brightness" />
        </div>
        <div class="lm-slider-box">
          <div class="lm-slider-top">
            <span class="lm-slider-label">${ICONS.warmth} Warmth</span>
            <span class="lm-slider-val" id="lm-kelvin-val">${kelvin}K</span>
          </div>
          <input class="lm-range warmth" id="lm-kelvin" type="range" min="2000" max="9000" step="100" value="${kelvin}" aria-label="Warmth" />
        </div>
      </div>

      <div class="lm-music-bar${musicOn ? " on" : ""}" id="lm-music-bar">
        <button class="lm-default-btn" id="lm-default-btn" type="button" title="White 50% at current warmth">Default</button>
        <button class="lm-music-toggle${musicOn ? " on" : ""}" id="lm-music-toggle" type="button">
          ${ICONS.musicWave}
          <span>Music</span>
        </button>
        <div class="lm-style-pills">
          <button class="lm-style-btn${musicStyle === "Chill" ? " active" : ""}" type="button" data-style="Chill">Chill</button>
          <button class="lm-style-btn${musicStyle === "Party" ? " active" : ""}" type="button" data-style="Party">Party</button>
        </div>
        <div class="lm-min-wrap">
          <span class="lm-min-label">Min</span>
          <input class="lm-range minbri" id="lm-min-bri" type="range" min="15" max="80" step="5" value="${minBri}" aria-label="Minimum brightness" />
          <span class="lm-slider-val" id="lm-min-bri-val" style="min-width:36px;text-align:right">${minBri}%</span>
          <span class="lm-swatches" id="lm-swatches">${(musicOn ? palette.slice(0, 4) : []).map((c) => `<span class="lm-swatch" style="background:${escapeHtml(c)}"></span>`).join("")}</span>
        </div>
      </div>

      <div class="lm-section-row">
        <span class="lm-section-label">Scenes</span>
        <button class="timer-manage-btn${this._sceneEditMode ? " active" : ""}" id="lm-scene-edit" type="button" aria-label="Edit scene hotlist">${ICONS.edit}</button>
      </div>

      <div class="lm-scenes">
        ${hotlist.map((name) => {
          const isActive = (name === "White" && (!effect || effect === "None" || effect === "White")) || effect === name;
          const canDel = this._sceneEditMode && name !== "White";
          return `
            <button class="lm-scene${isActive ? " active" : ""}" type="button" data-scene="${escapeHtml(name)}">
              <span class="lm-dot" style="background:${this._sceneDotStyle(name)}"></span>
              <span class="lm-scene-name">${escapeHtml(name)}</span>
              ${canDel ? `<span class="lm-scene-del" data-del="${escapeHtml(name)}">×</span>` : ""}
            </button>
          `;
        }).join("")}
      </div>

      ${this._sceneEditMode ? `
        <div class="lm-picker">
          <input class="lm-search" id="lm-scene-search" type="search" placeholder="Search ${allScenes.length} scenes..." value="${escapeHtml(this._sceneFilter || "")}" />
          <div class="lm-picker-grid">
            ${filteredScenes.map((name) => {
              const pinned = hotlist.includes(name);
              return `
                <button class="lm-pick-btn${pinned ? " pinned" : ""}" type="button" data-pick="${escapeHtml(name)}">
                  <span class="lm-scene-name">${escapeHtml(name)}</span>
                  <span>${pinned ? "✓" : "+"}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}
    `;

    bodyEl.querySelectorAll(".lm-group-sel").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._lightsGroup = btn.dataset.group;
        this._renderLightsModal();
      });
    });

    bodyEl.querySelectorAll(".lm-group-pwr").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this._toggleGroupAvailable(btn.dataset.group);
      });
    });

    const briEl = bodyEl.querySelector("#lm-bright");
    const briVal = bodyEl.querySelector("#lm-bright-val");
    if (briEl) {
      briEl.addEventListener("pointerdown", () => { this._lightsDragging = true; });
      briEl.addEventListener("pointerup", () => { this._lightsDragging = false; });
      briEl.addEventListener("pointercancel", () => { this._lightsDragging = false; });
      briEl.addEventListener("input", () => {
        const val = Number(briEl.value);
        if (briVal) briVal.textContent = `${val}%`;
        this._debounceCall("bri", () => {
          const targets = this._getAvailableMembers(this._getSelectedLightsGroup().key);
          this._dispatchLights(targets, "turn_on", { brightness_pct: val });
        }, 120);
      });
    }

    const kEl = bodyEl.querySelector("#lm-kelvin");
    const kVal = bodyEl.querySelector("#lm-kelvin-val");
    if (kEl) {
      kEl.addEventListener("pointerdown", () => { this._lightsDragging = true; });
      kEl.addEventListener("pointerup", () => { this._lightsDragging = false; });
      kEl.addEventListener("pointercancel", () => { this._lightsDragging = false; });
      kEl.addEventListener("input", () => {
        const val = Number(kEl.value);
        if (kVal) kVal.textContent = `${val}K`;
        this._debounceCall("kelvin", () => {
          const targets = this._getAvailableMembers(this._getSelectedLightsGroup().key);
          this._dispatchLights(targets, "turn_on", { color_temp_kelvin: val });
        }, 140);
      });
    }

    const defaultBtn = bodyEl.querySelector("#lm-default-btn");
    if (defaultBtn) {
      defaultBtn.addEventListener("click", () => {
        const groupKey = this._getSelectedLightsGroup().key;
        const targets = this._getAvailableMembers(groupKey);
        if (!targets.length) return;
        if (this._hass?.states?.[this._config.music_mode_entity]?.state === "on") {
          this._hass.callService("input_boolean", "turn_off", {
            entity_id: this._config.music_mode_entity,
          });
        }
        const curState = this._hass?.states?.[targets[0]];
        const kv = Number(curState?.attributes?.color_temp_kelvin || bodyEl.querySelector("#lm-kelvin")?.value || 3000);
        this._dispatchLights(targets, "turn_on", {
          brightness_pct: 50,
          color_temp_kelvin: kv,
        });
      });
    }

    const musicBtn = bodyEl.querySelector("#lm-music-toggle");
    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        this._hass?.callService("input_boolean", "toggle", {
          entity_id: this._config.music_mode_entity,
        });
      });
    }

    bodyEl.querySelectorAll(".lm-style-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._hass?.callService("input_select", "select_option", {
          entity_id: this._config.music_style_entity,
          option: btn.dataset.style,
        });
      });
    });

    const minEl = bodyEl.querySelector("#lm-min-bri");
    const minVal = bodyEl.querySelector("#lm-min-bri-val");
    if (minEl) {
      minEl.addEventListener("pointerdown", () => { this._lightsDragging = true; });
      minEl.addEventListener("pointerup", () => { this._lightsDragging = false; });
      minEl.addEventListener("pointercancel", () => { this._lightsDragging = false; });
      minEl.addEventListener("input", () => {
        const val = Number(minEl.value);
        if (minVal) minVal.textContent = `${val}%`;
        this._debounceCall("minbri", () => {
          this._hass?.callService("input_number", "set_value", {
            entity_id: this._config.music_min_bri_entity,
            value: val,
          });
        }, 120);
      });
    }

    const editBtn = bodyEl.querySelector("#lm-scene-edit");
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        this._sceneEditMode = !this._sceneEditMode;
        this._renderLightsModal();
      });
    }

    bodyEl.querySelectorAll(".lm-scene").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.scene;
        if (this._sceneEditMode) {
          if (name !== "White") {
            const next = this._getSceneHotlist().filter((s) => s !== name);
            this._saveSceneHotlist(next);
            this._renderLightsModal();
          }
          return;
        }
        const groupKey = this._getSelectedLightsGroup().key;
        if (name === "White") {
          const targets = this._getAvailableMembers(groupKey);
          if (targets.length > 0) {
            const kv = Number(bodyEl.querySelector("#lm-kelvin")?.value || 3000);
            this._dispatchLights(targets, "turn_on", { color_temp_kelvin: kv });
          }
        } else {
          const targets = this._getAvailableMembers(groupKey, name);
          if (targets.length > 0) {
            if (this._hass?.states?.[this._config.music_mode_entity]?.state === "on") {
              this._hass.callService("input_boolean", "turn_off", {
                entity_id: this._config.music_mode_entity,
              });
            }
            this._dispatchLights(targets, "turn_on", { effect: name });
          }
        }
      });
    });

    const searchEl = bodyEl.querySelector("#lm-scene-search");
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        this._sceneFilter = searchEl.value;
        const grid = bodyEl.querySelector(".lm-picker-grid");
        if (!grid) return;
        const q = this._sceneFilter.trim().toLowerCase();
        const curHot = this._getSceneHotlist();
        const list = q ? allScenes.filter((s) => s.toLowerCase().includes(q)) : allScenes;
        grid.innerHTML = list.map((name) => {
          const pinned = curHot.includes(name);
          return `<button class="lm-pick-btn${pinned ? " pinned" : ""}" type="button" data-pick="${escapeHtml(name)}"><span class="lm-scene-name">${escapeHtml(name)}</span><span>${pinned ? "✓" : "+"}</span></button>`;
        }).join("");
        grid.querySelectorAll(".lm-pick-btn").forEach((pb) => {
          pb.addEventListener("click", () => {
            const s = pb.dataset.pick;
            const hl = this._getSceneHotlist();
            const next = hl.includes(s) ? hl.filter((x) => x !== s) : [...hl, s];
            this._saveSceneHotlist(next);
            this._renderLightsModal();
          });
        });
      });
    }

    bodyEl.querySelectorAll(".lm-pick-btn").forEach((pb) => {
      pb.addEventListener("click", () => {
        const s = pb.dataset.pick;
        const hl = this._getSceneHotlist();
        const next = hl.includes(s) ? hl.filter((x) => x !== s) : [...hl, s];
        this._saveSceneHotlist(next);
        this._renderLightsModal();
      });
    });
  }

  _renderTimersModal() {
    const titleEl = this.shadowRoot.getElementById("modal-title");
    const bodyEl = this.shadowRoot.getElementById("modal-body");
    titleEl.textContent = "Timers";
    const tId = this._config.timer_entity;
    const tState = this._hass?.states?.[tId];
    const statusText = tState
      ? tState.state === "active"
        ? `Running — finishes at ${formatIsoTime12(tState.attributes?.finishes_at)}`
        : tState.state === "paused"
          ? `Paused (${tState.attributes?.remaining || ""})`
          : "No active timer"
      : "Timer entity ready";

    const presets = this._getTimerPresets();

    bodyEl.innerHTML = `
      <div class="timer-top-row">
        <div class="modal-sub" style="font-size:16px;color:#e6e9f0;">${escapeHtml(statusText)}</div>
        <button class="timer-manage-btn${this._timerEditMode ? " active" : ""}" id="timer-manage-btn" type="button" title="Add or delete timer buttons" aria-label="Manage timer buttons">${ICONS.edit}</button>
      </div>
      ${this._timerEditMode ? `
        <form class="timer-add-bar" id="timer-add-form">
          <input class="todo-add-input" id="timer-add-input" type="number" min="1" max="720" step="1" placeholder="Minutes (1–720)" inputmode="numeric" />
          <button class="todo-add-btn" type="submit" aria-label="Add preset" title="Add preset">${ICONS.plus}</button>
          <button class="timer-reset-btn" id="timer-reset-btn" type="button">Reset</button>
        </form>
      ` : ""}
      <div class="timer-grid">
        ${presets
          .map((m) => `
            <div class="timer-chip-wrap">
              <button class="chip-btn" data-min="${m}">${this._formatTimerLabel(m)}</button>
              ${this._timerEditMode ? `<button class="timer-del-badge" type="button" data-del-min="${m}" aria-label="Delete ${m} min">×</button>` : ""}
            </div>
          `)
          .join("")}
      </div>
      ${tState && tState.state !== "idle" ? `<button class="chip-btn danger" data-cancel="1">Cancel Timer</button>` : ""}
    `;

    bodyEl.querySelector("#timer-manage-btn")?.addEventListener("click", () => {
      this._timerEditMode = !this._timerEditMode;
      this._renderTimersModal();
    });

    bodyEl.querySelector("#timer-add-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = bodyEl.querySelector("#timer-add-input");
      const val = Math.round(Number(input?.value || 0));
      if (!Number.isFinite(val) || val < 1 || val > 720) {
        input?.classList.add("error");
        input?.focus();
        return;
      }
      const next = [...this._getTimerPresets(), val];
      this._saveTimerPresets(next);
      this._renderTimersModal();
    });

    bodyEl.querySelector("#timer-reset-btn")?.addEventListener("click", () => {
      this._saveTimerPresets(this._defaultTimerPresets());
      this._renderTimersModal();
    });

    bodyEl.querySelectorAll("[data-del-min]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const delVal = Number(btn.getAttribute("data-del-min"));
        const next = this._getTimerPresets().filter((m) => m !== delVal);
        if (next.length === 0) return;
        this._saveTimerPresets(next);
        this._renderTimersModal();
      });
    });

    bodyEl.querySelectorAll("[data-min]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this._timerEditMode) return;
        const mins = Number(btn.getAttribute("data-min"));
        const hh = Math.floor(mins / 60);
        const mm = mins % 60;
        const dur = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00`;
        this._hass.callService("timer", "start", { entity_id: tId, duration: dur });
      });
    });
    const cancelBtn = bodyEl.querySelector("[data-cancel]");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        this._hass.callService("timer", "cancel", { entity_id: tId });
      });
    }
  }

  async _renderCalendarModal() {
    const titleEl = this.shadowRoot.getElementById("modal-title");
    const bodyEl = this.shadowRoot.getElementById("modal-body");
    titleEl.textContent = "Calendar";
    const cals = Object.keys(this._hass?.states || {}).filter((e) => e.startsWith("calendar."));
    if (cals.length === 0) {
      bodyEl.innerHTML = `<div class="modal-sub">No calendar integrations are configured in Home Assistant yet.</div>`;
      return;
    }
    bodyEl.innerHTML = `<div class="modal-sub">Loading upcoming events…</div>`;
    const now = new Date();
    const end = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const items = [];
    for (const cal of cals) {
      try {
        const url = `calendars/${cal}?start=${encodeURIComponent(now.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
        const events = await this._hass.callApi("GET", url);
        if (Array.isArray(events)) {
          events.forEach((ev) => items.push({ ...ev, cal }));
        }
      } catch (_err) {
        // Ignore single calendar fetch failure
      }
    }
    items.sort((a, b) => {
      const ta = new Date(a.start?.dateTime || a.start?.date || 0).getTime();
      const tb = new Date(b.start?.dateTime || b.start?.date || 0).getTime();
      return ta - tb;
    });
    if (items.length === 0) {
      bodyEl.innerHTML = `<div class="modal-sub">No events in the next 3 days.</div>`;
      return;
    }
    bodyEl.innerHTML = items
      .slice(0, 8)
      .map(
        (ev) => `
        <div class="modal-row">
          <div style="font-weight:600;color:#f4f6fa;">${escapeHtml(ev.summary || "Event")}</div>
          <div class="modal-sub">${escapeHtml(
            ev.start?.dateTime
              ? `${formatShortDate(new Date(ev.start.dateTime))} · ${formatIsoTime12(ev.start.dateTime)}`
              : ev.start?.date || ""
          )}${ev.location ? ` · ${escapeHtml(ev.location)}` : ""}</div>
        </div>`
      )
      .join("");
  }

  _saveCollapsedTodoLists() {
    try {
      localStorage.setItem("pfl_todo_collapsed", JSON.stringify([...this._collapsedTodoLists]));
    } catch (_e) {
      // Ignore storage errors
    }
  }

  async _createTodoList(name) {
    const start = await this._hass.callApi("POST", "config/config_entries/flow", {
      handler: "local_todo",
    });
    if (!start?.flow_id) {
      throw new Error("Could not start list flow");
    }
    const created = await this._hass.callApi("POST", `config/config_entries/flow/${start.flow_id}`, {
      todo_list_name: name,
    });
    if (created?.type !== "create_entry") {
      throw new Error(created?.reason || "Could not create list");
    }
    const entryId = created?.result?.entry_id;
    let newEntityId = null;
    for (let i = 0; i < 6; i++) {
      try {
        const reg = await this._hass.callWS({ type: "config/entity_registry/list" });
        const hit = (reg || []).find((e) => e.config_entry_id === entryId && e.entity_id?.startsWith("todo."));
        if (hit && this._hass.states[hit.entity_id]) {
          newEntityId = hit.entity_id;
          break;
        }
      } catch (_e) {
        // Retry briefly while entity registry finishes updating
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (newEntityId) {
      this._collapsedTodoLists.delete(newEntityId);
      this._saveCollapsedTodoLists();
    }
    return newEntityId;
  }

  async _renderTodoModal(mode = "todo") {
    const isShopping = mode === "shopping";
    const titleEl = this.shadowRoot.getElementById("modal-title");
    const bodyEl = this.shadowRoot.getElementById("modal-body");
    titleEl.textContent = isShopping ? "Shopping List" : "To-Do";
    const allLists = Object.keys(this._hass?.states || {})
      .filter((e) => e.startsWith("todo."))
      .sort();
    const lists = isShopping
      ? allLists.filter((e) => e === "todo.shopping_list")
      : allLists.filter((e) => e !== "todo.shopping_list");

    const newListBar = isShopping
      ? ""
      : `
        <form class="todo-new-list-row" id="todo-new-list-form">
          <input class="todo-add-input" id="todo-new-list-input" type="text" placeholder="New list…" autocomplete="off" enterkeyhint="done" />
          <button class="todo-add-btn" id="todo-new-list-btn" type="submit" aria-label="Create list" title="Create list">${ICONS.plus}</button>
        </form>
        <div class="todo-new-error" id="todo-new-list-error" style="display:none;"></div>
      `;

    const bindNewListForm = () => {
      if (isShopping) return;
      const form = bodyEl.querySelector("#todo-new-list-form");
      if (!form) return;
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = bodyEl.querySelector("#todo-new-list-input");
        const btn = bodyEl.querySelector("#todo-new-list-btn");
        const errEl = bodyEl.querySelector("#todo-new-list-error");
        const name = (input.value || "").trim();
        if (!name) {
          input.focus();
          return;
        }
        errEl.style.display = "none";
        input.classList.remove("error");
        input.disabled = true;
        btn.disabled = true;
        try {
          await this._createTodoList(name);
          await this._renderTodoModal(mode);
        } catch (err) {
          input.disabled = false;
          btn.disabled = false;
          input.classList.add("error");
          errEl.textContent = err?.message || "Could not create list (admin access required).";
          errEl.style.display = "block";
          input.focus();
        }
      });
    };

    if (lists.length === 0) {
      bodyEl.innerHTML = isShopping
        ? `<div class="modal-sub">No shopping list (todo.shopping_list) found in Home Assistant.</div>`
        : `${newListBar}<div class="todo-empty">No To-Do lists yet.</div>`;
      bindNewListForm();
      return;
    }

    bodyEl.innerHTML = `${newListBar}<div class="modal-sub">Loading ${isShopping ? "shopping list" : "lists"}…</div>`;

    const sections = [];
    for (const ent of lists) {
      const friendly = this._hass.states[ent]?.attributes?.friendly_name || ent.replace(/^todo\./, "").replace(/_/g, " ");
      let items = [];
      try {
        const res = await this._hass.callWS({
          type: "call_service",
          domain: "todo",
          service: "get_items",
          service_data: { entity_id: ent },
          return_response: true,
        });
        items = res?.response?.[ent]?.items || [];
      } catch (_err) {
        try {
          const fallback = await this._hass.callWS({
            type: "todo/item/list",
            entity_id: ent,
          });
          items = fallback?.items || [];
        } catch (_err2) {
          items = [];
        }
      }
      // Show unchecked items first, completed items after
      const sorted = [...items].sort((a, b) => {
        const ad = a.status === "completed" ? 1 : 0;
        const bd = b.status === "completed" ? 1 : 0;
        return ad - bd;
      });
      const openCount = sorted.filter((it) => it.status !== "completed").length;
      sections.push({ ent, friendly, items: sorted, openCount });
    }

    if (this._activeModal !== mode) return;

    const listsHtml = sections
      .map((sec) => {
        const placeholder = isShopping ? "Add item…" : `Add to ${sec.friendly}…`;
        const addRow = `
          <form class="todo-add-row" data-todo-add-ent="${escapeHtml(sec.ent)}">
            <input class="todo-add-input" type="text" placeholder="${escapeHtml(placeholder)}" autocomplete="off" enterkeyhint="done" />
            <button class="todo-add-btn" type="submit" aria-label="Add item" title="Add item">${ICONS.plus}</button>
          </form>`;
        const itemsHtml = sec.items.length === 0
          ? `<div class="todo-empty">No items</div>`
          : sec.items
              .map((it) => {
                const done = it.status === "completed";
                const idVal = it.uid || it.summary || "";
                return `
                  <button class="todo-item${done ? " done" : ""}" data-todo-ent="${escapeHtml(sec.ent)}" data-todo-item="${escapeHtml(idVal)}" data-todo-status="${done ? "completed" : "needs_action"}">
                    <span class="todo-check">${ICONS.check}</span>
                    <span class="todo-label">${escapeHtml(it.summary || "Untitled")}</span>
                  </button>`;
              })
              .join("");
        if (isShopping) {
          return `${addRow}${itemsHtml}`;
        }
        const collapsed = this._collapsedTodoLists.has(sec.ent);
        return `
          <div class="todo-section${collapsed ? " collapsed" : ""}" data-todo-section="${escapeHtml(sec.ent)}">
            <button class="todo-section-header" type="button" data-todo-toggle="${escapeHtml(sec.ent)}" aria-expanded="${collapsed ? "false" : "true"}">
              <span class="todo-section-chevron">${collapsed ? ICONS.chevronRight : ICONS.chevronDown}</span>
              <span class="todo-section-title">${escapeHtml(sec.friendly)}</span>
              <span class="todo-section-count${sec.openCount === 0 ? " zero" : ""}" data-todo-count="${escapeHtml(sec.ent)}">${sec.openCount}</span>
            </button>
            <div class="todo-section-body">
              ${addRow}
              ${itemsHtml}
            </div>
          </div>`;
      })
      .join("");

    bodyEl.innerHTML = `${newListBar}${listsHtml}`;
    bindNewListForm();

    bodyEl.querySelectorAll("[data-todo-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ent = btn.getAttribute("data-todo-toggle");
        const section = btn.closest(".todo-section");
        if (!section) return;
        const willCollapse = !section.classList.contains("collapsed");
        section.classList.toggle("collapsed", willCollapse);
        btn.setAttribute("aria-expanded", willCollapse ? "false" : "true");
        const chev = btn.querySelector(".todo-section-chevron");
        if (chev) chev.innerHTML = willCollapse ? ICONS.chevronRight : ICONS.chevronDown;
        if (willCollapse) {
          this._collapsedTodoLists.add(ent);
        } else {
          this._collapsedTodoLists.delete(ent);
        }
        this._saveCollapsedTodoLists();
      });
    });

    bodyEl.querySelectorAll(".todo-add-row").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const ent = form.getAttribute("data-todo-add-ent");
        const input = form.querySelector(".todo-add-input");
        const btn = form.querySelector(".todo-add-btn");
        const summary = (input.value || "").trim();
        if (!summary) {
          input.focus();
          return;
        }
        input.classList.remove("error");
        btn.disabled = true;
        input.disabled = true;
        try {
          await this._hass.callService("todo", "add_item", {
            entity_id: ent,
            item: summary,
          });
          await this._renderTodoModal(mode);
        } catch (_err) {
          input.disabled = false;
          btn.disabled = false;
          input.classList.add("error");
          input.focus();
        }
      });
    });

    bodyEl.querySelectorAll(".todo-item").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ent = btn.getAttribute("data-todo-ent");
        const item = btn.getAttribute("data-todo-item");
        const cur = btn.getAttribute("data-todo-status");
        const next = cur === "completed" ? "needs_action" : "completed";
        btn.setAttribute("data-todo-status", next);
        btn.classList.toggle("done", next === "completed");
        const updateCount = (delta) => {
          const badge = bodyEl.querySelector(`[data-todo-count="${CSS.escape(ent)}"]`);
          if (!badge) return;
          const val = Math.max(0, Number(badge.textContent || 0) + delta);
          badge.textContent = String(val);
          badge.classList.toggle("zero", val === 0);
        };
        updateCount(next === "completed" ? -1 : 1);
        try {
          await this._hass.callService("todo", "update_item", {
            entity_id: ent,
            item,
            status: next,
          });
        } catch (_err) {
          // Revert UI if service call fails
          btn.setAttribute("data-todo-status", cur);
          btn.classList.toggle("done", cur === "completed");
          updateCount(next === "completed" ? 1 : -1);
        }
      });
    });
  }

  _getPlantData() {
    const st = this._hass?.states?.[this._config.plant_entity];
    const attrs = st?.attributes || {};
    return {
      available: Boolean(st && st.state !== "unavailable" && st.state !== "unknown"),
      defaults: attrs.defaults || { water_days: 7, feed_days: 14 },
      duePlantCount: Number(attrs.due_plant_count || 0),
      overdueCount: Number(attrs.overdue_count || 0),
      waterDueCount: Number(attrs.water_due_count || 0),
      feedDueCount: Number(attrs.feed_due_count || 0),
      alertActive: Boolean(attrs.alert_active),
      edgeFlashMode: attrs.edge_flash_mode || "none",
      clockText: attrs.clock_text || "",
      plants: Array.isArray(attrs.plants) ? attrs.plants : [],
    };
  }

  _updatePlants() {
    const $ = (id) => this.shadowRoot?.getElementById(id);
    const data = this._getPlantData();

    // 1. Persistent screen-edge flash overlay
    const flash = $("plant-edge-flash");
    if (flash) {
      flash.classList.remove("due-today", "overdue");
      if (data.edgeFlashMode === "overdue") flash.classList.add("overdue");
      else if (data.edgeFlashMode === "due_today") flash.classList.add("due-today");
    }

    // 2. Text line under the clock
    const note = $("plant-clock-note");
    const noteText = $("plant-clock-text");
    if (note && noteText) {
      if (data.duePlantCount > 0 && data.clockText) {
        noteText.textContent = data.clockText;
        note.classList.add("visible");
        note.classList.toggle("overdue", data.overdueCount > 0);
      } else {
        note.classList.remove("visible", "overdue");
        noteText.textContent = "";
      }
    }

    // 3. Dock button badge & glow
    const btn = $("btn-plants");
    const badge = $("plant-badge");
    if (btn && badge) {
      btn.classList.remove("on-plant-due", "on-plant-overdue", "unavailable");
      badge.classList.remove("visible", "overdue");
      if (!data.available) {
        btn.classList.add("unavailable");
        btn.title = "Plants (Unavailable)";
      } else if (data.duePlantCount > 0) {
        badge.textContent = String(data.duePlantCount);
        badge.classList.add("visible");
        if (data.overdueCount > 0) {
          badge.classList.add("overdue");
          btn.classList.add("on-plant-overdue");
          btn.title = `Plants (${data.overdueCount} overdue)`;
        } else {
          btn.classList.add("on-plant-due");
          btn.title = `Plants (${data.duePlantCount} due today)`;
        }
      } else {
        btn.title = "Plants (All up to date)";
      }
    }
  }

  _formatLastAgo(isoDate) {
    if (!isoDate) return "—";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate));
    if (!m) return String(isoDate);
    const then = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.max(0, Math.round((today.getTime() - then.getTime()) / 86400000));
    if (days === 0) return "Last: today";
    if (days === 1) return "Last: 1d ago";
    return `Last: ${days}d ago`;
  }

  _formatDueChip(kind, dueInDays) {
    const label = kind === "water" ? "Water" : "Feed";
    if (dueInDays < 0) {
      return { text: `${label} overdue ${Math.abs(dueInDays)}d`, cls: "overdue" };
    }
    if (dueInDays === 0) {
      return { text: `${label} today`, cls: "due_today" };
    }
    return { text: `${label} in ${dueInDays}d`, cls: "ok" };
  }

  _renderPlantsModal() {
    const titleEl = this.shadowRoot.getElementById("modal-title");
    const bodyEl = this.shadowRoot.getElementById("modal-body");
    titleEl.textContent = "Plant Care";
    const data = this._getPlantData();

    if (!data.available) {
      bodyEl.innerHTML = `<div class="todo-empty">Waiting for <code>${escapeHtml(this._config.plant_entity)}</code>.</div>`;
      return;
    }

    const tabsHtml = `
      <div class="pc-tabs">
        <button class="pc-tab${this._plantTab === "list" ? " active" : ""}" id="pc-tab-list">Care List (${data.plants.length})</button>
        <button class="pc-tab${this._plantTab === "settings" ? " active" : ""}" id="pc-tab-settings">${this._editingPlantId ? "Edit Plant" : "Add / Settings"}</button>
      </div>
    `;

    if (this._plantTab === "settings") {
      const editing = this._editingPlantId
        ? data.plants.find((p) => p.id === this._editingPlantId) || null
        : null;
      bodyEl.innerHTML = `
        ${tabsHtml}
        <div class="pc-section-title">${editing ? `Edit ${escapeHtml(editing.name)}` : "Add a Plant"}</div>
        <div class="pc-form" id="pc-plant-form">
          <div class="pc-field">
            <label for="pc-f-name">Plant Name</label>
            <input id="pc-f-name" type="text" placeholder="e.g. Monstera" value="${escapeHtml(editing?.name || "")}" />
          </div>
          <div class="pc-grid2">
            <div class="pc-field">
              <label for="pc-f-water">Water every (days, blank = ${data.defaults.water_days}d)</label>
              <input id="pc-f-water" type="number" min="1" max="180" placeholder="${data.defaults.water_days}" value="${editing?.water_interval_days ?? ""}" />
            </div>
            <div class="pc-field">
              <label for="pc-f-feed">Feed every (days, blank = ${data.defaults.feed_days}d)</label>
              <input id="pc-f-feed" type="number" min="1" max="365" placeholder="${data.defaults.feed_days}" value="${editing?.feed_interval_days ?? ""}" />
            </div>
          </div>
          <div class="pc-grid2">
            <div class="pc-field">
              <label for="pc-f-loc">Location (optional)</label>
              <input id="pc-f-loc" type="text" placeholder="Living Room" value="${escapeHtml(editing?.location || "")}" />
            </div>
            <div class="pc-field">
              <label for="pc-f-notes">Notes (optional)</label>
              <input id="pc-f-notes" type="text" placeholder="Bright indirect light" value="${escapeHtml(editing?.notes || "")}" />
            </div>
          </div>
          <div class="pc-bulk">
            <button class="pc-btn feed" id="pc-save-plant">${editing ? "Save Plant" : "Add Plant"}</button>
            ${editing ? `<button class="pc-btn" id="pc-cancel-edit">Cancel</button>` : ""}
            ${editing ? `<button class="pc-btn danger" id="pc-delete-plant">Delete</button>` : ""}
          </div>
        </div>

        <div class="pc-section-title" style="margin-top:14px;">Global Safe-Minimum Intervals</div>
        <div class="modal-sub" style="margin-bottom:8px;">Used for any plant without its own custom interval. Plant-specific settings always override these values.</div>
        <div class="pc-grid2">
          <div class="pc-field">
            <label for="pc-d-water">Default Water (days)</label>
            <input id="pc-d-water" type="number" min="1" max="180" value="${data.defaults.water_days}" />
          </div>
          <div class="pc-field">
            <label for="pc-d-feed">Default Feed (days)</label>
            <input id="pc-d-feed" type="number" min="1" max="365" value="${data.defaults.feed_days}" />
          </div>
        </div>
        <div class="pc-bulk" style="margin-top:10px;">
          <button class="pc-btn clear" id="pc-save-defaults">Save Global Defaults</button>
        </div>
      `;

      bodyEl.querySelector("#pc-tab-list")?.addEventListener("click", () => {
        this._plantTab = "list";
        this._editingPlantId = null;
        this._renderPlantsModal();
      });
      bodyEl.querySelector("#pc-cancel-edit")?.addEventListener("click", () => {
        this._editingPlantId = null;
        this._renderPlantsModal();
      });
      bodyEl.querySelector("#pc-save-plant")?.addEventListener("click", async () => {
        const name = bodyEl.querySelector("#pc-f-name").value.trim();
        if (!name) return;
        const wRaw = bodyEl.querySelector("#pc-f-water").value.trim();
        const fRaw = bodyEl.querySelector("#pc-f-feed").value.trim();
        const payload = {
          name,
          location: bodyEl.querySelector("#pc-f-loc").value.trim(),
          notes: bodyEl.querySelector("#pc-f-notes").value.trim(),
          water_interval_days: wRaw === "" ? null : Number(wRaw),
          feed_interval_days: fRaw === "" ? null : Number(fRaw),
        };
        if (editing) payload.id = editing.id;
        await this._hass.callService("plant_care", "upsert_plant", payload);
        this._plantTab = "list";
        this._editingPlantId = null;
        this._renderPlantsModal();
      });
      bodyEl.querySelector("#pc-delete-plant")?.addEventListener("click", async () => {
        if (!editing) return;
        await this._hass.callService("plant_care", "delete_plant", { plant_id: editing.id });
        this._plantTab = "list";
        this._editingPlantId = null;
        this._renderPlantsModal();
      });
      bodyEl.querySelector("#pc-save-defaults")?.addEventListener("click", async () => {
        const waterDays = Number(bodyEl.querySelector("#pc-d-water").value || 7);
        const feedDays = Number(bodyEl.querySelector("#pc-d-feed").value || 14);
        await this._hass.callService("plant_care", "set_defaults", {
          water_days: waterDays,
          feed_days: feedDays,
        });
      });
      return;
    }

    const bulkButtons = [];
    if (data.waterDueCount > 0) {
      bulkButtons.push(`<button class="pc-btn water" id="pc-water-all">${ICONS.drop} Water all due (${data.waterDueCount})</button>`);
    }
    if (data.feedDueCount > 0) {
      bulkButtons.push(`<button class="pc-btn feed" id="pc-feed-all">${ICONS.spark} Feed all due (${data.feedDueCount})</button>`);
    }
    if (data.alertActive) {
      bulkButtons.push(`<button class="pc-btn clear" id="pc-clear-alert">Clear Edge Flash</button>`);
    }
    if (data.plants.length > 0) {
      bulkButtons.push(`<button class="pc-btn reset-all" id="pc-reset-all" type="button" title="Reset last watered and last fed for all plants to today">Reset all</button>`);
    }
    const bulkHtml = bulkButtons.length ? `<div class="pc-bulk">${bulkButtons.join("")}</div>` : "";

    const rowsHtml = data.plants.length
      ? `
        <div class="pc-table-wrap">
          <table class="pc-table">
            <thead>
              <tr>
                <th>Plant &amp; Notes</th>
                <th class="pc-col-num">Water</th>
                <th class="pc-col-num">Feed</th>
                <th class="pc-col-edit" aria-label="Edit"></th>
              </tr>
            </thead>
            <tbody>
              ${data.plants.map((p) => {
                const wChip = this._formatDueChip("water", p.water_due_in_days);
                const fChip = this._formatDueChip("feed", p.feed_due_in_days);
                const wShort = wChip.text.replace(/^Water\s+/i, "");
                const fShort = fChip.text.replace(/^Feed\s+/i, "");
                const wIsDef = p.water_interval_days == null;
                const fIsDef = p.feed_interval_days == null;
                const wDays = wIsDef ? p.effective_water_days : p.water_interval_days;
                const fDays = fIsDef ? p.effective_feed_days : p.feed_interval_days;
                const extra = [p.location, p.notes].filter(Boolean).join(" · ");
                const rowCls = (p.water_due_in_days < 0 || p.feed_due_in_days < 0)
                  ? "is-overdue"
                  : (p.water_due_in_days === 0 || p.feed_due_in_days === 0)
                    ? "is-due"
                    : "";
                return `
                  <tr class="${rowCls}">
                    <td>
                      <div class="pc-cell-name">${escapeHtml(p.name)}</div>
                      ${extra ? `<div class="pc-cell-notes">${escapeHtml(extra)}</div>` : ""}
                    </td>
                    <td class="pc-col-num">
                      <div class="pc-cell-care">
                        <div class="pc-interval-badge${wIsDef ? " is-default" : ""}">${wDays}d${wIsDef ? "<small>def</small>" : ""}</div>
                        <div class="pc-care-line">
                          <span class="pc-chip ${wChip.cls}">${wShort}</span>
                          <button class="pc-btn water icon-only" data-pc-water="${escapeHtml(p.id)}" title="Mark watered today" aria-label="Mark ${escapeHtml(p.name)} watered">${ICONS.drop}</button>
                        </div>
                        <div class="pc-last-meta">${escapeHtml(this._formatLastAgo(p.last_watered))}</div>
                      </div>
                    </td>
                    <td class="pc-col-num">
                      <div class="pc-cell-care">
                        <div class="pc-interval-badge${fIsDef ? " is-default" : ""}">${fDays}d${fIsDef ? "<small>def</small>" : ""}</div>
                        <div class="pc-care-line">
                          <span class="pc-chip ${fChip.cls}">${fShort}</span>
                          <button class="pc-btn feed icon-only" data-pc-feed="${escapeHtml(p.id)}" title="Mark fed today" aria-label="Mark ${escapeHtml(p.name)} fed">${ICONS.spark}</button>
                        </div>
                        <div class="pc-last-meta">${escapeHtml(this._formatLastAgo(p.last_fed))}</div>
                      </div>
                    </td>
                    <td class="pc-col-edit">
                      <button class="pc-btn icon-only" data-pc-edit="${escapeHtml(p.id)}" title="Edit plant" aria-label="Edit ${escapeHtml(p.name)}">${ICONS.edit}</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `
      : `<div class="todo-empty">No plants added yet. Switch to Add / Settings to add one.</div>`;

    const summaryLine = data.duePlantCount > 0
      ? `<div class="modal-sub" style="margin-bottom:10px;">${data.duePlantCount} plant${data.duePlantCount === 1 ? "" : "s"} need care (${data.waterDueCount} water, ${data.feedDueCount} feed). Defaults: ${data.defaults.water_days}d / ${data.defaults.feed_days}d.</div>`
      : `<div class="modal-sub" style="margin-bottom:10px;color:#bde8c5;">All ${data.plants.length} plants are up to date. Defaults: ${data.defaults.water_days}d water / ${data.defaults.feed_days}d feed.</div>`;

    bodyEl.innerHTML = `${tabsHtml}${summaryLine}${bulkHtml}${rowsHtml}`;

    bodyEl.querySelector("#pc-tab-settings")?.addEventListener("click", () => {
      this._plantTab = "settings";
      this._editingPlantId = null;
      this._renderPlantsModal();
    });
    bodyEl.querySelector("#pc-water-all")?.addEventListener("click", () => {
      this._hass.callService("plant_care", "mark_watered", { plant_id: "all_due" });
    });
    bodyEl.querySelector("#pc-feed-all")?.addEventListener("click", () => {
      this._hass.callService("plant_care", "mark_fed", { plant_id: "all_due" });
    });
    bodyEl.querySelector("#pc-clear-alert")?.addEventListener("click", () => {
      this._hass.callService("plant_care", "clear_alert", {});
    });
    const resetAllBtn = bodyEl.querySelector("#pc-reset-all");
    if (resetAllBtn) {
      let armed = false;
      let timer = null;
      resetAllBtn.addEventListener("click", async () => {
        if (!armed) {
          armed = true;
          resetAllBtn.classList.add("confirm");
          resetAllBtn.textContent = "Tap again to reset";
          timer = setTimeout(() => {
            armed = false;
            resetAllBtn.classList.remove("confirm");
            resetAllBtn.textContent = "Reset all";
          }, 3000);
          return;
        }
        if (timer) clearTimeout(timer);
        armed = false;
        resetAllBtn.disabled = true;
        resetAllBtn.textContent = "Resetting…";
        try {
          await this._hass.callService("plant_care", "mark_watered", { plant_id: "all" });
          await this._hass.callService("plant_care", "mark_fed", { plant_id: "all" });
        } finally {
          resetAllBtn.disabled = false;
          resetAllBtn.classList.remove("confirm");
          resetAllBtn.textContent = "Reset all";
        }
      });
    }
    bodyEl.querySelectorAll("[data-pc-water]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._hass.callService("plant_care", "mark_watered", {
          plant_id: btn.getAttribute("data-pc-water"),
        });
      });
    });
    bodyEl.querySelectorAll("[data-pc-feed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._hass.callService("plant_care", "mark_fed", {
          plant_id: btn.getAttribute("data-pc-feed"),
        });
      });
    });
    bodyEl.querySelectorAll("[data-pc-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._editingPlantId = btn.getAttribute("data-pc-edit");
        this._plantTab = "settings";
        this._renderPlantsModal();
      });
    });
  }
}

if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, PhotoFrameLoungeCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: "Photo-Frame Lounge Card",
    description: "Full-bleed blurred-fill Google Photos album layered behind the Photo-Frame Lounge UI.",
  });
}

console.info(`%c PHOTO-FRAME-LOUNGE-CARD %c v${CARD_VERSION} `, "background:#252932;color:#f6c945;font-weight:bold;border-radius:3px 0 0 3px;", "background:#4f4120;color:#fff;border-radius:0 3px 3px 0;");
