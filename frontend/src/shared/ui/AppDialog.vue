<script setup>
import { watch, nextTick } from 'vue'
import { Dialog, DialogContent, DialogTitle, DialogFooter } from './dialog'
defineOptions({ inheritAttrs: false })
const p = defineProps({
  open: Boolean,
  afterClose: Function,
  title: [String, Object, Function],
  width: [String, Number],
  closable: { type: Boolean, default: true },
  keyboard: { type: Boolean, default: true },
  maskClosable: { type: Boolean, default: true },
  wrapClassName: String,
  bodyStyle: Object,
  wrapProps: Object,
  footer: { default: undefined },
  okText: String,
  cancelText: String,
  okButtonProps: Object,
  cancelButtonProps: Object,
  confirmLoading: Boolean,
  info: Boolean,
  okType: String
})
const emit = defineEmits(['update:open', 'ok', 'cancel', 'afterClose', 'afterOpenChange'])
watch(
  () => p.open,
  async (open) => {
    await nextTick()
    emit('afterOpenChange', open)
    if (!open) {
      p.afterClose?.()
      emit('afterClose')
    }
  }
)
/** 关闭入口统一通知业务层。 */
function cancel() {
  if (p.confirmLoading) return
  emit('update:open', false)
  emit('cancel')
}
</script>
<template>
  <Dialog :open="open" @update:open="!$event && cancel()">
    <DialogContent
      :class="['ui-modal', wrapClassName, $attrs.class]"
      v-bind="wrapProps"
      :style="[{ width: Number(width) ? width + 'px' : width || '520px' }, $attrs.style]"
      :show-close-button="closable"
      :aria-describedby="undefined"
      @pointer-down-outside="!maskClosable && $event.preventDefault()"
      @escape-key-down="!keyboard && $event.preventDefault()"
    >
      <DialogTitle class="ui-modal-title" :class="{ 'sr-only': !title && !$slots.title }">
        <slot name="title"
          ><component v-if="title && typeof title !== 'string'" :is="title" /><template v-else>{{
            title || $attrs['aria-label'] || '对话框'
          }}</template></slot
        >
      </DialogTitle>
      <div class="ui-modal-body" :style="bodyStyle"><slot /></div>
      <DialogFooter v-if="footer !== null || $slots.footer" class="ui-modal-footer">
        <slot name="footer">
          <UiButton
            v-if="!info"
            v-bind="cancelButtonProps"
            :disabled="confirmLoading || cancelButtonProps?.disabled"
            @click="cancel"
            >{{ cancelText || '取消' }}</UiButton
          >
          <UiButton
            type="primary"
            :danger="okType === 'danger'"
            :loading="confirmLoading"
            v-bind="okButtonProps"
            @click="emit('ok')"
            >{{ okText || '确定' }}</UiButton
          >
        </slot>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
