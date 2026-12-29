(() => {
  const installation = /^\/(?:docs\/)?(?:(?:ja|zh-Hans)\/)?installation(?:\/[a-z-]+)?\/?$/;

  function record(action, from = "docs", language) {
    const lang = language ?? location.pathname.match(/^\/(?:docs\/)?(ja|zh-Hans)(?:\/|$)/)?.[1] ?? "en";
    navigator.sendBeacon(`/go/activity?event=${action}&from=${from}&lang=${lang}`);
  }

  function followUp(action) {
    try {
      const source = sessionStorage.getItem(action);
      if (!source) return;
      sessionStorage.removeItem(action);
      const origin = /^(landing_page|blog|challenge) (en|ja|zh-Hans)$/.exec(source);
      if (origin) record(action, origin[1], origin[2]);
    } catch {
      return;
    }
  }

  if (
    installation.test(location.pathname) &&
    new URLSearchParams(location.search).get("via") === "team"
  ) record("team-visit");

  function guideClick(event) {
    if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (link && link.origin === location.origin && link.pathname !== location.pathname &&
        installation.test(link.pathname)) followUp("challenge-install");
  }
  document.addEventListener("click", guideClick, true);
  document.addEventListener("auxclick", guideClick, true);

  const opened = new WeakSet();
  document.addEventListener("toggle", (event) => {
    const checklist = event.target;
    if (!(checklist instanceof HTMLDetailsElement) ||
        !checklist.open || !checklist.classList.contains("cc-provider-checks")) return;
    followUp("challenge-provider");
    if (opened.has(checklist)) return;
    opened.add(checklist);
    checklist.closest(".cc-overview-sponsor").querySelectorAll("a.cc-sponsor-link").forEach((link) => {
      const url = new URL(link.href);
      url.searchParams.set("via", "checklist");
      link.href = url.href;
    });
    record("provider-open");
  }, true);
})();
