import { Accordion, AccordionItem, AccordionContent, AccordionTrigger } from './accordion'
import { Spinner } from './spinner'
import { h, defineComponent, inject, provide, ref, getCurrentInstance } from 'vue'
import { Inbox, X, ChevronRight, CircleCheck, CircleAlert, Info, TriangleAlert } from '../lib/icons.js'
import { Button as BaseButton } from './button'
import { Badge } from './badge'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Alert, AlertTitle, AlertDescription } from './alert'
import { Separator } from './separator'
import { Skeleton } from './skeleton'
import { Progress } from './progress'
import { Tabs, TabsTrigger, TabsList, TabsContent } from './tabs'
import { childrenOf } from './nodes'
import { choices, inputs, Form, FormItem, formKey } from './fields'
import Popup from './Popup.vue'
import Modal from './AppDialog.vue'
import Select from './OptionPicker.vue'
import Upload from './FilePicker.vue'
import Table from './DataGrid.vue'
import Pagination from './Pager.vue'

/** 基础展示组件显式分离业务属性与原生属性。 */
function view(props, render) {
  return defineComponent({
    props: props.split(' '),
    setup(p, { slots }) {
      return () => render(p, slots)
    }
  })
}
const variant = { primary: 'default', text: 'ghost', link: 'link', dashed: 'outline' }
export const Button = defineComponent({
  props: {
    type: null,
    htmlType: null,
    danger: Boolean,
    loading: Boolean,
    disabled: Boolean,
    icon: null,
    shape: null,
    size: null,
    block: Boolean,
    ghost: Boolean,
    href: null
  },
  setup(p, { slots }) {
    const form = inject(formKey, null)
    return () => {
      const disabled = !!(p.disabled || p.loading || form?.props.disabled)
      return h(
        BaseButton,
        {
          type: p.htmlType || 'button',
          as: p.href && !disabled ? 'a' : 'button',
          href: disabled ? undefined : p.href,
          variant:
            p.danger && p.type === 'primary' ? 'destructive' : (variant[p.type] ?? 'outline'),
          size: { small: 'sm', large: 'lg' }[p.size] ?? 'default',
          disabled,
          'aria-busy': !!p.loading,
          class: [
            'ui-btn',
            'ui-btn-' + (p.type || 'default'),
            p.block && 'ui-btn-block',
            p.shape === 'circle' && 'rounded-full',
            p.danger && p.type !== 'primary' && 'ui-danger',
            !slots.default && 'ui-btn-icon-only'
          ]
        },
        () => [
          p.loading
            ? h(Spinner, { class: 'animate-spin ui-btn-loading-icon' })
            : (slots.icon?.() ?? p.icon),
          slots.default && h('span', slots.default())
        ]
      )
    }
  }
})
export const Spin = view('spinning tip size wrapperClassName', (p, s) => {
  const busy = p.spinning !== false
  const indicator =
    busy &&
    h('span', { role: 'status', class: 'ui-spin' }, [
      h(Spinner, { class: 'animate-spin', size: p.size === 'large' ? 26 : 16 }),
      p.tip
    ])
  return s.default
    ? h('div', { class: p.wrapperClassName, 'aria-busy': busy }, [indicator, s.default()])
    : indicator
})
const Empty = view('description image imageStyle', (p, s) => {
  const defaultImage = p.image === undefined && !s.image
  const image = defaultImage
    ? h(Inbox, { class: 'haharag-empty__icon', size: 32, 'aria-hidden': 'true' })
    : typeof p.image === 'string'
      ? h('img', { alt: p.description, src: p.image })
      : typeof p.image === 'function'
        ? p.image()
        : (p.image ?? s.image?.())
  return h(
    'div',
    {
      class: [
        'ui-empty haharag-empty',
        { 'haharag-empty--default': defaultImage, 'haharag-empty--no-image': p.image === false }
      ]
    },
    [
      image && h('div', { class: 'ui-empty-image', style: p.imageStyle }, [image]),
      p.description !== false &&
        h(
          'div',
          { class: 'ui-empty-description' },
          s.description?.() ?? p.description ?? '暂无数据'
        ),
      s.default && h('div', { class: 'ui-empty-footer' }, s.default())
    ]
  )
})
const panel = defineComponent({
  props: ['activeKey'],
  emits: ['change', 'update:activeKey'],
  setup(p, { slots, emit }) {
    const active = ref()
    return () => {
      const panes = childrenOf(slots.default?.() ?? [])
      const key = p.activeKey ?? active.value ?? panes[0]?.key
      return h(
        Tabs,
        {
          modelValue: key,
          'onUpdate:modelValue': (v) => {
            active.value = v
            emit('update:activeKey', v)
            emit('change', v)
          },
          class: 'ui-tabs'
        },
        () => [
          h('div', { class: 'ui-tabs-nav flex items-center justify-between' }, [
            slots.leftExtra?.(),
            h(TabsList, {}, () =>
              panes.map((n) =>
                h(
                  TabsTrigger,
                  { value: n.key, key: n.key, class: 'ui-tabs-tab' },
                  () => n.children?.tab?.() ?? n.props?.tab
                )
              )
            ),
            slots.rightExtra?.()
          ]),
          ...panes.map((n) =>
            h(
              TabsContent,
              {
                key: n.key,
                value: n.key,
                forceMount: n.props?.['force-render'] === '' || n.props?.['force-render'] === true,
                style: n.key !== key ? { display: 'none' } : {},
                class: 'ui-tabs-tabpane'
              },
              () => n.children?.default?.()
            )
          )
        ]
      )
    }
  }
})
const Menu = defineComponent({
  props: ['selectedKeys'],
  emits: ['click'],
  setup(p, { slots, emit }) {
    const close = inject('closePopup', null)
    provide('selectMenu', (key, domEvent) => {
      emit('click', { key, domEvent })
      if (!domEvent.defaultPrevented) close?.()
    })
    return () => h('div', { class: 'ui-dropdown-menu', role: 'menu' }, slots.default?.())
  }
})
const MenuItem = defineComponent({
  props: { icon: null, disabled: Boolean, danger: Boolean },
  setup(p, { slots }) {
    const instance = getCurrentInstance()
    const select = inject('selectMenu', null)
    return () =>
      h(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          disabled: p.disabled,
          class: ['ui-dropdown-menu-item', p.danger && 'ui-danger'],
          onClick: (e) => select?.(instance.vnode.key, e)
        },
        [slots.icon?.() ?? p.icon, slots.default?.()]
      )
  }
})
const Tree = defineComponent({
  props: {
    treeData: null,
    expandedKeys: null,
    selectedKeys: null,
    loadData: null,
    showIcon: Boolean,
    blockNode: Boolean,
    showLine: Boolean
  },
  emits: ['select', 'update:selectedKeys', 'update:expandedKeys'],
  setup(p, { slots, emit }) {
    /** 仅展开尚未加载的目录时读取子项。 */
    function branch(nodes, level) {
      return nodes?.map((data) => {
        const expanded = p.expandedKeys?.includes(data.key)
        const selected = p.selectedKeys?.includes(data.key)
        const context = { data, expanded }
        return h(
          'div',
          {
            key: data.key,
            role: 'treeitem',
            'aria-selected': selected,
            'aria-expanded': data.isLeaf ? undefined : expanded
          },
          [
            h('div', { class: 'ui-tree-treenode', style: { paddingLeft: level * 16 + 'px' } }, [
              !data.isLeaf &&
                h(
                  'button',
                  {
                    type: 'button',
                    'aria-label': expanded ? '折叠' : '展开',
                    onClick: () => {
                      emit(
                        'update:expandedKeys',
                        expanded
                          ? p.expandedKeys.filter((k) => k !== data.key)
                          : [...(p.expandedKeys ?? []), data.key]
                      )
                      if (!expanded && !data.children?.length)
                        p.loadData?.({ ...data, dataRef: data })
                    }
                  },
                  h(ChevronRight, { class: expanded ? 'rotate-90' : '' })
                ),
              p.showIcon && slots.icon?.(context),
              h(
                'div',
                {
                  class: ['ui-tree-node-content-wrapper', selected && 'ui-tree-node-selected'],
                  onClick: (nativeEvent) => {
                    const keys = [data.key]
                    emit('update:selectedKeys', keys)
                    emit('select', keys, {
                      node: { ...data, dataRef: data },
                      selected: true,
                      nativeEvent
                    })
                  }
                },
                slots.title?.(context) ?? data.title
              )
            ]),
            expanded && branch(data.children, level + 1)
          ]
        )
      })
    }
    return () => h('div', { role: 'tree', class: 'ui-tree' }, branch(p.treeData, 0))
  }
})
const popup = (kind) =>
  defineComponent({
    inheritAttrs: false,
    setup(_, ctx) {
      return () => h(Popup, { ...ctx.attrs, kind }, ctx.slots)
    }
  })
const inline = (tag, cls) =>
  view('size gutter ghost expandIconPosition', (_, s) => h(tag, { class: cls }, s.default?.()))
const content = (_, ctx) => ctx.slots.default?.()
const notice = defineComponent({
  props: { message: null, description: null, type: null, closable: Boolean, showIcon: Boolean },
  emits: ['close'],
  setup(p, { slots, emit }) {
    const closed = ref(false)
    return () =>
      !closed.value &&
      h(
        Alert,
        {
          variant: p.type === 'error' ? 'destructive' : 'default',
          class: ['ui-alert', 'ui-alert-' + p.type]
        },
        () => [
          p.showIcon &&
            h(
              { success: CircleCheck, error: CircleAlert, warning: TriangleAlert }[p.type] ?? Info,
              { 'aria-hidden': true }
            ),
          h(AlertTitle, { class: 'ui-alert-message' }, () => slots.message?.() ?? p.message),
          h(
            AlertDescription,
            { class: 'ui-alert-description' },
            () => slots.description?.() ?? p.description
          ),
          p.closable &&
            h(
              'button',
              {
                type: 'button',
                'aria-label': '关闭',
                onClick: () => {
                  closed.value = true
                  emit('close')
                }
              },
              h(X)
            )
        ]
      )
  }
})
const Tag = defineComponent({
  props: { color: null, closable: Boolean, bordered: null, size: null },
  emits: ['close'],
  setup(p, { slots, emit }) {
    return () =>
      h(
        Badge,
        {
          class: 'ui-tag',
          variant: p.color === 'red' || p.color === 'error' ? 'destructive' : 'secondary'
        },
        () => [
          slots.default?.(),
          p.closable &&
            h(
              'button',
              { type: 'button', 'aria-label': '移除', onClick: (e) => emit('close', e) },
              h(X)
            )
        ]
      )
  }
})
export const controls = {
  ...inputs,
  ...choices,
  Button,
  Spin,
  Empty,
  Modal,
  Tag,
  Table,
  Pagination,
  Form,
  FormItem,
  FormItemRest: content,
  Alert: notice,
  Select,
  TreeSelect: Select,
  SelectOption: content,
  SelectOptGroup: content,
  Tree,
  Upload,
  UploadDragger: defineComponent({
    setup(_, ctx) {
      return () => h(Upload, { class: 'ui-upload-drag' }, ctx.slots)
    }
  }),
  Tabs: panel,
  TabPane: content,
  Menu,
  MenuItem,
  MenuDivider: Separator,
  Divider: Separator,
  Tooltip: popup('tooltip'),
  Dropdown: popup('dropdown'),
  Popconfirm: popup('confirm'),
  Popover: popup('popover'),
  ButtonGroup: inline('div', 'ui-btn-group'),
  Space: inline('div', 'ui-space'),
  Row: inline('div', 'ui-row'),
  Col: view('span', (p, s) =>
    h('div', { style: { flex: p.span || 1, minWidth: 0 } }, s.default?.())
  ),
  Collapse: view('ghost expandIconPosition', (_, s) =>
    h(Accordion, { type: 'multiple', class: 'ui-collapse' }, s)
  ),
  CollapsePanel: defineComponent({
    props: ['header'],
    setup(p, { slots }) {
      const item = getCurrentInstance()
      return () =>
        h(AccordionItem, { value: item.vnode.key }, () => [
          h(AccordionTrigger, {}, () => p.header),
          h(AccordionContent, {}, slots)
        ])
    }
  }),
  Badge: view('count text status overflowCount size', (p, s) =>
    h('span', { class: 'ui-badge' }, [
      s.default?.(),
      h(Badge, { variant: 'secondary' }, () => p.text ?? p.count ?? p.status)
    ])
  ),
  Card: view('title loading', (p, s) =>
    h(Card, { class: 'ui-card' }, () => [
      (p.title || s.title || s.extra) &&
        h(CardHeader, { class: 'ui-card-head' }, () => [
          h(CardTitle, {}, () => s.title?.() ?? p.title),
          s.extra?.()
        ]),
      h(CardContent, { class: 'ui-card-body' }, () => (p.loading ? h(Spin) : s.default?.())),
      s.actions?.()
    ])
  ),
  Progress: view('percent status showInfo size strokeColor strokeWidth', (p) =>
    h('div', { class: 'ui-progress' }, [
      h(Progress, { modelValue: p.percent }),
      p.showInfo !== false && p.percent + '%'
    ])
  ),
  Skeleton: view('avatar paragraph active title', () => h(Skeleton, { class: 'h-24 w-full' })),
  SkeletonButton: view('active size block', () => h(Skeleton, { class: 'h-9 w-full' })),
  Result: view('title status subTitle', (p, s) =>
    h('section', { class: 'ui-result' }, [
      s.icon?.(),
      h('h2', p.title),
      h('p', p.subTitle),
      s.extra?.(),
      s.default?.()
    ])
  ),
  List: view('dataSource', (p, s) =>
    h(
      'ul',
      p.dataSource?.map((item, index) => s.renderItem?.({ item, index }))
    )
  ),
  ListItem: view('actions', (_, s) => h('li', [s.default?.(), s.actions?.()])),
  ListItemMeta: view('title description', (p, s) =>
    h('div', [s.avatar?.(), s.title?.() ?? p.title, s.description?.() ?? p.description])
  )
}
