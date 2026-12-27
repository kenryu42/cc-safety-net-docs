(() => {
  function record(action) {
    const lang = location.pathname.match(/^\/(?:docs\/)?(ja|zh-Hans)(?:\/|$)/)?.[1] ?? "en";
    navigator.sendBeacon(`/go/activity?event=${action}&from=docs&lang=${lang}`);
  }

  if (
    /^\/(?:docs\/)?(?:(?:ja|zh-Hans)\/)?installation(?:\/[a-z-]+)?\/?$/.test(location.pathname) &&
    new URLSearchParams(location.search).get("via") === "team"
  ) record("team-visit");

  const opened = new WeakSet();
  document.addEventListener("toggle", (event) => {
    const checklist = event.target;
    if (!(checklist instanceof HTMLDetailsElement) ||
        !checklist.open || !checklist.classList.contains("cc-provider-checks") ||
        opened.has(checklist)) return;
    opened.add(checklist);
    checklist.closest(".cc-overview-sponsor").querySelectorAll("a.cc-sponsor-link").forEach((link) => {
      const url = new URL(link.href);
      url.searchParams.set("via", "checklist");
      link.href = url.href;
    });
    record("provider-open");
  }, true);
})();
