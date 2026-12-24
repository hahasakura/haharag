// 在本地 Vite 页面运行，仅模拟未登录时读取的配置，不向后端提交数据。
async (page) => {
  const origin = new URL(page.url()).origin
  const errors = []
  const viewport = page.viewportSize()
  const collect = (error) => errors.push(error.message)
  const stub = (route) =>
    route.fulfill({ json: { first_run: false, status: 'ok', enabled: false } })
  const assert = (condition, reason) => {
    if (!condition) throw new Error(reason)
  }
  const click = (locator) => locator.click({ timeout: 8000 })
  page.on('pageerror', collect)
  await page.route('**/api/**', stub)
  try {
    await page.goto(origin + '/login')
    await click(page.getByRole('button', { name: '登录', exact: true }))
    await page.getByText('请输入密码', { exact: true }).waitFor({ timeout: 3000 })
    await page.locator('input').first().fill('demo')
    await page.locator('input').last().fill('example')
    await click(page.getByRole('button', { name: '显示密码' }))
    assert((await page.locator('input').last().getAttribute('type')) === 'text', '显示密码失败')
    await page.evaluate(async () => {
      const source = await (await fetch('/src/app/main.js')).text()
      const { createApp, h, ref } = await import(source.match(/from "([^"]*\/vue\.js[^"]*)"/)[1])
      const { default: kit } = await import('/src/shared/ui/plugin.js')
      const { controls: c } = await import('/src/shared/ui/controls.js')
      const feedbackUrl = performance.getEntriesByType('resource')
        .find(entry => new URL(entry.name).pathname === '/src/shared/ui/feedback.js').name
      const { Modal } = await import(feedbackUrl)
      const host = document.createElement('div')
      host.id = 'ui-probe'
      host.style.cssText = 'position:fixed;inset:0;z-index:990;background:var(--gray-0)'
      document.body.append(host)
      const open = ref(true),
        value = ref('a'),
        checked = ref(false),
        segment = ref('first'),
        calls = ref(0),
        tab = ref('one'),
        menu = ref('')
      const app = createApp({
        render: () =>
          h('div', [
            h(
              c.Modal,
              { open: open.value, title: '选择模型', onCancel: () => (open.value = false) },
              () => [
                h(c.Select, {
                  options: [
                    { label: '测试一', value: 'a' },
                    { label: '测试二', value: 'b' }
                  ],
                  value: value.value,
                  'onUpdate:value': (v) => (value.value = v)
                }),
                h(c.Switch, {
                  checked: checked.value,
                  'onUpdate:checked': (v) => (checked.value = v)
                }),
                h(c.Segmented, {
                  options: [{ label: '第一组', value: 'first' }, { label: '第二组', value: 'second' }],
                  value: segment.value,
                  'onUpdate:value': v => { segment.value = v }
                }),
                h(c.Table, {
                  columns: [{ title: '名称', dataIndex: 'name' }],
                  dataSource: [
                    { key: 1, name: '表格数据' },
                    { key: 2, name: '第二行' }
                  ],
                  pagination: { pageSize: 1 }
                }),
                h('output', value.value + ':' + checked.value + ':' + segment.value)
              ]
            ),
            h(
              c.Tabs,
              { activeKey: tab.value, 'onUpdate:activeKey': (key) => (tab.value = key) },
              () => [
                h(c.TabPane, { key: 'one', tab: '第一项' }, () => '内容一'),
                h(c.TabPane, { key: 'two', tab: '第二项' }, () => '内容二')
              ]
            ),
            h(
              c.Dropdown,
              { trigger: ['click'] },
              {
                default: () => h(c.Button, {}, () => '打开菜单'),
                overlay: () =>
                  h(c.Menu, { onClick: (data) => (menu.value = data.key) }, () =>
                    h(c.MenuItem, { key: 'ok' }, () => '选择菜单项')
                  )
              }
            ),
            h(
              c.Button,
              {
                onClick: () =>
                  Modal.confirm({
                    title: '确认操作',
                    content: '本地测试',
                    onOk: () => {
                      calls.value++
                    }
                  })
              },
              () => '发起确认'
            ),
            h('output', { id: 'probe-result' }, calls.value + ':' + menu.value)
          ])
      })
      app.use(kit)
      app.mount(host)
      window.unmountProbe = () => {
        app.unmount()
        host.remove()
      }
    })
    await click(page.getByRole('combobox'))
    await click(page.getByRole('option', { name: '测试二' }))
    await click(page.getByRole('switch'))
    await click(page.getByRole('radio', { name: '第二组' }))
    const dialog = page.locator('[data-slot=dialog-content]')
    assert((await dialog.locator('output').innerText()) === 'b:true:second', '选择器或开关没有更新')
    assert(await dialog.getByText('表格数据').isVisible(), '表格没有显示数据')
    await click(dialog.getByRole('button', { name: '下一页' }))
    assert(await dialog.getByText('第二行').isVisible(), '翻页失败')
    const backgrounds = await dialog.evaluate(async el => {
      const root = document.documentElement
      const initial = getComputedStyle(el).backgroundColor
      root.classList.toggle('dark')
      await Promise.all(el.getAnimations().map(animation => animation.finished))
      await new Promise(resolve => setTimeout(resolve, 250))
      const alternate = getComputedStyle(el).backgroundColor
      root.classList.toggle('dark')
      return [initial, alternate]
    })
    assert(backgrounds[0] !== backgrounds[1], '主题切换未更新弹窗背景 '+backgrounds.join(' / '))
    await page.setViewportSize({ width: 390, height: 820 })
    await dialog.evaluate(async el => {
      void el.offsetWidth
      await Promise.all(el.getAnimations().map(animation => animation.finished))
    })
    const bounds = await dialog.boundingBox()
    assert(bounds.x >= 0 && bounds.x + bounds.width <= 390, '移动端弹窗超出视口 '+JSON.stringify(bounds))
    if (viewport) await page.setViewportSize(viewport)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden', timeout: 3000 })
    await click(page.getByRole('tab', { name: '第二项' }))
    assert(await page.getByText('内容二').isVisible(), '切换选项卡失败')
    await click(page.getByRole('button', { name: '打开菜单' }))
    await click(page.getByRole('menuitem', { name: '选择菜单项' }))
    await click(page.getByRole('button', { name: '发起确认' }))
    await click(dialog.getByRole('button', { name: '确定' }))
    await dialog.waitFor({ state: 'hidden', timeout: 3000 })
    assert((await page.locator('#probe-result').innerText()) === '1:ok', '确认次数或菜单选择不符')
    assert(!errors.length, errors.join('\n'))
    return '登录、选择、开关、单选、表格、翻页、明暗主题、窄屏弹窗、选项卡、菜单和单次确认通过'
  } finally {
    await page.evaluate(() => {
      window.unmountProbe?.()
      delete window.unmountProbe
    })
    if (viewport) await page.setViewportSize(viewport)
    page.off('pageerror', collect)
    await page.unroute('**/api/**', stub)
  }
}
