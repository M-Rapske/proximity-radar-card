<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/dark_logo.png">
    <img src="images/logo.png" alt="Proximity Radar Card" width="440">
  </picture>
</p>

<p align="center">
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-Default-41BDF5.svg" alt="HACS"></a>
  <a href="https://github.com/M-Rapske/proximity-radar-card/releases"><img src="https://img.shields.io/github/v/release/M-Rapske/proximity-radar-card" alt="Release"></a>
  <a href="https://github.com/M-Rapske/proximity-radar-card/actions/workflows/validate.yml"><img src="https://github.com/M-Rapske/proximity-radar-card/actions/workflows/validate.yml/badge.svg" alt="Validate"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT"></a>
</p>

[Deutsch](https://github.com/M-Rapske/proximity-radar-card/blob/main/README.de.md) · **English**

# Proximity Radar Card

Who is home, who is on the way, who is how far away? A radar card with distance, compass direction and an analysis of up to 7 days. Made for the **[Proximity](https://www.home-assistant.io/integrations/proximity)** integration of Home Assistant. The card finds zones, people and devices by itself.

> Unofficial community project, not affiliated with or endorsed by Home Assistant.

![Overview](images/en/overview.png)

![Analysis](images/en/analysis.png)

All images show made-up sample data.

## Installation with HACS

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=M-Rapske&repository=proximity-radar-card&category=plugin)

1. Open **HACS** and search for **Proximity Radar Card**.
2. Open the entry and select **Download**.
3. Reload the page.

Not in the search results yet? Reload the HACS data, or add `https://github.com/M-Rapske/proximity-radar-card` under **HACS → ⋮ → Custom repositories** with type **Dashboard**.

If HACS does not register the resource itself, add it under **Settings → Dashboards → ⋮ → Resources** as a **JavaScript module**:

```text
/hacsfiles/proximity-radar-card/proximity-radar-card.js
```

### Without HACS

Copy `proximity-radar-card.js` to `/config/www/` and add `/local/proximity-radar-card.js` as a **JavaScript module**. If you switch to HACS later, remove that entry. Otherwise the old version may stay active.

## Requirements

- Home Assistant 2024.8 or later
- The **Proximity** integration, set up under **Settings → Devices & services**, with at least one person or device tracker
- Locations with coordinates, for example from the Home Assistant app. A pure Wi-Fi tracker only knows "home" and no distance.
- For history and analysis the recorder must record the Proximity sensors (default).

## Features

- **Radar:** the zone is in the center, everyone else is placed in their real compass direction. Moving dots show who is getting closer or moving away.
- **Nearest:** distance and direction of the person who is nearest outside the zone
- **Arrival:** estimated time for everyone who is getting closer
- **Way back:** estimated time home for everyone who is away, without any map service
- **Worth a look:** almost there, just arrived, just left, no position, outdated position
- **Last 24 hours:** who was in the zone and when
- **Analysis:** 24 hours, 3 days or 7 days with presence, distance over time, comparison and a list of all arrivals and departures
- **Collapsible:** tap a heading to collapse or expand the radar and every section. The card remembers this on each device.
- **Several zones:** every Proximity device gets its own button.
- Light and dark, visual editor, kilometres or miles
- English, German, Dutch, French, Italian, Spanish and Polish, following the language of your Home Assistant profile. Other languages see English.

## Configuration

```yaml
type: custom:proximity-radar-card
```

| Option | Default | Meaning |
|---|---|---|
| `title` | `Who is nearby?` | Heading |
| `view` | `overview` | Start view: `overview` or `analysis` |
| `collapsed` | – | List of sections that are collapsed at the start: `radar`, `notes`, `people`, `day`, `key`, `chart`, `compare`, `events`. What you open or close yourself afterwards takes priority. |
| `device` | all | Device ID to show only one Proximity zone. Easiest to select in the editor. |
| `exclude` | – | List of people or device trackers that are not shown |
| `zone` | automatic | Zone for the compass direction, for example `zone.home`. Only needed if the card does not detect it. With several zones, use it together with `device`. |

## Good to know

- **Distance** is a straight line to the edge of the zone, as calculated by the integration.
- **Rings:** each ring is ten times the distance, so near and far stay visible at the same time. The card moves pictures slightly apart if they would cover each other.
- **Arrival** is an estimate from the pace of the last 20 minutes and the straight line. The card does not know about detours or traffic.
- **Way back** is learned from the returns of the last 7 days: how long did it take this person to be back from this distance? The median counts, stops on the way are included. If there was no matching return yet, it says "roughly" and the time only comes from the distance. The card does not know traffic or means of transport. Everything is calculated in the browser, no location is sent to a service.
- **Direction:** Home Assistant keeps "towards" or "away from" until a new position arrives. After 30 minutes without a new position the card therefore shows that the value is old.
- **Inaccurate positions:** leaving the zone for less than 5 minutes counts as still being there in history and analysis.
- **Ignored zones** of the integration are respected for "nearest" as long as nobody is in the zone. The list shows everyone.
- **Period:** distance has no long-term statistics. The analysis therefore goes back 7 days at most, and only as far as the recorder keeps data.
- **Privacy:** everyone who can see the dashboard sees where all people are and when they come and go. Ask before you add someone.

## Preview without Home Assistant

`index.html` shows the card with simulated data (`python3 -m http.server`).

## Translations

All texts are in `TEXT` in `proximity-radar-card.js`. German is the original and English is maintained alongside it. The other languages were translated with AI assistance. Corrections are welcome.

## License

[MIT](LICENSE)
