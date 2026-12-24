import { shallowReactive } from 'vue'
import { toast } from 'vue-sonner'

/** 为进度通知复用同一条提示，时长从秒换算为毫秒。 */
function notify(kind) {
  return (value, seconds) => {
    const {
      content,
      message,
      description,
      key,
      duration = seconds
    } = typeof value === 'object' && value !== null && !value.__v_isVNode
      ? value
      : { content: value }
    const id = toast[kind](content ?? message, {
      description,
      id: key,
      duration: duration === 0 ? Infinity : duration * 1000 || 3000
    })
    return () => toast.dismiss(id)
  }
}
export const message = {
  success: notify('success'),
  error: notify('error'),
  warning: notify('warning'),
  info: notify('info'),
  loading: notify('loading'),
  destroy: (key) => toast.dismiss(key)
}
export const notification = message
export const confirmations = shallowReactive([])

/** 每个确认请求只关闭自己的对话框。 */
function confirm(options) {
  const request = {
    ...options,
    id: Symbol('dialog'),
    destroy() {
      const index = confirmations.indexOf(request)
      if (index >= 0) confirmations.splice(index, 1)
    }
  }
  confirmations.push(request)
  return request
}
export const Modal = { confirm, info: (options) => confirm({ ...options, info: true }) }
