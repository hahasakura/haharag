<script setup>
import { ChevronLeft, ChevronRight } from '../lib/icons.js'
import { Button } from './button'
defineOptions({ name: 'TablePager' })
defineProps({
  current: { default: 1 },
  pageSize: { default: 10 },
  total: Number,
  showSizeChanger: Boolean,
  pageSizeOptions: { default: () => [10, 20, 50, 100] }
})
defineEmits(['change'])
</script>
<template>
  <nav class="ui-table-pagination" aria-label="分页">
    <Button
      variant="outline"
      size="sm"
      type="button"
      aria-label="上一页"
      :disabled="current <= 1"
      @click="$emit('change', current - 1, pageSize)"
      ><ChevronLeft
    /></Button>
    {{ current }} / {{ Math.max(1, Math.ceil(total / pageSize)) }}
    <Button
      variant="outline"
      size="sm"
      type="button"
      aria-label="下一页"
      :disabled="current * pageSize >= total"
      @click="$emit('change', current + 1, pageSize)"
      ><ChevronRight
    /></Button>
    <select
      v-if="showSizeChanger"
      aria-label="每页条数"
      :value="pageSize"
      @change="$emit('change', 1, Number($event.target.value))"
    >
      <option v-for="n in pageSizeOptions" :key="n" :value="n">{{ n }} 条/页</option>
    </select>
  </nav>
</template>
