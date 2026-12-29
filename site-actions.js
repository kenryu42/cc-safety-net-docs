(() => {
  const installation = /^\/(?:docs\/)?(?:(?:ja|zh-Hans)\/)?installation(?:\/[a-z-]+)?\/?$/;

  function record(action, from = "docs", language, article) {
    const lang = language ?? location.pathname.match(/^\/(?:docs\/)?(ja|zh-Hans)(?:\/|$)/)?.[1] ?? "en";
    const params = new URLSearchParams({ event: action, from, lang });
    if (article) params.set("article", article);
    navigator.sendBeacon?.(`/go/activity?${params}`);
  }

  function pending(action, consume) {
    try {
      const source = sessionStorage.getItem(action);
      if (!source) return;
      if (consume) sessionStorage.removeItem(action);
      const origin = /^(landing_page|blog|challenge) (en|ja|zh-Hans)(?: ([a-z0-9-]{1,100}))?$/.exec(source);
      if (origin && (!origin[3] || origin[1] === "blog"))
        return { from: origin[1], lang: origin[2], article: origin[3] };
    } catch {
      return;
    }
  }

  function referringArticle() {
    if (!document.referrer) return;
    const url = new URL(document.referrer);
    if (url.origin !== location.origin) return;
    const match = /^\/(?:(ja|zh-Hans)\/)?blog\/([a-z0-9-]{1,100})\/?$/.exec(url.pathname);
    if (match) return { from: "blog", lang: match[1] ?? "en", article: match[2] };
  }

  function followUp(name, first = true) {
    const source = pending(`challenge-${name}`, true);
    if (source) {
      record(`challenge-${name}`, source.from, source.lang, source.article);
      return source;
    }
    const direct = first && referringArticle();
    if (direct) record(`article-${name}`, "blog", direct.lang, direct.article);
    return direct;
  }

  function tagSponsor(link, source, checklist) {
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/go/")) return;
    if (source?.article) {
      url.searchParams.set("article", source.article);
      url.searchParams.set("articleLang", source.lang);
    } else {
      url.searchParams.delete("article");
      url.searchParams.delete("articleLang");
    }
    if (checklist) url.searchParams.set("via", "checklist");
    link.href = url.href;
  }

  if (
    installation.test(location.pathname) &&
    new URLSearchParams(location.search).get("via") === "team"
  ) record("team-visit");

  function linkClick(event) {
    if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    const link = event.target instanceof Element && event.target.closest("a[href]");
    if (!link || link.origin !== location.origin) return;
    if (link.pathname !== location.pathname && installation.test(link.pathname)) followUp("install");
    if (!link.classList.contains("cc-sponsor-link")) return;
    const source = pending("challenge-provider", false);
    if (source || new URL(link.href).searchParams.get("via") !== "checklist")
      tagSponsor(link, source ?? referringArticle(), false);
  }
  document.addEventListener("click", linkClick, true);
  document.addEventListener("auxclick", linkClick, true);

  const opened = new WeakSet();
  document.addEventListener("toggle", (event) => {
    const checklist = event.target;
    if (!(checklist instanceof HTMLDetailsElement) ||
        !checklist.open || !checklist.classList.contains("cc-provider-checks")) return;
    const first = !opened.has(checklist);
    const source = followUp("provider", first);
    if (first || source)
      checklist.closest(".cc-overview-sponsor").querySelectorAll("a.cc-sponsor-link").forEach((link) => {
        tagSponsor(link, source, true);
      });
    if (!first) return;
    opened.add(checklist);
    record("provider-open");
  }, true);
})();
