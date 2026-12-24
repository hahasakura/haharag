<script setup>
import { computed, ref, Comment, Fragment } from 'vue'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './table'
import { Checkbox } from './checkbox'
import Pager from './Pager.vue'
const p = defineProps({
  columns: Array,
  dataSource: Array,
  rowKey: { default: 'key' },
  rowSelection: Object,
  customRow: Function,
  rowClassName: Function,
  pagination: [Object, Boolean],
  scroll: Object,
  loading: Boolean,
  tableLayout: String
})
const emit = defineEmits(['change'])
const page = ref(1)
const size = ref(10)
const current = computed(() => p.pagination?.current ?? page.value)
const limit = computed(() => p.pagination?.pageSize ?? size.value)
const total = computed(() => p.pagination?.total ?? p.dataSource?.length ?? 0)
const keyOf = (row) => (typeof p.rowKey === 'function' ? p.rowKey(row) : row[p.rowKey])
const sort = ref({})
const rows = computed(() => {
  let data = p.dataSource ?? []
  if (typeof sort.value.column?.sorter === 'function' && sort.value.order)
    data = [...data].sort(
      (a, b) => sort.value.column.sorter(a, b) * (sort.value.order === 'descend' ? -1 : 1)
    )
  if (!p.pagination || data.length <= limit.value) return data
  return data.slice((current.value - 1) * limit.value, current.value * limit.value)
})
const selected = computed(() => p.rowSelection?.selectedRowKeys ?? [])
const selectable = computed(() =>
  rows.value.filter((r) => !p.rowSelection?.getCheckboxProps?.(r)?.disabled)
)
const count = computed(
  () => selectable.value.filter((r) => selected.value.includes(keyOf(r))).length
)
/** 跨页选择保留当前页之外的键。 */
function select(list, checked, mode) {
  const keys = new Set(selected.value)
  list.forEach((r) => (checked ? keys.add(keyOf(r)) : keys.delete(keyOf(r))))
  p.rowSelection.onChange?.(
    [...keys],
    rows.value.filter((r) => keys.has(keyOf(r))),
    { type: mode }
  )
}
function change(next, pageSize, action = 'paginate') {
  page.value = next
  size.value = pageSize
  if (action === 'paginate') p.pagination?.onChange?.(next, pageSize)
  emit('change', { ...p.pagination, current: next, pageSize }, {}, sort.value, {
    action,
    currentDataSource: rows.value
  })
}
function order(column) {
  const previous = column.sortOrder ?? (sort.value.column === column ? sort.value.order : null)
  const directions = column.sortDirections ?? ['ascend', 'descend']
  const next = directions[directions.indexOf(previous) + 1]
  sort.value = { column, columnKey: column.key, field: column.dataIndex, order: next }
  change(1, limit.value, 'sort')
}
/** 条件插槽未匹配时回显该列的原始值。 */
function Cell({ column, record, index }, { slots }) {
  const text = [column.dataIndex].flat().reduce((obj, key) => obj?.[key], record)
  const context = { text, column, record, index }
  const nodes = slots.default?.(context)
  const visible = (node) =>
    node.type !== Comment && (node.type !== Fragment || node.children.some(visible))
  return nodes?.some(visible) ? nodes : (column.customRender?.(context) ?? String(text ?? ''))
}
</script>
<template>
  <div class="ui-table-wrapper" :aria-busy="loading">
    <UiSpin v-if="loading" />
    <Table
      class="ui-table"
      :table-style="{
        tableLayout,
        minWidth: typeof scroll?.x === 'number' ? scroll.x + 'px' : scroll?.x
      }"
    >
      <TableHeader class="ui-table-thead"
        ><TableRow>
          <TableHead v-if="rowSelection"
            ><Checkbox
              aria-label="全选"
              :disabled="!selectable.length"
              :model-value="
                count === 0 ? false : count === selectable.length ? true : 'indeterminate'
              "
              @update:model-value="select(selectable, $event, 'all')"
          /></TableHead>
          <TableHead
            v-for="col in columns"
            :key="col.key ?? col.dataIndex"
            :style="{
              width: typeof col.width === 'number' ? col.width + 'px' : col.width,
              textAlign: col.align
            }"
          >
            <button v-if="col.sorter" type="button" @click="order(col)">
              {{ col.title }}
              {{
                (col.sortOrder ?? (sort.column === col ? sort.order : null)) === 'ascend'
                  ? '↑'
                  : (col.sortOrder ?? (sort.column === col ? sort.order : null)) === 'descend'
                    ? '↓'
                    : '↕'
              }}
            </button>
            <slot v-else name="headerCell" :column="col">{{ col.title }}</slot>
          </TableHead>
        </TableRow></TableHeader
      >
      <TableBody class="ui-table-tbody">
        <TableRow
          v-for="(row, index) in rows"
          :key="keyOf(row) ?? index"
          :class="['ui-table-row', rowClassName?.(row, index)]"
          v-bind="customRow?.(row, index)"
        >
          <TableCell v-if="rowSelection" @click.stop
            ><Checkbox
              aria-label="选择行"
              v-bind="rowSelection.getCheckboxProps?.(row)"
              :model-value="selected.includes(keyOf(row))"
              @update:model-value="select([row], $event, 'single')"
          /></TableCell>
          <TableCell
            v-for="col in columns"
            :key="col.key ?? col.dataIndex"
            class="ui-table-cell"
            :class="col.className"
            :style="{ textAlign: col.align }"
          >
            <Cell :column="col" :record="row" :index="index" v-slot="context"
              ><slot name="bodyCell" v-bind="context"
            /></Cell>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <slot v-if="!loading && !rows.length" name="emptyText"><UiEmpty /></slot>
    <Pager
      v-if="pagination && (!pagination.hideOnSinglePage || total > limit)"
      :total="total"
      :current="current"
      :page-size="limit"
      :page-size-options="pagination.pageSizeOptions"
      :show-size-changer="pagination.showSizeChanger"
      @change="change"
    />
  </div>
</template>
