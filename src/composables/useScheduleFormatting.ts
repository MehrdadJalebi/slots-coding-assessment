import { computed, watch, type Ref } from 'vue'
import { dayKey, type TimeZone } from '../schedule/calendar'
import { messages, type Text } from '../presentation'
import type { Slot } from '../schedule/slots'

export type Language = keyof typeof messages

export function useScheduleFormatting(language: Ref<Language>, zone: Ref<TimeZone>) {
  const locale = computed(() => language.value === 'de' ? 'de-DE' : 'en-GB')
  const t: Text = key => messages[language.value][key]
  const dayFormatter = computed(() => new Intl.DateTimeFormat(locale.value, {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
  }))
  const clock = computed(() => new Intl.DateTimeFormat(locale.value, {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: zone.value,
  }))
  const updateClock = computed(() => new Intl.DateTimeFormat(locale.value, {
    timeStyle: 'medium', timeZone: zone.value,
  }))
  const snapshotClock = computed(() => new Intl.DateTimeFormat(locale.value, {
    dateStyle: 'medium', timeStyle: 'medium', timeZone: zone.value,
  }))

  watch(language, value => { document.documentElement.lang = value })

  function dateLabel(day: string) {
    return dayFormatter.value.format(new Date(day + 'T00:00:00Z'))
  }

  function range(slot: Pick<Slot, 'start' | 'end'>, relative = false) {
    const startDay = dayKey(slot.start, zone.value)
    const endDay = dayKey(slot.end, zone.value)
    const start = clock.value.format(slot.start)
    const end = clock.value.format(slot.end)
    if (startDay === endDay) return start + '–' + end
    const span = (Date.parse(endDay) - Date.parse(startDay)) / 86400000
    return relative
      ? start + '–' + end + ' (+' + span + ' ' + t(span === 1 ? 'dayUnit' : 'daysUnit') + ')'
      : start + '–' + dateLabel(endDay) + ' ' + end
  }

  return {
    t, dateLabel, range,
    updateTime: (at: number) => updateClock.value.format(at),
    snapshotTime: (at: number) => snapshotClock.value.format(at),
  }
}

export type ScheduleFormatting = ReturnType<typeof useScheduleFormatting>
