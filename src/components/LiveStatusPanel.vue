<script setup lang="ts">
import { computed } from 'vue'
import { dayKey, type TimeZone } from '../schedule/calendar'
import type { SlotChange, StreamStatus } from '../schedule/slots'
import type { ScheduleFormatting } from '../composables/useScheduleFormatting'

const props = defineProps<{
  zone: TimeZone; formatting: ScheduleFormatting; status: StreamStatus
  hasSnapshot: boolean; hasSlots: boolean; error: string; refreshing: boolean
  syncedAt: number | null; mayHaveMissedUpdates: boolean; hasUnappliedUpdates: boolean
  lastChange: SlotChange | null; canJump: boolean
}>()
const emit = defineEmits<{ jump: [id: number]; reconnect: []; retry: [] }>()
const { t, dateLabel, range } = props.formatting
const announce = computed(() => {
  const change = props.lastChange
  if (!change) return ''
  const { slot } = change
  return `${dateLabel(dayKey(slot.start, props.zone))}, ${range(slot)}: ${slot.current}/${slot.max} ${t('booked')}`
})
</script>

<template>
  <v-card v-if="hasSnapshot" variant="flat" rounded="xl" class="latest">
    <div class="latest-header">
      <h2>{{ t('latestSlot') }}</h2>
      <div class="stream-meta">
        <v-chip size="small" variant="flat" class="connection" :data-state="status" role="status">
          <i aria-hidden="true"></i>{{ t(status) }}
        </v-chip>
        <span class="update-time"
          >{{ t('lastUpdate') }}
          <time v-if="lastChange" :datetime="new Date(lastChange.at).toISOString()">{{
            formatting.updateTime(lastChange.at)
          }}</time>
          <strong v-else>—</strong>
        </span>
      </div>
    </div>
    <div v-if="lastChange" class="latest-content">
      <strong
        >{{ dateLabel(dayKey(lastChange.slot.start, zone)) }} · {{ range(lastChange.slot) }}</strong
      >
      <span v-if="lastChange.previous.current !== lastChange.slot.current"
        >{{ lastChange.previous.current }} → {{ lastChange.slot.current }} {{ t('booked') }}</span
      >
      <span v-if="lastChange.previous.category !== lastChange.slot.category"
        >{{ t(lastChange.previous.category) }} → {{ t(lastChange.slot.category) }}</span
      >
      <v-btn v-if="canJump" color="primary" variant="flat" @click="emit('jump', lastChange.slot.id)"
        >{{ t('goToSlot') }} →</v-btn
      >
    </div>
    <p v-else>{{ t('noUpdates') }}</p>
  </v-card>
  <v-alert
    v-if="hasSnapshot && (mayHaveMissedUpdates || hasUnappliedUpdates)"
    class="notice"
    color="warning"
    variant="tonal"
    role="status"
  >
    <p>{{ t('stale') }}</p>
    <p v-if="mayHaveMissedUpdates">
      {{ t(status === 'connecting' ? 'awaitingStream' : 'missedUpdates') }}
    </p>
    <p v-if="hasUnappliedUpdates">{{ t('unappliedUpdates') }}</p>
    <p v-if="syncedAt !== null">
      {{ t('synced') }} ·
      <time :datetime="new Date(syncedAt).toISOString()">{{
        formatting.snapshotTime(syncedAt)
      }}</time>
    </p>
    <template v-if="status === 'offline'" #append>
      <v-btn color="primary" variant="flat" @click="emit('reconnect')">{{ t('reconnect') }}</v-btn>
    </template>
  </v-alert>
  <v-alert
    v-if="error === 'invalidConfig'"
    class="notice"
    color="error"
    variant="tonal"
    role="alert"
    >{{ t('invalidConfig') }}</v-alert
  >
  <v-alert v-else-if="error" class="notice" color="error" variant="tonal" role="alert">
    {{ t('refreshFailed') }} {{ t(hasSnapshot ? 'showing' : 'retry') }}
    <template v-if="!hasSnapshot" #append
      ><v-btn variant="outlined" :loading="refreshing" @click="emit('retry')">{{
        t('retryLoad')
      }}</v-btn></template
    >
  </v-alert>
  <p v-else-if="!hasSnapshot" class="empty" role="status">{{ t('loading') }}</p>
  <p v-else-if="!hasSlots" class="empty">{{ t('empty') }}</p>
  <p class="sr-only" aria-live="polite" aria-atomic="true">{{ announce }}</p>
</template>

<style scoped src="./LiveStatusPanel.css"></style>
