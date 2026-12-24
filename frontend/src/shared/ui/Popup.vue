<script setup>
import { computed, provide, ref, onUnmounted } from 'vue'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Tooltip, TooltipTrigger, TooltipContent } from './tooltip'
defineOptions({ name: 'AppPopup', inheritAttrs: false })
const props = defineProps({
  kind: String,
  open: { default: undefined },
  disabled: Boolean,
  title: [String, Object],
  placement: String,
  trigger: [String, Array],
  overlayClassName: String,
  overlayStyle: Object,
  description: String,
  okText: String,
  cancelText: String,
  mouseEnterDelay: Number,
  mouseLeaveDelay: Number
})
const emit = defineEmits(['update:open', 'openChange', 'confirm'])
const visible = ref(false)
const side = computed(
  () =>
    props.placement?.match(/^(left|right|top|bottom)/)?.[0] ??
    (props.kind === 'tooltip' ? 'top' : 'bottom')
)
const align = computed(() =>
  props.placement?.endsWith('Right')
    ? 'end'
    : props.placement?.endsWith('Left')
      ? 'start'
      : 'center'
)
let timer
/** 受控浮层将开关交给调用方，并撤销未触发的悬停。 */
function toggle(open) {
  clearTimeout(timer)
  if (props.disabled && open) return
  visible.value = open
  emit('update:open', open)
  emit('openChange', open)
}
function hover(open) {
  if (!(props.trigger ?? 'hover').includes('hover') || props.kind === 'confirm') return
  clearTimeout(timer)
  timer = setTimeout(
    () => toggle(open),
    1000 * ((open ? props.mouseEnterDelay : props.mouseLeaveDelay) ?? 0.15)
  )
}
function confirm() {
  emit('confirm')
  toggle(false)
}
onUnmounted(() => clearTimeout(timer))
provide('closePopup', () => toggle(false))
</script>
<template>
  <Tooltip
    v-if="kind === 'tooltip'"
    :open="disabled ? false : open"
    :delay-duration="(mouseEnterDelay ?? 0.3) * 1000"
  >
    <TooltipTrigger as-child><slot /></TooltipTrigger>
    <TooltipContent v-if="title || $slots.title" :side="side" :align="align"
      ><slot name="title">{{ title }}</slot></TooltipContent
    >
  </Tooltip>
  <Popover v-else :open="open ?? visible" @update:open="toggle">
    <PopoverTrigger as-child @mouseenter="hover(true)" @mouseleave="hover(false)"
      ><slot
    /></PopoverTrigger>
    <PopoverContent
      :class="['ui-popover-inner w-auto max-w-[95vw] p-2', overlayClassName]"
      :style="overlayStyle"
      :side="side"
      :align="align"
      @mouseenter="hover(true)"
      @mouseleave="hover(false)"
    >
      <slot name="title"
        ><strong v-if="title">{{ title }}</strong></slot
      >
      <slot name="overlay" /><slot name="content" />
      <template v-if="kind === 'confirm'">
        <p>{{ description }}</p>
        <div class="flex justify-end gap-2 mt-3">
          <UiButton @click="toggle(false)">{{ cancelText || '取消' }}</UiButton
          ><UiButton
            type="primary"
            @click="confirm"
            >{{ okText || '确定' }}</UiButton
          >
        </div>
      </template>
    </PopoverContent>
  </Popover>
</template>
