<script setup lang="ts">
import StatusBadge from './StatusBadge.vue'
import type { Slot } from '../schedule/slots'
import type { Text } from '../presentation'
defineProps<{ item: Slot; selected: boolean; change?: number; jump?: number; t: Text }>()
defineEmits<{ select: [id: number, element: HTMLButtonElement] }>()
</script>

<template>
  <v-sheet
    tag="button"
    type="button"
    rounded="lg"
    class="slot"
    :data-category="item.category"
    :data-slot-id="item.id"
    :data-jump="jump"
    :aria-pressed="selected"
    @click="$emit('select', item.id, $event.currentTarget as HTMLButtonElement)"
  >
    <span v-if="change !== undefined" :key="change" class="change-flash" aria-hidden="true"></span>
    <span
      v-if="jump !== undefined"
      :key="'jump-' + jump"
      class="change-flash jump-flash"
      aria-hidden="true"
    ></span>
    <strong>{{ item.max - item.current }} {{ t('free') }}</strong>
    <small>{{ item.current }}/{{ item.max }} {{ t('booked') }}</small>
    <StatusBadge :category="item.category" :t="t" />
  </v-sheet>
</template>
