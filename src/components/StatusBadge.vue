<script setup lang="ts">
import type { Category } from '../schedule/slots'
import type { Text } from '../presentation'
defineProps<{ category: Category; t: Text }>()
const symbol = { green: '✓', yellow: '−', red: '!' }
</script>

<template>
  <v-chip size="small" variant="flat" class="status-badge" :data-category="category">
    <span class="status-icon" aria-hidden="true">{{ symbol[category] }}</span>{{ t(category) }}
  </v-chip>
</template>

<style scoped src="./StatusBadge.css"></style>
