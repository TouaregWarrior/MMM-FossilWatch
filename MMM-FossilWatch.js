Module.register("MMM-FossilWatch", {
  defaults: {
    width: "400px",
    header: "Fossil Watch",
    fontSize: "14px",
    lineHeight: 1.25,
    minContentHeight: "190px",
    latitude: 53.5228,
    longitude: -1.1285,
    locationName: "Doncaster",
    searchRadiusKm: 25,
    maxRecords: 5,
    sortBy: "variety",
    illustratedOnly: false,
    preferIllustrated: true,
    rotationInterval: 10000,
    autoUpdate: true,
    updateInterval: 2592000000,
    showUpdateTime: true,
    showPageCounter: true,
    showLocation: true,
    showIllustrations: true,
    showFacts: true,
    showDistance: true,
    showDirection: true,
    showKnownTaxa: true,
    showFormation: true,
    showEnvironment: true,
    showRadius: true,
    displayMode: "detailed",
    useColour: true
  },

  getStyles() { return ["MMM-FossilWatch.css"]; },
  getHeader() { return ""; },

  start() {
    this.index = 0;
    this.result = null;
    this.request();
    this.rotationTimer = setInterval(() => {
      const count = this.result?.data?.records?.length || 0;
      if (count > 1) {
        this.index = (this.index + 1) % count;
        this.updateDom(250);
      }
    }, Math.max(1000, Number(this.config.rotationInterval) || 10000));
    // The store decides whether a live refresh is due, enforcing its persistent cooldown.
    this.refreshTimer = setInterval(() => this.request(), 3600000);
  },

  request() {
    const c = this.config;
    this.sendSocketNotification("FW_FETCH", {
      id: this.identifier,
      latitude: c.latitude,
      longitude: c.longitude,
      radius: c.searchRadiusKm,
      max: c.maxRecords,
      sort: c.sortBy,
      illustratedOnly: c.illustratedOnly,
      preferIllustrated: c.preferIllustrated,
      fossilAutoUpdate: c.autoUpdate,
      fossilUpdateInterval: c.updateInterval
    });
  },

  socketNotificationReceived(notification, payload) {
    if (notification !== "FW_RESULT" || payload?.id !== this.identifier) return;
    // Preserve the current taxon when a background refresh changes record order.
    const previous = this.result?.data?.records?.[this.index]?.name;
    if (!payload.data && this.result?.data) {
      this.result = { ...this.result, error: payload.error };
    } else {
      this.result = payload;
      const records = payload.data?.records || [];
      const found = records.findIndex(r => r.name === previous);
      this.index = found >= 0 ? found : this.index % Math.max(1, records.length);
    }
    this.updateDom(250);
  },

  ageLabel(f) {
    const num = v => v >= 1 ? Number(v.toFixed(1)).toString() : Number(v.toPrecision(3)).toString();
    let age = "";
    if (f.older != null && f.younger != null) {
      const a = num(Math.min(f.older, f.younger)), b = num(Math.max(f.older, f.younger));
      age = (a === b ? a : a + "–" + b) + " Ma";
    } else if (f.older != null) age = "Up to " + num(f.older) + " Ma";
    else if (f.younger != null) age = "At least " + num(f.younger) + " Ma";
    const period = f.period || [f.early, f.late].filter((v, i, a) => v && a.indexOf(v) === i).join(" – ");
    return [period, age ? (period ? "(" + age + ")" : age) : ""].filter(Boolean).join(" ");
  },

  getDom() {
    const c = this.config, data = this.result?.data, records = data?.records || [];
    const index = this.index % Math.max(1, records.length), f = records[index];
    const w = document.createElement("div");
    w.className = "fw " + (c.useColour ? "colour" : "mono");
    w.style.width = c.width;
    w.style.fontSize = c.fontSize;
    w.style.lineHeight = String(c.lineHeight);
    const add = (parent, tag, value, cls) => {
      const el = document.createElement(tag);
      el.textContent = value == null ? "" : String(value);
      if (cls) el.className = cls;
      parent.appendChild(el);
      return el;
    };

    const header = add(w, "div", "", "fw-header");
    let title = c.header;
    if (c.showUpdateTime && Number.isFinite(data?.updated)) {
      title += " (" + new Date(data.updated).toLocaleTimeString("en-GB", { hour12: false }) + ")";
    }
    add(header, "span", title);
    if (c.showPageCounter && records.length) add(header, "span", (index + 1) + "/" + records.length, "fw-counter");
    const body = add(w, "div", "", "fw-body");
    body.style.minHeight = c.minContentHeight;
    const hasRadius = c.showRadius && data?.radius != null;
    if (c.showLocation || hasRadius) {
      const context = add(body, "div", "", "fw-location");
      if (c.showLocation) add(context, "span", c.locationName || "Configured location", "fw-place");
      if (c.showLocation && hasRadius) add(context, "span", " · ");
      if (hasRadius) add(context, "span", data.radius + " km radius", "fw-radius");
    }

    if (!f) {
      add(body, "div", this.result?.error || (data ? (c.illustratedOnly && data.total > 0 ? "No illustrated fossil records within search radius" : "No suitable fossil records within search radius") : "Loading fossil records…"), "fw-note");
      if (c.showKnownTaxa && data?.total > 0) add(body, "div", data.total + (data.limited ? "+" : "") + " recorded fossil " + (data.total === 1 && !data.limited ? "type" : "types"), "fw-footer");
      return w;
    }

    const hero = add(body, "div", "", "fw-hero");
    const intro = add(hero, "div", "", "fw-intro");
    const common = f.commonName;
    add(intro, "div", common || f.name, "fw-name" + (common ? "" : " fw-scientific"));
    if (common && common !== f.name) add(intro, "div", "(" + f.name + ")", "fw-scientific");
    const age = this.ageLabel(f);
    if (age) add(intro, "div", age, "fw-age");
    if (c.showIllustrations && c.displayMode !== "compact" && f.illustration &&
      /^(tusk-shell|bryozoan|bivalve|gastropod|ammonite|brachiopod|trilobite|crinoid|echinoid|coral|fern|belemnite|insect|bony-fish|shark-tooth|mammal|plesiosaur|ichthyosaur|pterosaur|dinosaur|foraminifer|conodont|ostracod|sponge|flowering-plant|turtle|amphibian|bird|stony-coral|decapod|goniatite|graptolite|thelodont|squamate|ornithischian|nautiloid|orthocerid|tabulate-coral|conifer|scorpion|barnacle|bennettitale|trigonotarbid|hyolith|horseshoe-crab|placoderm|acanthodian|starfish|brittle-star|horsetail|ginkgo|cycad|thalattosuchian|microconchid|tubular-fossil|chondrites)$/.test(f.illustration)) {
      const img = add(hero, "img", "", "fw-art");
      img.src = this.file("art/fossils/" + f.illustration + ".webp");
      img.alt = "Representative illustration of " + (common || f.type || "fossil group");
      img.onerror = () => { img.style.display = "none"; };
    }

    const row = (parent, label, value) => {
      const line = add(parent, "div", "", "fw-row");
      add(line, "span", label);
      add(line, "span", value);
    };
    if (c.showDistance) row(intro, "Approx. distance", (f.km < 1 ? "<1 km" : Math.round(f.km) + " km") + (c.showDirection && f.direction ? " " + f.direction : ""));
    if (!common && f.type) row(intro, "Classification", f.type);
    if (c.showFormation && f.formation) row(intro, "Formation", f.formation);
    if (c.showEnvironment && f.environment && !/indet\.?$/i.test(f.environment)) {
      row(body, "Environment", f.environment === "reef, buildup or bioherm" ? "Reef / carbonate buildup" : f.environment);
    }
    if (c.showFacts && f.fact) add(body, "div", f.fact, "fw-fact");
    if (c.showKnownTaxa) {
      const singular = data.total === 1 && !data.limited;
      add(body, "div", data.total + (data.limited ? "+" : "") + " recorded fossil " + (singular ? "type" : "types"), "fw-footer");
    }
    if (this.result?.error) add(body, "div", "Saved data · " + this.result.error, "fw-note");
    if (data.limited) add(body, "div", "Search capped · more records may exist", "fw-note");
    return w;
  }
});
