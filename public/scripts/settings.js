(() => {
  // Use the same menu markup, states and dismissal behavior as the home page.
  const toggle = document.getElementById('menu-toggle'), menu = document.getElementById('menu'), scrim = document.getElementById('scrim');
  if (toggle && menu && scrim) {
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      menu.inert = !open;
      menu.classList.toggle('open', open);
      scrim.classList.toggle('open', open);
    };
    toggle.addEventListener('click', () => setOpen(!isOpen()));
    scrim.addEventListener('click', () => { setOpen(false); toggle.focus(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      setOpen(false);
      if (link.getAttribute('aria-current') === 'location') { event.preventDefault(); toggle.focus(); }
    }));
    document.addEventListener('focusin', event => {
      if (isOpen() && !menu.contains(event.target) && event.target !== toggle) setOpen(false);
    });
  }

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
