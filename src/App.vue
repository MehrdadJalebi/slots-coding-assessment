<script setup lang="ts">
import { ref } from 'vue'
import { useLiveSlots } from './composables/useLiveSlots'
import { useScheduleFormatting, type Language } from './composables/useScheduleFormatting'
import { useSlotHighlights } from './composables/useSlotHighlights'
import type { TimeZone } from './schedule/calendar'
import DashboardHeader from './components/DashboardHeader.vue'
import LiveStatusPanel from './components/LiveStatusPanel.vue'
import ScheduleBoard from './components/ScheduleBoard.vue'

const zone = ref<TimeZone>('Europe/Berlin')
const language = ref<Language>('en')
const formatting = useScheduleFormatting(language, zone)
const {
  slots, geometry, status, hasSnapshot, error, refreshing, syncedAt,
  mayHaveMissedUpdates, hasUnappliedUpdates, lastChange, reconnectStream, retryInitialLoad,
} = useLiveSlots()
const changes = useSlotHighlights(lastChange)
const board = ref<InstanceType<typeof ScheduleBoard>>()
</script>

<template>
  <v-app>
    <DashboardHeader v-model:zone="zone" v-model:language="language" :t="formatting.t" />
    <v-main>
      <main class="shell dashboard">
        <LiveStatusPanel
          :zone="zone"
          :formatting="formatting"
          :status="status"
          :has-snapshot="hasSnapshot"
          :has-slots="!!slots.size"
          :error="error"
          :refreshing="refreshing"
          :synced-at="syncedAt"
          :may-have-missed-updates="mayHaveMissedUpdates"
          :has-unapplied-updates="hasUnappliedUpdates"
          :last-change="lastChange"
          :can-jump="!!lastChange && slots.has(lastChange.slot.id)"
          @jump="board?.jumpToSlot($event)"
          @reconnect="reconnectStream"
          @retry="retryInitialLoad"
        />
        <ScheduleBoard
          v-if="slots.size"
          ref="board"
          :slots="slots"
          :geometry="geometry"
          :changes="changes"
          :zone="zone"
          :formatting="formatting"
        />
      </main>
    </v-main>
  </v-app>
</template>
