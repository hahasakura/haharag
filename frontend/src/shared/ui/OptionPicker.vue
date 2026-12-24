<script setup>
import { computed, ref, inject } from 'vue'
import { ChevronDown, Check, X } from '../lib/icons.js'
import { Popover, PopoverTrigger, PopoverContent } from './popover'
import { Button } from './button'
import { Input } from './input'
import { childrenOf } from './nodes'
import { formKey } from './fields'
defineOptions({ inheritAttrs: false })
const p = defineProps({
  value: { default: undefined },
  options: Array,
  treeData: Array,
  placeholder: String,
  disabled: Boolean,
  loading: Boolean,
  mode: String,
  showSearch: Boolean,
  allowClear: Boolean,
  tokenSeparators: Array,
  filterOption: [Boolean, Function]
})
const form = inject(formKey, null)
const emit = defineEmits(['change', 'update:value'])
const open = ref(false)
const query = ref('')
const multiple = computed(() => !!p.mode)
const selected = computed(() =>
  multiple.value ? (p.value ?? []) : p.value == null ? [] : [p.value]
)
/** 保留树节点层级，分组标题不可选。 */
function flatten(items, depth = 0) {
  return items.flatMap((raw) => {
    const item = typeof raw === 'object' ? raw : { label: raw, value: raw }
    return [
      {
        ...item,
        depth,
        label: item.label ?? item.title ?? item.value,
        value: Object.hasOwn(item, 'value') ? item.value : item.key,
        disabled:
          item.disabled === '' || item.disabled || item.selectable === false || !!item.options
      },
      ...flatten(item.children ?? item.options ?? [], depth + 1)
    ]
  })
}
function fromSlot(nodes) {
  return childrenOf(nodes).map((node) => {
    const inner = node.children?.default?.() ?? []
    if (node.props?.value === undefined)
      return { label: node.props?.label, options: fromSlot(inner) }
    return {
      ...node.props,
      label:
        childrenOf(inner)
          .map((v) => (typeof v.children === 'string' ? v.children : ''))
          .join('')
          .trim() || node.props.value
    }
  })
}
function optionsSource(props, slots) {
  return props.treeData ?? props.options ?? fromSlot(slots.default?.() ?? [])
}
function matches(item) {
  if (!query.value) return true
  if (typeof p.filterOption === 'function') return p.filterOption(query.value, item)
  return String(item.label).toLowerCase().includes(query.value.toLowerCase())
}
function change(value) {
  emit('update:value', value)
  emit('change', value)
  query.value = ''
  if (!multiple.value) open.value = false
}
function choose(key) {
  change(
    multiple.value
      ? selected.value.includes(key)
        ? selected.value.filter((v) => v !== key)
        : [...selected.value, key]
      : key
  )
}
function addTags() {
  if (p.mode !== 'tags') return
  let tags = [query.value]
  for (const sep of p.tokenSeparators ?? []) tags = tags.flatMap((v) => v.split(sep))
  change([...new Set([...selected.value, ...tags.map((s) => s.trim()).filter(Boolean)])])
}
</script>
<template>
  <div
    v-for="items in [flatten(optionsSource(p, $slots))]"
    :key="items.length"
    class="ui-select flex items-center"
    :class="$attrs.class"
    :style="$attrs.style"
  >
    <Popover v-model:open="open" @update:open="query = ''">
      <PopoverTrigger as-child>
        <Button
          variant="outline"
          type="button"
          class="ui-select-selector"
          role="combobox"
          :id="$attrs.id"
          :aria-label="$attrs['aria-label'] || placeholder"
          :disabled="disabled || loading || form?.props.disabled"
        >
          <span class="truncate">{{
            selected.map((v) => items.find((o) => o.value === v)?.label ?? v).join('、') ||
            placeholder ||
            '请选择'
          }}</span
          ><ChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        class="ui-select-dropdown min-w-[var(--reka-popover-trigger-width)] w-auto max-w-[90vw] max-h-80 overflow-auto p-1"
      >
        <Input
          v-if="showSearch || mode === 'tags'"
          v-model="query"
          placeholder="搜索"
          @keydown.enter.prevent="
            mode === 'tags'
              ? addTags()
              : items.find((i) => matches(i) && !i.disabled) &&
                choose(items.find((i) => matches(i) && !i.disabled).value)
          "
        />
        <div role="listbox" :aria-multiselectable="multiple">
          <button
            v-for="(item, i) in items.filter(matches)"
            :key="i"
            type="button"
            role="option"
            :aria-selected="selected.includes(item.value)"
            class="ui-dropdown-menu-item"
            :style="{ paddingLeft: 10 + item.depth * 14 + 'px' }"
            :disabled="!!item.disabled"
            @click="choose(item.value)"
          >
            {{ item.label }} <Check v-if="selected.includes(item.value)" />
          </button>
        </div>
        <UiEmpty
          v-if="!items.some(matches)"
          class="haharag-empty--compact"
          description="暂无选项"
        />
      </PopoverContent>
    </Popover>
    <button
      v-if="allowClear && selected.length"
      type="button"
      aria-label="清空"
      :disabled="disabled || form?.props.disabled"
      @click="change(multiple ? [] : undefined)"
    >
      <X />
    </button>
  </div>
</template>
