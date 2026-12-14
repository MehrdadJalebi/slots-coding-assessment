<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Slot } from '../schedule/slots'
import type { Text } from '../presentation'
import StatusBadge from './StatusBadge.vue'

const props = defineProps<{ item?: Slot; title: string; t: Text }>()
const emit = defineEmits<{ close: []; closed: [] }>()
const heading = ref<HTMLElement>()
const rendered = ref<{ slot: Slot; title: string }>()
watch(() => [props.item, props.title] as const, ([slot, title]) => {
  if (slot) rendered.value = { slot, title }
}, { immediate: true })

function onVisibilityChange(open: boolean) {
  if (!open) emit('close')
}

function afterLeave() {
  if (props.item) return
  rendered.value = undefined
  emit('closed')
}
</script>

<template>
  <v-dialog
    :model-value="!!item"
    width="calc(100% - 2rem)"
    max-width="35rem"
    max-height="calc(100dvh - 2rem)"
    :content-props="{ class: 'slot-details-content' }"
    aria-labelledby="slot-details"
    @update:model-value="onVisibilityChange"
    @after-enter="heading?.focus({ preventScroll: true })"
    @after-leave="afterLeave"
  >
    <v-card v-if="rendered" variant="flat" rounded="xl" class="details slot-dialog">
      <div class="detail-title">
        <h2 id="slot-details" ref="heading" tabindex="-1">{{ rendered.title }}</h2>
        <v-btn
          icon="$close"
          variant="text"
          color="primary"
          class="detail-close"
          :aria-label="t('close')"
          @click="emit('close')"
        />
      </div>
      <StatusBadge :category="rendered.slot.category" :t="t" />
      <dl class="detail-metrics">
        <div>
          <dt>{{ t('booked') }}</dt>
          <dd>{{ rendered.slot.current }}</dd>
        </div>
        <div>
          <dt>{{ t('free') }}</dt>
          <dd>{{ rendered.slot.max - rendered.slot.current }}</dd>
        </div>
        <div>
          <dt>{{ t('duration') }}</dt>
          <dd>
            {{ (rendered.slot.end - rendered.slot.start) / 60000 }}
            <small>{{ t('minutes') }}</small>
          </dd>
        </div>
      </dl>
      <v-progress-linear
        rounded
        :height="8"
        :data-category="rendered.slot.category"
        :model-value="(rendered.slot.current / rendered.slot.max) * 100"
        :aria-label="t('capacity')"
      />
    </v-card>
  </v-dialog>
</template>

<style scoped src="./SlotDetails.css"></style>
