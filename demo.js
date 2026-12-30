// Example people for the preview. All values and places are simulated.
const MIN = 60e3, HOUR = 3600e3, DAY = 24 * HOUR, HOME = [50, 10], RADIUS = 100;
const params = new URLSearchParams(location.search), lang = params.get("lang") || "de", say = (a, b) => (lang === "de" ? a : b), us = params.get("units") === "us", mode = params.get("mode") || "";
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const point = (deg, m) => [HOME[0] + (m * Math.cos((deg * Math.PI) / 180)) / 111195, HOME[1] + (m * Math.sin((deg * Math.PI) / 180)) / (111195 * Math.cos((HOME[0] * Math.PI) / 180))];

export function createDemo(card, dark) {
  const now = Date.now(), states = {}, registry = [], entities = {}, devices = {}, history = {}, iso = (t) => new Date(t).toISOString();
  const set = (id, state, attributes, at = now) => { states[id] = { entity_id: id, state: String(state), attributes, last_changed: iso(at), last_updated: iso(at) }; };
  const sensor = (id, state, attributes, entry, key, at) => { set(id, state, attributes, at); registry.push({ entity_id: id, id: `r_${id}`, platform: "proximity", disabled_by: null, config_entry_id: entry, device_id: `d_${entry}`, unique_id: `${entry}_${key}` }); entities[id] = { entity_id: id, platform: "proximity", device_id: `d_${entry}` }; };
  set("zone.home", 1, { friendly_name: say("Zuhause", "Home"), latitude: HOME[0], longitude: HOME[1], radius: RADIUS });
  // Trips: [leave, travel time, stay, distance, compass direction]. "last" counts in hours before now, "day" are typical hours of a day.
  const work = say("Büro", "Office"), people = [
    { k: "anna", name: "Anna", day: [[8, 0.5, 8, 9200, 75]], free: [[11, 0.3, 1.5, 2600, 200]], last: [[9.2, 0.5, 6.4, 9200, 75]] },
    { k: "ben", name: "Ben", day: [[7.2, 0.7, 8.6, 24500, 305]], free: [[14, 0.5, 3, 14000, 150]], last: [[10.2, 0.7, 9.1, 24500, 305]] },
    { k: "clara", name: "Clara", day: [[9, 0.4, 5, 5200, 160], [18, 0.2, 1.6, 1400, 30]], free: [[10, 0.8, 5, 41000, 185]], last: [[7, 0.4, 6.1, 5200, 160]] },
    { k: "jonas", name: "Jonas", day: [[7.6, 0.4, 7, 7600, 215]], free: [[15, 0.3, 4, 3300, 260]], last: [[4.1, 0.4, 9, 7600, 215]], at: work },
    { k: "car", tracker: true, name: say("Auto", "Car"), day: [[12, 0.6, 2, 18000, 120]], free: [], last: [[0.62, 1.2, 3, 74000, 118]] },
  ];
  if (mode === "home") people.forEach((p, i) => { p.last = [[12 - i, 0.4, 5, 7000, 90]]; delete p.at; });
  const build = (entry) => people.forEach((p, i) => {
    const trips = p.last.map(([h, ...x]) => [now - h * HOUR, ...x]), edge = Math.min(...trips.map((x) => x[0])) - 0.5 * HOUR;
    for (let n = 1; n <= 8; n++) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n + 1); const free = d.getDay() % 6 === 0; for (const [h, travel, stay, m, deg] of free ? p.free : p.day) { const a = d.getTime() + (h + (hash(n * 5 + i) - 0.5) * 0.9) * HOUR, s = stay * (0.85 + hash(n + i * 9) * 0.3); if (a + (2 * travel + s) * HOUR < edge) trips.push([a, travel, s, m, deg]); } }
    const where = (t) => { for (const [a, travel, stay, m, deg] of trips) { const x = (t - a) / HOUR; if (x < 0 || x > 2 * travel + stay) continue; const q = x < travel ? x / travel : x < travel + stay ? 1 : (2 * travel + stay - x) / travel; return [Math.round(m * q), deg + (1 - q) * 25, x < travel ? "away_from" : x < travel + stay ? "stationary" : "towards"]; } return [0, 0, "arrived"]; };
    const id = p.tracker ? `device_tracker.${p.k}` : `person.${p.k}`, dist = `sensor.${entry}_${p.k}_distance`, list = (history[dist] = []); let last = null;
    for (let t = now - 8 * DAY; t <= now; t += 3 * MIN) { const [m] = where(t); if (m !== last) list.push({ s: String(m), lu: t / 1000 }); last = m; }
    const [m, deg, dir] = where(now), at = list.at(-1).lu * 1000, [latitude, longitude] = point(deg, m ? m + RADIUS : 0);
    set(id, m ? (p.at && dir === "stationary" ? p.at : "not_home") : "home", { friendly_name: p.name, latitude, longitude }, at);
    if (!registry.some((r) => r.entity_id === id)) registry.push({ entity_id: id, id: `t_${p.k}`, platform: "person", unique_id: p.k });
    sensor(dist, m, { unit_of_measurement: "m", friendly_name: `${p.name} distance` }, entry, `t_${p.k}_dist_to_zone`, at); sensor(`sensor.${entry}_${p.k}_direction`, dir, {}, entry, `t_${p.k}_dir_of_travel`, at);
  });
  devices.d_e1 = { id: "d_e1", name: say("Zuhause", "Home") }; build("e1");
  if (mode === "lost") { set("device_tracker.tablet", "not_home", { friendly_name: "Tablet" }); registry.push({ entity_id: "device_tracker.tablet", id: "t_tablet", platform: "mobile_app", unique_id: "x" }); sensor("sensor.e1_tablet_distance", "unknown", { unit_of_measurement: "m" }, "e1", "t_tablet_dist_to_zone"); history["sensor.e1_tablet_distance"] = []; const old = iso(now - 130 * MIN); for (const id of ["device_tracker.car", "sensor.e1_car_distance", "sensor.e1_car_direction"]) Object.assign(states[id], { last_changed: old, last_updated: old }); }
  if (params.get("zones") === "2") {
    devices.d_e2 = { id: "d_e2", name: work }; const c = point(215, 7600); set("zone.office", 1, { friendly_name: work, latitude: c[0], longitude: c[1], radius: RADIUS });
    for (const [k, m] of [["anna", 7600], ["jonas", 0]]) { sensor(`sensor.e2_${k}_distance`, m, { unit_of_measurement: "m" }, "e2", `t_${k}_dist_to_zone`); sensor(`sensor.e2_${k}_direction`, m ? "stationary" : "arrived", {}, "e2", `t_${k}_dir_of_travel`); history[`sensor.e2_${k}_distance`] = [{ s: String(m), lu: (now - 6 * HOUR) / 1000 }]; }
  }
  const make = () => ({
    states: { ...states }, entities, devices, language: lang, locale: { language: lang }, config: { time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone, unit_system: { length: us ? "mi" : "km" } }, themes: { darkMode: dark() },
    callWS: async (q) => {
      await new Promise((r) => setTimeout(r, 60)); if (q.type === "config/entity_registry/list") return registry;
      const from = Date.parse(q.start_time) / 1000; return Object.fromEntries(q.entity_ids.map((id) => [id, history[id].filter((x, i, l) => x.lu >= from || l[i + 1]?.lu >= from || i === l.length - 1)]));
    },
  });
  card.hass = make(); return () => { card.hass = make(); };
}
