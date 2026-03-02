(function () {
  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const value = clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean;
    const num = parseInt(value, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  }

  function setVar(name, value) {
    document.documentElement.style.setProperty(name, value);
  }

  function applyBootstrapColorTokens(theme) {
    const primaryRgb = hexToRgb(theme.primary);
    const secondaryRgb = hexToRgb(theme.secondary);

    setVar("--tenant-primary", theme.primary);
    setVar("--tenant-secondary", theme.secondary);
    setVar("--tenant-accent", theme.accent);
    setVar("--tenant-radius", `${theme.radius}`);

    setVar("--bs-primary", theme.primary);
    setVar("--bs-primary-rgb", `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`);
    setVar("--bs-secondary", theme.secondary);
    setVar("--bs-secondary-rgb", `${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}`);
    setVar("--bs-link-color", theme.primary);

    if (theme.headerBgLight) {
      setVar("--tenant-header-bg", theme.headerBgLight);
    }
    if (theme.footerBgLight) {
      setVar("--tenant-footer-bg", theme.footerBgLight);
    }
  }

  function applyMode(mode) {
    document.documentElement.setAttribute("data-bs-theme", mode);
  }

  function bindThemeWorkbench(config) {
    const state = {
      primary: config.defaults.primary,
      secondary: config.defaults.secondary,
      accent: config.defaults.accent,
      radius: config.defaults.radius,
      headerBgLight: config.defaults.headerBgLight,
      footerBgLight: config.defaults.footerBgLight,
      mode: config.defaults.mode,
    };

    function applyAll() {
      applyBootstrapColorTokens(state);
      applyMode(state.mode);
      if (config.hook) config.hook(state);
    }

    function bindInput(id, key, format) {
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      el.value = state[key];
      el.addEventListener("input", () => {
        state[key] = format ? format(el.value) : el.value;
        applyAll();
      });
    }

    bindInput(config.ids.primary, "primary");
    bindInput(config.ids.secondary, "secondary");
    bindInput(config.ids.accent, "accent");
    bindInput(config.ids.radius, "radius", (v) => `${v}rem`);
    bindInput(config.ids.headerBgLight, "headerBgLight");
    bindInput(config.ids.footerBgLight, "footerBgLight");

    const modeToggle = document.getElementById(config.ids.modeToggle);
    if (modeToggle) {
      modeToggle.addEventListener("click", () => {
        state.mode = state.mode === "light" ? "dark" : "light";
        applyAll();
      });
    }

    const presetSelect = document.getElementById(config.ids.preset);
    if (presetSelect && config.presets) {
      presetSelect.addEventListener("change", () => {
        const preset = config.presets[presetSelect.value];
        if (!preset) return;
        Object.assign(state, preset);
        if (config.ids.primary && document.getElementById(config.ids.primary)) document.getElementById(config.ids.primary).value = state.primary;
        if (config.ids.secondary && document.getElementById(config.ids.secondary)) document.getElementById(config.ids.secondary).value = state.secondary;
        if (config.ids.accent && document.getElementById(config.ids.accent)) document.getElementById(config.ids.accent).value = state.accent;
        if (config.ids.radius && document.getElementById(config.ids.radius)) document.getElementById(config.ids.radius).value = parseFloat(state.radius);
        applyAll();
      });
    }

    const exportBtn = document.getElementById(config.ids.exportBtn);
    const output = document.getElementById(config.ids.output);
    if (exportBtn && output) {
      exportBtn.addEventListener("click", () => {
        output.value = JSON.stringify(state, null, 2);
      });
    }

    const importBtn = document.getElementById(config.ids.importBtn);
    if (importBtn && output) {
      importBtn.addEventListener("click", () => {
        try {
          const incoming = JSON.parse(output.value);
          Object.assign(state, incoming);
          applyAll();
        } catch (err) {
          output.value = `Invalid JSON: ${err.message}`;
        }
      });
    }

    applyAll();
    return { state, applyAll };
  }

  window.AtlasTheme = {
    bindThemeWorkbench,
    applyMode,
    applyBootstrapColorTokens,
  };
})();
