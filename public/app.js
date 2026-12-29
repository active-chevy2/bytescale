(() => {
  "use strict";

  const KILO = 1000n;
  const KIBI = 1024n;
  const BYTE = 8n;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const THEME_STORAGE_KEY = "bytescale-theme";
  const THEME_COLORS = {
    light: "#fafafa",
    dark: "#0b0b0c"
  };
  const THEME_LABELS = {
    auto: "Auto",
    light: "Light",
    dark: "Dark"
  };

  const UNITS = [
    // Base units
    { id: "b",   name: "Bit",      group: "base",         bits: 1n },
    { id: "B",   name: "Byte",     group: "base",         bits: BYTE },

    // Decimal Bytes (SI: 1,000^n)
    { id: "KB",  name: "Kilobyte", group: "decimalBytes", bits: BYTE * KILO ** 1n },
    { id: "MB",  name: "Megabyte", group: "decimalBytes", bits: BYTE * KILO ** 2n },
    { id: "GB",  name: "Gigabyte", group: "decimalBytes", bits: BYTE * KILO ** 3n },
    { id: "TB",  name: "Terabyte", group: "decimalBytes", bits: BYTE * KILO ** 4n },
    { id: "PB",  name: "Petabyte", group: "decimalBytes", bits: BYTE * KILO ** 5n },

    // Binary Bytes (IEC: 1,024^n)
    { id: "KiB", name: "Kibibyte", group: "binaryBytes",  bits: BYTE * KIBI ** 1n },
    { id: "MiB", name: "Mebibyte", group: "binaryBytes",  bits: BYTE * KIBI ** 2n },
    { id: "GiB", name: "Gibibyte", group: "binaryBytes",  bits: BYTE * KIBI ** 3n },
    { id: "TiB", name: "Tebibyte", group: "binaryBytes",  bits: BYTE * KIBI ** 4n },
    { id: "PiB", name: "Pebibyte", group: "binaryBytes",  bits: BYTE * KIBI ** 5n },

    // Decimal Bits (SI: 1,000^n)
    { id: "Kb",  name: "Kilobit",  group: "decimalBits",  bits: KILO ** 1n },
    { id: "Mb",  name: "Megabit",  group: "decimalBits",  bits: KILO ** 2n },
    { id: "Gb",  name: "Gigabit",  group: "decimalBits",  bits: KILO ** 3n },
    { id: "Tb",  name: "Terabit",  group: "decimalBits",  bits: KILO ** 4n },
    { id: "Pb",  name: "Petabit",  group: "decimalBits",  bits: KILO ** 5n },

    // Binary Bits (IEC: 1,024^n)
    { id: "Kib", name: "Kibibit",  group: "binaryBits",   bits: KIBI ** 1n },
    { id: "Mib", name: "Mebibit",  group: "binaryBits",   bits: KIBI ** 2n },
    { id: "Gib", name: "Gibibit",  group: "binaryBits",   bits: KIBI ** 3n },
    { id: "Tib", name: "Tebibit",  group: "binaryBits",   bits: KIBI ** 4n },
    { id: "Pib", name: "Pebibit",  group: "binaryBits",   bits: KIBI ** 5n }
  ];

  const UNIT_MAP = new Map(UNITS.map((u) => [u.id, u]));

  const GROUPS = [
    { id: "decimalBytes", title: "Decimal Bytes", meta: "SI · 1,000ⁿ" },
    { id: "binaryBytes",  title: "Binary Bytes",  meta: "IEC · 1,024ⁿ" },
    { id: "decimalBits",  title: "Decimal Bits",  meta: "SI · 1,000ⁿ" },
    { id: "binaryBits",   title: "Binary Bits",   meta: "IEC · 1,024ⁿ" }
  ];

  const SELECT_GROUPS = [
    { id: "base",         label: "Base" },
    { id: "decimalBytes", label: "Decimal Bytes (1,000ⁿ)" },
    { id: "binaryBytes",  label: "Binary Bytes (1,024ⁿ)" },
    { id: "decimalBits",  label: "Decimal Bits (1,000ⁿ)" },
    { id: "binaryBits",   label: "Binary Bits (1,024ⁿ)" }
  ];

  const PRESETS = [
    { label: "100 Mb",  tip: "100 Mbps broadband speed", value: "100", unit: "Mb" },
    { label: "1 TB",    tip: "1 TB drive (decimal)",     value: "1",   unit: "TB" },
    { label: "16 GiB",  tip: "16 GiB memory",            value: "16",  unit: "GiB" },
    { label: "4.7 GB",  tip: "4.7 GB DVD",               value: "4.7", unit: "GB" },
    { label: "1 Gb",    tip: "1 Gbps fibre link",        value: "1",   unit: "Gb" },
    { label: "512 GiB", tip: "512 GiB SSD",              value: "512", unit: "GiB" }
  ];

  const STATUS_MESSAGES = {
    empty: "Enter a value.",
    negative: "Enter 0 or a positive number.",
    overflow: "Value exceeds limit (64 digits, exponent ±1000).",
    invalid: "Invalid format. Use digits, decimals, or scientific notation (e.g. 1e6)."
  };

  function isFinePointer() {
    return Boolean(window.matchMedia && window.matchMedia("(pointer: fine)").matches);
  }

  function validThemeMode(value) {
    return value === "light" || value === "dark" ? value : "auto";
  }

  function readStoredThemeMode() {
    try {
      return validThemeMode(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return "auto";
    }
  }

  function saveThemeMode(mode) {
    try {
      if (mode === "auto") {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, mode);
      }
    } catch {
      // Ignore storage write errors (private browsing / restricted origins)
    }
  }

  // Exact non-negative decimal/scientific parser returning BigInt rational num/den
  function parseToRational(raw) {
    const cleaned = raw.trim().replace(/,/g, "").replace(/\s+/g, "");
    if (!cleaned) return { status: "empty" };
    if (cleaned.startsWith("-")) return { status: "negative" };

    const match = cleaned.match(/^\+?(\d+(?:\.\d*)?|\.\d+)(?:[eE]([+-]?\d+))?$/);
    if (!match) return { status: "invalid" };

    let mantissa = match[1];
    const exp = match[2] ? parseInt(match[2], 10) : 0;

    if (!Number.isFinite(exp) || Math.abs(exp) > 1000) {
      return { status: "overflow" };
    }

    let fracDigits = 0;
    if (mantissa.includes(".")) {
      const parts = mantissa.split(".");
      fracDigits = parts[1].length;
      mantissa = parts[0] + parts[1];
    }

    mantissa = mantissa.replace(/^0+/, "") || "0";
    if (mantissa.length > 64) {
      return { status: "overflow" };
    }
    if (mantissa === "0") {
      return { status: "ok", num: 0n, den: 1n };
    }

    const totalExp = exp - fracDigits;
    if (Math.abs(totalExp) > 1000) {
      return { status: "overflow" };
    }

    let num = BigInt(mantissa);
    let den = 1n;

    if (totalExp >= 0) {
      num *= 10n ** BigInt(totalExp);
    } else {
      den = 10n ** BigInt(-totalExp);
    }

    return { status: "ok", num, den };
  }

  // Format positive BigInt rational num/den cleanly
  function formatRational(num, den) {
    if (num === 0n) {
      return { display: "0", copyValue: "0" };
    }

    const q = num / den;
    let mag = 0;

    if (q >= 1n) {
      mag = q.toString().length - 1;
    } else {
      let scaled = num;
      let k = 0;
      const diff = den.toString().length - num.toString().length;
      if (diff > 1) {
        k = diff - 1;
        scaled = num * (10n ** BigInt(k));
      }
      while (scaled < den) {
        scaled *= 10n;
        k += 1;
      }
      mag = -k;
    }

    function divideRounded(n, d, dp) {
      if (dp >= 0) {
        const scaledNum = n * (10n ** BigInt(dp));
        const rem = scaledNum % d;
        let res = scaledNum / d;
        if (rem * 2n >= d) res += 1n;
        return res;
      }
      const scaledDen = d * (10n ** BigInt(-dp));
      const rem = n % scaledDen;
      let res = n / scaledDen;
      if (rem * 2n >= scaledDen) res += 1n;
      return res;
    }

    function trimZeros(str) {
      return str.replace(/0+$/, "");
    }

    function addCommas(intStr) {
      return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    function formatScientific(n, d, magnitude, sigDigits) {
      const dp = sigDigits - 1 - magnitude;
      let scaled = divideRounded(n, d, dp);
      let exp = magnitude;
      const threshold = 10n ** BigInt(sigDigits);
      if (scaled >= threshold) {
        scaled /= 10n;
        exp += 1;
      }
      const digits = scaled.toString();
      const intPart = digits[0];
      const fracPart = trimZeros(digits.slice(1));
      const mantissa = fracPart ? `${intPart}.${fracPart}` : intPart;
      return `${mantissa}e${exp >= 0 ? "+" : ""}${exp}`;
    }

    function formatFixed(n, d, maxDecimals) {
      const scaled = divideRounded(n, d, maxDecimals);
      const factor = 10n ** BigInt(maxDecimals);
      const intPart = scaled / factor;
      const fracRaw = (scaled % factor).toString().padStart(maxDecimals, "0");
      const fracPart = trimZeros(fracRaw);
      return {
        plain: fracPart ? `${intPart.toString()}.${fracPart}` : intPart.toString(),
        formatted: fracPart
          ? `${addCommas(intPart.toString())}.${fracPart}`
          : addCommas(intPart.toString())
      };
    }

    // High-precision raw copy string (no commas)
    let copyValue;
    if (mag >= 15 || mag <= -7) {
      copyValue = formatScientific(num, den, mag, 10);
    } else {
      const copyDecimals = mag >= 0 ? 8 : Math.min(12, Math.abs(mag) + 7);
      copyValue = formatFixed(num, den, copyDecimals).plain;
    }

    // Scientific notation only for extreme values
    if (mag >= 15) {
      return { display: formatScientific(num, den, mag, 6), copyValue };
    }
    if (mag <= -7) {
      return { display: formatScientific(num, den, mag, 5), copyValue };
    }

    let displayDecimals;
    if (mag >= 6) displayDecimals = 2;
    else if (mag >= 3) displayDecimals = 4;
    else if (mag >= 0) displayDecimals = 6;
    else displayDecimals = Math.min(10, Math.abs(mag) + 4);

    const fixed = formatFixed(num, den, displayDecimals);
    if (fixed.plain.split(".")[0].length - 1 >= 15) {
      return { display: formatScientific(num, den, mag + 1, 6), copyValue };
    }

    return { display: fixed.formatted, copyValue };
  }

  // Clipboard helper with CSS-class fallback for HTTP/LAN/file:// origins
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.className = "clipboard-proxy";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    if (!ok) {
      throw new Error("Copy command failed");
    }
  }

  function createSvg(className, strokeWidth, children) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", strokeWidth);
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", className);

    children.forEach(([tag, attrs]) => {
      const el = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([key, val]) => {
        el.setAttribute(key, val);
      });
      svg.appendChild(el);
    });

    return svg;
  }

  function createCopyButton(unitId) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.setAttribute("aria-label", `Copy ${unitId} value`);
    btn.title = `Copy raw ${unitId} value (no commas)`;

    const tooltip = document.createElement("span");
    tooltip.className = "copy-tooltip";
    tooltip.setAttribute("aria-hidden", "true");
    tooltip.textContent = "Copied";

    const copyIcon = createSvg("icon-copy", "1.8", [
      ["rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }],
      ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }]
    ]);

    const checkIcon = createSvg("icon-check", "2.4", [
      ["polyline", { points: "20 6 9 17 4 12" }]
    ]);

    btn.append(tooltip, copyIcon, checkIcon);
    return btn;
  }

  // DOM References
  const themeWrap = document.getElementById("themeWrap");
  const themeBtn = document.getElementById("themeBtn");
  const themeMenu = document.getElementById("themeMenu");
  const themeAutoHint = document.getElementById("themeAutoHint");
  const themeColorMeta =
    document.getElementById("themeColorMeta") ||
    document.querySelector('meta[name="theme-color"]');
  const themeOptions = themeMenu
    ? Array.from(themeMenu.querySelectorAll("[data-theme-choice]"))
    : [];

  const helpWrap = document.getElementById("helpWrap");
  const helpBtn = document.getElementById("helpBtn");
  const helpPopover = document.getElementById("helpPopover");
  const valueInput = document.getElementById("valueInput");
  const unitSelect = document.getElementById("unitSelect");
  const clearBtn = document.getElementById("clearBtn");
  const presetsBar = document.getElementById("presetsBar");
  const statusMessage = document.getElementById("statusMessage");
  const baseUnitsContainer = document.getElementById("baseUnitsContainer");
  const cardsGrid = document.getElementById("cardsGrid");
  const guideEl = document.getElementById("guide");
  const liveRegion = document.getElementById("liveRegion");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Hybrid Auto / Manual Theme Controller (fallback default: light)
  const themeMediaQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  let currentThemeMode = "auto";

  function getSystemTheme() {
    try {
      if (themeMediaQuery && themeMediaQuery.matches) {
        return "dark";
      }
    } catch {
      // Fall back to light theme
    }
    return "light";
  }

  function applyTheme(mode, shouldSave, shouldAnnounce) {
    const normalized = validThemeMode(mode);
    const systemTheme = getSystemTheme();
    const effective = normalized === "auto" ? systemTheme : normalized;

    currentThemeMode = normalized;
    if (shouldSave) {
      saveThemeMode(normalized);
    }

    const root = document.documentElement;
    root.dataset.themeMode = normalized;
    root.dataset.theme = effective;

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", THEME_COLORS[effective]);
    }

    const label =
      normalized === "auto"
        ? `Theme: Auto (${THEME_LABELS[effective]})`
        : `Theme: ${THEME_LABELS[normalized]}`;

    if (themeBtn) {
      themeBtn.setAttribute("aria-label", label);
      themeBtn.title = label;
    }

    if (themeAutoHint) {
      themeAutoHint.textContent = THEME_LABELS[systemTheme];
    }

    themeOptions.forEach((option) => {
      const isSelected = option.dataset.themeChoice === normalized;
      option.setAttribute("aria-checked", String(isSelected));
    });

    if (shouldAnnounce && liveRegion) {
      liveRegion.textContent =
        normalized === "auto"
          ? `Theme set to Auto (${THEME_LABELS[effective]})`
          : `Theme set to ${THEME_LABELS[normalized]}`;
    }
  }

  function setThemeMenuOpen(isOpen) {
    if (!themeBtn || !themeMenu) return;
    if (isOpen) {
      setHelpOpen(false);
    }
    themeBtn.setAttribute("aria-expanded", String(isOpen));
    themeMenu.hidden = !isOpen;
  }

  function setHelpOpen(isOpen) {
    if (!helpBtn || !helpPopover) return;
    if (isOpen && themeBtn && themeMenu) {
      themeBtn.setAttribute("aria-expanded", "false");
      themeMenu.hidden = true;
    }
    helpBtn.setAttribute("aria-expanded", String(isOpen));
    helpPopover.hidden = !isOpen;
  }

  function focusThemeOption(index) {
    if (!themeOptions.length) return;
    const bounded = (index + themeOptions.length) % themeOptions.length;
    themeOptions[bounded].focus();
  }

  if (themeBtn && themeMenu && themeWrap) {
    themeBtn.addEventListener("click", () => {
      const isOpen = themeBtn.getAttribute("aria-expanded") === "true";
      setThemeMenuOpen(!isOpen);
    });

    themeBtn.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      setThemeMenuOpen(true);
      if (event.key === "ArrowUp") {
        focusThemeOption(themeOptions.length - 1);
      } else {
        const checkedIndex = themeOptions.findIndex(
          (opt) => opt.getAttribute("aria-checked") === "true"
        );
        focusThemeOption(checkedIndex >= 0 ? checkedIndex : 0);
      }
    });

    themeMenu.addEventListener("keydown", (event) => {
      const currentIndex = themeOptions.indexOf(document.activeElement);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        focusThemeOption(currentIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        focusThemeOption(currentIndex - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        focusThemeOption(0);
      } else if (event.key === "End") {
        event.preventDefault();
        focusThemeOption(themeOptions.length - 1);
      } else if (event.key === "Tab") {
        setThemeMenuOpen(false);
      }
    });

    themeOptions.forEach((option) => {
      option.addEventListener("click", () => {
        const choice = option.dataset.themeChoice;
        applyTheme(choice, true, true);
        setThemeMenuOpen(false);
        themeBtn.focus();
      });
    });
  }

  if (helpBtn && helpPopover && helpWrap) {
    helpBtn.addEventListener("click", () => {
      const isOpen = helpBtn.getAttribute("aria-expanded") === "true";
      setHelpOpen(!isOpen);
    });
  }

  document.addEventListener("click", (event) => {
    if (themeMenu && !themeMenu.hidden && themeWrap && !themeWrap.contains(event.target)) {
      setThemeMenuOpen(false);
    }
    if (helpPopover && !helpPopover.hidden && helpWrap && !helpWrap.contains(event.target)) {
      setHelpOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (themeMenu && !themeMenu.hidden) {
      setThemeMenuOpen(false);
      themeBtn.focus();
      return;
    }
    if (helpPopover && !helpPopover.hidden) {
      setHelpOpen(false);
      helpBtn.focus();
    }
  });

  function handleSystemThemeChange() {
    if (themeAutoHint) {
      themeAutoHint.textContent = THEME_LABELS[getSystemTheme()];
    }
    if (currentThemeMode === "auto") {
      applyTheme("auto", false, false);
    }
  }

  if (themeMediaQuery) {
    if (typeof themeMediaQuery.addEventListener === "function") {
      themeMediaQuery.addEventListener("change", handleSystemThemeChange);
    } else if (typeof themeMediaQuery.addListener === "function") {
      themeMediaQuery.addListener(handleSystemThemeChange);
    }
  }

  window.addEventListener("storage", (event) => {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
    applyTheme(readStoredThemeMode(), false, false);
  });

  applyTheme(readStoredThemeMode(), false, false);

  // Open reference disclosure when clicking Guide nav link
  document.querySelectorAll("a[data-open-guide='true']").forEach((link) => {
    link.addEventListener("click", () => {
      if (guideEl) {
        guideEl.open = true;
      }
    });
  });

  const rowRefs = new Map();
  const presetButtons = [];
  const copyTimers = new WeakMap();

  // Populate grouped unit select
  SELECT_GROUPS.forEach((group) => {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group.label;
    UNITS.filter((u) => u.group === group.id).forEach((unit) => {
      const opt = document.createElement("option");
      opt.value = unit.id;
      opt.textContent = `${unit.id} — ${unit.name}`;
      optgroup.appendChild(opt);
    });
    unitSelect.appendChild(optgroup);
  });
  unitSelect.value = "MB";

  // Build compact preset buttons
  PRESETS.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-btn";
    btn.textContent = preset.label;
    btn.title = preset.tip;
    btn.setAttribute("aria-label", `${preset.label} (${preset.tip})`);
    btn.setAttribute("aria-pressed", "false");

    btn.addEventListener("click", () => {
      valueInput.value = preset.value;
      unitSelect.value = preset.unit;
      update();
      if (isFinePointer()) {
        valueInput.focus();
      }
    });

    presetsBar.appendChild(btn);
    presetButtons.push({ btn, preset });
  });

  function buildUnitRow(unit) {
    const row = document.createElement("div");
    row.className = "unit-row";

    const labelBtn = document.createElement("button");
    labelBtn.type = "button";
    labelBtn.className = "unit-btn";
    labelBtn.title = `Set ${unit.id} (${unit.name}) as input unit`;

    const idSpan = document.createElement("span");
    idSpan.className = "unit-id";
    idSpan.textContent = unit.id;

    const nameSpan = document.createElement("span");
    nameSpan.className = "unit-name";
    nameSpan.textContent = unit.name;

    labelBtn.append(idSpan, nameSpan);
    labelBtn.addEventListener("click", () => {
      if (unitSelect.value !== unit.id) {
        unitSelect.value = unit.id;
        update();
      }
      if (isFinePointer()) {
        valueInput.focus();
      }
    });

    const valEl = document.createElement("span");
    valEl.className = "result-value";
    valEl.textContent = "—";

    const copyBtn = createCopyButton(unit.id);
    copyBtn.addEventListener("click", async () => {
      const textToCopy = copyBtn.dataset.copy;
      if (!textToCopy || copyBtn.disabled) return;
      try {
        await copyText(textToCopy);
        copyBtn.classList.add("copied");
        liveRegion.textContent = `Copied ${textToCopy} ${unit.id}`;
        if (copyTimers.has(copyBtn)) {
          clearTimeout(copyTimers.get(copyBtn));
        }
        const timer = setTimeout(() => {
          copyBtn.classList.remove("copied");
        }, 1400);
        copyTimers.set(copyBtn, timer);
      } catch {
        liveRegion.textContent = "Unable to copy to clipboard";
      }
    });

    row.append(labelBtn, valEl, copyBtn);
    rowRefs.set(unit.id, { rowEl: row, labelBtn, valEl, copyBtn });
    return row;
  }

  // Build Base units (b, B)
  UNITS.filter((u) => u.group === "base").forEach((unit) => {
    baseUnitsContainer.appendChild(buildUnitRow(unit));
  });

  // Build grouped results grid
  GROUPS.forEach((group) => {
    const section = document.createElement("section");
    section.id = `group-${group.id}`;
    section.className = "unit-group";
    section.setAttribute("aria-labelledby", `heading-${group.id}`);

    const header = document.createElement("div");
    header.className = "group-header";

    const title = document.createElement("h2");
    title.id = `heading-${group.id}`;
    title.className = "group-title";
    title.textContent = group.title;

    const meta = document.createElement("span");
    meta.className = "group-meta";
    meta.textContent = group.meta;

    header.append(title, meta);

    const list = document.createElement("div");
    list.className = "unit-list";
    UNITS.filter((u) => u.group === group.id).forEach((unit) => {
      list.appendChild(buildUnitRow(unit));
    });

    section.append(header, list);
    cardsGrid.appendChild(section);
  });

  function highlightActivePreset(rawVal, unitId) {
    const trimmed = rawVal.trim().replace(/,/g, "");
    presetButtons.forEach(({ btn, preset }) => {
      const isActive = trimmed === preset.value && unitId === preset.unit;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function setEmptyOutputs() {
    UNITS.forEach((unit) => {
      const ref = rowRefs.get(unit.id);
      ref.valEl.textContent = "—";
      ref.valEl.title = "";
      ref.copyBtn.dataset.copy = "";
      ref.copyBtn.disabled = true;
    });
  }

  function update() {
    const raw = valueInput.value;
    const fromUnitId = unitSelect.value;
    const fromUnit = UNIT_MAP.get(fromUnitId);

    clearBtn.disabled = raw.length === 0;
    highlightActivePreset(raw, fromUnitId);

    UNITS.forEach((unit) => {
      const ref = rowRefs.get(unit.id);
      const isActive = unit.id === fromUnitId;
      ref.rowEl.classList.toggle("is-active", isActive);
      if (isActive) {
        ref.labelBtn.setAttribute("aria-current", "true");
      } else {
        ref.labelBtn.removeAttribute("aria-current");
      }
    });

    const parsed = parseToRational(raw);
    if (parsed.status !== "ok") {
      setEmptyOutputs();
      statusMessage.dataset.state = parsed.status;
      statusMessage.textContent = STATUS_MESSAGES[parsed.status] || STATUS_MESSAGES.invalid;
      statusMessage.hidden = false;
      return;
    }

    statusMessage.hidden = true;
    statusMessage.textContent = "";
    delete statusMessage.dataset.state;

    // Convert input to exact base unit: bits
    const totalBitsNum = parsed.num * fromUnit.bits;
    const totalBitsDen = parsed.den;

    UNITS.forEach((targetUnit) => {
      const ref = rowRefs.get(targetUnit.id);
      const result = formatRational(totalBitsNum, totalBitsDen * targetUnit.bits);
      ref.valEl.textContent = result.display;
      ref.valEl.title = `${result.copyValue} ${targetUnit.id}`;
      ref.copyBtn.dataset.copy = result.copyValue;
      ref.copyBtn.disabled = false;
    });
  }

  // Event listeners
  valueInput.addEventListener("input", update);
  unitSelect.addEventListener("change", update);
  clearBtn.addEventListener("click", () => {
    valueInput.value = "";
    update();
    valueInput.focus();
  });

  // Press "/" outside form inputs to focus value field
  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    event.preventDefault();
    valueInput.focus();
    valueInput.select();
  });

  // Initial render (100 MB)
  update();
})();
