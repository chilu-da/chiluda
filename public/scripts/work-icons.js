/* Theme-responsive portfolio icons. Original artwork is kept in the original img elements;
   this module embeds only matching geometry and antialiased Plot masks. */
(() => {
  'use strict';
  const templates = {"audio-acoustic":{"view":"0 0 48 48","markup":"<rect width=\"48\" height=\"48\" rx=\"10\" fill=\"var(--chiluda-icon-bg)\" /><path class=\"s-ink\" stroke=\"var(--chiluda-icon-fg)\" d=\"M10 6.5 V41.5\" fill=\"none\" stroke-width=\"3.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path class=\"s-ink\" stroke=\"var(--chiluda-icon-fg)\" d=\"M24 6.5 V41.5\" fill=\"none\" stroke-width=\"3.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path class=\"s-ink\" stroke=\"var(--chiluda-icon-fg)\" d=\"M38 6.5 V41.5\" fill=\"none\" stroke-width=\"3.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"4\" y=\"15\" width=\"12\" height=\"8\" rx=\"2.6\" /><rect class=\"accent\" fill=\"#66A2DE\" x=\"18\" y=\"27\" width=\"12\" height=\"8\" rx=\"2.6\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"32\" y=\"9\" width=\"12\" height=\"8\" rx=\"2.6\" />"},"expo-reservation":{"view":"0 0 64 64","markup":"<rect width=\"64\" height=\"64\" rx=\"14\" fill=\"var(--chiluda-icon-bg)\" /><rect x=\"12\" y=\"16\" width=\"40\" height=\"36\" rx=\"6\" fill=\"none\" stroke=\"var(--chiluda-icon-fg)\" stroke-width=\"4\" /><path d=\"M20 11v12m24-12v12M14 28h36\" stroke=\"var(--chiluda-icon-fg)\" stroke-width=\"4\" stroke-linecap=\"round\" /><path d=\"m23 39 6 6 12-13\" fill=\"none\" stroke=\"#66A2DE\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />"},"ios-canvas":{"view":"0 0 64 64","markup":"<rect width=\"64\" height=\"64\" rx=\"14\" fill=\"var(--chiluda-icon-bg)\" />\n  <path d=\"M23 12H14a2 2 0 0 0-2 2v9m29-11h9a2 2 0 0 1 2 2v9M12 41v9a2 2 0 0 0 2 2h9m29-11v9a2 2 0 0 1-2 2h-9\" fill=\"none\" stroke=\"var(--chiluda-icon-fg)\" stroke-width=\"4.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />\n  \n  <rect x=\"22\" y=\"19\" width=\"20\" height=\"26\" rx=\"5\" fill=\"none\" stroke=\"#66A2DE\" stroke-width=\"3.5\" />\n  \n<path d=\"M28 24h8\" stroke=\"#66A2DE\" stroke-width=\"2.5\" stroke-linecap=\"round\" />\n"},"liquid-glass":{"view":"0 0 64 64","markup":"<rect width=\"64\" height=\"64\" rx=\"14\" fill=\"var(--chiluda-icon-bg)\" /><rect x=\"13\" y=\"13\" width=\"30\" height=\"30\" rx=\"9\" fill=\"none\" stroke=\"var(--chiluda-icon-fg)\" stroke-width=\"4\" /><rect x=\"23\" y=\"23\" width=\"28\" height=\"28\" rx=\"9\" fill=\"#66A2DE\" fill-opacity=\".6\" stroke=\"#66A2DE\" stroke-width=\"3\" />"},"material-expressive":{"view":"0 0 64 64","markup":"<rect x=\"2\" y=\"2\" width=\"60\" height=\"60\" rx=\"16\" fill=\"var(--chiluda-icon-bg)\" /><path d=\"M16 22h28v12a14 14 0 0 1-28 0zm28 2h5a6 6 0 0 1 0 12h-5\" fill=\"none\" stroke=\"#66A2DE\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M13 49h35\" stroke=\"var(--chiluda-icon-fg)\" stroke-width=\"3.5\" stroke-linecap=\"round\" />"},"math-shuttle":{"view":"0 0 64 64","markup":"<rect width=\"64\" height=\"64\" rx=\"14\" fill=\"var(--chiluda-icon-bg)\" /><path d=\"M17 15v15M10 22.5h14M39 17h14M12 42l12 12m0-12L12 54M39 43h14m-14 8h14\" fill=\"none\" stroke=\"var(--chiluda-icon-fg)\" stroke-width=\"4\" stroke-linecap=\"round\" /><path d=\"M34 11v44\" stroke=\"#66A2DE\" stroke-width=\"2\" stroke-linecap=\"round\" />"},"rerecite":{"view":"0 0 64 64","markup":"<rect width=\"64\" height=\"64\" rx=\"14\" fill=\"var(--chiluda-icon-bg)\" />\n  <path d=\"M49 30A17 17 0 0 0 32 13C22 13 14 20.6 14 30s8 17 18 17h3l10 5-2-10a17 17 0 0 0 6-12Z\" fill=\"none\" stroke=\"var(--chiluda-icon-fg)\" stroke-width=\"4.5\" stroke-linejoin=\"round\" />\n  \n<path d=\"M23 28v4m6-9v14m6-16v18m6-11v4\" stroke=\"#66A2DE\" stroke-width=\"3.5\" stroke-linecap=\"round\" />\n"},"site-uploader":{"view":"0 0 48 48","markup":"<rect width=\"48\" height=\"48\" rx=\"10\" fill=\"var(--chiluda-icon-bg)\" /><path class=\"upload-arrow\" fill=\"#66A2DE\" d=\"M27.2 36.25V27.1H31.55Q32.4 27.1 31.8 26.5L24.6 19.3Q24 18.7 23.4 19.3L16.2 26.5Q15.6 27.1 16.45 27.1H20.8V36.25Z\" /><path class=\"ink\" fill=\"var(--chiluda-icon-fg)\" d=\"M20.8 36.25H13.4C7.7 36.25 3.8 32.4 3.8 27.2C3.8 22.35 7.2 18.5 12.15 17.65C13.65 11.95 18.5 8.15 24.55 8.15C31.55 8.15 37.1 13.25 38.05 19.8C42.05 20.8 44.2 23.9 44.2 27.9C44.2 32.7 40.45 36.25 35.8 36.25H27.2V27.1H31.55Q32.4 27.1 31.8 26.5L24.6 19.3Q24 18.7 23.4 19.3L16.2 26.5Q15.6 27.1 16.45 27.1H20.8Z\" />"},"tier-table":{"view":"0 0 48 48","markup":"<rect width=\"48\" height=\"48\" rx=\"10\" fill=\"var(--chiluda-icon-bg)\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"6\" y=\"9.5\" width=\"30\" height=\"7\" rx=\"2\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"6\" y=\"20.5\" width=\"22\" height=\"7\" rx=\"2\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"6\" y=\"31.5\" width=\"14\" height=\"7\" rx=\"2\" /><rect class=\"accent\" fill=\"#66A2DE\" x=\"34\" y=\"20.5\" width=\"7\" height=\"7\" rx=\"2\" />"},"ui-library":{"view":"0 0 48 48","markup":"<rect width=\"48\" height=\"48\" rx=\"10\" fill=\"var(--chiluda-icon-bg)\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"6\" y=\"6\" width=\"16\" height=\"16\" rx=\"3.3\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"6\" y=\"26\" width=\"16\" height=\"16\" rx=\"3.3\" /><rect class=\"ink\" fill=\"var(--chiluda-icon-fg)\" x=\"26\" y=\"26\" width=\"16\" height=\"16\" rx=\"3.3\" /><circle fill=\"#66A2DE\" cx=\"34\" cy=\"14\" r=\"8\" />"},"verb-practice":{"view":"0 0 128 128","markup":"<rect width=\"128\" height=\"128\" rx=\"28\" fill=\"var(--chiluda-icon-bg)\" /><rect x=\"23\" y=\"25\" width=\"69\" height=\"52\" rx=\"10\" fill=\"var(--chiluda-icon-raised)\" stroke=\"#66A2DE\" stroke-width=\"2.5\" transform=\"rotate(-14 57.5 51)\" /><rect x=\"35\" y=\"39\" width=\"69\" height=\"52\" rx=\"10\" fill=\"#66A2DE\" transform=\"rotate(8 69.5 65)\" /><g transform=\"rotate(8 69.5 65)\" fill=\"none\" stroke=\"#1F2021\" stroke-width=\"5\" stroke-linecap=\"round\"><path d=\"M49 56h40M49 68h28M49 80h18\" /></g>"},"plot":{"view":"0 0 180 180","markup":"<defs><mask id=\"chiluda-plot-ink\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"180\" height=\"180\" mask-type=\"alpha\"><image href=\"data:image/png;base64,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\" width=\"180\" height=\"180\"/></mask><mask id=\"chiluda-plot-accent\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"180\" height=\"180\" mask-type=\"alpha\"><image href=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAYAAAA9zQYyAAACOUlEQVR42u3cr4oWURyA4fdTgzcgFmGj0WATRKs2vQqLYLGZbQaF7XsD4h1otWgT0b0C/wXBhRWUMdiFb/c7ez7W5+nz4zDzwpwTZlbLsgSnxRm3AEGDoEHQIGgEDYIGQYOgQdAIGgQNggZBg6ARNAgaBA2CBkEjaBA0CBoEDYJG0CBoEDQIGgSNoEHQIGgQNAgaQYOgQdAgaAQNggZBg6BB0AgaBA2CBkGDoBE0CBoEDYIGQSNoEDQIGgQNgkbQIGgQNAgaBI2gQdAgaBA0CBpBg6BB0CBoEDSCBkGDoEHQCBoEDYIGQYOgETQIGgQNggZBI2gQNAgaBA2CRtAgaBA0CBoEjaBB0CBoEDQIGkGDoEHQIGgQNIIGQYOgQdAIGgQNggZBg6ARNAgaBA2CBkHz3znnFrCGS9VOdX6Na75WH6pDQbMtblePqytHvP5HtVc9qr6PXOhqWRaPi3+5Xz2tVhuY9b66Xn0TNDNcrV5v+E3+orrrUMgMDwdsS+9UlwXNDDcGzb0paGa4MGjuRUEzw9lRZzdBg6ARNAgaBA2CBkEjaBA0CJot9nvQ3EXQzPBl0NxPgmaGV4PmvhQ0Mzypfm145vNqX9DM8KZ6sME977vqnkMhM+1Wt6q3x5hxUD2rrvX3K/BhfFPIOo7yG4PP1cfq50ksUNCcKrYcCBoEDYIGQSNoEDQIGgQNgkbQIGgQNAgaBI2gQdAgaBA0CBpBg6BB0CBoEDSCBkGDoEHQIGgEDYKGk/UH8tMxKbNE2CUAAAAASUVORK5CYII=\" width=\"180\" height=\"180\"/></mask></defs><rect width=\"180\" height=\"180\" fill=\"var(--chiluda-icon-bg)\"/><rect width=\"180\" height=\"180\" fill=\"var(--chiluda-icon-fg)\" mask=\"url(#chiluda-plot-ink)\"/><rect width=\"180\" height=\"180\" fill=\"#66A2DE\" mask=\"url(#chiluda-plot-accent)\"/>"}};
  const ns = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;
  let initialized = false, pending = null;
  const DEFAULT_BG = [31, 32, 33];
  const DEFAULT_FG = [255, 255, 255];
  const clamp = n => Math.min(255, Math.max(0, Math.round(n)));
  function rgb(value, fallback) {
    if (typeof value !== 'string') return fallback;
    value = value.trim();
    if (/^#[0-9a-f]{6}$/i.test(value)) return value.slice(1).match(/../g).map(x => parseInt(x, 16));
    if (/^#[0-9a-f]{3}$/i.test(value)) return value.slice(1).split('').map(x => parseInt(x+x,16));
    if (/^rgba?\(/i.test(value)) {
      const values = value.match(/-?[0-9]+(?:\.[0-9]+)?%?/g);
      if (values?.length >= 3) return values.slice(0,3).map(x => clamp(parseFloat(x)*(x.endsWith('%')?2.55:1)));
    }
    return fallback;
  }
  const cssRgb = color => 'rgb('+ color.join(',') + ')';
  const luminance = color => color.map(x => x/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4).reduce((sum,x,i) => sum+x*[.2126,.7152,.0722][i],0);
  const contrast = (a,b) => { const x=luminance(a), y=luminance(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const edgeFor = bg => contrast(bg,[0,0,0]) >= contrast(bg,[255,255,255]) ? [0,0,0] : [255,255,255];
  function initialize() {
    if (initialized || !document.body) return;
    initialized = true;
    try {
    for (const img of document.querySelectorAll('img.work-logo')) {
      const name = img.getAttribute('src')?.split('/').pop()?.replace(/\.(svg|png)(\?.*)?$/i,'');
      const template = templates[name];
      if (!template || img.parentElement?.classList.contains('work-logo-theme-shell')) continue;
      const shell = document.createElement('span');
      shell.className = 'work-logo-theme-shell';
      const svg = document.createElementNS(ns,'svg');
      svg.setAttribute('class','work-logo-themed');
      svg.setAttribute('viewBox',template.view);
      svg.setAttribute('aria-hidden','true');
      svg.setAttribute('focusable','false');
      svg.innerHTML = template.markup;
      img.before(shell);
      shell.append(img,svg);
    }
    apply(pending || window.chiludaTheme?.palette?.() || {});
    } finally { delete root.dataset.workIconsPreparing; }
  }
  function apply(theme = {}) {
    pending = theme;
    if (!initialized) {
      if (document.readyState !== 'loading') initialize();
      return;
    }
    const bg = rgb(theme.bg,DEFAULT_BG);
    const fg = rgb(theme.fg,DEFAULT_FG);
    const edge = edgeFor(bg);
    const ink = contrast(fg,bg) >= 4.5 ? fg : edge;
    const raised = bg.map((x,i)=>clamp(x*.875+ink[i]*.125));
    const dark = bg.every((x,i)=>x===DEFAULT_BG[i]);
    root.style.setProperty('--chiluda-icon-bg',cssRgb(bg));
    root.style.setProperty('--chiluda-icon-fg',cssRgb(ink));
    root.style.setProperty('--chiluda-icon-raised',cssRgb(raised));
    root.dataset.workIcons = dark ? 'original' : 'themed';
  }
    const style = document.createElement('style');
    style.textContent = `
      html[data-work-icons-preparing="yes"] img.work-logo{visibility:hidden}
      .work-logo-theme-shell{display:inline-flex;flex:none;position:relative;isolation:isolate;line-height:0;vertical-align:middle}
      .work-logo-themed{position:absolute;inset:0;width:100%;height:100%;border-radius:16px;pointer-events:none;visibility:hidden;transition:transform .5s var(--spring)}
      html[data-work-icons="themed"] .work-logo-theme-shell .work-logo{visibility:hidden}
      html[data-work-icons="themed"] .work-logo-themed{visibility:visible}
      @media(max-width:760px){.work-logo-themed{border-radius:15px}}
      @media(hover:hover){.work-link:hover .work-logo-themed{transform:scale(1.18) rotate(-8deg)}}
      @media(prefers-reduced-motion:reduce){.work-logo-themed{transform:none!important;transition:none!important}}
    `;
    document.head.append(style);
  const initialBg = rgb(window.chiludaTheme?.palette?.()?.bg,DEFAULT_BG);
  if (document.readyState === 'loading' && initialBg.some((x,i) => x!==DEFAULT_BG[i])) {
    root.dataset.workIconsPreparing = 'yes';
    setTimeout(() => { delete root.dataset.workIconsPreparing; }, 1500);
  }
  window.chiludaWorkIcons = {apply};
  document.addEventListener('chiluda:theme',event => apply(event.detail || {}));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',initialize,{once:true});
  else initialize();
})();
