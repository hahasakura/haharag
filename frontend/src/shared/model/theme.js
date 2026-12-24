import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { usePreferredDark } from '@vueuse/core'

export const useThemeStore = defineStore('theme', () => {
  const modes = ['light', 'dark', 'auto']
  const savedMode = localStorage.getItem('theme')
  const themeMode = ref(modes.includes(savedMode) ? savedMode : 'light')
  const systemDark = usePreferredDark()
  const isDark = computed(() => themeMode.value === 'dark' || (themeMode.value === 'auto' && systemDark.value))
  const themeLabel = computed(() => ({
    light: '浅色模式', dark: '深色模式', auto: '自动（跟随浏览器）'
  })[themeMode.value])

  updateDocumentTheme()
  watch(isDark, updateDocumentTheme, { flush: 'sync' })

  /** 按浅色、深色、自动轮换用户选择。 */
  function toggleTheme() {
    setTheme(modes[(modes.indexOf(themeMode.value) + 1) % modes.length])
  }

  /** 保存主题选择；保留现有调用方的布尔明暗设置。 */
  function setTheme(mode) {
    if (typeof mode === 'boolean') mode = mode ? 'dark' : 'light'
    themeMode.value = mode
    localStorage.setItem('theme', mode)
  }

  // 更新 document 的主题类
  function updateDocumentTheme() {
    if (isDark.value) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  return {
    themeMode,
    themeLabel,
    isDark,
    toggleTheme,
    setTheme
  }
})
