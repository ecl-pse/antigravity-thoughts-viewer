(() => {
  const I18N = window.APP_I18N || { languages: [{ code: "ru", name: "Русский" }], strings: { ru: {} } };

  const THEMES = {
    antigravity: {
      name: "Antigravity Black",
      bg: "#09090b",
      surface: "#101014",
      surfaceAlt: "#17171c",
      card: "#131318",
      cardHover: "#1b1b22",
      border: "rgba(255, 255, 255, 0.08)",
      borderStrong: "rgba(255, 255, 255, 0.16)",
      text: "#e4e4e7",
      textSoft: "#a1a1aa",
      muted: "#71717a",
      accent: "#38bdf8",
      accentContrast: "#09090b",
    },
    obsidian: {
      name: "Obsidian Neon",
      bg: "#080c14",
      surface: "#0e1525",
      surfaceAlt: "#162038",
      card: "#141d33",
      cardHover: "#1b2742",
      border: "rgba(148, 163, 184, 0.14)",
      borderStrong: "rgba(148, 163, 184, 0.26)",
      text: "#eaf0f9",
      textSoft: "#b6c3d7",
      muted: "#7688a4",
      accent: "#8b5cf6",
      accentContrast: "#ffffff",
    },
    nord: {
      name: "Nord Frost",
      bg: "#161b24",
      surface: "#1d2430",
      surfaceAlt: "#262f3f",
      card: "#202836",
      cardHover: "#283244",
      border: "rgba(216, 222, 233, 0.10)",
      borderStrong: "rgba(216, 222, 233, 0.20)",
      text: "#eceff4",
      textSoft: "#d8dee9",
      muted: "#8896ab",
      accent: "#88c0d0",
      accentContrast: "#161b24",
    },
    dracula: {
      name: "Velvet Night",
      bg: "#13111c",
      surface: "#1a1726",
      surfaceAlt: "#231f33",
      card: "#1e1a2d",
      cardHover: "#27223b",
      border: "rgba(248, 248, 242, 0.10)",
      borderStrong: "rgba(248, 248, 242, 0.20)",
      text: "#f8f8f2",
      textSoft: "#cbc8dc",
      muted: "#857fa3",
      accent: "#c084fc",
      accentContrast: "#13111c",
    },
    emerald: {
      name: "Emerald Term",
      bg: "#070d0b",
      surface: "#0c1613",
      surfaceAlt: "#13221d",
      card: "#101d18",
      cardHover: "#162721",
      border: "rgba(167, 243, 208, 0.10)",
      borderStrong: "rgba(167, 243, 208, 0.20)",
      text: "#ecfdf5",
      textSoft: "#a7f3d0",
      muted: "#6b9e8a",
      accent: "#10b981",
      accentContrast: "#052e16",
    },
    amber: {
      name: "Amber Console",
      bg: "#0c0a08",
      surface: "#14110d",
      surfaceAlt: "#1e1913",
      card: "#18140f",
      cardHover: "#231d16",
      border: "rgba(253, 230, 138, 0.11)",
      borderStrong: "rgba(253, 230, 138, 0.22)",
      text: "#fef3c7",
      textSoft: "#e7cfa0",
      muted: "#9a8560",
      accent: "#f59e0b",
      accentContrast: "#0c0a08",
    },
    light: {
      name: "Clean Light",
      bg: "#f4f4f5",
      surface: "#ffffff",
      surfaceAlt: "#e4e4e7",
      card: "#ffffff",
      cardHover: "#fafafa",
      border: "rgba(24, 24, 27, 0.10)",
      borderStrong: "rgba(24, 24, 27, 0.20)",
      text: "#18181b",
      textSoft: "#52525b",
      muted: "#71717a",
      accent: "#6366f1",
      accentContrast: "#ffffff",
    },
  };

  const FONT_MAP = {
    sans: '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif',
    system: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
    mono: '"Cascadia Code", "JetBrains Mono", Consolas, monospace',
    consolas: 'Consolas, "Courier New", monospace',
    serif: 'Georgia, Cambria, "Times New Roman", serif',
  };

  const ACCENT_SWATCHES = ["#38bdf8", "#8b5cf6", "#10b981", "#f59e0b", "#f43f5e", "#e4e4e7", "#6366f1"];

  const DEFAULTS = {
    language: "en",
    pure_mode: false,
    topmost: true,
    opacity: 0.98,
    pure_opacity: 0.88,
    font_size: 14,
    font_family: "sans",
    line_height: 1.55,
    view_mode: "thoughts",
    auto_scroll: true,
    auto_follow: true,
    show_tools: true,
    show_users: true,
    show_time: true,
    show_step: true,
    show_model: true,
    show_tokens: true,
    highlight_latest: true,
    hide_retry_errors: false,
    newest_first: false,
    animations: true,
    ambient_glow: false,
    theme: "antigravity",
    custom_accent: "",
    custom_bg: "",
    custom_text: "",
    card_style: "minimal",
    card_radius: 10,
    card_gap: 10,
    card_padding: 12,
    content_padding: 16,
    pure_show_time: true,
    pure_show_dividers: true,
    pure_show_border: true,
    pure_max_thoughts: 0,
    poll_interval_ms: 350,
    custom_css: "",
    selected_conv_id: null,
  };

  const state = {
    cfg: { ...DEFAULTS },
    nativeDrag: true,
    logFilter: "ALL",
    logQuery: "",
    events: [],
    logs: [],
    conversations: [],
    activeConv: null,
    lastThoughtText: "",
    pulseTimer: null,
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    body: document.body,
    workspace: $("workspace"),
    thoughtsScroll: $("thoughtsScroll"),
    thoughtsList: $("thoughtsList"),
    emptyState: $("emptyState"),
    scrollBottomBtn: $("scrollBottomBtn"),
    logsScroll: $("logsScroll"),
    logsList: $("logsList"),
    logsBadge: $("logsBadge"),
    logSearch: $("logSearch"),
    chatSelect: $("chatSelect"),
    liveDot: $("liveDot"),
    liveText: $("liveText"),
    btnPin: $("btnPin"),
    btnSettings: $("btnSettings"),
    btnPureMode: $("btnPureMode"),
    btnMin: $("btnMin"),
    btnMax: $("btnMax"),
    btnClose: $("btnClose"),
    btnAutoScroll: $("btnAutoScroll"),
    btnCopyLast: $("btnCopyLast"),
    btnOpenLogFile: $("btnOpenLogFile"),
    btnCopyLogs: $("btnCopyLogs"),
    btnClearLogs: $("btnClearLogs"),
    statCounts: $("statCounts"),
    statTokens: $("statTokens"),
    contextMenu: $("contextMenu"),
    ctxPureLabel: $("ctxPureLabel"),
    ctxPinCheck: $("ctxPinCheck"),
    toast: $("toast"),
    titleDrag: $("titleDrag"),
    settingsBackdrop: $("settingsBackdrop"),
    btnCloseSettings: $("btnCloseSettings"),
    customCssTag: $("customCssTag"),
  };

  let api = null;
  let toastTimer = null;
  let pollTimer = null;

  function tr(key) {
    const lang = state.cfg.language || "en";
    const dict = I18N.strings[lang] || I18N.strings.en || I18N.strings.ru;
    return dict[key] ?? I18N.strings.en?.[key] ?? I18N.strings.ru?.[key] ?? key;
  }

  function applyLanguage() {
    document.documentElement.lang = state.cfg.language || "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = tr(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = tr(el.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = tr(el.dataset.i18nPlaceholder);
    });
    els.ctxPureLabel.textContent = state.cfg.pure_mode ? tr("ctxPureExit") : tr("ctxPureEnter");
    els.chatSelect.dataset.sig = "";
    renderConversations(state.conversations, state.activeConv ? state.activeConv.id : null);
    updateStats(state.activeConv);
    renderAllThoughts();
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 1700);
  }

  function formatCompactTokens(n) {
    if (!n) return "0";
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(n);
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return hex;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function contrastColor(hex) {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return "#09090b";
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62 ? "#09090b" : "#ffffff";
  }

  function applyThemeAndStyles() {
    const c = state.cfg;
    const t = THEMES[c.theme] || THEMES.antigravity;
    const rootStyle = document.documentElement.style;

    const accent = c.custom_accent || t.accent;
    const bg = c.custom_bg || t.bg;
    const text = c.custom_text || t.text;

    rootStyle.setProperty("--bg", bg);
    rootStyle.setProperty("--surface", c.custom_bg ? hexToRgba(bg, 0.92) : t.surface);
    rootStyle.setProperty("--surface-alt", t.surfaceAlt);
    rootStyle.setProperty("--card", t.card);
    rootStyle.setProperty("--card-hover", t.cardHover);
    rootStyle.setProperty("--border", t.border);
    rootStyle.setProperty("--border-strong", t.borderStrong);
    rootStyle.setProperty("--text", text);
    rootStyle.setProperty("--text-soft", t.textSoft);
    rootStyle.setProperty("--muted", t.muted);
    rootStyle.setProperty("--accent", accent);
    rootStyle.setProperty("--accent-contrast", c.custom_accent ? contrastColor(accent) : t.accentContrast);
    rootStyle.setProperty("--accent-soft", hexToRgba(accent, 0.15));

    rootStyle.setProperty("--thought-font", FONT_MAP[c.font_family] || FONT_MAP.sans);
    rootStyle.setProperty("--thought-font-size", `${c.font_size}px`);
    rootStyle.setProperty("--thought-line-height", String(c.line_height));
    rootStyle.setProperty("--card-radius", `${c.card_radius}px`);
    rootStyle.setProperty("--card-gap", `${c.card_gap}px`);
    rootStyle.setProperty("--card-padding", `${c.card_padding}px`);
    rootStyle.setProperty("--content-padding", `${c.content_padding}px`);

    els.body.dataset.cardStyle = c.card_style;
    els.body.classList.toggle("pure-mode", Boolean(c.pure_mode));
    els.body.classList.toggle("pure-hide-time", !c.pure_show_time);
    els.body.classList.toggle("pure-dividers", Boolean(c.pure_show_dividers));
    els.body.classList.toggle("pure-no-border", !c.pure_show_border);
    els.body.classList.toggle("ambient-glow", Boolean(c.ambient_glow));
    els.body.classList.toggle("anim-on", Boolean(c.animations));
    els.body.classList.toggle("highlight-latest", Boolean(c.highlight_latest));

    els.workspace.dataset.view = c.pure_mode ? "thoughts" : c.view_mode;
    els.customCssTag.textContent = c.custom_css || "";

    els.btnPin.classList.toggle("active", Boolean(c.topmost));
    els.ctxPinCheck.style.visibility = c.topmost ? "visible" : "hidden";
    els.ctxPureLabel.textContent = c.pure_mode ? tr("ctxPureExit") : tr("ctxPureEnter");
    els.btnAutoScroll.classList.toggle("active", Boolean(c.auto_scroll));

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === c.view_mode);
    });

    const activeOpacity = c.pure_mode ? c.pure_opacity : c.opacity;
    document.querySelectorAll(".ctx-chip").forEach((chip) => {
      const val = parseFloat(chip.dataset.opacity);
      chip.classList.toggle("active", Math.abs(val - activeOpacity) < 0.04);
    });

    syncSettingsControls();
  }

  function syncSettingsControls() {
    const c = state.cfg;
    const t = THEMES[c.theme] || THEMES.antigravity;

    $("selLanguage").value = c.language || "en";

    document.querySelectorAll(".theme-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.theme === c.theme);
    });
    document.querySelectorAll("[data-card-style]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.cardStyle === c.card_style);
    });
    document.querySelectorAll("[data-font]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.font === c.font_family);
    });

    $("inpCustomAccent").value = c.custom_accent || t.accent;
    $("inpCustomBg").value = c.custom_bg || t.bg;
    $("inpCustomText").value = c.custom_text || t.text;

    $("chkAmbientGlow").checked = Boolean(c.ambient_glow);
    $("chkAnimations").checked = Boolean(c.animations);
    $("chkShowTime").checked = Boolean(c.show_time);
    $("chkShowStep").checked = Boolean(c.show_step);
    $("chkShowModel").checked = Boolean(c.show_model);
    $("chkShowTokens").checked = Boolean(c.show_tokens);
    $("chkShowTools").checked = Boolean(c.show_tools);
    $("chkShowUsers").checked = Boolean(c.show_users);
    $("chkHighlightLatest").checked = Boolean(c.highlight_latest);
    $("chkNewestFirst").checked = Boolean(c.newest_first);
    $("chkTopmost").checked = Boolean(c.topmost);
    $("chkAutoFollow").checked = Boolean(c.auto_follow);
    $("chkAutoScroll").checked = Boolean(c.auto_scroll);
    $("chkHideRetryErrors").checked = Boolean(c.hide_retry_errors);
    $("chkPureShowTime").checked = Boolean(c.pure_show_time);
    $("chkPureShowDividers").checked = Boolean(c.pure_show_dividers);
    $("chkPureShowBorder").checked = Boolean(c.pure_show_border);

    $("rngCardRadius").value = c.card_radius;
    $("valCardRadius").textContent = `${c.card_radius}px`;
    $("rngCardGap").value = c.card_gap;
    $("valCardGap").textContent = `${c.card_gap}px`;
    $("rngCardPadding").value = c.card_padding;
    $("valCardPadding").textContent = `${c.card_padding}px`;
    $("rngContentPadding").value = c.content_padding;
    $("valContentPadding").textContent = `${c.content_padding}px`;

    $("rngFontSize").value = c.font_size;
    $("valFontSize").textContent = `${c.font_size}px`;
    $("rngLineHeight").value = c.line_height;
    $("valLineHeight").textContent = Number(c.line_height).toFixed(2);

    $("rngOpacity").value = Math.round(c.opacity * 100);
    $("valOpacity").textContent = `${Math.round(c.opacity * 100)}%`;
    $("rngPureOpacity").value = Math.round(c.pure_opacity * 100);
    $("valPureOpacity").textContent = `${Math.round(c.pure_opacity * 100)}%`;

    $("selPureMax").value = String(c.pure_max_thoughts || 0);
    $("selPollInterval").value = String(c.poll_interval_ms || 350);
    if (document.activeElement !== $("txtCustomCss")) {
      $("txtCustomCss").value = c.custom_css || "";
    }
  }

  function persistSettings() {
    if (api) api.update_settings(state.cfg);
  }

  function applyCurrentWindowOpacity() {
    if (!api) return;
    const val = state.cfg.pure_mode ? state.cfg.pure_opacity : state.cfg.opacity;
    api.set_opacity(val);
  }

  function createThoughtElement(ev, isLatest) {
    const c = state.cfg;
    if (ev.kind === "user") {
      if (!c.show_users) return null;
      const div = document.createElement("div");
      div.className = "user-divider";
      const span = document.createElement("span");
      span.className = "user-divider-text";
      span.textContent = `▸ ${ev.timestamp} · ${ev.content}`;
      div.appendChild(span);
      return div;
    }

    if (ev.kind === "error") {
      if (c.hide_retry_errors && ev.content.includes("attempt ")) return null;
      const err = document.createElement("div");
      err.className = "error-card";
      err.textContent = `⚠ ${tr("errorPrefix")} (${ev.timestamp}): ${ev.content}`;
      return err;
    }

    if (ev.kind !== "thought") return null;

    const card = document.createElement("article");
    card.className = "thought-card" + (isLatest ? " latest" : "");

    const meta = document.createElement("div");
    meta.className = "thought-meta";
    const metaLeft = document.createElement("div");
    metaLeft.className = "thought-meta-left";

    if (c.show_time) {
      const tSpan = document.createElement("span");
      tSpan.className = "meta-time";
      tSpan.textContent = ev.timestamp;
      metaLeft.appendChild(tSpan);
    }
    if (c.show_step) {
      const stepSpan = document.createElement("span");
      stepSpan.className = "meta-step";
      stepSpan.textContent = `#${ev.step_index}`;
      metaLeft.appendChild(stepSpan);
    }
    if (c.show_model && ev.model) {
      const mSpan = document.createElement("span");
      mSpan.className = "meta-model";
      mSpan.textContent = ev.model;
      metaLeft.appendChild(mSpan);
    }
    if (c.show_tokens && (ev.input_tokens || ev.output_tokens)) {
      const tokSpan = document.createElement("span");
      tokSpan.className = "meta-tokens";
      tokSpan.textContent = `${formatCompactTokens(ev.input_tokens)}→${formatCompactTokens(ev.output_tokens)}`;
      metaLeft.appendChild(tokSpan);
    }

    const copyBtn = document.createElement("button");
    copyBtn.className = "copy-card-btn";
    copyBtn.textContent = tr("copy");
    copyBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      copyText(ev.thinking);
      showToast(tr("toastThoughtCopied"));
    });

    meta.appendChild(metaLeft);
    meta.appendChild(copyBtn);
    if (metaLeft.children.length > 0 || !c.pure_mode) {
      card.appendChild(meta);
    }

    const body = document.createElement("div");
    body.className = "thought-body";
    body.textContent = ev.thinking;
    card.appendChild(body);

    if (c.show_tools && ev.tool_calls && ev.tool_calls.length > 0) {
      const tools = document.createElement("div");
      tools.className = "tool-chips";
      ev.tool_calls.forEach((call) => {
        const chip = document.createElement("span");
        chip.className = "tool-chip";
        chip.textContent = `⚙ ${call.name || "tool"}`;
        tools.appendChild(chip);
      });
      card.appendChild(tools);
    }

    return card;
  }

  function renderAllThoughts() {
    els.thoughtsList.innerHTML = "";
    const c = state.cfg;
    let list = [...state.events];

    if (c.pure_mode && c.pure_max_thoughts > 0) {
      const onlyThoughts = list.filter((e) => e.kind === "thought");
      list = onlyThoughts.slice(-c.pure_max_thoughts);
    }

    const thoughtOnly = list.filter((e) => e.kind === "thought");
    const latestEv = thoughtOnly.length ? thoughtOnly[thoughtOnly.length - 1] : null;
    state.lastThoughtText = latestEv ? latestEv.thinking : "";

    if (c.newest_first) {
      list.reverse();
    }

    let renderedCount = 0;
    list.forEach((ev) => {
      const node = createThoughtElement(ev, ev === latestEv);
      if (node) {
        els.thoughtsList.appendChild(node);
        renderedCount++;
      }
    });

    els.emptyState.classList.toggle("hidden", renderedCount > 0);
    if (c.auto_scroll) {
      scrollThoughtsToEdge();
    }
  }

  function scrollThoughtsToEdge() {
    requestAnimationFrame(() => {
      if (state.cfg.newest_first) {
        els.thoughtsScroll.scrollTop = 0;
      } else {
        els.thoughtsScroll.scrollTop = els.thoughtsScroll.scrollHeight;
      }
      els.scrollBottomBtn.classList.add("hidden");
    });
  }

  function handleNewEvents(newEvents) {
    if (!newEvents.length) return;
    state.events.push(...newEvents);
    triggerPulse();

    if (state.cfg.newest_first || (state.cfg.pure_mode && state.cfg.pure_max_thoughts > 0)) {
      renderAllThoughts();
      return;
    }

    const prevLatest = els.thoughtsList.querySelector(".thought-card.latest");
    if (prevLatest) prevLatest.classList.remove("latest");

    const thoughtEvents = newEvents.filter((e) => e.kind === "thought");
    if (thoughtEvents.length) {
      state.lastThoughtText = thoughtEvents[thoughtEvents.length - 1].thinking;
    }
    const latestThought = [...state.events].reverse().find((e) => e.kind === "thought");

    newEvents.forEach((ev) => {
      const node = createThoughtElement(ev, ev === latestThought);
      if (node) els.thoughtsList.appendChild(node);
    });

    els.emptyState.classList.toggle("hidden", els.thoughtsList.children.length > 0);
    if (state.cfg.auto_scroll) {
      scrollThoughtsToEdge();
    } else if (thoughtEvents.length > 0) {
      els.scrollBottomBtn.classList.remove("hidden");
    }
  }

  function logMatches(item) {
    if (state.logFilter === "ERROR" && !["WARN", "ERROR"].includes(item.level)) return false;
    if (state.logFilter !== "ALL" && state.logFilter !== "ERROR" && item.level !== state.logFilter) return false;
    if (state.logQuery) {
      const q = state.logQuery.toLowerCase();
      return item.message.toLowerCase().includes(q) || item.level.toLowerCase().includes(q);
    }
    return true;
  }

  function createLogRow(item) {
    const row = document.createElement("div");
    row.className = "log-row";
    const ts = document.createElement("span");
    ts.className = "log-ts";
    ts.textContent = item.timestamp;
    const lvl = document.createElement("span");
    lvl.className = `log-lvl lvl-${item.level}`;
    lvl.textContent = item.level;
    const msg = document.createElement("span");
    msg.className = "log-msg";
    msg.textContent = item.message;
    row.append(ts, lvl, msg);
    return row;
  }

  function renderAllLogs() {
    els.logsList.innerHTML = "";
    state.logs.forEach((item) => {
      if (logMatches(item)) els.logsList.appendChild(createLogRow(item));
    });
    els.logsScroll.scrollTop = els.logsScroll.scrollHeight;
  }

  function appendNewLogs(newLogs) {
    if (!newLogs.length) return;
    state.logs.push(...newLogs);
    if (state.logs.length > 2000) state.logs.splice(0, state.logs.length - 2000);
    let added = false;
    newLogs.forEach((item) => {
      if (logMatches(item)) {
        els.logsList.appendChild(createLogRow(item));
        added = true;
      }
    });
    if (added) els.logsScroll.scrollTop = els.logsScroll.scrollHeight;
  }

  function renderConversations(convs, activeId) {
    state.conversations = convs;
    const sig = convs.map((c) => `${c.id}:${c.label}`).join("|");
    if (els.chatSelect.dataset.sig === sig && els.chatSelect.dataset.active === (activeId || "")) return;
    els.chatSelect.dataset.sig = sig;
    els.chatSelect.dataset.active = activeId || "";

    const prevVal = state.cfg.auto_follow ? "__AUTO__" : (state.cfg.selected_conv_id || "__AUTO__");
    els.chatSelect.innerHTML = "";

    const autoOpt = document.createElement("option");
    autoOpt.value = "__AUTO__";
    autoOpt.textContent = activeId
      ? `${tr("autoActive")} · ${activeId.slice(0, 8)}`
      : tr("autoWaiting");
    els.chatSelect.appendChild(autoOpt);

    convs.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.label;
      els.chatSelect.appendChild(opt);
    });
    els.chatSelect.value = prevVal;
  }

  function updateStats(activeConv) {
    const thoughts = state.events.filter((e) => e.kind === "thought");
    els.logsBadge.textContent = String(state.logs.length);
    els.statCounts.textContent = `${thoughts.length} ${tr("thoughtsCount")} · ${state.logs.length} ${tr("logsCount")}`;

    if (thoughts.length > 0) {
      const last = thoughts[thoughts.length - 1];
      els.statTokens.textContent =
        last.input_tokens || last.output_tokens
          ? `in ${formatCompactTokens(last.input_tokens)} · out ${formatCompactTokens(last.output_tokens)}`
          : "—";
    } else {
      els.statTokens.textContent = "—";
    }

    if (activeConv) {
      els.liveText.textContent = `${state.cfg.auto_follow ? tr("livePrefix") : tr("fixedPrefix")} · ${activeConv.short_id}`;
      els.liveDot.classList.remove("idle-warn");
    } else {
      els.liveText.textContent = tr("waiting");
      els.liveDot.classList.add("idle-warn");
    }
  }

  function triggerPulse() {
    els.liveDot.classList.add("pulsing");
    clearTimeout(state.pulseTimer);
    state.pulseTimer = setTimeout(() => els.liveDot.classList.remove("pulsing"), 2400);
  }

  async function copyText(text) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (api) await api.copy_text(text);
    }
  }

  function togglePureMode() {
    if (!els.settingsBackdrop.classList.contains("hidden")) {
      closeSettings();
    }
    state.cfg.pure_mode = !state.cfg.pure_mode;
    applyThemeAndStyles();
    applyCurrentWindowOpacity();
    renderAllThoughts();
    persistSettings();
  }

  function togglePin() {
    state.cfg.topmost = !state.cfg.topmost;
    applyThemeAndStyles();
    if (api) api.set_topmost(state.cfg.topmost);
    persistSettings();
    showToast(state.cfg.topmost ? tr("toastPinOn") : tr("toastPinOff"));
  }

  function openSettings() {
    syncSettingsControls();
    els.settingsBackdrop.classList.remove("hidden");
  }

  function closeSettings() {
    els.settingsBackdrop.classList.add("hidden");
  }

  function restartPollingTimer() {
    clearInterval(pollTimer);
    const ms = Math.max(150, Number(state.cfg.poll_interval_ms) || 350);
    pollTimer = setInterval(pollNow, ms);
  }

  // ---------------- Settings UI Builders & Bindings ----------------
  function buildSettingsDynamicControls() {
    const langSel = $("selLanguage");
    I18N.languages.forEach((lang) => {
      const opt = document.createElement("option");
      opt.value = lang.code;
      opt.textContent = lang.name;
      langSel.appendChild(opt);
    });
    langSel.addEventListener("change", (e) => {
      state.cfg.language = e.target.value;
      applyLanguage();
      persistSettings();
    });

    const themeGrid = $("themeGrid");
    Object.entries(THEMES).forEach(([key, t]) => {
      const btn = document.createElement("button");
      btn.className = "theme-card";
      btn.dataset.theme = key;

      const swatch = document.createElement("span");
      swatch.className = "theme-swatch";
      swatch.style.background = t.bg;
      const dot = document.createElement("span");
      dot.className = "theme-swatch-dot";
      dot.style.background = t.accent;
      swatch.appendChild(dot);

      const label = document.createElement("span");
      label.textContent = t.name;

      btn.append(swatch, label);
      btn.addEventListener("click", () => {
        state.cfg.theme = key;
        state.cfg.custom_accent = "";
        state.cfg.custom_bg = "";
        state.cfg.custom_text = "";
        applyThemeAndStyles();
        persistSettings();
      });
      themeGrid.appendChild(btn);
    });

    const swatchRow = $("accentSwatches");
    ACCENT_SWATCHES.forEach((hex) => {
      const dot = document.createElement("button");
      dot.className = "swatch-dot";
      dot.style.background = hex;
      dot.title = hex;
      dot.addEventListener("click", () => {
        state.cfg.custom_accent = hex;
        applyThemeAndStyles();
        persistSettings();
      });
      swatchRow.appendChild(dot);
    });

    document.querySelectorAll(".stab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.stab;
        document.querySelectorAll(".stab").forEach((b) => b.classList.toggle("active", b.dataset.stab === key));
        document.querySelectorAll(".stab-pane").forEach((p) => p.classList.toggle("active", p.dataset.stabPane === key));
      });
    });

    $("inpCustomAccent").addEventListener("input", (e) => {
      state.cfg.custom_accent = e.target.value;
      applyThemeAndStyles();
      persistSettings();
    });
    $("btnClearAccent").addEventListener("click", () => {
      state.cfg.custom_accent = "";
      applyThemeAndStyles();
      persistSettings();
    });
    $("inpCustomBg").addEventListener("input", (e) => {
      state.cfg.custom_bg = e.target.value;
      applyThemeAndStyles();
      persistSettings();
    });
    $("btnClearBg").addEventListener("click", () => {
      state.cfg.custom_bg = "";
      applyThemeAndStyles();
      persistSettings();
    });
    $("inpCustomText").addEventListener("input", (e) => {
      state.cfg.custom_text = e.target.value;
      applyThemeAndStyles();
      persistSettings();
    });
    $("btnClearText").addEventListener("click", () => {
      state.cfg.custom_text = "";
      applyThemeAndStyles();
      persistSettings();
    });

    document.querySelectorAll("[data-card-style]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cfg.card_style = btn.dataset.cardStyle;
        applyThemeAndStyles();
        persistSettings();
      });
    });
    document.querySelectorAll("[data-font]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cfg.font_family = btn.dataset.font;
        applyThemeAndStyles();
        persistSettings();
      });
    });

    const bindRange = (id, key, transform, onExtra) => {
      $(id).addEventListener("input", (e) => {
        state.cfg[key] = transform(e.target.value);
        applyThemeAndStyles();
        if (onExtra) onExtra();
        persistSettings();
      });
    };
    bindRange("rngCardRadius", "card_radius", Number);
    bindRange("rngCardGap", "card_gap", Number);
    bindRange("rngCardPadding", "card_padding", Number);
    bindRange("rngContentPadding", "content_padding", Number);
    bindRange("rngFontSize", "font_size", Number);
    bindRange("rngLineHeight", "line_height", parseFloat);
    bindRange("rngOpacity", "opacity", (v) => Number(v) / 100, applyCurrentWindowOpacity);
    bindRange("rngPureOpacity", "pure_opacity", (v) => Number(v) / 100, applyCurrentWindowOpacity);

    const bindCheck = (id, key, { rerender = false, onExtra = null } = {}) => {
      $(id).addEventListener("change", (e) => {
        state.cfg[key] = Boolean(e.target.checked);
        applyThemeAndStyles();
        if (rerender) renderAllThoughts();
        if (onExtra) onExtra();
        persistSettings();
      });
    };
    bindCheck("chkAmbientGlow", "ambient_glow");
    bindCheck("chkAnimations", "animations");
    bindCheck("chkShowTime", "show_time", { rerender: true });
    bindCheck("chkShowStep", "show_step", { rerender: true });
    bindCheck("chkShowModel", "show_model", { rerender: true });
    bindCheck("chkShowTokens", "show_tokens", { rerender: true });
    bindCheck("chkShowTools", "show_tools", { rerender: true });
    bindCheck("chkShowUsers", "show_users", { rerender: true });
    bindCheck("chkHighlightLatest", "highlight_latest");
    bindCheck("chkNewestFirst", "newest_first", { rerender: true });
    bindCheck("chkTopmost", "topmost", {
      onExtra: () => api && api.set_topmost(state.cfg.topmost),
    });
    bindCheck("chkAutoFollow", "auto_follow", {
      onExtra: () => {
        if (state.cfg.auto_follow) state.cfg.selected_conv_id = null;
        pollNow();
      },
    });
    bindCheck("chkAutoScroll", "auto_scroll", {
      onExtra: () => {
        if (state.cfg.auto_scroll) scrollThoughtsToEdge();
      },
    });
    bindCheck("chkHideRetryErrors", "hide_retry_errors", { rerender: true });
    bindCheck("chkPureShowTime", "pure_show_time");
    bindCheck("chkPureShowDividers", "pure_show_dividers");
    bindCheck("chkPureShowBorder", "pure_show_border");

    $("selPureMax").addEventListener("change", (e) => {
      state.cfg.pure_max_thoughts = Number(e.target.value);
      renderAllThoughts();
      persistSettings();
    });
    $("selPollInterval").addEventListener("change", (e) => {
      state.cfg.poll_interval_ms = Number(e.target.value);
      restartPollingTimer();
      persistSettings();
    });

    $("btnApplyCss").addEventListener("click", () => {
      state.cfg.custom_css = $("txtCustomCss").value;
      applyThemeAndStyles();
      persistSettings();
      showToast(tr("toastCssApplied"));
    });
    $("btnClearCss").addEventListener("click", () => {
      $("txtCustomCss").value = "";
      state.cfg.custom_css = "";
      applyThemeAndStyles();
      persistSettings();
    });
    $("btnResetSettings").addEventListener("click", () => {
      const keepPure = state.cfg.pure_mode;
      state.cfg = { ...DEFAULTS, pure_mode: keepPure };
      applyThemeAndStyles();
      applyLanguage();
      applyCurrentWindowOpacity();
      if (api) api.set_topmost(state.cfg.topmost);
      restartPollingTimer();
      persistSettings();
      showToast(tr("toastResetDone"));
    });
  }

  // ---------------- Native & Cross-Platform Drag & Resize ----------------
  let fallbackAction = null;

  async function beginFallbackAction(mode, sx, sy) {
    if (!api) return;
    const rect = await api.get_window_rect();
    fallbackAction = { mode, sx, sy, rect, raf: false };
  }

  function updateFallbackAction(e) {
    if (!fallbackAction || !api) return;
    if ((e.buttons & 1) === 0) {
      fallbackAction = null;
      return;
    }
    const dx = e.screenX - fallbackAction.sx;
    const dy = e.screenY - fallbackAction.sy;
    const { mode, rect } = fallbackAction;
    if (fallbackAction.raf) return;
    fallbackAction.raf = true;
    requestAnimationFrame(() => {
      if (!fallbackAction) return;
      fallbackAction.raf = false;
      if (mode === "move") {
        api.move_window(rect.x + dx, rect.y + dy);
        return;
      }
      let nx = rect.x;
      let ny = rect.y;
      let nw = rect.width;
      let nh = rect.height;
      if (mode.includes("right")) nw = Math.max(300, rect.width + dx);
      if (mode.includes("bottom")) nh = Math.max(160, rect.height + dy);
      if (mode.includes("left")) {
        nw = Math.max(300, rect.width - dx);
        nx = rect.x + (rect.width - nw);
      }
      if (mode.includes("top")) {
        nh = Math.max(160, rect.height - dy);
        ny = rect.y + (rect.height - nh);
      }
      api.resize_window(nw, nh, nx, ny);
    });
  }

  function attachThresholdDrag(el, { onDoubleClick } = {}) {
    let down = false;
    let sx = 0;
    let sy = 0;
    el.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest("button, select, input, a")) return;
      down = true;
      sx = e.screenX;
      sy = e.screenY;
    });
    window.addEventListener("mousemove", (e) => {
      if (!down) return;
      if ((e.buttons & 1) === 0) { down = false; return; }
      if (Math.hypot(e.screenX - sx, e.screenY - sy) >= 4) {
        down = false;
        if (!api) return;
        if (state.nativeDrag) api.start_drag("move");
        else beginFallbackAction("move", sx, sy);
      }
    });
    window.addEventListener("mouseup", () => { down = false; });
    if (onDoubleClick) {
      el.addEventListener("dblclick", (e) => {
        if (!e.target.closest("button, select, input, a")) onDoubleClick(e);
      });
    }
  }

  function setupWindowInteractions() {
    window.addEventListener("mousemove", updateFallbackAction);
    window.addEventListener("mouseup", () => { fallbackAction = null; });

    document.querySelectorAll(".resize-edge").forEach((edgeEl) => {
      edgeEl.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || !api) return;
        e.preventDefault();
        if (state.nativeDrag) api.start_drag(edgeEl.dataset.edge);
        else beginFallbackAction(edgeEl.dataset.edge, e.screenX, e.screenY);
      });
    });

    attachThresholdDrag(els.titleDrag, {
      onDoubleClick: () => api && api.toggle_maximize(),
    });

    let pureDown = false;
    let px = 0;
    let py = 0;
    els.thoughtsScroll.addEventListener("mousedown", (e) => {
      if (!state.cfg.pure_mode || e.button !== 0) return;
      pureDown = true;
      px = e.screenX;
      py = e.screenY;
    });
    window.addEventListener("mousemove", (e) => {
      if (!pureDown || !state.cfg.pure_mode) return;
      if ((e.buttons & 1) === 0) { pureDown = false; return; }
      if (Math.hypot(e.screenX - px, e.screenY - py) >= 4) {
        pureDown = false;
        if (!api) return;
        if (state.nativeDrag) api.start_drag("move");
        else beginFallbackAction("move", px, py);
      }
    });
    window.addEventListener("mouseup", () => { pureDown = false; });
    els.thoughtsScroll.addEventListener("dblclick", () => {
      if (state.cfg.pure_mode) togglePureMode();
    });
  }

  function hideContextMenu() { els.contextMenu.classList.add("hidden"); }

  function showContextMenu(x, y) {
    els.contextMenu.classList.remove("hidden");
    const rect = els.contextMenu.getBoundingClientRect();
    const maxX = Math.max(6, window.innerWidth - rect.width - 8);
    const maxY = Math.max(6, window.innerHeight - rect.height - 8);
    els.contextMenu.style.left = `${Math.min(x, maxX)}px`;
    els.contextMenu.style.top = `${Math.min(y, maxY)}px`;
  }

  function bindUIEvents() {
    els.btnPin.addEventListener("click", togglePin);
    els.btnSettings.addEventListener("click", openSettings);
    els.btnCloseSettings.addEventListener("click", closeSettings);
    els.settingsBackdrop.addEventListener("click", (e) => {
      if (e.target === els.settingsBackdrop) closeSettings();
    });

    els.btnPureMode.addEventListener("click", togglePureMode);
    els.btnMin.addEventListener("click", () => api && api.minimize_window());
    els.btnMax.addEventListener("click", () => api && api.toggle_maximize());
    els.btnClose.addEventListener("click", () => api && api.close_window());

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cfg.view_mode = btn.dataset.view;
        applyThemeAndStyles();
        persistSettings();
      });
    });

    els.chatSelect.addEventListener("change", async () => {
      const val = els.chatSelect.value;
      if (val === "__AUTO__") {
        state.cfg.auto_follow = true;
        state.cfg.selected_conv_id = null;
      } else {
        state.cfg.auto_follow = false;
        state.cfg.selected_conv_id = val;
      }
      syncSettingsControls();
      persistSettings();
      await pollNow();
    });

    els.btnAutoScroll.addEventListener("click", () => {
      state.cfg.auto_scroll = !state.cfg.auto_scroll;
      applyThemeAndStyles();
      if (state.cfg.auto_scroll) scrollThoughtsToEdge();
      persistSettings();
    });

    els.scrollBottomBtn.addEventListener("click", () => {
      state.cfg.auto_scroll = true;
      applyThemeAndStyles();
      scrollThoughtsToEdge();
      persistSettings();
    });

    els.thoughtsScroll.addEventListener("scroll", () => {
      const el = els.thoughtsScroll;
      const atEdge = state.cfg.newest_first
        ? el.scrollTop < 28
        : el.scrollHeight - el.scrollTop - el.clientHeight < 32;
      if (!atEdge && state.cfg.auto_scroll) {
        els.scrollBottomBtn.classList.remove("hidden");
      } else if (atEdge) {
        els.scrollBottomBtn.classList.add("hidden");
      }
    });

    els.btnCopyLast.addEventListener("click", () => {
      if (!state.lastThoughtText) return;
      copyText(state.lastThoughtText);
      showToast(tr("toastThoughtCopied"));
    });

    document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.logFilter = chip.dataset.filter;
        document.querySelectorAll(".filter-chip").forEach((c) => {
          c.classList.toggle("active", c.dataset.filter === state.logFilter);
        });
        renderAllLogs();
      });
    });

    els.logSearch.addEventListener("input", () => {
      state.logQuery = els.logSearch.value.trim();
      renderAllLogs();
    });

    els.btnOpenLogFile.addEventListener("click", () => api && api.open_log_file());
    els.btnCopyLogs.addEventListener("click", () => {
      const text = state.logs.filter(logMatches).map((l) => `${l.timestamp} [${l.level}] ${l.message}`).join("\n");
      copyText(text);
      showToast(tr("toastLogsCopied"));
    });
    els.btnClearLogs.addEventListener("click", async () => {
      state.logs = [];
      renderAllLogs();
      if (api) await api.clear_logs();
      updateStats(state.activeConv);
    });

    window.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      showContextMenu(e.clientX, e.clientY);
    });
    window.addEventListener("mousedown", (e) => {
      if (!e.target.closest("#contextMenu")) hideContextMenu();
    });
    els.contextMenu.querySelectorAll(".ctx-item").forEach((item) => {
      item.addEventListener("click", () => {
        hideContextMenu();
        const act = item.dataset.action;
        if (act === "toggle-pure") togglePureMode();
        else if (act === "open-settings") openSettings();
        else if (act === "toggle-pin") togglePin();
        else if (act === "font-up") {
          state.cfg.font_size = Math.min(24, Number(state.cfg.font_size) + 1);
          applyThemeAndStyles();
          persistSettings();
        }
        else if (act === "font-down") {
          state.cfg.font_size = Math.max(10, Number(state.cfg.font_size) - 1);
          applyThemeAndStyles();
          persistSettings();
        }
        else if (act === "copy-last") {
          copyText(state.lastThoughtText);
          showToast(tr("toastThoughtCopied"));
        }
        else if (act === "open-log") api && api.open_log_file();
        else if (act === "close") api && api.close_window();
      });
    });
    els.contextMenu.querySelectorAll(".ctx-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        hideContextMenu();
        const val = parseFloat(chip.dataset.opacity);
        if (state.cfg.pure_mode) state.cfg.pure_opacity = val;
        else state.cfg.opacity = val;
        applyThemeAndStyles();
        applyCurrentWindowOpacity();
        persistSettings();
      });
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "F2" || (e.ctrlKey && e.key.toLowerCase() === "m")) {
        e.preventDefault();
        togglePureMode();
      } else if (e.ctrlKey && e.key === ",") {
        e.preventDefault();
        if (els.settingsBackdrop.classList.contains("hidden")) openSettings();
        else closeSettings();
      } else if (e.key === "Escape") {
        if (!els.contextMenu.classList.contains("hidden")) hideContextMenu();
        else if (!els.settingsBackdrop.classList.contains("hidden")) closeSettings();
        else if (state.cfg.pure_mode) togglePureMode();
      } else if (e.ctrlKey && (e.key === "=" || e.key === "+")) {
        e.preventDefault();
        state.cfg.font_size = Math.min(24, Number(state.cfg.font_size) + 1);
        applyThemeAndStyles();
        persistSettings();
      } else if (e.ctrlKey && e.key === "-") {
        e.preventDefault();
        state.cfg.font_size = Math.max(10, Number(state.cfg.font_size) - 1);
        applyThemeAndStyles();
        persistSettings();
      }
    });
  }

  async function pollNow() {
    if (!api) return;
    try {
      const res = await api.poll();
      if (!res) return;
      state.activeConv = res.active || null;
      renderConversations(res.conversations || [], state.activeConv ? state.activeConv.id : null);
      if (res.reset) {
        state.events = res.events || [];
        renderAllThoughts();
      } else if (res.events && res.events.length) {
        handleNewEvents(res.events);
      }
      if (res.logs && res.logs.length) appendNewLogs(res.logs);
      updateStats(state.activeConv);
    } catch (err) {
      console.error("Poll error:", err);
    }
  }

  async function initApp() {
    api = window.pywebview.api;
    const init = await api.get_initial_state();
    state.nativeDrag = init.native_drag !== false;
    state.cfg = { ...DEFAULTS, ...(init.settings || {}) };
    state.events = init.events || [];
    state.logs = init.logs || [];
    state.activeConv = init.active || null;

    applyThemeAndStyles();
    applyLanguage();
    applyCurrentWindowOpacity();
    renderConversations(init.conversations || [], state.activeConv ? state.activeConv.id : null);
    renderAllThoughts();
    renderAllLogs();
    updateStats(state.activeConv);
    restartPollingTimer();
  }

  buildSettingsDynamicControls();
  setupWindowInteractions();
  bindUIEvents();

  if (window.pywebview && window.pywebview.api) {
    initApp();
  } else {
    window.addEventListener("pywebviewready", initApp);
  }
})();
