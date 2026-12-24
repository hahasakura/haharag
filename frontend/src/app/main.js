import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

import App from './App.vue'
import router from './router/index.js'

import '@/assets/css/styles.js'
import UiKit from '@/shared/ui/plugin'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(UiKit)

// 预加载信息配置
import { useInfoStore } from '@/modules/settings/model/info'
const infoStore = useInfoStore()
infoStore.loadInfoConfig()

app.mount('#app')
