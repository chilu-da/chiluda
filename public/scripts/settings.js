(() => {
  const mode = document.querySelector('daylight-mode');
  const theme = window.chiludaTheme;
  if (!mode || !theme) return;
  const clamp = value => Math.min(1, Math.max(0, value));
  const initial = Number(theme.get());
  mode.setAttribute('value', String(Number.isFinite(initial) ? clamp(initial) : 1));
  const matchBackground = detail => { if (typeof detail?.bg === 'string') mode.hostBackground = detail.bg; };
  matchBackground(theme.palette?.());

  // A mode update applies continuously during dragging or the hourglass motion.
  // Persist when a gesture or tap animation finishes; retain an interrupted
  // intermediate value if the user leaves the settings page during a motion.
  let applyingExternal = false;
  const apply = (value, persist) => {
    if (applyingExternal || !Number.isFinite(value)) return;
    matchBackground(theme.set(clamp(value), {persist}));
  };
  mode.addEventListener('modeupdate', event => apply(event.detail.value, false));
  mode.addEventListener('modechange', event => apply(event.detail.value, true));
  window.addEventListener('pagehide', () => apply(Number(mode.value ?? mode.getAttribute('value')), true));
  document.addEventListener('chiluda:theme', event => {
    matchBackground(event.detail);
    const value = Number(event.detail?.value);
    if (!Number.isFinite(value)) return;
    if (typeof mode.value !== 'number') {
      mode.setAttribute('value', String(clamp(value)));
      return;
    }
    if (Math.abs(mode.value - value) < 1e-9) return;
    applyingExternal = true;
    mode.value = clamp(value);
    applyingExternal = false;
  });
})();
