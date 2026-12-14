import '@fontsource-variable/manrope'
import 'vuetify/styles'
import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import {
  VAlert, VApp, VBtn, VBtnToggle, VCard, VChip, VDialog, VList, VListItem, VMain, VProgressLinear,
  VSelect, VSheet, VTable, VToolbar,
} from 'vuetify/components'
import App from './App.vue'
import './style.css'

const vuetify = createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  components: {
    VAlert, VApp, VBtn, VBtnToggle, VCard, VChip, VDialog, VList, VListItem, VMain, VProgressLinear,
    VSelect, VSheet, VTable, VToolbar,
  },
  theme: {
    defaultTheme: 'terminal',
    themes: {
      terminal: {
        dark: false,
        colors: { primary: '#14005c', secondary: '#01e8e8', background: '#f7f7f7', surface: '#ffffff' },
      },
    },
  },
})

createApp(App).use(vuetify).mount('#app')
