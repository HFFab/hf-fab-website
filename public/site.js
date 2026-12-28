const one = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const menu = one("#mobileToggle"),
  dialog = one("#hfSoon"),
  config = one("main").dataset;
function toggle(open) {
  one("#mobileNav").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
}
menu?.addEventListener("click", () =>
  toggle(menu.getAttribute("aria-expanded") !== "true"),
);
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    !dialog?.open &&
    menu?.getAttribute("aria-expanded") === "true"
  ) {
    toggle(false);
    menu.focus();
  }
});
one("#soonClose")?.addEventListener("click", () => dialog.close());
one("#soonContact")?.addEventListener("click", () => {
  location.href = one("header [data-route=contact]").href;
});
const preview = new URLSearchParams(location.search).has("hf_preview");
function track(event) {
  if (!preview && config.analytics && window.hfAnalyticsConsent === true) {
    window.dataLayer ??= [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    if (!window.hfStarted) {
      window.hfStarted = true;
      const script = document.createElement("script");
      script.src =
        "https://www.googletagmanager.com/gtag/js?id=" + config.analytics;
      document.head.append(script);
      gtag("js", new Date());
      gtag("config", config.analytics, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    }
    gtag("event", event, {
      page_location: location.origin + location.pathname,
      page_referrer: "",
    });
  }
}
track(
  one("#screen-grade")
    ? "material_view"
    : one(".detail-panel")
      ? "service_view"
      : "page_view",
);
document.addEventListener("click", (e) => {
  const link = e.target.closest("a");
  if (link?.protocol === "tel:") track("telephone_click");
  if (link?.protocol === "mailto:") track("email_click");
  const q = e.target.closest("[data-quote]");
  if (!q) return;
  e.preventDefault();
  const url = q.textContent.includes("Portal")
    ? config.portalUrl
    : config.quoteUrl;
  if (url && !preview) {
    track("quote_referral");
    location.assign(url);
  } else dialog.showModal();
});
for (const image of all('img[src^="https:"]')) {
  function fallback() {
    image.parentElement.classList.add("image-failed");
    image.hidden = true;
  }
  image.addEventListener("error", fallback);
  if (image.complete && !image.naturalWidth) fallback();
}
const ribbon = one(".premium-ribbon-track");
if (ribbon) {
  const copy = ribbon.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  ribbon.after(copy);
  one("#pause").onclick = (e) => {
    const paused = ribbon.parentElement.classList.toggle("paused");
    e.target.textContent = paused ? "Resume scrolling" : "Pause scrolling";
  };
}
const cards = all("[data-group]"),
  search = one("#materialSearch"),
  sort = one("#materialSort");
if (search) {
  let family = "All";
  function refresh() {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const card of [...cards].sort((a, b) => {
      if (sort.value === "recommended") return 0;
      const key = sort.value === "family" ? "group" : "name";
      return (
        (sort.value === "za" ? -1 : 1) *
        a.dataset[key].localeCompare(b.dataset[key], undefined, {
          numeric: true,
        })
      );
    })) {
      card.hidden =
        (family !== "All" && family !== card.dataset.group) ||
        !(card.textContent + " " + card.dataset.tags)
          .toLowerCase()
          .includes(query);
      if (!card.hidden) count++;
      one("#materialGrid").append(card);
    }
    one("#materialsCount").textContent = count
      ? count + " materials shown · " + cards.length + " material guides"
      : "No matches. Try another grade or clear your filters.";
  }
  for (const tab of all("[data-family]"))
    tab.onclick = () => {
      family = tab.dataset.family;
      for (const t of all("[data-family]")) {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-pressed", String(t === tab));
      }
      refresh();
    };
  search.oninput = sort.onchange = refresh;
  const choose = () =>
    all("[data-family]")
      .find((t) => t.id === location.hash.slice(1))
      ?.click();
  refresh();
  choose();
  window.addEventListener("hashchange", choose);
}
const thickness = one("#gradeDesiredThickness");
let units = "in";
function setUnits(u) {
  if (thickness) {
    if (units !== u && thickness.value && Number.isFinite(+thickness.value))
      thickness.value = String(
        +(thickness.value * (u === "in" ? 1 / 25.4 : 25.4)).toFixed(5),
      );
    thickness.placeholder = u === "in" ? "e.g. 0.250" : "e.g. 6.35";
    one("#gradeUnitSuffix").textContent = u;
  }
  units = u;
  for (const el of all("[data-inch]"))
    el.textContent =
      u === "in"
        ? el.dataset.inch + "″"
        : (el.dataset.inch * 25.4).toFixed(2) + " mm";
  for (const t of all("[data-units]")) {
    const active = t.dataset.units === u;
    t.classList.toggle("unit-active", active);
    t.setAttribute("aria-pressed", String(active));
  }
}
for (const t of all("[data-units]"))
  t.onclick = () => {
    setUnits(t.dataset.units);
    try {
      sessionStorage.setItem("units", units);
    } catch {
      /* sandbox */
    }
  };
try {
  if (sessionStorage.getItem("units") === "mm") setUnits("mm");
} catch {
  /* sandbox */
}
for (const t of all("button[data-inch]"))
  t.onclick = () => {
    thickness.value =
      units === "in"
        ? t.dataset.inch
        : String(+(t.dataset.inch * 25.4).toFixed(5));
  };

// Old homepage bookmarks used fragments which never reach the HTTP server.
if (location.pathname === "/" && !preview) {
  const route = location.hash.slice(1);
  const aliases = new Map([
    ["resources", "learning-center"],
    ["capabilities/waterjet", "waterjet-cutting"],
    ["capabilities/machining", "cnc-machining"],
    ["capabilities/welding", "welding-fabrication"],
    ["capabilities/inspection", "inspection"],
  ]);
  const dest =
    aliases.get(route) ||
    (/^(contact|materials|industries|quality|capabilities)$/.test(route)
      ? route
      : /^grade\/[a-z0-9-]+$/.test(route)
        ? route.replace("grade/", "materials/")
        : "");
  if (dest) location.replace("/" + dest + "/");
}
