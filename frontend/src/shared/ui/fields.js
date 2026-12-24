import { RadioGroup, RadioGroupItem } from './radio-group'
import { computed, defineComponent, h, inject, onUnmounted, provide, reactive, ref } from 'vue'
import SchemaModule from 'async-validator'
import dayjs from 'dayjs'
import { Input } from './input'
import { Textarea } from './textarea'
import { Label } from './label'
import { Checkbox } from './checkbox'
import { Switch } from './switch'
import { Slider } from './slider'
import { Eye, EyeOff, X } from '../lib/icons.js'
const Schema = SchemaModule.default ?? SchemaModule
export const formKey = Symbol('form')
const groupKey = Symbol('choices')
export const Form = defineComponent({
  props: { model: null, rules: null, disabled: Boolean, layout: null, validateTrigger: null },
  emits: ['finish', 'finishFailed'],
  setup(props, { slots, emit, expose }) {
    const errors = reactive({})
    const fields = new Set()
    const clearValidate = () => Object.keys(errors).forEach((key) => delete errors[key])
    provide(formKey, { props, errors, fields })
    /** 只校验当前挂载的字段，保留异步业务校验。 */
    async function validate() {
      clearValidate()
      const values = {}
      const rules = {}
      for (const field of fields) {
        const name = field.name
        if (name == null) continue
        const path = [name].flat()
        values[path] = path.reduce((obj, key) => obj?.[key], props.model)
        const rule = field.rules ?? props.rules?.[name]
        if (rule) rules[path] = rule
      }
      try {
        await new Schema(rules).validate(values, { firstFields: true })
        return props.model
      } catch (failure) {
        if (!failure.fields) throw failure
        const errorFields = Object.entries(failure.fields).map(([name, items]) => {
          errors[name] = items[0].message
          return { name: name.split(','), errors: items.map((i) => i.message) }
        })
        throw { values: props.model, errorFields }
      }
    }
    expose({ validate, clearValidate, resetFields: clearValidate })
    return () =>
      h(
        'form',
        {
          class: 'ui-form',
          onSubmit: (event) => {
            event.preventDefault()
            if (!props.disabled)
              validate().then(
                (values) => emit('finish', values),
                (error) => emit('finishFailed', error)
              )
          }
        },
        slots.default?.()
      )
  }
})
export const FormItem = defineComponent({
  props: {
    label: null,
    name: null,
    rules: null,
    required: Boolean,
    extra: null,
    htmlFor: null,
    labelCol: null,
    wrapperCol: null
  },
  setup(props, { slots }) {
    const form = inject(formKey, null)
    form?.fields.add(props)
    onUnmounted(() => form?.fields.delete(props))
    return () => {
      const error = form?.errors[props.name]
      return h(
        'div',
        {
          class: ['ui-form-item', { 'ui-form-item-has-error': error }],
          onInput: () => {
            if (error) delete form.errors[props.name]
          }
        },
        [
          (props.label || slots.label) &&
            h(
              'div',
              { class: 'ui-form-item-label' },
              h(Label, { for: props.htmlFor }, () => [
                slots.label?.() ?? props.label,
                props.required ? ' *' : ''
              ])
            ),
          h('div', { class: 'ui-form-item-control' }, slots.default?.()),
          error && h('div', { class: 'ui-form-item-explain-error', role: 'alert' }, error),
          slots.extra?.() ?? props.extra
        ]
      )
    }
  }
})
/** 统一输入事件，数字空值与日期对象在表单边界转换。 */
function field(kind) {
  return defineComponent({
    inheritAttrs: false,
    props: {
      value: null,
      type: null,
      size: null,
      disabled: Boolean,
      status: null,
      prefix: null,
      allowClear: Boolean,
      showCount: Boolean,
      autoSize: null,
      precision: null,
      showTime: Boolean,
      prefixIcon: null
    },
    emits: ['update:value', 'pressEnter', 'change'],
    setup(p, { attrs, emit, slots, expose }) {
      const form = inject(formKey, null)
      const visible = ref(false)
      const input = ref()
      expose({
        focus: () => input.value?.$el.focus(),
        blur: () => input.value?.$el.blur(),
        select: () => input.value?.$el.select()
      })
      const update = (raw) => {
        let value = raw
        if (kind === 'number') {
          value = raw === '' ? null : Number(raw)
          if (value !== null && Number.isInteger(p.precision))
            value = Number(value.toFixed(p.precision))
        }
        if (kind === 'datetime-local') value = raw ? dayjs(raw) : null
        emit('update:value', value)
        emit(
          'change',
          kind === 'number' || kind === 'datetime-local' ? value : { target: { value } }
        )
      }
      return () => {
        const element = h(kind === 'textarea' ? Textarea : Input, {
          ...attrs,
          ref: input,
          'aria-invalid': p.status === 'error' || attrs['aria-invalid'],
          class: ['ui-input', kind === 'number' && 'ui-input-number', attrs.class],
          disabled: !!(p.disabled || form?.props.disabled),
          type: visible.value ? 'text' : (p.type ?? kind),
          modelValue:
            kind === 'datetime-local'
              ? (p.value?.format?.('YYYY-MM-DDTHH:mm') ?? '')
              : (p.value ?? ''),
          'onUpdate:modelValue': update,
          onKeydown: (e) => {
            attrs.onKeydown?.(e)
            if (e.key === 'Enter' && !e.isComposing) emit('pressEnter', e)
          }
        })
        if (
          !slots.prefix &&
          !slots.suffix &&
          !p.prefix &&
          !p.allowClear &&
          kind !== 'password' &&
          !p.showCount
        )
          return element
        return h('span', { class: 'ui-input-affix-wrapper' }, [
          (slots.prefix || p.prefix) &&
            h('span', { class: 'ui-input-prefix' }, slots.prefix?.() ?? p.prefix),
          element,
          p.allowClear &&
            p.value &&
            h('button', { type: 'button', 'aria-label': '清空', onClick: () => update('') }, h(X)),
          kind === 'password' &&
            h(
              'button',
              {
                type: 'button',
                'aria-label': visible.value ? '隐藏密码' : '显示密码',
                onClick: () => (visible.value = !visible.value)
              },
              h(visible.value ? EyeOff : Eye)
            ),
          slots.suffix?.(),
          p.showCount && String(p.value ?? '').length
        ])
      }
    }
  })
}
export const inputs = {
  Input: field('text'),
  InputSearch: field('search'),
  InputPassword: field('password'),
  InputNumber: field('number'),
  Textarea: field('textarea'),
  DatePicker: field('datetime-local')
}
/** 在组内使用选项值，独立控件使用布尔值。 */
function choice(kind) {
  return defineComponent({
    props: {
      checked: Boolean,
      disabled: Boolean,
      loading: Boolean,
      value: null,
      indeterminate: Boolean,
      checkedChildren: null,
      unCheckedChildren: null,
      size: null
    },
    emits: ['update:checked', 'change'],
    setup(p, { slots, emit }) {
      const group = inject(groupKey, null)
      const form = inject(formKey, null)
      return () => {
        const checked = group ? group.has(p.value) : p.checked
        const disabled = p.disabled || p.loading || group?.disabled || form?.props.disabled
        const update = (value) => {
          group?.update(p.value, value)
          emit('update:checked', value)
          emit('change', kind === 'switch' ? value : { target: { checked: value, value: p.value } })
        }
        const control = h(kind === 'switch' ? Switch : Checkbox, {
          modelValue: p.indeterminate ? 'indeterminate' : !!checked,
          disabled,
          'onUpdate:modelValue': update,
          class: ['ui-' + kind, checked && 'ui-' + kind + '-checked']
        })
        return slots.default || p.checkedChildren
          ? h('label', { class: 'ui-checkbox-wrapper' }, [
              control,
              slots.default?.() ?? (checked ? p.checkedChildren : p.unCheckedChildren)
            ])
          : control
      }
    }
  })
}
const radio = defineComponent({
  props: { value: null, disabled: Boolean },
  setup(p, { slots }) {
    return () =>
      h('label', { class: 'ui-radio-wrapper' }, [
        h(RadioGroupItem, { value: p.value, disabled: p.disabled }),
        slots.default?.()
      ])
  }
})
const checkbox = choice('checkbox')
/** 单选与分段选择共用键盘导航和禁用状态。 */
const radioGroup = defineComponent({
  props: { value: null, options: null, disabled: Boolean, name: null, size: null, block: Boolean },
  emits: ['update:value', 'change'],
  setup(p, { slots, emit }) {
    const form = inject(formKey, null)
    return () =>
      h(
        RadioGroup,
        {
          modelValue: p.value,
          name: p.name,
          disabled: p.disabled || form?.props.disabled,
          class: ['ui-radio-group', p.options && 'ui-segmented', p.block && 'w-full'],
          'onUpdate:modelValue': (value) => {
            emit('update:value', value)
            emit('change', value)
          }
        },
        () =>
          slots.default?.() ??
          p.options?.map((o) =>
            h(
              radio,
              { key: o.value ?? o, value: o.value ?? o, disabled: o.disabled },
              () => o.label ?? o
            )
          )
      )
  }
})
const checkboxGroup = defineComponent({
  props: ['value', 'options'],
  emits: ['update:value', 'change'],
  setup(p, { slots, emit }) {
    provide(groupKey, {
      has: (key) => p.value?.includes(key),
      update: (key, checked) => {
        const value = checked ? [...(p.value ?? []), key] : (p.value ?? []).filter((x) => x !== key)
        emit('update:value', value)
        emit('change', value)
      }
    })
    return () =>
      h(
        'div',
        { class: 'ui-checkbox-group' },
        slots.default?.() ??
          p.options?.map((o) =>
            h(checkbox, { value: o.value ?? o, disabled: o.disabled }, () => o.label ?? o)
          )
      )
  }
})
export const choices = {
  Checkbox: checkbox,
  Switch: choice('switch'),
  Radio: radio,
  RadioButton: radio,
  RadioGroup: radioGroup,
  Segmented: radioGroup,
  CheckboxGroup: checkboxGroup,
  Slider: defineComponent({
    props: ['value'],
    emits: ['update:value'],
    setup(p, { emit }) {
      const values = computed(() => [p.value])
      return () =>
        h(Slider, {
          modelValue: values.value,
          'onUpdate:modelValue': ([v]) => emit('update:value', v)
        })
    }
  })
}
