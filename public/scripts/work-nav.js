// Each work has a real URL, even with scripts or browser storage disabled.
(() => {
  const back = document.querySelector('[data-work-back]');
  if (back) {
    back.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      try {
        const source = new URL(document.referrer);
        if (source.origin === location.origin && source.pathname === '/' &&
            sessionStorage.getItem('work-nav:from') === location.pathname &&
            history.length > 1) {
          e.preventDefault(); history.back();
        }
      } catch {}
    });
    return;
  }
  document.addEventListener('click', e => {
    const link = e.target.closest?.('.work-link');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try {
      history.replaceState({...history.state, returnWork:link.id,returnY:scrollY},'');
      sessionStorage.setItem('work-nav:from',link.pathname);
    } catch {}
  });
  window.addEventListener('pageshow', e => {
    const fromHistory = e.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const id = fromHistory ? history.state?.returnWork : location.hash.slice(1);
    if (!id?.startsWith('work-')) return;
    const link = document.getElementById(id);
    if (!link?.matches('.work-link')) return;
    link.focus({preventScroll:true});
    if (fromHistory && Number.isFinite(history.state?.returnY)) {
      scrollTo({top:history.state.returnY,behavior:'instant'});
    }
  });
})();
