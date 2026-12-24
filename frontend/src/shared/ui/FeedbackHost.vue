<script setup>
import { ref } from 'vue'
import { Toaster } from './sonner'
import { confirmations, message } from './feedback'
import { useThemeStore } from '../model/theme'
const theme = useThemeStore()
const busy = ref(false)
/** 等待业务操作成功后关闭，失败时允许重试。 */
async function finish(item, ok) {
  if (busy.value) return
  busy.value = true
  try {
    const result = await (ok ? item.onOk?.() : item.onCancel?.())
    if (result !== false) item.destroy()
  } catch (error) {
    if (error?.message) message.error(error.message)
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <Toaster
    position="top-center"
    :theme="theme.isDark ? 'dark' : 'light'"
    :toast-options="{ classes: { error: 'ui-message-error' } }"
  />
  <UiModal
    v-for="item in confirmations.slice(0, 1)"
    :key="item.id"
    :title="item.title"
    :info="item.info"
    :width="item.width"
    :ok-type="item.okType"
    :ok-text="item.okText"
    :cancel-text="item.cancelText"
    :ok-button-props="item.okButtonProps"
    :cancel-button-props="item.cancelButtonProps"
    :wrap-class-name="item.wrapClassName"
    :mask-closable="item.maskClosable ?? false"
    :keyboard="item.keyboard ?? true"
    :closable="item.closable ?? false"
    open
    :confirm-loading="busy"
    @ok="finish(item, true)"
    @cancel="finish(item, false)"
  >
    <component :is="item.content" v-if="typeof item.content !== 'string' && item.content" />
    <template v-else>{{ item.content }}</template>
  </UiModal>
</template>
