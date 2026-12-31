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

**Deutsch** · [English](https://github.com/M-Rapske/proximity-radar-card/blob/main/README.md)

# Proximity Radar Card

Wer ist zu Hause, wer kommt gerade, wer ist wie weit weg? Eine Radarkarte mit Entfernung, Himmelsrichtung und einer Auswertung bis zu 7 Tagen. Gemacht für die Integration **[Proximity](https://www.home-assistant.io/integrations/proximity)** von Home Assistant. Die Karte findet Zonen, Personen und Geräte selbst.

> Inoffizielles Community-Projekt. Nicht mit Home Assistant verbunden und nicht von Home Assistant unterstützt.

![Übersicht](images/de/uebersicht.png)

![Analyse](images/de/analyse.png)

Alle Bilder zeigen erfundene Beispieldaten.

## Installation über HACS

[![In HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=M-Rapske&repository=proximity-radar-card&category=plugin)

1. **HACS** öffnen und nach **Proximity Radar Card** suchen.
2. Den Eintrag öffnen und **Herunterladen** wählen.
3. Die Seite neu laden.

Noch nicht in der Suche? Lade die HACS-Daten neu oder füge `https://github.com/M-Rapske/proximity-radar-card` unter **HACS → ⋮ → Benutzerdefinierte Repositories** mit Typ **Dashboard** hinzu.

Falls HACS die Ressource nicht selbst einträgt, füge sie unter **Einstellungen → Dashboards → ⋮ → Ressourcen** als **JavaScript-Modul** hinzu:

```text
/hacsfiles/proximity-radar-card/proximity-radar-card.js
```

### Ohne HACS

`proximity-radar-card.js` nach `/config/www/` kopieren und `/local/proximity-radar-card.js` als **JavaScript-Modul** eintragen. Wer später zu HACS wechselt, entfernt diesen Eintrag, sonst kann die alte Version aktiv bleiben.

## Voraussetzungen

- Home Assistant 2024.8 oder neuer
- Die Integration **Proximity**, eingerichtet unter **Einstellungen → Geräte & Dienste**, mit mindestens einer Person oder einem Gerätetracker
- Standorte mit Koordinaten, zum Beispiel aus der Home-Assistant-App. Ein reiner WLAN-Tracker kennt nur „zu Hause“ und keine Entfernung.
- Für Verlauf und Analyse muss der Recorder die Proximity-Sensoren aufzeichnen (Standard).

## Funktionen

- **Radar:** Die Zone liegt in der Mitte, alle anderen stehen in der echten Himmelsrichtung. Laufende Punkte zeigen, wer näher kommt oder sich entfernt.
- **Am nächsten:** Entfernung und Richtung der Person, die außerhalb der Zone am nächsten ist
- **Ankunft:** geschätzte Zeit für alle, die gerade näher kommen
- **Rückweg:** geschätzte Zeit nach Hause für alle, die unterwegs sind, ganz ohne Kartendienst
- **Das fällt auf:** gleich da, gerade angekommen, gerade aufgebrochen, keine Position, Position veraltet
- **Letzte 24 Stunden:** wer wann vor Ort war
- **Analyse:** 24 Stunden, 3 Tage oder 7 Tage mit Anwesenheit, Entfernungsverlauf, Vergleich und Liste aller Ankünfte und Aufbrüche
- **Einklappbar:** Radar und alle Abschnitte lassen sich mit einem Tipp auf die Überschrift ein- und ausklappen. Die Karte merkt sich das auf jedem Gerät einzeln.
- **Mehrere Zonen:** Für jedes Proximity-Gerät gibt es eine eigene Taste.
- Hell und dunkel, grafischer Editor, Kilometer oder Meilen
- Deutsch, Englisch, Niederländisch, Französisch, Italienisch, Spanisch und Polnisch, je nach Sprache im Home-Assistant-Profil. Andere Sprachen sehen Englisch.

## Konfiguration

```yaml
type: custom:proximity-radar-card
```

| Option | Standard | Bedeutung |
|---|---|---|
| `title` | `Wer ist in der Nähe?` | Überschrift |
| `view` | `overview` | Startansicht: `overview` oder `analysis` |
| `collapsed` | – | Liste der Abschnitte, die zu Beginn eingeklappt sind: `radar`, `notes`, `people`, `day`, `key`, `chart`, `compare`, `events`. Was du danach selbst auf- oder zuklappst, hat Vorrang. |
| `device` | alle | Geräte-ID, um nur eine Proximity-Zone zu zeigen. Am einfachsten im Editor auswählen. |
| `exclude` | – | Liste von Personen oder Gerätetrackern, die nicht erscheinen |
| `zone` | automatisch | Zone für die Himmelsrichtung, zum Beispiel `zone.home`. Nur nötig, wenn die Karte sie nicht selbst erkennt. Bei mehreren Zonen zusammen mit `device` verwenden. |

## Gut zu wissen

- **Entfernung** ist Luftlinie bis zum Rand der Zone, so wie sie die Integration berechnet.
- **Ringe:** Jeder Ring steht für die zehnfache Entfernung. So bleiben nah und fern gleichzeitig erkennbar. Bilder, die sich überdecken würden, rückt die Karte etwas auseinander.
- **Ankunft** ist eine Schätzung aus dem Tempo der letzten 20 Minuten und der Luftlinie. Umwege und Stau kennt die Karte nicht.
- **Rückweg** lernt die Karte aus den Heimwegen der letzten 7 Tage: Wie lange hat es gedauert, bis diese Person aus dieser Entfernung wieder da war? Es zählt der mittlere Wert, Zwischenstopps sind enthalten. Gab es noch keinen passenden Heimweg, steht dort „grob“ und die Zeit kommt nur aus der Entfernung. Verkehr und Verkehrsmittel kennt die Karte nicht. Alles wird im Browser gerechnet, kein Standort geht an einen Dienst.
- **Richtung:** Home Assistant behält „kommt näher“ oder „entfernt sich“ bei, bis eine neue Position eintrifft. Nach 30 Minuten ohne neue Position zeigt die Karte deshalb an, dass die Angabe alt ist.
- **Ungenaue Positionen:** Wer die Zone für weniger als 5 Minuten verlässt, gilt in Verlauf und Analyse als durchgehend vor Ort.
- **Ignorierte Zonen** der Integration beachtet die Karte bei „am nächsten“, solange niemand vor Ort ist. In der Liste erscheinen alle.
- **Zeitraum:** Die Entfernung hat keine Langzeitstatistik. Die Analyse reicht deshalb höchstens 7 Tage zurück und nur so weit, wie der Recorder Daten aufbewahrt.
- **Privatsphäre:** Wer das Dashboard sieht, sieht auch, wo alle sind und wann sie kommen und gehen. Frag vorher, ob das in Ordnung ist.

## Vorschau ohne Home Assistant

`index.html` zeigt die Karte mit simulierten Daten (`python3 -m http.server`).

## Übersetzungen

Alle Texte stehen in `TEXT` in `proximity-radar-card.js`. Deutsch ist das Original, Englisch wird mitgepflegt. Die übrigen Sprachen wurden mit KI-Hilfe übersetzt. Verbesserungen sind willkommen.

## Lizenz

[MIT](LICENSE)
