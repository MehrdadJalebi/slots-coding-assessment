<script setup lang="ts">
import { computed } from 'vue'
import type { Text } from '../presentation'

const props = defineProps<{
  days: Array<{ key: string; label: string; free: number; changed: boolean }>;
  modelValue: string; t: Text
}>()
const emit = defineEmits<{ 'update:modelValue': [day: string] }>()
const index = computed(() => props.days.findIndex(day => day.key === props.modelValue))

function step(offset: number) {
  const day = props.days[index.value + offset]
  if (day) emit('update:modelValue', day.key)
}
</script>

<template>
  <aside class="day-navigation" :aria-label="t('scheduleDays')">
    <v-card rounded="xl" variant="flat" class="desktop-days">
      <h2>{{ t('scheduleDays') }}</h2>
      <ul class="day-list">
        <li v-for="day in days" :key="day.key">
          <button
            type="button"
            class="day-button"
            :aria-pressed="day.key === modelValue"
            @click="emit('update:modelValue', day.key)"
          >
            <span class="day-label">{{ day.label }}</span>
            <span class="day-capacity">{{ day.free }} {{ t('free') }}</span>
            <span
              v-if="day.changed"
              class="day-activity"
              role="img"
              :aria-label="t('lastUpdate')"
            ></span>
          </button>
        </li>
      </ul>
    </v-card>
    <div class="mobile-days">
      <v-btn variant="tonal" :aria-label="t('previousDay')" :disabled="index <= 0" @click="step(-1)"
        >‹</v-btn
      >
      <v-select
        :model-value="modelValue"
        :items="days"
        item-title="label"
        item-value="key"
        :label="t('date')"
        density="compact"
        variant="outlined"
        hide-details
        @update:model-value="emit('update:modelValue', $event)"
      />
      <v-btn
        variant="tonal"
        :aria-label="t('nextDay')"
        :disabled="index >= days.length - 1"
        @click="step(1)"
        >›</v-btn
      >
    </div>
  </aside>
</template>

<style scoped src="./DayNavigation.css"></style>
