import { controls } from './controls'
import { TooltipProvider } from './tooltip'
export const { Alert, Button, Input, Select, Table, Spin, Switch, Modal } = controls
export { message, notification } from './feedback'
export { TooltipProvider as ConfigProvider } from './tooltip'
export default {
  install(app) {
    app.component('UiProvider', TooltipProvider)
    for (const [name, component] of Object.entries(controls)) app.component('Ui' + name, component)
  }
}
