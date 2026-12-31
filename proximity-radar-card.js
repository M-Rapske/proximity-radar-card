/*! Proximity Radar Card | MIT | for https://www.home-assistant.io/integrations/proximity */
const VERSION = "0.2.0";
const CARD_TYPE = "proximity-radar-card";
const DOMAIN = "proximity";
const MIN = 60e3, HOUR = 3600e3, DAY = 24 * HOUR;
/** Leaving the zone for less than this is treated as an inaccurate position. */
const SHORT_EXIT = 5 * MIN;
/** The direction sensor keeps its last value. Without a new position for this long it is no longer shown. */
const QUIET = 30 * MIN;

/** Sections that can be collapsed, with the text that names them. */
const FOLDS = { radar: "radarName", notes: "notes", people: "people", day: "day", key: "key", chart: "chart", compare: "compare", events: "events" };

const ICON = {
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19L21 7l-1.41-1.41z",
  chevron: "M8.59 16.58L13.17 12L8.59 7.41L10 6l6 6l-6 6z",
  home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  pin: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7m0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5",
  towards: "M19 9h-4V3H9v6H5l7 7zM5 18v2h14v-2z",
  away: "M9 16h6v-6h4l-7-7-7 7h4zM5 18h14v2H5z",
  still: "M6 5h4v14H6zM14 5h4v14h-4z",
  clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16m.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
  off: "M12 6.5a2.5 2.5 0 0 1 2.5 2.5c0 .74-.33 1.39-.83 1.85l3.63 3.63c.98-1.86 1.7-3.8 1.7-5.48 0-3.87-3.13-7-7-7-1.98 0-3.76.83-5.04 2.15l3.19 3.19c.46-.52 1.11-.84 1.85-.84m4.37 9.6-4.63-4.63-.11-.11L3.27 3 2 4.27l3.18 3.18C5.07 7.95 5 8.47 5 9c0 5.25 7 13 7 13s1.67-1.85 3.38-4.35L18.73 21 20 19.73z",
};

const TEXT = {
  de: {
    title: "Wer ist in der Nähe?", overview: "Übersicht", analysis: "Analyse", view: "Ansicht", zones: "Zone", loading: "Entfernungen werden geladen …", failed: "Die Sensorliste konnte nicht geladen werden. Neuer Versuch in einer Minute.",
    none: "Keine Proximity-Sensoren gefunden", noneText: "Richte unter Einstellungen → Geräte & Dienste die Integration Proximity ein und wähle dort Personen oder Geräte aus.",
    here: "Vor Ort", towards: "Kommt näher", away: "Entfernt sich", still: "Bewegt sich nicht", noDir: "Unterwegs", noPos: "Keine Position", allHere: "Alle sind da", of: (a, b) => `${a} von ${b}`, nearest: (n) => `${n} ist am nächsten`,
    eta: (d) => `Ankunft in etwa ${d}`, since: (x) => `seit ${x}`, quiet: (d) => `Seit ${d} keine neue Position`, radar: "Karte mit Entfernung und Himmelsrichtung", radarHint: "Luftlinie bis zum Rand der Zone. Norden ist oben, jeder Ring steht für die zehnfache Entfernung.", unplaced: (n) => `Ohne Richtung auf der Karte: ${n}`, dirs: ["N", "NO", "O", "SO", "S", "SW", "W", "NW"],
    back: (d) => `Rückweg etwa ${d}`, backRough: (d) => `Rückweg grob ${d}`, backHint: "Rückweg: geschätzt aus den Heimwegen der letzten 7 Tage. „Grob“ heißt: nur aus der Entfernung gerechnet.",
    radarName: "Radar",
    people: "Personen und Geräte", notes: "Das fällt auf", allFine: "Gerade fällt nichts auf", more: (n) => `${n} weitere anzeigen`, fewer: "Weniger anzeigen", day: "Letzte 24 Stunden", dayHint: "Farbig: vor Ort. Grau: unterwegs. Leer: keine Daten.", now: "Jetzt",
    range: "Zeitraum", r1: "24 Stunden", r3: "3 Tage", r7: "7 Tage", key: "Auf einen Blick", someone: "Jemand da", everyone: "Alle da", nobody: "Niemand da", farthest: "Am weitesten weg", share: (p) => `${p} der Zeit`, from: (d) => `Daten ab ${d}`, histErr: "Der Verlauf konnte nicht geladen werden.", histNone: "Noch kein Verlauf aufgezeichnet.",
    chart: "Entfernung im Verlauf", chartSub: "Die Skala ist gestaucht, damit nah und fern erkennbar bleiben.", compare: "Alle im Vergleich", person: "Name", time: "Zeit vor Ort", arrivals: "Ankünfte", longest: "Längste Abwesenheit", events: "Kommen und Gehen", noEvents: "In diesem Zeitraum ist niemand gekommen oder gegangen.", came: "Angekommen", left: "Aufgebrochen", today: "Heute", yesterday: "Gestern", and: "und",
    n: { soon: "Gleich da", came: "Gerade angekommen", left: "Gerade aufgebrochen", noPos: ["Keine Position", (n) => `${n}. Prüfe die Standortfreigabe in der App.`], quiet: "Position wird nicht mehr aktualisiert" },
    form: { title: "Titel", view: "Startansicht", device: "Nur dieses Proximity-Gerät zeigen", zone: "Zone (nur falls sie nicht erkannt wird)", collapsed: "Zu Beginn eingeklappt", exclude: "Personen oder Geräte ausschließen" },
  },
  en: {
    title: "Who is nearby?", overview: "Overview", analysis: "Analysis", view: "View", zones: "Zone", loading: "Loading distances …", failed: "The sensor list could not be loaded. Trying again in a minute.",
    none: "No Proximity sensors found", noneText: "Open Settings → Devices & services, set up the Proximity integration and select people or devices.",
    here: "In the zone", towards: "Getting closer", away: "Moving away", still: "Not moving", noDir: "Away", noPos: "No position", allHere: "Everyone is here", of: (a, b) => `${a} of ${b}`, nearest: (n) => `${n} is nearest`,
    eta: (d) => `Arriving in about ${d}`, since: (x) => `since ${x}`, quiet: (d) => `No new position for ${d}`, radar: "Map with distance and compass direction", radarHint: "Straight line to the edge of the zone. North is up, each ring is ten times the distance.", unplaced: (n) => `No direction on the map: ${n}`, dirs: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
    back: (d) => `Way back about ${d}`, backRough: (d) => `Way back roughly ${d}`, backHint: "Way back: estimated from returns in the last 7 days. “Roughly” means calculated from the distance only.",
    radarName: "Radar",
    people: "People and devices", notes: "Worth a look", allFine: "Nothing stands out right now", more: (n) => `Show ${n} more`, fewer: "Show less", day: "Last 24 hours", dayHint: "Coloured: in the zone. Grey: away. Empty: no data.", now: "Now",
    range: "Period", r1: "24 hours", r3: "3 days", r7: "7 days", key: "At a glance", someone: "Someone there", everyone: "Everyone there", nobody: "Nobody there", farthest: "Farthest away", share: (p) => `${p} of the time`, from: (d) => `Data from ${d}`, histErr: "The history could not be loaded.", histNone: "No history recorded yet.",
    chart: "Distance over time", chartSub: "The scale is compressed so that near and far both stay visible.", compare: "Everyone compared", person: "Name", time: "Time in the zone", arrivals: "Arrivals", longest: "Longest absence", events: "Coming and going", noEvents: "Nobody arrived or left in this period.", came: "Arrived", left: "Left", today: "Today", yesterday: "Yesterday", and: "and",
    n: { soon: "Almost there", came: "Just arrived", left: "Just left", noPos: ["No position", (n) => `${n}. Check the location permission in the app.`], quiet: "Position is no longer updated" },
    form: { title: "Title", view: "Start view", device: "Only show this Proximity device", zone: "Zone (only if it is not detected)", collapsed: "Collapsed at the start", exclude: "Exclude people or devices" },
  },
  nl: {
    title: "Wie is er in de buurt?", overview: "Overzicht", analysis: "Analyse", view: "Weergave", zones: "Zone", loading: "Afstanden worden geladen …", failed: "De sensorlijst kon niet worden geladen. Nieuwe poging over een minuut.",
    none: "Geen Proximity-sensoren gevonden", noneText: "Stel onder Instellingen → Apparaten & diensten de integratie Proximity in en kies daar personen of apparaten.",
    here: "In de zone", towards: "Komt dichterbij", away: "Gaat verder weg", still: "Beweegt niet", noDir: "Onderweg", noPos: "Geen positie", allHere: "Iedereen is er", of: (a, b) => `${a} van ${b}`, nearest: (n) => `${n} is het dichtstbij`,
    eta: (d) => `Aankomst over ongeveer ${d}`, since: (x) => `sinds ${x}`, quiet: (d) => `Al ${d} geen nieuwe positie`, radar: "Kaart met afstand en windrichting", radarHint: "Hemelsbreed tot de rand van de zone. Het noorden is boven, elke ring staat voor tien keer de afstand.", unplaced: (n) => `Zonder richting op de kaart: ${n}`, dirs: ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"],
    back: (d) => `Terugweg ongeveer ${d}`, backRough: (d) => `Terugweg grofweg ${d}`, backHint: "Terugweg: geschat op basis van de laatste 7 dagen. “Grofweg” betekent: alleen berekend uit de afstand.",
    radarName: "Radar",
    people: "Personen en apparaten", notes: "Dit valt op", allFine: "Er valt nu niets op", more: (n) => `Nog ${n} tonen`, fewer: "Minder tonen", day: "Laatste 24 uur", dayHint: "Gekleurd: in de zone. Grijs: onderweg. Leeg: geen gegevens.", now: "Nu",
    range: "Periode", r1: "24 uur", r3: "3 dagen", r7: "7 dagen", key: "In één oogopslag", someone: "Iemand aanwezig", everyone: "Iedereen aanwezig", nobody: "Niemand aanwezig", farthest: "Het verst weg", share: (p) => `${p} van de tijd`, from: (d) => `Gegevens vanaf ${d}`, histErr: "Het verloop kon niet worden geladen.", histNone: "Nog geen verloop vastgelegd.",
    chart: "Afstand in de tijd", chartSub: "De schaal is samengedrukt, zodat dichtbij en ver weg zichtbaar blijven.", compare: "Iedereen vergeleken", person: "Naam", time: "Tijd in de zone", arrivals: "Aankomsten", longest: "Langste afwezigheid", events: "Komen en gaan", noEvents: "In deze periode is niemand gekomen of vertrokken.", came: "Aangekomen", left: "Vertrokken", today: "Vandaag", yesterday: "Gisteren", and: "en",
    n: { soon: "Bijna daar", came: "Net aangekomen", left: "Net vertrokken", noPos: ["Geen positie", (n) => `${n}. Controleer de locatietoestemming in de app.`], quiet: "Positie wordt niet meer bijgewerkt" },
    form: { title: "Titel", view: "Startweergave", device: "Alleen dit Proximity-apparaat tonen", zone: "Zone (alleen als deze niet wordt herkend)", collapsed: "Bij het begin ingeklapt", exclude: "Personen of apparaten uitsluiten" },
  },
  fr: {
    title: "Qui est à proximité ?", overview: "Aperçu", analysis: "Analyse", view: "Vue", zones: "Zone", loading: "Chargement des distances …", failed: "La liste des capteurs n’a pas pu être chargée. Nouvel essai dans une minute.",
    none: "Aucun capteur Proximity trouvé", noneText: "Dans Paramètres → Appareils et services, configurez l’intégration Proximity et choisissez des personnes ou des appareils.",
    here: "Dans la zone", towards: "Se rapproche", away: "S’éloigne", still: "Immobile", noDir: "En déplacement", noPos: "Aucune position", allHere: "Tout le monde est là", of: (a, b) => `${a} sur ${b}`, nearest: (n) => `Au plus près : ${n}`,
    eta: (d) => `Arrivée dans environ ${d}`, since: (x) => `depuis ${x}`, quiet: (d) => `Aucune nouvelle position depuis ${d}`, radar: "Carte avec distance et direction", radarHint: "À vol d’oiseau jusqu’au bord de la zone. Le nord est en haut, chaque cercle représente dix fois la distance.", unplaced: (n) => `Sans direction sur la carte : ${n}`, dirs: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
    back: (d) => `Retour : environ ${d}`, backRough: (d) => `Retour : à peu près ${d}`, backHint: "Retour : estimé d’après les retours des 7 derniers jours. « À peu près » signifie : calculé uniquement d’après la distance.",
    radarName: "Radar",
    people: "Personnes et appareils", notes: "À remarquer", allFine: "Rien de particulier pour le moment", more: (n) => `Afficher ${n} de plus`, fewer: "Afficher moins", day: "Dernières 24 heures", dayHint: "En couleur : dans la zone. Gris : absent. Vide : aucune donnée.", now: "Maintenant",
    range: "Période", r1: "24 heures", r3: "3 jours", r7: "7 jours", key: "En un coup d’œil", someone: "Quelqu’un présent", everyone: "Tous présents", nobody: "Personne", farthest: "Le plus loin", share: (p) => `${p} du temps`, from: (d) => `Données depuis ${d}`, histErr: "L’historique n’a pas pu être chargé.", histNone: "Aucun historique enregistré.",
    chart: "Distance au fil du temps", chartSub: "L’échelle est resserrée pour que le proche et le lointain restent visibles.", compare: "Comparaison", person: "Nom", time: "Temps dans la zone", arrivals: "Arrivées", longest: "Plus longue absence", events: "Allées et venues", noEvents: "Aucune arrivée ni aucun départ pendant cette période.", came: "Arrivée", left: "Départ", today: "Aujourd’hui", yesterday: "Hier", and: "et",
    n: { soon: "Bientôt là", came: "Arrivée récente", left: "Départ récent", noPos: ["Aucune position", (n) => `${n}. Vérifiez l’autorisation de localisation dans l’application.`], quiet: "La position n’est plus mise à jour" },
    form: { title: "Titre", view: "Vue de départ", device: "Afficher seulement cet appareil Proximity", zone: "Zone (seulement si elle n’est pas reconnue)", collapsed: "Repliées au départ", exclude: "Exclure des personnes ou appareils" },
  },
  it: {
    title: "Chi è nei paraggi?", overview: "Panoramica", analysis: "Analisi", view: "Vista", zones: "Zona", loading: "Caricamento delle distanze …", failed: "Impossibile caricare l’elenco dei sensori. Nuovo tentativo tra un minuto.",
    none: "Nessun sensore Proximity trovato", noneText: "In Impostazioni → Dispositivi e servizi configura l’integrazione Proximity e scegli persone o dispositivi.",
    here: "Nella zona", towards: "Si avvicina", away: "Si allontana", still: "Non si muove", noDir: "In giro", noPos: "Nessuna posizione", allHere: "Ci sono tutti", of: (a, b) => `${a} di ${b}`, nearest: (n) => `Più vicino: ${n}`,
    eta: (d) => `Arrivo tra circa ${d}`, since: (x) => `arrivo: ${x}`, quiet: (d) => `Nessuna nuova posizione da ${d}`, radar: "Mappa con distanza e direzione", radarHint: "In linea d’aria fino al bordo della zona. Il nord è in alto, ogni anello vale dieci volte la distanza.", unplaced: (n) => `Senza direzione sulla mappa: ${n}`, dirs: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
    back: (d) => `Ritorno: circa ${d}`, backRough: (d) => `Ritorno: a grandi linee ${d}`, backHint: "Ritorno: stimato dai rientri degli ultimi 7 giorni. “A grandi linee” significa: calcolato solo dalla distanza.",
    radarName: "Radar",
    people: "Persone e dispositivi", notes: "Da notare", allFine: "Al momento niente da segnalare", more: (n) => `Mostra altri ${n}`, fewer: "Mostra meno", day: "Ultime 24 ore", dayHint: "Colorato: nella zona. Grigio: fuori. Vuoto: nessun dato.", now: "Ora",
    range: "Periodo", r1: "24 ore", r3: "3 giorni", r7: "7 giorni", key: "In sintesi", someone: "Qualcuno presente", everyone: "Tutti presenti", nobody: "Nessuno presente", farthest: "Più lontano", share: (p) => `${p} del tempo`, from: (d) => `Dati dal ${d}`, histErr: "Impossibile caricare lo storico.", histNone: "Ancora nessuno storico registrato.",
    chart: "Distanza nel tempo", chartSub: "La scala è compressa per rendere visibili vicino e lontano.", compare: "Tutti a confronto", person: "Nome", time: "Tempo nella zona", arrivals: "Arrivi", longest: "Assenza più lunga", events: "Arrivi e partenze", noEvents: "In questo periodo nessuno è arrivato o partito.", came: "Arrivo", left: "Partenza", today: "Oggi", yesterday: "Ieri", and: "e",
    n: { soon: "Quasi arrivato", came: "Arrivo recente", left: "Partenza recente", noPos: ["Nessuna posizione", (n) => `${n}. Controlla l’autorizzazione alla posizione nell’app.`], quiet: "La posizione non viene più aggiornata" },
    form: { title: "Titolo", view: "Vista iniziale", device: "Mostra solo questo dispositivo Proximity", zone: "Zona (solo se non viene riconosciuta)", collapsed: "Chiuse all’inizio", exclude: "Escludi persone o dispositivi" },
  },
  es: {
    title: "¿Quién está cerca?", overview: "Resumen", analysis: "Análisis", view: "Vista", zones: "Zona", loading: "Cargando distancias …", failed: "No se pudo cargar la lista de sensores. Nuevo intento en un minuto.",
    none: "No se encontraron sensores Proximity", noneText: "En Ajustes → Dispositivos y servicios configura la integración Proximity y elige personas o dispositivos.",
    here: "En la zona", towards: "Se acerca", away: "Se aleja", still: "No se mueve", noDir: "Fuera", noPos: "Sin posición", allHere: "Están todos", of: (a, b) => `${a} de ${b}`, nearest: (n) => `Más cerca: ${n}`,
    eta: (d) => `Llega en unos ${d}`, since: (x) => `desde ${x}`, quiet: (d) => `Sin nueva posición desde hace ${d}`, radar: "Mapa con distancia y dirección", radarHint: "En línea recta hasta el borde de la zona. El norte está arriba, cada anillo equivale a diez veces la distancia.", unplaced: (n) => `Sin dirección en el mapa: ${n}`, dirs: ["N", "NE", "E", "SE", "S", "SO", "O", "NO"],
    back: (d) => `Vuelta: unos ${d}`, backRough: (d) => `Vuelta: a grandes rasgos ${d}`, backHint: "Vuelta: estimada con los regresos de los últimos 7 días. «A grandes rasgos» significa: calculada solo con la distancia.",
    radarName: "Radar",
    people: "Personas y dispositivos", notes: "Llama la atención", allFine: "Ahora mismo no destaca nada", more: (n) => `Mostrar ${n} más`, fewer: "Mostrar menos", day: "Últimas 24 horas", dayHint: "Color: en la zona. Gris: fuera. Vacío: sin datos.", now: "Ahora",
    range: "Periodo", r1: "24 horas", r3: "3 días", r7: "7 días", key: "De un vistazo", someone: "Hay alguien", everyone: "Están todos", nobody: "No hay nadie", farthest: "Más lejos", share: (p) => `${p} del tiempo`, from: (d) => `Datos desde ${d}`, histErr: "No se pudo cargar el historial.", histNone: "Aún no hay historial.",
    chart: "Distancia a lo largo del tiempo", chartSub: "La escala está comprimida para que se vea lo cercano y lo lejano.", compare: "Comparación", person: "Nombre", time: "Tiempo en la zona", arrivals: "Llegadas", longest: "Ausencia más larga", events: "Idas y venidas", noEvents: "Nadie ha llegado ni salido en este periodo.", came: "Llegada", left: "Salida", today: "Hoy", yesterday: "Ayer", and: "y",
    n: { soon: "Casi ha llegado", came: "Llegada reciente", left: "Salida reciente", noPos: ["Sin posición", (n) => `${n}. Revisa el permiso de ubicación en la app.`], quiet: "La posición ya no se actualiza" },
    form: { title: "Título", view: "Vista inicial", device: "Mostrar solo este dispositivo Proximity", zone: "Zona (solo si no se reconoce)", collapsed: "Contraídas al inicio", exclude: "Excluir personas o dispositivos" },
  },
  pl: {
    title: "Kto jest w pobliżu?", overview: "Przegląd", analysis: "Analiza", view: "Widok", zones: "Strefa", loading: "Wczytywanie odległości …", failed: "Nie udało się wczytać listy czujników. Kolejna próba za minutę.",
    none: "Nie znaleziono czujników Proximity", noneText: "W Ustawienia → Urządzenia i usługi skonfiguruj integrację Proximity i wybierz osoby lub urządzenia.",
    here: "W strefie", towards: "Zbliża się", away: "Oddala się", still: "Bez ruchu", noDir: "Poza strefą", noPos: "Brak pozycji", allHere: "Wszyscy są", of: (a, b) => `${a} z ${b}`, nearest: (n) => `Najbliżej: ${n}`,
    eta: (d) => `Przybycie za około ${d}`, since: (x) => `od ${x}`, quiet: (d) => `Brak nowej pozycji od ${d}`, radar: "Mapa z odległością i kierunkiem", radarHint: "W linii prostej do granicy strefy. Północ jest u góry, każdy pierścień to dziesięć razy większa odległość.", unplaced: (n) => `Bez kierunku na mapie: ${n}`, dirs: ["Pn", "Pn-Wsch", "Wsch", "Pd-Wsch", "Pd", "Pd-Zach", "Zach", "Pn-Zach"],
    back: (d) => `Powrót: około ${d}`, backRough: (d) => `Powrót: z grubsza ${d}`, backHint: "Powrót: szacowany na podstawie powrotów z ostatnich 7 dni. „Z grubsza” oznacza: obliczony tylko z odległości.",
    radarName: "Radar",
    people: "Osoby i urządzenia", notes: "Warto zauważyć", allFine: "Teraz nic się nie wyróżnia", more: (n) => `Pokaż więcej: ${n}`, fewer: "Pokaż mniej", day: "Ostatnie 24 godziny", dayHint: "Kolor: w strefie. Szary: poza strefą. Puste: brak danych.", now: "Teraz",
    range: "Okres", r1: "24 godziny", r3: "3 dni", r7: "7 dni", key: "W skrócie", someone: "Ktoś obecny", everyone: "Wszyscy obecni", nobody: "Nikogo nie ma", farthest: "Najdalej", share: (p) => `${p} czasu`, from: (d) => `Dane od ${d}`, histErr: "Nie udało się wczytać historii.", histNone: "Nie zapisano jeszcze historii.",
    chart: "Odległość w czasie", chartSub: "Skala jest ściśnięta, aby było widać to, co blisko, i to, co daleko.", compare: "Porównanie wszystkich", person: "Nazwa", time: "Czas w strefie", arrivals: "Przybycia", longest: "Najdłuższa nieobecność", events: "Przybycia i wyjścia", noEvents: "W tym okresie nikt nie przybył ani nie wyszedł.", came: "Przybycie", left: "Wyjście", today: "Dziś", yesterday: "Wczoraj", and: "i",
    n: { soon: "Już prawie", came: "Niedawne przybycie", left: "Niedawne wyjście", noPos: ["Brak pozycji", (n) => `${n}. Sprawdź uprawnienia do lokalizacji w aplikacji.`], quiet: "Pozycja nie jest już aktualizowana" },
    form: { title: "Tytuł", view: "Widok początkowy", device: "Pokaż tylko to urządzenie Proximity", zone: "Strefa (tylko jeśli nie zostanie rozpoznana)", collapsed: "Zwinięte na początku", exclude: "Wyklucz osoby lub urządzenia" },
  },
};
const textFor = (lang) => TEXT[String(lang || "en").toLowerCase().split(/[-_]/)[0]] || TEXT.en;

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[name]}"/></svg>`;
const num = (v) => { if (v == null || v === "" || typeof v === "boolean") return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sumOf = (l) => l.reduce((a, b) => a + b, 0);

const MILE = 1609.344, METERS = { m: 1, km: 1000, cm: 0.01, mm: 0.001, ft: 0.3048, in: 0.0254, yd: 0.9144, mi: MILE, nmi: 1852 };
/** Distance in meters, whatever unit the sensor is set to. */
export const toMeters = (state, unit) => { const v = num(state), f = METERS[unit || "m"]; return v == null || !f ? null : v * f; };

const rad = Math.PI / 180;
/** Distance in meters and compass direction in degrees from a to b, both [latitude, longitude]. */
export function course([la, lo], [lb, lp]) {
  const y1 = la * rad, y2 = lb * rad, dx = (lp - lo) * rad, h = Math.sin((y2 - y1) / 2) ** 2 + Math.cos(y1) * Math.cos(y2) * Math.sin(dx / 2) ** 2;
  return { m: 12742e3 * Math.asin(Math.min(1, Math.sqrt(h))), deg: (Math.atan2(Math.sin(dx) * Math.cos(y2), Math.cos(y1) * Math.sin(y2) - Math.sin(y1) * Math.cos(y2) * Math.cos(dx)) / rad + 360) % 360 };
}
const place = (s) => { const a = num(s?.attributes?.latitude), b = num(s?.attributes?.longitude); return a == null || b == null ? null : [a, b]; };

/** Groups the sensors of the integration: one entry per monitored zone with everyone it tracks. */
export function buildZones(list, hass, hide = new Set()) {
  const zones = new Map(), byId = new Map(list.map((r) => [r.id, r.entity_id]));
  for (const r of list) {
    if (r.platform !== DOMAIN || r.disabled_by || !r.config_entry_id || !hass.states[r.entity_id]) continue;
    const entry = r.config_entry_id, uid = String(r.unique_id || ""); if (!uid.startsWith(`${entry}_`)) continue;
    if (!zones.has(entry)) { const d = hass.devices?.[r.device_id]; zones.set(entry, { id: entry, device: r.device_id, title: d?.name || "", name: d?.name_by_user || d?.name || "", people: new Map() }); }
    const z = zones.get(entry), key = uid.slice(entry.length + 1);
    if (key === "nearest" || key === "dir_of_travel") continue; if (key === "dist_to_zone") { z.nearest = r.entity_id; continue; }
    const m = /^(.+)_(dist_to_zone|dir_of_travel)$/.exec(key); if (!m) continue;
    const tracked = byId.get(m[1]) || (m[1].includes(".") ? m[1] : null); if (tracked && hide.has(tracked)) continue;
    if (!z.people.has(m[1])) z.people.set(m[1], { id: m[1], tracked });
    z.people.get(m[1])[m[2] === "dist_to_zone" ? "dist" : "dir"] = r.entity_id;
  }
  const out = [];
  for (const z of zones.values()) {
    z.people = [...z.people.values()].filter((p) => p.dist).sort((a, b) => (a.id < b.id ? -1 : 1));
    z.people.forEach((p, i) => {
      const s = hass.states[p.tracked], pic = s?.attributes.entity_picture; p.color = i < 8 ? i : 8; // the colour belongs to the person, not to the order
      p.name = String(s?.attributes.friendly_name || p.tracked || hass.states[p.dist].attributes.friendly_name || p.dist); p.picture = typeof pic === "string" ? pic : null;
    });
    const one = (p) => p.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase(), all = z.people.map(one);
    z.people.forEach((p, i) => { p.short = all.indexOf(all[i]) !== all.lastIndexOf(all[i]) ? [...p.name].slice(0, 2).join("") : all[i]; }); // Anna and Alex: An, Al
    if (z.people.length || z.nearest) out.push(z);
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
/** The integration does not say which zone it monitors: match the name first, then the measured distances. */
export function findZone(z, hass) {
  const all = Object.values(hass.states).filter((s) => s.entity_id.startsWith("zone.") && place(s)), same = (s) => String(s.attributes.friendly_name || "").toLowerCase();
  const seen = z.people.map((p) => ({ at: place(hass.states[p.tracked]), m: toMeters(hass.states[p.dist]?.state, hass.states[p.dist]?.attributes.unit_of_measurement) })).filter((x) => x.at && x.m > 0);
  const off = (s) => (seen.length ? sumOf(seen.map((x) => Math.abs(course(place(s), x.at).m - (num(s.attributes.radius) || 0) - x.m) / Math.max(x.m, 200))) / seen.length : null);
  const title = z.title.toLowerCase(), named = all.find((s) => same(s) === title) || all.find((s) => same(s) === title.replace(/ \d+$/, "")); if (named) return named.entity_id;
  const best = all.map((s) => [off(s), s]).filter(([o]) => o != null && o < 0.1).sort((a, b) => a[0] - b[0])[0]; return best ? best[1].entity_id : null;
}

/** Turns [[time, meters|null], ...] into stays: { s: "in"|"out"|"none", a, b, max, cut }. cut: it began before the period. */
export function stays(series, from, to) {
  let raw = [];
  series.forEach(([t, m], i) => {
    const a = Math.max(t, from), b = Math.min(series[i + 1]?.[0] ?? to, to); if (b <= a) return;
    const s = m == null ? "none" : m > 0 ? "out" : "in", last = raw.at(-1);
    if (last?.s === s) { last.b = b; if (m > last.max) { last.max = m; last.at = a; } } else raw.push({ s, a, b, max: m || 0, at: a, cut: t <= from || (!i && t > from) });
  });
  const join = (l) => l.reduce((o, x) => { const p = o.at(-1); if (p?.s === x.s) { p.b = x.b; if (x.max > p.max) { p.max = x.max; p.at = x.at; } } else o.push({ ...x }); return o; }, []);
  raw = join(raw.map((x, i) => (x.s === "none" && x.b - x.a <= QUIET && raw[i - 1] && raw[i + 1] ? { ...x, s: raw[i - 1].s } : x))); // short gaps, for example a restart
  return join(raw.map((x, i) => (x.s === "out" && x.b - x.a < SHORT_EXIT && raw[i - 1]?.s === "in" && raw[i + 1]?.s === "in" ? { ...x, s: "in", max: 0 } : x)));
}
/** Arrivals and departures between stays. */
export const movesOf = (segs) => segs.flatMap((x, i) => { const p = segs[i - 1]?.s; return p === "in" && x.s === "out" ? [{ kind: "left", t: x.a }] : p === "out" && x.s === "in" ? [{ kind: "came", t: x.a }] : []; });
/** How long someone, everyone or nobody was in the zone. */
export function together(lists, from, to) {
  const cuts = [...new Set([from, to, ...lists.flat().flatMap((x) => [x.a, x.b])])].filter((t) => t >= from && t <= to).sort((a, b) => a - b), out = { someone: 0, everyone: 0, nobody: 0, known: 0 };
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], w = cuts[i] - a, s = lists.map((l) => l.find((x) => x.a <= a && x.b > a)?.s || "none"), any = s.includes("in"); if (!any && s.includes("none")) continue;
    out.known += w; if (any) out.someone += w; else out.nobody += w; if (s.every((x) => x === "in")) out.everyone += w;
  }
  return out;
}
/** Minutes until arrival at the pace of the last 20 minutes, or null if there is no clear approach. */
export function arrival(series, now) {
  const last = series.at(-1); if (!(last?.[1] > 0) || now - last[0] > 10 * MIN) return null;
  const l = []; for (let i = series.length - 1; i >= 0 && series[i][0] >= last[0] - 20 * MIN && series[i][1] > 0 && (!l.length || series[i][1] >= l[0][1]); i--) l.unshift(series[i]);
  const w = last[0] - l[0][0]; if (w < 2 * MIN) return null;
  const pace = (l[0][1] - last[1]) / w; if (pace * 1000 < 0.8) return null; // slower than 3 km/h
  const min = (last[1] / pace - (now - last[0])) / MIN; return min > 180 ? null : Math.max(1, Math.round(min));
}
/** Minutes the way back took from this distance on earlier returns (median), or null if there was none. */
export function learned(series, m) {
  const edge = m * 0.93, took = []; let from = 0; // 0.93: the same place is never reported at exactly the same distance
  series.forEach(([t, v], i) => {
    if (v == null) { from = i + 1; return; } if (v > 0) return; // now in the zone: look back to where the way crossed this distance
    if (i > from && series[i - 1][1] > 0) {
      let k = i - 1; while (k >= from && series[k][1] > 0 && series[k][1] < edge) k--;
      if (k >= from && series[k][1] >= edge) {
        const [a, x] = series[k], [z, y] = series[k + 1], near = z - a <= 15 * MIN;
        // After a long stay the start is unknown: extend the measured part to the whole distance.
        const w = near ? t - (a + ((z - a) * (x - edge)) / (x - y || 1)) : y > m * 0.3 ? ((t - z) * m) / y : 0, pace = m / (w / 1000);
        if (w >= MIN && pace > 0.5 && pace < 70) took.push(w / MIN);
      }
    }
    from = i;
  });
  took.sort((p, q) => p - q); const h = took.length >> 1; return took.length ? Math.max(1, Math.round(took.length % 2 ? took[h] : (took[h - 1] + took[h]) / 2)) : null;
}
/** Minutes by rule of thumb: 1.3 times the straight line at a pace that grows with the distance. Null beyond 500 km. */
export function guessed(m) {
  if (!(m > 0) || m > 500e3) return null;
  const km = (m * 1.3) / 1000, pts = [[0, 5], [1, 10], [5, 25], [20, 45], [60, 70], [150, 90]], i = pts.findIndex(([x]) => km < x), v = i < 0 ? 90 : pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (km - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0]);
  const min = (km / v) * 60; return min > 15 ? Math.round(min / 5) * 5 : Math.max(1, Math.round(min));
}
/** Rings of the radar in meters, from outside to inside. Each one is a tenth of the one before. */
export function ringsFor(list, unit = 1000) {
  const max = Math.max(...list, 1) / unit, min = Math.min(...list) / unit, p = 10 ** Math.floor(Math.log10(max)), outer = Math.max(1, [1, 2, 5, 10].map((x) => x * p).find((x) => x >= max * 0.999));
  const n = clamp(Math.ceil(Math.log10(outer / min) - 0.3) + 1, 3, 5); return Array.from({ length: n }, (_, i) => (outer * unit) / 10 ** i);
}
const OUT = 86, IN = 42;
export const radiusOf = (m, rings) => clamp(OUT + Math.log10(m / rings[0]) * ((OUT - IN) / (rings.length - 1)), 34, OUT);
/** Moves faces apart that would cover each other. Points are [x, y] around the center. */
export function spread(points, gap) {
  const l = points.map((p) => [...p]);
  for (let n = 0; n < 60; n++) {
    let moved = false;
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      let dx = l[j][0] - l[i][0], dy = l[j][1] - l[i][1], d = Math.hypot(dx, dy); if (d >= gap - 0.05) continue; if (d < 0.01) { dx = 0.6 + i * 0.1; dy = 0.8; d = 1; }
      const k = (gap - Math.hypot(l[j][0] - l[i][0], l[j][1] - l[i][1])) / 2 / d; l[i][0] -= dx * k; l[i][1] -= dy * k; l[j][0] += dx * k; l[j][1] += dy * k; moved = true;
    }
    for (const p of l) { const r = Math.hypot(...p), k = r < 34 ? 34 / (r || 1) : r > 92 ? 92 / r : 1; p[0] *= k; p[1] *= k; }
    if (!moved) break;
  }
  return l;
}

const STYLE = `
:host { display:block; --good:#0a7d5f; --medium:#a86400; --bad:#c9302a; --p0:#1f74c4; --p1:#d9541e; --p2:#00a383; --p3:#b07a00; --p4:#7a55c7; --p5:#5b9a1f; --p6:#c93c7e; --p7:#1b9dbd; --p8:#6b7a82;
  --ink:var(--primary-text-color,#16242b); --muted:var(--secondary-text-color,#5b6a72); --surface:var(--ha-card-background,var(--card-background-color,#fff));
  --accent:var(--primary-color,#0288d1); --line:color-mix(in srgb,var(--ink) 13%,transparent); --tint:color-mix(in srgb,var(--ink) 5%,var(--surface)); }
:host([dark]) { --good:#37d3ab; --medium:#ffc04a; --bad:#ff7169; --p0:#3f92e6; --p1:#ea6a30; --p2:#12a886; --p3:#c98f0c; --p4:#957ce6; --p5:#5fa52a; --p6:#e0558f; --p7:#22a5c0; --p8:#93a1a9; }
* { box-sizing:border-box; }
ha-card { display:block; overflow:clip; color:var(--ink); background:var(--surface); border-radius:var(--ha-card-border-radius,12px); font-family:var(--ha-font-family-body,var(--primary-font-family,system-ui,sans-serif)); font-size:14px; line-height:1.45; container-type:inline-size; }
button { font:inherit; color:inherit; cursor:pointer; } button:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
h2,h3,h4,p { margin:0; } [hidden] { display:none !important; }
.i { flex:none; width:20px; height:20px; fill:currentColor; }
.wrap { padding:20px; }
.head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; }
h2 { font-size:20px; font-weight:600; line-height:1.25; overflow-wrap:anywhere; }
h3 { font-size:16px; font-weight:600; } .sub { color:var(--muted); }
.seg { display:inline-flex; flex-wrap:wrap; padding:3px; border-radius:20px; background:var(--tint); }
.seg button { min-height:36px; padding:0 14px; border:0; border-radius:17px; background:none; }
.seg button[aria-pressed=true] { background:var(--surface); box-shadow:0 1px 3px rgba(0,0,0,.25); font-weight:600; }
.facts { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:16px 20px; margin-top:12px; }
.fact { min-width:0; } .fact span { display:block; font-size:13px; color:var(--muted); } .fact b { display:block; font-size:20px; font-weight:600; line-height:1.3; overflow-wrap:anywhere; } .fact small { display:block; font-size:13px; color:var(--muted); overflow-wrap:anywhere; }
.notes { margin:10px 0 0; padding:0; list-style:none; border-radius:14px; background:var(--tint); }
.notes li + li { border-top:1px solid var(--line); }
.note { display:flex; gap:12px; width:100%; padding:12px 14px; } .note b { display:block; font-weight:600; } .note span { color:var(--muted); overflow-wrap:anywhere; }
.note .i { margin-top:1px; } .s-warn { color:var(--medium); } .s-info { color:var(--muted); } .s-ok { color:var(--good); }
.link { min-height:40px; padding:0; border:0; background:none; color:var(--ink); font-weight:600; text-align:left; text-decoration:underline; text-underline-offset:3px; }
svg.p { overflow:visible; } svg.p path { fill:none; stroke-linejoin:round; stroke-linecap:round; vector-effect:non-scaling-stroke; }
.hint { margin-top:10px; color:var(--muted); font-size:13px; }
.plot { position:relative; margin-top:16px; } .plot h4 { font-size:13px; font-weight:600; } .plot h4 span { font-weight:400; color:var(--muted); }
.area { position:relative; margin:6px 0 0 64px; touch-action:pan-y; } .area svg { display:block; width:100%; height:100%; }
.y { position:absolute; right:calc(100% + 8px); transform:translateY(-50%); font-size:12px; color:var(--muted); white-space:nowrap; font-variant-numeric:tabular-nums; }
.xs { position:relative; height:18px; margin:4px 0 0 64px; font-size:12px; color:var(--muted); } .xs span { position:absolute; transform:translateX(-50%); white-space:nowrap; }
.cross { position:absolute; top:0; bottom:0; width:1px; background:var(--ink); opacity:.45; pointer-events:none; }
.read { min-height:20px; margin-top:8px; font-size:13px; font-variant-numeric:tabular-nums; color:var(--muted); } .read b { color:var(--ink); font-weight:600; }
.cols { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); gap:0 32px; align-items:start; }
.scroll { overflow-x:auto; margin-top:8px; } table { width:100%; border-collapse:collapse; font-variant-numeric:tabular-nums; } th { font-size:13px; font-weight:400; color:var(--muted); text-align:right; vertical-align:bottom; padding:6px 0 6px 12px; } td { padding:9px 0 9px 12px; border-top:1px solid var(--line); text-align:right; white-space:nowrap; } th:first-child,td:first-child { padding-left:0; text-align:left; } td small { color:var(--muted); }
.msg { padding:48px 20px; text-align:center; color:var(--muted); } .msg b { display:block; color:var(--ink); font-size:16px; }
section { margin-top:28px; } .sechead { display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:8px 12px; margin-bottom:10px; }
dl { margin:8px 0 0; } dl div { display:flex; justify-content:space-between; gap:14px; padding:9px 0; border-top:1px solid var(--line); } dl div:first-child { border-top:0; } dt { min-width:0; } dd { margin:0; text-align:right; font-weight:600; font-variant-numeric:tabular-nums; } dd small { display:block; font-size:13px; font-weight:400; color:var(--muted); }
.c0 { --c:var(--p0); } .c1 { --c:var(--p1); } .c2 { --c:var(--p2); } .c3 { --c:var(--p3); } .c4 { --c:var(--p4); } .c5 { --c:var(--p5); } .c6 { --c:var(--p6); } .c7 { --c:var(--p7); } .c8 { --c:var(--p8); }
.face { position:relative; flex:none; display:inline-flex; align-items:center; justify-content:center; width:38px; height:38px; border-radius:50%; border:3px solid var(--c); background:color-mix(in srgb,var(--c) 26%,var(--surface)); color:var(--ink); font-size:13px; font-weight:700; line-height:1; overflow:hidden; } .face img { width:100%; height:100%; object-fit:cover; }
.dot { flex:none; display:inline-block; width:11px; height:11px; border-radius:50%; background:var(--c); } .who { display:inline-flex; align-items:center; gap:8px; }
.legend { display:flex; flex-wrap:wrap; gap:4px 16px; margin-top:8px; font-size:13px; color:var(--muted); } .legend span { display:inline-flex; align-items:center; gap:7px; }
.list { margin:8px 0 0; padding:0; list-style:none; } .list li { display:flex; align-items:center; gap:12px; min-height:64px; padding:10px 0; border-top:1px solid var(--line); } .list.wide { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); gap:0 32px; } .list.plain li { min-height:0; }
.info { flex:1; min-width:0; } .info b { display:block; font-weight:600; overflow-wrap:anywhere; } .info small { display:block; font-size:13px; color:var(--muted); overflow-wrap:anywhere; } .off .face,.off .info { opacity:.5; } .list .i { color:var(--muted); }
.gridl { stroke:var(--line); stroke-width:1; } svg.p .ln { stroke:var(--c); stroke-width:2.5; }
.tabs { margin-top:16px; }
.fold button { display:flex; align-items:center; gap:6px; width:100%; min-height:44px; margin-left:-4px; padding:0; border:0; background:none; font-weight:600; text-align:left; } .fold .i { color:var(--muted); } .fold [aria-expanded=true] .i { transform:rotate(90deg); } .fold button:hover span { text-decoration:underline; text-underline-offset:3px; }
.fold small { margin-left:auto; font-size:14px; font-weight:400; color:var(--muted); } section { margin-top:14px; } section:has(> .fold [aria-expanded=false]) { margin-top:8px; } .fold small,.sechead .fold span { white-space:nowrap; } .sechead { align-items:center; margin-bottom:6px; } .map .fold { font-size:14px; } .map .radar { margin-top:4px; }
.hero { --c:var(--accent); display:flex; flex-wrap:wrap; align-items:center; gap:20px 32px; margin-top:16px; padding:24px; border-radius:20px; background:linear-gradient(155deg,color-mix(in srgb,var(--c) 24%,var(--surface)),color-mix(in srgb,var(--c) 7%,var(--surface)) 75%); }
.hero.c0 { --c:var(--p0); } .hero.c1 { --c:var(--p1); } .hero.c2 { --c:var(--p2); } .hero.c3 { --c:var(--p3); } .hero.c4 { --c:var(--p4); } .hero.c5 { --c:var(--p5); } .hero.c6 { --c:var(--p6); } .hero.c7 { --c:var(--p7); } .hero.c8 { --c:var(--p8); } .hero.ok { --c:var(--good); }
.say { flex:1 1 230px; min-width:0; } .cond { display:flex; align-items:center; gap:10px; font-size:16px; font-weight:600; overflow-wrap:anywhere; } .cond .i { width:26px; height:26px; color:var(--c); }
.lead { display:block; margin-top:8px; font-size:56px; font-weight:600; line-height:1.05; letter-spacing:-.03em; font-variant-numeric:tabular-nums; } .lead small { margin-left:8px; font-size:26px; font-weight:400; letter-spacing:0; } .lead.word { font-size:38px; overflow-wrap:anywhere; }
.how { margin-top:8px; font-size:15px; } .how b { font-weight:600; } .how span { display:block; color:var(--muted); }
.count { display:flex; flex-wrap:wrap; gap:12px 24px; margin-top:22px; } .count span { font-size:13px; color:var(--muted); } .count b { display:block; font-size:18px; font-weight:600; color:var(--ink); font-variant-numeric:tabular-nums; }
.map { flex:0 1 360px; min-width:min(100%,250px); margin:0 auto; } .map.shut { flex:0 0 auto; min-width:0; margin:0; align-self:flex-end; } .radar { position:relative; width:100%; aspect-ratio:1; } .radar svg.r { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.radar .ring { fill:color-mix(in srgb,var(--ink) 3%,transparent); stroke:color-mix(in srgb,var(--ink) 20%,transparent); stroke-width:.6; } .radar .core { fill:color-mix(in srgb,var(--good) 20%,var(--surface)); stroke:var(--good); stroke-width:1; } .radar .axis { stroke:color-mix(in srgb,var(--ink) 9%,transparent); stroke-width:.6; }
.radar .way { fill:none; stroke:var(--c); stroke-width:1.5; stroke-linecap:round; stroke-dasharray:.1 4.9; animation:flow 1.2s linear infinite; } .radar .way.still { stroke-width:1; opacity:.45; animation:none; } .radar .way.away { animation-direction:reverse; } @keyframes flow { to { stroke-dashoffset:-5; } }
.radar em,.radar .north { position:absolute; transform:translate(-50%,-50%); font-style:normal; font-size:12px; line-height:1; color:var(--muted); white-space:nowrap; pointer-events:none; } .radar em { padding:2px 5px; border-radius:8px; background:color-mix(in srgb,var(--surface) 82%,transparent); } .radar .north { font-weight:700; color:var(--ink); }
.at { position:absolute; width:44px; height:44px; margin:-22px 0 0 -22px; padding:0; display:flex; align-items:center; justify-content:center; border:0; border-radius:50%; background:none; } .at .face { box-shadow:0 1px 5px rgba(0,0,0,.35); } .at.old .face { border-style:dashed; } .at.in { width:32px; height:32px; margin:-16px 0 0 -16px; } .at.in .face { width:30px; height:30px; border-width:2px; font-size:11px; box-shadow:none; }
.mid { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); display:flex; color:var(--good); } .mid .i { width:26px; height:26px; }
.row { display:flex; align-items:center; gap:12px; width:100%; min-height:66px; padding:10px 0; border:0; background:none; text-align:left; } .list li.item { display:block; min-height:0; padding:0; } .row .dist { flex:none; text-align:right; font-size:18px; font-weight:600; font-variant-numeric:tabular-nums; } .row .dist small { display:block; font-size:13px; font-weight:400; color:var(--muted); } .row:hover .info b { text-decoration:underline; text-underline-offset:3px; }
.row .info small { display:flex; align-items:center; gap:5px; } .row .info small .i { width:16px; height:16px; } .row .info small.go .i { color:var(--good); } .row > .i { color:var(--muted); }
.bands { display:grid; grid-template-columns:minmax(60px,max-content) 1fr; gap:10px 14px; align-items:center; margin-top:10px; padding:16px 18px 12px; border-radius:16px; background:var(--tint); } .bands > b { max-width:130px; font-size:13px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.band { position:relative; height:18px; } .band i { position:absolute; top:0; bottom:0; min-width:2px; border-radius:5px; } .band .in { background:var(--c); } .band .out { top:7px; bottom:7px; border-radius:2px; background:color-mix(in srgb,var(--ink) 24%,transparent); }
.bands .xs { grid-column:2; margin:0; } .xs span:first-child { transform:none; } .xs span:last-child { transform:translateX(-100%); } .charts .xs span:first-child,.charts .xs:not(.end) span:last-child { transform:translateX(-50%); }
.when { color:var(--muted); font-variant-numeric:tabular-nums; }
@container (max-width:560px) { .hero { padding:20px; } .map { flex-basis:100%; max-width:340px; } .map.shut { flex-basis:100%; margin-top:-8px; } .lead { font-size:46px; } .lead.word { font-size:32px; } }
@container (max-width:480px) { .wrap { padding:16px; } .facts { grid-template-columns:1fr 1fr; } .hero { padding:16px; } .seg button { padding:0 11px; } table { font-size:13px; } th { font-size:12px; } td,th { padding-left:8px; } .hours span:nth-child(even) { display:none; } .bands { padding:14px 12px 10px; } .bands > b { max-width:78px; } .area,.charts .xs { margin-left:52px; } }
@media (prefers-reduced-motion:reduce) { * { transition:none !important; animation:none !important; } }
`;

/* Home Assistant provides HTMLElement; the fallback lets Node import the calculations for tests. */
const Base = globalThis.HTMLElement || class {};

class ProximityRadarCard extends Base {
  static getStubConfig() { return {}; }
  static getConfigForm() {
    const f = textFor(document.querySelector("home-assistant")?.hass?.language || document.documentElement.lang || navigator.language), t = f.form;
    return {
      schema: [{ name: "title", selector: { text: {} } }, { name: "view", selector: { select: { mode: "dropdown", options: ["overview", "analysis"].map((value) => ({ value, label: f[value] })) } } },
        { name: "collapsed", selector: { select: { multiple: true, mode: "dropdown", options: Object.entries(FOLDS).map(([value, k]) => ({ value, label: f[k] })) } } },
        { name: "device", selector: { device: { filter: [{ integration: DOMAIN }] } } }, { name: "exclude", selector: { entity: { multiple: true, filter: [{ domain: "person" }, { domain: "device_tracker" }] } } }, { name: "zone", selector: { entity: { filter: [{ domain: "zone" }] } } }],
      computeLabel: (item) => t[item.name],
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {}; this._slots = new Map(); this._range = 1; this._raw = {};
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="wrap"></div></ha-card>`;
    this._wrap = this.shadowRoot.querySelector(".wrap");
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.shadowRoot.addEventListener("error", (e) => { if (e.target.tagName === "IMG") e.target.replaceWith(e.target.alt); }, true); // no picture: show the initials
    this._wrap.addEventListener("pointermove", (e) => this._hover(e));
    this._wrap.addEventListener("pointerdown", (e) => this._hover(e));
    this._wrap.addEventListener("pointerleave", () => this._hover(null));
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.exclude != null && !Array.isArray(config.exclude)) throw new Error("exclude must be a list");
    if (config.zone && !String(config.zone).startsWith("zone.")) throw new Error("zone must be a zone entity");
    if (config.collapsed != null && !Array.isArray(config.collapsed)) throw new Error("collapsed must be a list");
    this._config = config; this._foldMap = null; this._view = config.view === "analysis" ? "analysis" : "overview"; this._model = null; this._schedule(); this._load();
  }
  set hass(hass) {
    const before = this._hass; this._hass = hass; this.toggleAttribute("dark", Boolean(hass?.themes?.darkMode));
    if (before && before.entities === hass.entities && before.devices === hass.devices && this._watch && !this._watch.some((id) => before.states[id] !== hass.states[id]) && before.locale === hass.locale && before.language === hass.language && before.themes === hass.themes) return;
    this._model = null; this._schedule(); this._load();
  }
  get hass() { return this._hass; }
  connectedCallback() { clearInterval(this._timer); this._timer = setInterval(() => { if (!document.hidden) { this._model = null; this._load(); this._schedule(); } }, MIN); this._schedule(); this._load(); }
  disconnectedCallback() { clearInterval(this._timer); }
  getCardSize() { return 9; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }
  _schedule() { if (this._frame) return; this._frame = requestAnimationFrame(() => { this._frame = null; this._draw(); }); }

  /* ---------- formatting ---------- */
  get t() { return textFor(this._hass?.locale?.language || this._hass?.language); }
  get _lang() { return this._hass?.locale?.language || this._hass?.language || "en"; }
  get _zone() { return this._hass?.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone; }
  get _miles() { return this._hass?.config?.unit_system?.length === "mi"; }
  _n(v, digits = 0) { return new Intl.NumberFormat(this._lang, { minimumFractionDigits: 0, maximumFractionDigits: digits }).format(v || 0); }
  /** [number, unit] in the unit system of Home Assistant. */
  _far(m) { if (this._miles) { const v = m / MILE; return [this._n(v, v < 0.1 ? 2 : v < 99.95 ? 1 : 0), "mi"]; } return m < 999.5 ? [this._n(m), "m"] : [this._n(m / 1000, m < 99950 ? 1 : 0), "km"]; }
  _dist(m) { return this._far(m).join(" "); }
  _unit(v, unit, unitDisplay = "short") { return new Intl.NumberFormat(this._lang, { style: "unit", unit, unitDisplay, maximumFractionDigits: 0 }).format(v); }
  _dur(ms) { const min = Math.max(1, Math.round(ms / MIN)), h = Math.floor(min / 60), d = Math.floor(h / 24); return h < 1 ? this._unit(min, "minute") : h < 48 ? [this._unit(h, "hour"), min % 60 && h < 24 ? this._unit(min % 60, "minute") : ""].filter(Boolean).join(" ") : [this._unit(d, "day", "long"), h % 24 ? this._unit(h % 24, "hour") : ""].filter(Boolean).join(" "); }
  _pct(v) { return new Intl.NumberFormat(this._lang, { style: "percent" }).format(v || 0); }
  _fmt(ms, o) { return new Intl.DateTimeFormat(this._lang, { timeZone: this._zone, ...o }).format(ms); }
  _time(ms) { const f = this._hass.locale?.time_format, hour12 = f === "12" ? true : f === "24" ? false : undefined; return this._fmt(ms, { hour: "2-digit", minute: "2-digit", hour12 }); }
  _dayKey(ms) { return new Intl.DateTimeFormat("en-CA", { timeZone: this._zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms); }
  _when(ms) { const k = this._dayKey(ms), now = Date.now(); return `${k === this._dayKey(now) ? this.t.today : k === this._dayKey(now - DAY) ? this.t.yesterday : this._fmt(ms, { weekday: "short", day: "numeric", month: "numeric" })}, ${this._time(ms)}`; }
  _stamp(ms) { return `${this._fmt(ms, { weekday: "short", day: "numeric", month: "numeric" })}, ${this._time(ms)}`; }
  _names(l) { return l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} ${this.t.and} ${l.at(-1)}`; }
  _face(p) { const s = p.short; return `<span class="face c${p.color}">${p.picture ? `<img src="${esc(p.picture)}" alt="${esc(s)}">` : esc(s)}</span>`; }
  _who(p) { return `<span class="who c${p.color}"><i class="dot"></i>${esc(p.name)}</span>`; }

  /* ---------- data ---------- */
  _series(id, m, at) {
    const l = this._raw[id] || []; // live values are kept, so the way between two history requests is complete
    if (Number.isFinite(at) && (!l.length || (at > l.at(-1)[0] && l.at(-1)[1] !== m))) l.push([at, m]);
    return l;
  }
  _build() {
    if (!this._list) return null;
    if (this._model) return this._model;
    const h = this._hass, c = this._config, now = Date.now(); let zones = buildZones(this._list, h, new Set(c.exclude || []));
    if (c.device) zones = zones.filter((z) => z.device === c.device);
    const z = zones.find((x) => x.id === this._pick) || zones[0], watch = this._list.filter((r) => r.platform === DOMAIN).map((r) => r.entity_id);
    if (!z) { this._watch = watch; return (this._model = { zones, z: null }); }
    z.zone = (zones.length === 1 || c.device) && c.zone && h.states[c.zone] ? c.zone : findZone(z, h);
    const center = place(h.states[z.zone]), stamp = (id) => Date.parse(h.states[id]?.last_updated) || 0;
    for (const p of z.people) {
      const s = h.states[p.dist], who = h.states[p.tracked], at = place(who); p.m = toMeters(s.state, s.attributes.unit_of_measurement);
      p.seen = Math.max(stamp(p.dist), stamp(p.dir), stamp(p.tracked)); p.series = this._series(p.dist, p.m, Date.parse(s.last_changed || s.last_updated));
      const dir = h.states[p.dir]?.state, moving = dir === "towards" || dir === "away_from"; p.quiet = p.m > 0 && moving && now - p.seen > QUIET ? now - p.seen : 0;
      p.state = p.m == null ? "none" : p.m === 0 ? "in" : p.quiet ? "quiet" : dir === "towards" ? "towards" : dir === "away_from" ? "away" : dir === "stationary" ? "still" : "out";
      if (p.m > 0 && center && at) p.deg = course(center, at).deg;
      if (p.state === "towards") p.eta = arrival(p.series, now);
      if (p.m > 0 && !p.quiet && !p.eta && this._rawFor) { const known = learned(p.series, p.m), min = known ?? guessed(p.m); if (min) p.back = (known ? this.t.back : this.t.backRough)(this._dur(min * MIN)); }
      p.segs = stays(p.series, now - 7 * DAY, now); const last = p.segs.at(-1); p.since = p.state === "in" && last?.s === "in" && !last.cut ? last.a : null;
      if (p.m > 0 && who && !["home", "not_home", "unknown", "unavailable"].includes(who.state) && num(who.state) == null) p.where = who.state;
      else if (p.m > 0 && who?.state === "home" && z.zone !== "zone.home") p.where = h.states["zone.home"]?.attributes.friendly_name;
    }
    z.people.sort((a, b) => (a.m ?? Infinity) - (b.m ?? Infinity) || a.name.localeCompare(b.name));
    // The integration leaves out people in ignored zones. While someone is in the zone, its value is 0 and the card looks at the others itself.
    const near = z.nearest && toMeters(h.states[z.nearest]?.state, h.states[z.nearest]?.attributes.unit_of_measurement), out = z.people.filter((p) => p.m > 0);
    z.first = (near > 0 && out.find((p) => Math.abs(p.m - near) <= 10 + near / 100)) || out[0] || null;
    this._watch = [...watch, ...z.people.map((p) => p.tracked), z.zone].filter(Boolean);
    return (this._model = { zones, z, now });
  }
  async _load() {
    if (!this._hass?.callWS || !this.isConnected || this._busy) return;
    this._busy = true;
    try { await this._fetch(); } finally { this._busy = false; }
  }
  async _fetch() {
    const ws = (q) => this._hass.callWS(q), now = Date.now();
    if (!this._list || this._listFor !== this._hass.entities) { // the list with the unique IDs is only read again when an entity changes
      if (this._listError && now - this._listAt < MIN - 1000) return;
      const mark = this._hass.entities; this._listAt = now;
      try { this._list = await ws({ type: "config/entity_registry/list" }); this._listFor = mark; this._listError = false; }
      catch (error) { this._listError = true; console.warn(`${CARD_TYPE}: registry`, error); }
      this._model = null; this._schedule(); if (!this._list) return;
    }
    const z = this._build()?.z; if (!z) return;
    const ids = z.people.map((p) => p.dist), key = ids.join(); if (!ids.length || (this._rawFor === key && now - this._rawAt < 5 * MIN)) return;
    try {
      const r = await ws({ type: "history/history_during_period", start_time: new Date(now - 7 * DAY).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true });
      for (const id of ids) { const unit = this._hass.states[id]?.attributes.unit_of_measurement; this._raw[id] = (r[id] || []).map((x) => [(x.lc ?? x.lu) * 1000, toMeters(x.s, unit)]); }
      this._error = false;
    } catch (error) { this._error = true; console.warn(`${CARD_TYPE}: history`, error); }
    this._rawFor = key; this._rawAt = now; this._model = null; this._schedule();
  }

  /* ---------- drawing ---------- */
  _draw() {
    if (!this._hass) return;
    const t = this.t, m = this._build(), msg = (a, b = "") => this._patch([["msg", `<div class="msg"><b>${a}</b><p>${b}</p></div>`]]);
    if (!m) return msg(this._listError ? t.failed : t.loading);
    if (!m.z || !m.z.people.length) return msg(t.none, t.noneText);
    const z = m.z, name = this._hass.states[z.zone]?.attributes.friendly_name || z.name;
    const head = `<div class="head"><div><h2>${esc(this._config.title || t.title)}</h2><p class="sub">${esc(name)}</p></div><div class="seg" role="group" aria-label="${t.view}">${["overview", "analysis"].map((k) => `<button data-view="${k}" data-key="v-${k}" aria-pressed="${this._view === k}">${t[k]}</button>`).join("")}</div></div>`;
    const tabs = m.zones.length > 1 ? `<div class="seg tabs" role="group" aria-label="${t.zones}">${m.zones.map((x) => `<button data-pick="${esc(x.id)}" data-key="z-${esc(x.id)}" aria-pressed="${x === z}">${esc(x.name)}</button>`).join("")}</div>` : "";
    this._patch([["head", head], ["tabs", tabs], ...(this._view === "analysis" ? this._analysis(m) : [["hero", this._heroHtml(z)], ["notes", this._notesHtml(z, m.now)], ["people", this._peopleHtml(z)], ["day", this._dayHtml(z, m.now)]])]);
  }
  /** Replaces only the parts whose markup changed, so focus and scrolling survive live updates. */
  _patch(parts) {
    const keys = parts.map((p) => p[0]).join("|");
    if (keys !== this._keys) { this._wrap.textContent = ""; this._slots.clear(); this._keys = keys; }
    for (const [key, html] of parts) {
      let slot = this._slots.get(key);
      if (!slot) { slot = { el: document.createElement("div") }; this._slots.set(key, slot); this._wrap.append(slot.el); }
      if (slot.html === html) continue;
      const focus = this.shadowRoot.activeElement, name = focus && slot.el.contains(focus) ? focus.dataset.key : null, left = slot.el.querySelector(".scroll")?.scrollLeft;
      slot.el.innerHTML = html; slot.html = html;
      if (name) slot.el.querySelector(`[data-key="${CSS.escape(name)}"]`)?.focus({ preventScroll: true });
      if (left) slot.el.querySelector(".scroll").scrollLeft = left;
    }
  }

  /* ---------- collapsing ---------- */
  /** What was opened or closed on this device; without a choice the configuration decides. */
  get _folds() {
    if (!this._foldMap) { this._foldMap = {}; try { const v = JSON.parse(localStorage.getItem(this._foldKey)); if (v && typeof v === "object") this._foldMap = v; } catch { /* no storage: only until the page is reloaded */ } }
    return this._foldMap;
  }
  get _foldKey() { return [CARD_TYPE, this._config.device, this._config.title].filter(Boolean).join(":"); }
  _shut(key) { return this._folds[key] ?? (this._config.collapsed || []).includes(key); }
  _fold(key, note = "") { const shut = this._shut(key); return `<h3 class="fold"><button data-fold="${key}" data-key="f-${key}" aria-expanded="${!shut}">${icon("chevron")}<span>${this.t[FOLDS[key]]}</span>${shut && note !== "" ? `<small>${note}</small>` : ""}</button></h3>`; }

  /* ---------- overview ---------- */
  _status(p) { const t = this.t; return { in: t.here, towards: t.towards, away: t.away, still: t.still, out: t.noDir, none: t.noPos, quiet: t.quiet(this._dur(p.quiet)) }[p.state]; }
  _ic(p) { return { in: "home", towards: "towards", away: "away", still: "still", out: "pin", none: "off", quiet: "clock" }[p.state]; }
  _compass(p) { return p.deg == null ? "" : this.t.dirs[Math.round(p.deg / 45) % 8]; }
  _heroHtml(z) {
    const t = this.t, n = (s) => z.people.filter((p) => p.state === s).length, p = z.first, all = n("in") === z.people.length, count = (a, b) => `<span>${a}<b>${b}</b></span>`;
    let say;
    if (p) { const [v, u] = this._far(p.m); say = `<div class="cond">${this._face(p)}${esc(t.nearest(p.name))}</div><b class="lead">${v}<small>${u}</small></b><p class="how"><b>${this._status(p)}</b>${p.eta ? `<span>${t.eta(this._dur(p.eta * MIN))}</span>` : `${p.back ? `<span>${esc(p.back)}</span>` : ""}${p.where ? `<span>${esc(p.where)}</span>` : ""}`}</p>`; }
    else say = `<div class="cond">${icon(all ? "home" : "off")}${esc(this._hass.states[z.zone]?.attributes.friendly_name || z.name)}</div><b class="lead word">${all ? t.allHere : n("in") ? `${t.here}: ${t.of(n("in"), z.people.length)}` : t.noPos}</b>`;
    return `<div class="hero ${p ? `c${p.color}` : all ? "ok" : ""}"><div class="say">${say}<div class="count">${count(t.here, t.of(n("in"), z.people.length))}${count(t.towards, n("towards"))}${count(t.away, n("away"))}</div></div><div class="map ${this._shut("radar") ? "shut" : ""}">${this._fold("radar")}${this._shut("radar") ? "" : this._radar(z)}</div></div>${this._shut("radar") ? "" : `<p class="hint">${t.radarHint}</p>`}`;
  }
  _radar(z) {
    const t = this.t, on = z.people.filter((p) => p.m > 0 && p.deg != null), lost = z.people.filter((p) => p.m > 0 && p.deg == null), here = z.people.filter((p) => p.state === "in"), rings = ringsFor(on.length ? on.map((p) => p.m) : [1000], this._miles ? MILE : 1000);
    const step = (OUT - IN) / (rings.length - 1), pts = spread(on.map((p) => { const r = radiusOf(p.m, rings); return [r * Math.sin(p.deg * rad), -r * Math.cos(p.deg * rad)]; }), 25), pos = ([x, y]) => `left:${((100 + x) / 2).toFixed(2)}%;top:${((100 + y) / 2).toFixed(2)}%`;
    const ways = on.map((p, i) => { const [x, y] = pts[i], r = Math.hypot(x, y), a = 22 / r, b = (r - 12) / r; if (b <= a) return ""; return `<path class="way ${p.state === "away" ? "away" : p.state === "towards" ? "" : "still"} c${p.color}" d="M${(100 + x * b).toFixed(1)} ${(100 + y * b).toFixed(1)}L${(100 + x * a).toFixed(1)} ${(100 + y * a).toFixed(1)}"/>`; }).join("");
    const label = (p) => esc([p.name, p.m ? `${this._dist(p.m)} ${this._compass(p)}` : "", this._status(p)].filter(Boolean).join(", ")), faces = on.map((p, i) => `<button class="at ${p.state === "quiet" ? "old" : ""}" style="${pos(pts[i])}" data-info="${esc(p.dist)}" data-key="r-${esc(p.id)}" aria-label="${label(p)}" title="${label(p)}">${this._face(p)}</button>`).join("");
    const many = here.length > 4, shown = many ? here.slice(0, 3) : here, k = shown.length + (many ? 1 : 0), spot = (i) => (k === 1 ? [0, 0] : [Math.sin((i / k) * 2 * Math.PI - Math.PI / 2) * (k === 2 ? 9 : 11), -Math.cos((i / k) * 2 * Math.PI - Math.PI / 2) * (k === 2 ? 9 : 11)]);
    const inside = shown.map((p, i) => `<button class="at in" style="${pos(spot(i))}" data-info="${esc(p.dist)}" data-key="r-${esc(p.id)}" aria-label="${label(p)}" title="${label(p)}">${this._face(p)}</button>`).join("") + (many ? `<span class="at in" style="${pos(spot(k - 1))}"><span class="face c8">+${here.length - 3}</span></span>` : "");
    // The distances stand on the side of the rings where the fewest faces are.
    const side = [135, 225, 45, 315, 180, 90].map((d) => { const u = [Math.sin(d * rad), -Math.cos(d * rad)], at = rings.map((_, i) => u.map((c) => c * (OUT - i * step))); return { at, free: Math.min(99, ...at.flatMap((a) => pts.map((q) => Math.hypot(a[0] - q[0], a[1] - q[1])))) }; }).reduce((a, b) => (b.free > a.free + 4 && a.free < 22 ? b : a));
    return `<div class="radar" role="group" aria-label="${t.radar}"><svg class="r" viewBox="0 0 200 200" aria-hidden="true"><path class="axis" d="M100 14V186M14 100H186"/>${rings.map((_, i) => `<circle class="ring" cx="100" cy="100" r="${(OUT - i * step).toFixed(1)}"/>`).join("")}<circle class="core" cx="100" cy="100" r="${k > 1 ? 23 : 19}"/>${ways}</svg><span class="north" style="left:50%;top:3%">${t.dirs[0]}</span>${rings.map((r, i) => `<em style="${pos(side.at[i])}">${this._dist(r)}</em>`).join("")}${here.length ? inside : `<span class="mid">${icon(z.zone === "zone.home" ? "home" : "pin")}</span>`}${faces}</div>${lost.length ? `<p class="hint">${esc(t.unplaced(this._names(lost.map((p) => p.name))))}</p>` : ""}`;
  }
  _notesHtml(z, now) {
    const t = this.t, list = [], add = (level, ic, title, text) => list.push({ level, ic, title, text });
    for (const p of z.people) if (p.eta && p.eta <= 15) add("ok", "towards", t.n.soon, `${p.name}: ${t.eta(this._dur(p.eta * MIN))}`);
    for (const kind of ["came", "left"]) { const l = z.people.map((p) => [p, movesOf(p.segs).at(-1)]).filter(([, e]) => e?.kind === kind && now - e.t <= QUIET); if (l.length) add(kind === "came" ? "ok" : "info", kind === "came" ? "home" : "away", t.n[kind], l.map(([p, e]) => `${p.name}, ${this._time(e.t)}`).join(" · ")); }
    const lost = z.people.filter((p) => p.state === "none"); if (lost.length) add("warn", "off", t.n.noPos[0], t.n.noPos[1](this._names(lost.map((p) => p.name))));
    for (const p of z.people) if (p.quiet) add("info", "clock", t.n.quiet, `${p.name}: ${t.quiet(this._dur(p.quiet))}`);
    const shown = this._allNotes ? list : list.slice(0, 3), rest = list.length - 3;
    return `<section>${this._fold("notes", list.length || "")}${this._shut("notes") ? "" : `${list.length ? `<ul class="notes">${shown.map((n) => `<li><div class="note">${icon(n.ic, `s-${n.level}`)}<div><b>${n.title}</b><span>${esc(n.text)}</span></div></div></li>`).join("")}</ul>${rest > 0 ? `<button class="link" data-act="notes" data-key="notes">${this._allNotes ? t.fewer : t.more(rest)}</button>` : ""}` : `<div class="notes"><div class="note">${icon("check", "s-ok")}<div>${t.allFine}</div></div></div>`}`}</section>`;
  }
  _peopleHtml(z) {
    const t = this.t;
    return `<section>${this._fold("people", t.of(z.people.filter((p) => p.state === "in").length, z.people.length))}${this._shut("people") ? "" : `<ul class="list wide">${z.people.map((p) => {
      const more = p.eta ? t.eta(this._dur(p.eta * MIN)) : p.since ? t.since(this._dayKey(p.since) === this._dayKey(Date.now()) ? this._time(p.since) : this._stamp(p.since)) : [p.where, p.back].filter(Boolean).join(" · ");
      return `<li class="item"><button class="row" data-info="${esc(p.dist)}" data-key="p-${esc(p.id)}">${this._face(p)}<span class="info"><b>${esc(p.name)}</b><small class="${p.state === "towards" || p.state === "in" ? "go" : ""}">${icon(this._ic(p))}${this._status(p)}</small>${more ? `<small>${esc(more)}</small>` : ""}</span>${p.m > 0 ? `<span class="dist">${this._dist(p.m)}<small>${this._compass(p)}</small></span>` : ""}${icon("chevron")}</button></li>`;
    }).join("")}</ul>${z.people.some((p) => p.back) ? `<p class="hint">${t.backHint}</p>` : ""}`}</section>`;
  }
  _dayHtml(z, now) { const t = this.t, b = this._bands(z, now - DAY, now, 1); return b ? `<section>${this._fold("day")}${this._shut("day") ? "" : `${b}<p class="hint">${t.dayHint}</p>`}</section>` : ""; }
  _bands(z, from, to, days) {
    const rows = [...z.people].sort((a, b) => a.name.localeCompare(b.name)).map((p) => [p, stays(p.series, from, to).filter((x) => x.s !== "none")]); if (!this._raw[z.people[0].dist] || !rows.some(([, l]) => l.length)) return "";
    const x = (v) => (((v - from) / (to - from)) * 100).toFixed(2);
    return `<div class="bands">${rows.map(([p, l]) => `<b title="${esc(p.name)}">${esc(p.name)}</b><div class="band c${p.color}" role="img" aria-label="${esc(`${p.name}: ${this.t.here} ${this._dur(sumOf(l.filter((s) => s.s === "in").map((s) => s.b - s.a)))}`)}">${l.map((s) => `<i class="${s.s}" style="left:${x(s.a)}%;width:${(x(s.b) - x(s.a)).toFixed(2)}%" title="${esc(`${s.s === "in" ? this.t.here : this.t.noDir}: ${this._time(s.a)} – ${this._time(s.b)}`)}"></i>`).join("")}</div>`).join("")}<div class="xs ${days === 1 ? "hours" : ""}">${days === 1 ? [0, 0.25, 0.5, 0.75].map((q) => `<span style="left:${q * 100}%">${this._time(from + q * (to - from))}</span>`).join("") : this._midnights(from, to).map(([v, l]) => `<span style="left:${x(v)}%">${l}</span>`).join("")}<span style="left:100%">${this.t.now}</span></div></div>`;
  }
  /** Every start of a day between two points, with the name of the day. */
  _midnights(from, to) { const out = []; let k = this._dayKey(from); for (let v = Math.ceil(from / HOUR) * HOUR; v < to; v += HOUR) { const d = this._dayKey(v); if (d !== k) { k = d; out.push([v, this._fmt(v, { weekday: "short" })]); } } return out; }

  /* ---------- analysis ---------- */
  _analysis(m) {
    const t = this.t, z = m.z, to = m.now, from = to - this._range * DAY, rows = [...z.people].sort((a, b) => a.name.localeCompare(b.name)).map((p) => ({ p, l: stays(p.series, from, to) })).filter((r) => r.l.some((x) => x.s !== "none"));
    const head = (sub) => `<div class="sechead"><div>${this._fold("key")}<p class="sub">${sub}</p></div><div class="seg" role="group" aria-label="${t.range}">${[1, 3, 7].map((k) => `<button data-range="${k}" data-key="g-${k}" aria-pressed="${this._range === k}">${t[`r${k}`]}</button>`).join("")}</div></div>`;
    if (!this._rawFor || this._error || !rows.length) return [["key", `<section>${head(!this._rawFor ? t.loading : this._error ? t.histErr : t.histNone)}</section>`]];
    const begin = Math.min(...rows.map((r) => r.l.find((x) => x.s !== "none").a)), g = together(rows.map((r) => r.l), from, to), fact = (a, b, c = "") => `<div class="fact"><span>${a}</span><b>${b}</b><small>${c}</small></div>`, part = (v) => (v ? this._dur(v) : "–"), pc = (v) => (g.known ? t.share(this._pct(v / g.known)) : "");
    const far = rows.flatMap((r) => r.l.map((x) => ({ p: r.p, m: x.max, at: x.at }))).reduce((a, b) => (b.m > a.m ? b : a));
    const facts = `<section>${head(begin - from > HOUR ? t.from(this._when(begin)) : t[`r${this._range}`])}${this._shut("key") ? "" : `<div class="facts">${fact(t.someone, part(g.someone), pc(g.someone))}${rows.length > 1 ? fact(t.everyone, part(g.everyone), pc(g.everyone)) : ""}${fact(t.nobody, part(g.nobody), pc(g.nobody))}${fact(t.farthest, far.m ? this._dist(far.m) : "–", far.m ? `${esc(far.p.name)}, ${this._when(far.at)}` : "")}</div>${this._bands(z, from, to, this._range)}<p class="hint">${t.dayHint}</p>`}</section>`;
    const table = `<section>${this._fold("compare")}${this._shut("compare") ? "" : `<div class="scroll"><table><thead><tr>${[t.person, t.time, t.arrivals, t.longest, t.farthest].map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(({ p, l }) => {
      const inside = sumOf(l.filter((x) => x.s === "in").map((x) => x.b - x.a)), known = sumOf(l.filter((x) => x.s !== "none").map((x) => x.b - x.a)), out = l.filter((x) => x.s === "out"), top = Math.max(0, ...l.map((x) => x.max));
      return `<tr><td>${this._who(p)}</td><td>${part(inside)}<br><small>${this._pct(inside / known)}</small></td><td>${movesOf(l).filter((e) => e.kind === "came").length}</td><td>${part(Math.max(0, ...out.map((x) => x.b - x.a)))}</td><td>${top ? this._dist(top) : "–"}</td></tr>`;
    }).join("")}</tbody></table></div>`}</section>`;
    const moves = rows.flatMap((r) => movesOf(r.l).map((e) => ({ ...e, p: r.p }))).sort((a, b) => b.t - a.t), shown = this._allMoves ? moves.slice(0, 60) : moves.slice(0, 6);
    const events = `<section>${this._fold("events", moves.length || "")}${this._shut("events") ? "" : `${moves.length ? `<ul class="list wide">${shown.map((e) => `<li>${this._face(e.p)}<div class="info"><b>${esc(e.p.name)}</b><small>${t[e.kind]}</small></div><span class="when">${this._when(e.t)}</span></li>`).join("")}</ul>${moves.length > 6 ? `<button class="link" data-act="moves" data-key="moves">${this._allMoves ? t.fewer : t.more(Math.min(60, moves.length) - 6)}</button>` : ""}` : `<p class="hint">${t.noEvents}</p>`}`}</section>`;
    return [["key", facts], ["chart", this._chart(rows, from, to)], ["compare", table], ["events", events]];
  }
  _chart(rows, from, to) {
    const t = this.t, f = (m) => Math.log10(1 + m / 100), unit = this._miles ? MILE : 1000, top = Math.max(200, ...rows.flatMap((r) => r.l.map((x) => x.max))), max = f(top) * 1.05, Y = (m) => (100 - (f(m) / max) * 100).toFixed(2), X = (v) => (((clamp(v, from, to) - from) / (to - from)) * 1000).toFixed(1);
    const ticks = [0, ...[0.1, 1, 10, 100, 1000, 10000].map((x) => x * unit).filter((x) => x <= top * 1.02)];
    // Between two distant readings the value is kept instead of drawing a slope that nobody measured.
    const path = (l) => { let d = "", last = null; const s = l.filter(([v], i) => v >= from || l[i + 1]?.[0] > from); for (const [v, m] of [...s, ...(s.length ? [[to, s.at(-1)[1]]] : [])]) { if (m == null) { if (last) d += `H${X(v)}`; last = null; continue; } if (!last) d += `M${X(v)} ${Y(m)}`; else { if (v - last > 15 * MIN) d += `H${X(v)}`; d += `L${X(v)} ${Y(m)}`; } last = v; } return d; };
    const at = (l, v) => { let m = null; for (const [a, b] of l) { if (a > v) break; m = b; } return m; };
    this._hoverAt = (q) => { const v = from + q * (to - from); return [`<b>${this._when(v)}</b>`, ...rows.map(({ p }) => { const m = at(p.series, v); return `${esc(p.name)} <b>${m == null ? "–" : m === 0 ? t.here : this._dist(m)}</b>`; })].join(" · "); };
    const xs = this._range === 1 ? [...[0, 0.25, 0.5, 0.75].map((q) => [q * 100, this._time(from + q * (to - from))]), [100, t.now]] : this._midnights(from, to).map(([v, l]) => [X(v) / 10, l]);
    return `<section>${this._fold("chart")}${this._shut("chart") ? "" : `<p class="sub">${t.chartSub}</p><div class="legend">${rows.map((r) => `<span class="c${r.p.color}"><i class="dot"></i>${esc(r.p.name)}</span>`).join("")}</div><div class="charts"><p class="read">&nbsp;</p><div class="plot"><div class="area" style="height:200px"><svg class="p" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">${ticks.map((y) => `<path class="gridl" d="M0 ${Y(y)}H1000"/>`).join("")}${rows.map((r) => `<path class="ln c${r.p.color}" d="${path(r.p.series)}"/>`).join("")}</svg>${ticks.map((y) => `<span class="y" style="top:${Y(y)}%">${y ? this._dist(y) : "0"}</span>`).join("")}<div class="cross" hidden></div></div></div><div class="xs ${this._range === 1 ? "end hours" : ""}">${xs.map(([x, l]) => `<span style="left:${Number(x).toFixed(2)}%">${l}</span>`).join("")}</div></div>`}</section>`;
  }
  _hover(e) {
    const box = e?.composedPath().find((x) => x.classList?.contains("charts")), plot = box?.querySelector(".area");
    if (!plot) { if (this._lit) { this._lit = false; this._wrap.querySelectorAll(".cross").forEach((x) => { x.hidden = true; }); const r = this._wrap.querySelector(".read"); if (r) r.innerHTML = "&nbsp;"; } return; }
    const rect = plot.getBoundingClientRect(), q = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999);
    this._lit = true; const x = box.querySelector(".cross"); x.hidden = false; x.style.left = `${q * 100}%`; box.querySelector(".read").innerHTML = this._hoverAt(q);
  }

  /* ---------- actions ---------- */
  _click(e) {
    const el = e.target.closest?.("button"); if (!el) return; const d = el.dataset;
    if (d.fold) { this._folds[d.fold] = !this._shut(d.fold); try { localStorage.setItem(this._foldKey, JSON.stringify(this._folds)); } catch { /* see _folds */ } this._draw(); }
    else if (d.view) { this._view = d.view; this._draw(); }
    else if (d.pick) { this._pick = d.pick; this._model = null; this._draw(); this._load(); }
    else if (d.range) { this._range = Number(d.range); this._draw(); }
    else if (d.act === "notes") { this._allNotes = !this._allNotes; this._draw(); }
    else if (d.act === "moves") { this._allMoves = !this._allMoves; this._draw(); }
    else if (d.info) this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: d.info } }));
  }
}

if (globalThis.customElements && !customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, ProximityRadarCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: CARD_TYPE, name: "Proximity Radar Card", description: "Wer ist in der Nähe, wer kommt, wer geht? Für die Integration Proximity / Who is nearby, who is coming, who is leaving? For the Proximity integration", preview: true, documentationURL: `https://github.com/M-Rapske/${CARD_TYPE}` });
  console.info(`%c ${CARD_TYPE} ${VERSION}`, "font-weight:bold");
}
