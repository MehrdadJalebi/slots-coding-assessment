<script setup lang="ts">
import { timeZones, type TimeZone } from '../schedule/calendar'
import type { Language } from '../composables/useScheduleFormatting'
import type { Text } from '../presentation'
import logo from '../assets/conroo-logo.svg'

defineProps<{ t: Text }>()
const zone = defineModel<TimeZone>('zone', { required: true })
const language = defineModel<Language>('language', { required: true })
</script>

<template>
  <v-toolbar flat color="surface" class="topbar">
    <header class="shell masthead">
      <div class="brand">
        <img :src="logo" alt="CONROO" class="brand-logo" />
        <h1>{{ t('title') }}</h1>
      </div>
      <div class="header-tools">
        <v-select
          v-model="zone"
          :items="timeZones"
          :label="t('timezone')"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-select
          v-model="language"
          :items="[
            { title: 'English', value: 'en' },
            { title: 'Deutsch', value: 'de' },
          ]"
          :label="t('language')"
          density="compact"
          variant="outlined"
          hide-details
        />
      </div>
    </header>
  </v-toolbar>
</template>

<style scoped src="./DashboardHeader.css"></style>
