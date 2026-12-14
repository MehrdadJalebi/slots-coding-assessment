import type { Category } from './schedule/slots'

const en = {
  invalidConfig: 'VITE_API_BASE_URL must be an HTTP(S) origin. Check .env.local and restart the app.',
  title: 'Terminal slot capacity', timezone: 'Time zone', language: 'Language',
  connecting: 'Connecting', live: 'Live', reconnecting: 'Reconnecting', offline: 'Stream offline',
  lastUpdate: 'Last update', latestSlot: 'Latest slot change', goToSlot: 'View slot', noUpdates: 'Waiting for a slot change', slotStatus: 'Status', show: 'Show',
  reconnect: 'Reconnect live stream', retryLoad: 'Retry initial load', missedUpdates: 'Changes missed while disconnected may still be missing.', awaitingStream: 'The live stream is connecting.', unappliedUpdates: 'Some live updates could not be applied.', refresh: 'Refresh', refreshFailed: 'Could not load the schedule.',
  showing: 'Showing the last known schedule.', retry: 'Use Retry initial load to try again.',
  loading: 'Loading schedule…', empty: 'No time slots are scheduled.',
  previousDay: 'Previous day', nextDay: 'Next day', scheduleDays: 'Schedule days',
  week: 'Week', day: 'Day', dayUnit: 'day', daysUnit: 'days', date: 'Date', category: 'Category', all: 'All',
  noMatch: 'No slots match this view.', weekly: 'Weekly schedule', view: 'Schedule view',
  time: 'Time', noSlot: 'No matching slot', green: 'Available', yellow: 'Limited', red: 'Almost full',
  free: 'free', booked: 'booked', close: 'Close details', duration: 'Duration', minutes: 'minutes',
  capacity: 'Booked capacity', stale: 'The displayed values may be out of date.',
  synced: 'Initial schedule loaded', syncing: 'Synchronizing…',
}
const de: typeof en = {
  invalidConfig: 'VITE_API_BASE_URL muss eine HTTP(S)-Origin sein. Prüfe .env.local und starte die App neu.',
  title: 'Kapazität der Terminal-Zeitfenster', timezone: 'Zeitzone', language: 'Sprache',
  connecting: 'Verbindungsaufbau', live: 'Live', reconnecting: 'Erneuter Verbindungsaufbau', offline: 'Live-Verbindung offline',
  lastUpdate: 'Letzte Änderung', latestSlot: 'Zuletzt geändertes Zeitfenster', goToSlot: 'Zeitfenster anzeigen', noUpdates: 'Warte auf eine Änderung', slotStatus: 'Status', show: 'Anzeigen',
  reconnect: 'Live-Verbindung neu starten', retryLoad: 'Zeitplan erneut laden', missedUpdates: 'Während der Unterbrechung verpasste Änderungen können weiterhin fehlen.', awaitingStream: 'Die Live-Verbindung wird aufgebaut.', unappliedUpdates: 'Einige Live-Aktualisierungen konnten nicht übernommen werden.', refresh: 'Aktualisieren', refreshFailed: 'Der Zeitplan konnte nicht geladen werden.',
  showing: 'Der letzte bekannte Zeitplan wird angezeigt.', retry: 'Versuche es über „Zeitplan erneut laden“ erneut.',
  loading: 'Zeitplan wird geladen…', empty: 'Es sind keine Zeitfenster geplant.',
  previousDay: 'Vorheriger Tag', nextDay: 'Nächster Tag', scheduleDays: 'Tage im Zeitplan',
  week: 'Woche', day: 'Tag', dayUnit: 'Tag', daysUnit: 'Tage', date: 'Datum', category: 'Kategorie', all: 'Alle',
  noMatch: 'Keine passenden Zeitfenster.', weekly: 'Wochenplan', view: 'Zeitplanansicht',
  time: 'Zeit', noSlot: 'Kein passendes Zeitfenster', green: 'Verfügbar', yellow: 'Begrenzt', red: 'Fast voll',
  free: 'frei', booked: 'gebucht', close: 'Details schließen', duration: 'Dauer', minutes: 'Minuten',
  capacity: 'Gebuchte Kapazität', stale: 'Die angezeigten Werte sind möglicherweise veraltet.',
  synced: 'Erster Zeitplan geladen', syncing: 'Synchronisierung läuft…',
}
export const messages = { en, de }
export type Text = (key: keyof typeof en | Category) => string
