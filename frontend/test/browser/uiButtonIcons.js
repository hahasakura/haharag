// 在真实 Vite 页面挂载实际 共享按钮，验证共享 CSS；不创建业务数据。
// playwright-cli --raw -s=<session> run-code --filename=frontend/test/browser/uiButtonIcons.js
// prettier-ignore
async page => {
  const check = (condition, message) => { if (!condition) throw new Error(message) }
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__)
  await page.evaluate(async () => {
    const main = await (await fetch('/src/app/main.js')).text()
    const moduleUrl = (source, name) => {
      const match = source.match(new RegExp(`from ["']([^"']*/${name}\\.js[^"']*)["']`))
      if (!match) throw new Error(`缺少 Vite 模块：${name}`)
      return match[1]
    }
    const [{ createApp, h, reactive }, { Button, ConfigProvider }, { RefreshCw, LoaderCircle: LoadingOutlined }] = await Promise.all([
      import(moduleUrl(main, 'vue')),
      import('/src/shared/ui/plugin.js'),
      import('/src/shared/lib/icons.js'),
    ])
    const host = document.createElement('div')
    host.id = 'ui-button-icon-fixture'
    Object.assign(host.style, { position: 'fixed', inset: '80px 32px auto', zIndex: '10000', padding: '24px', background: 'var(--gray-0)', display: 'flex', flexWrap: 'wrap', gap: '16px', border: '1px solid var(--gray-200)' })
    document.body.append(host)
    const state = reactive({ loading: false, clicks: 0, dark: document.documentElement.classList.contains('dark') })
    const variants = [
      { id: 'default' }, { id: 'small', size: 'small' }, { id: 'large', size: 'large' },
      { id: 'primary', type: 'primary' }, { id: 'text', type: 'text' },
      { id: 'delete', type: 'primary', danger: true }, { id: 'danger', danger: true },
      { id: 'link', href: '#button-fixture' }, { id: 'disabled', disabled: true },
      { id: 'icon-only', shape: 'circle', iconOnly: true }, { id: 'existing-class', class: 'lucide-icon-btn' },
      { id: 'plain', plain: true }, { id: 'inline-icon', inline: true }, { id: 'ui-icon', native: true }
    ]
    const app = createApp({
      render: () => h(ConfigProvider, {}, {
        default: () => variants.map(({ id, iconOnly, plain, inline, native, ...props }) => h(Button, {
          ...props, id: `fixture-${id}`, loading: state.loading, 'aria-label': `验证 ${id}`,
          onClick: event => { event.preventDefault(); state.clicks += 1 }
        }, {
          ...(!plain && !inline ? { icon: () => h(native ? LoadingOutlined : RefreshCw, { size: 16, 'aria-hidden': 'true' }) } : {}),
          ...(!iconOnly ? { default: () => inline ? ['刷新', h(RefreshCw, { size: 16, 'aria-hidden': 'true' })] : '刷新' } : {})
        }))
      })
    })
    app.mount(host)
    window.__uiButtonFixture = { app, host, state }
  })
  const measure = async () => page.evaluate(() => [...document.querySelectorAll('#ui-button-icon-fixture .ui-btn')].map(button => {
    const icon = button.querySelector(':scope > .tabler-icon, :scope > .ui-btn-loading-icon')
    const text = [...button.children].find(child => child.tagName === 'SPAN' && !child.classList.contains('ui-btn-loading-icon'))
    const a = icon?.getBoundingClientRect(), b = text?.getBoundingClientRect()
    return { id: button.id, gap: a && b ? Math.max(b.left - a.right, a.left - b.right) : null,
      centerDifference: a && b ? Math.abs((a.top + a.height / 2) - (b.top + b.height / 2)) : 0,
      width: button.getBoundingClientRect().width, iconWidth: a?.width,
      loadingMargin: button.querySelector('.ui-btn-loading-icon') ? getComputedStyle(button.querySelector('.ui-btn-loading-icon')).marginInlineEnd : null }
  }))
  try {
    for (const dark of [false, true]) {
      await page.evaluate(value => document.documentElement.classList.toggle('dark', value), dark)
      await page.mouse.move(0, 0)
      for (const id of ['primary', 'delete', 'danger', 'default', 'text']) {
        const button = page.locator('#fixture-' + id)
        const backgrounds = new Set()
        for (const state of ['idle', 'hover', 'pressed']) {
          if (state === 'hover') await button.hover()
          if (state === 'pressed') await page.mouse.down()
          const colors = await button.evaluate(async el => {
            await Promise.all(el.getAnimations().map(animation => animation.finished))
            const css = getComputedStyle(el)
            return [css.color, css.backgroundColor, css.borderColor]
          })
          for (const color of colors) {
            const [r, g, b] = color.match(/[\d.]+/g).map(Number)
            check(r >= g && g >= b && r - b <= 11, `${id} ${state} 超出暖灰范围 ${color}`)
          }
          if (id === 'primary' || id === 'delete') {
            const [ink, surface] = colors.map(color => Number(color.match(/\d+/)[0]))
            check(dark ? surface - ink > 150 : ink - surface > 150, `${id} ${state} 深浅主题前景与底色对比不足`)
          }
          if (id === 'primary') {
            const expected = dark
              ? { idle: 'rgb(246, 244, 239)', hover: 'rgb(255, 255, 255)', pressed: 'rgb(222, 220, 215)' }
              : { idle: 'rgb(35, 34, 32)', hover: 'rgb(60, 58, 55)', pressed: 'rgb(23, 22, 21)' }
            check(colors[1] === expected[state], '主按钮颜色漂移 ' + state + ' ' + colors[1])
          }
          backgrounds.add(colors[1])
        }
        await page.mouse.move(0, 0)
        await page.mouse.up()
        check(backgrounds.size === 3, id + ' 未区分悬停和按下状态')
      }
      await page.locator('#fixture-default').focus()
      await page.keyboard.press('Tab')
      check(await page.locator('#fixture-small:focus-visible').evaluate(el => getComputedStyle(el).outlineStyle === 'solid'), '按钮缺少可见键盘焦点')
      await page.locator('#ui-button-icon-fixture').screenshot({ path: `output/playwright/buttons-${dark ? 'dark' : 'light'}.png`, animations: 'disabled' })
    }
    const idle = await measure()
    for (const value of idle.filter(value => value.gap !== null)) {
      check(Math.abs(value.gap - 8) < 1, `${value.id} 图文间距应为 8px，实际 ${value.gap}`)
      check(value.centerDifference < 1, `${value.id} 图文未垂直居中`)
    }
    await page.locator('#fixture-disabled').click({ force: true })
    check(await page.evaluate(() => window.__uiButtonFixture.state.clicks) === 0, '禁用按钮不应触发事件')
    await page.locator('#fixture-default').click()
    check(await page.evaluate(() => window.__uiButtonFixture.state.clicks) === 1, '普通按钮应保留点击行为')
    await page.evaluate(() => { window.__uiButtonFixture.state.loading = true })
    await page.locator('#fixture-default .ui-btn-loading-icon').waitFor()
    // 无原图标的按钮使用 UI 进出动画，等待布局完成再核对间距。
    await page.waitForFunction(() => {
      const icon = document.querySelector('#fixture-plain .ui-btn-loading-icon')
      return icon && icon.style.width === ''
    })
    // 旋转中的 SVG 外接矩形比布局框大，固定在第一帧再测量图文间距。
    await page.locator('#ui-button-icon-fixture .ui-btn-loading-icon').evaluateAll(icons => {
      for (const icon of icons) {
        for (const animation of icon.getAnimations({ subtree: true })) {
          if (animation.effect.getTiming().iterations === Infinity) {
            animation.pause()
            animation.currentTime = 0
          }
        }
      }
    })
    const loading = await measure()
    for (const value of loading.filter(value => value.gap !== null)) {
      check(Math.abs(value.gap - 8) < 1, `${value.id} 加载图文间距重复：${value.gap}`)
      check(value.loadingMargin === '0px', `${value.id} 加载图标仍有内部 margin`)
      check(value.centerDifference < 1, `${value.id} 加载图标未居中`)
    }
    const iconOnly = loading.find(value => value.id === 'fixture-icon-only')
    check(iconOnly.gap === null && iconOnly.iconWidth > 0, '纯图标加载状态应居中且没有空白间距')
    await page.locator('#fixture-default').click({ force: true })
    check(await page.evaluate(() => window.__uiButtonFixture.state.clicks) === 1, '加载期间不应触发事件')
    await page.locator('#ui-button-icon-fixture').screenshot({ path: 'output/playwright/buttons-loading.png', animations: 'disabled' })
    await page.evaluate(() => { window.__uiButtonFixture.state.loading = false })
    await page.locator('#fixture-default > .tabler-icon').waitFor()
    const restored = await measure()
    for (const value of idle.filter(value => !['fixture-plain', 'fixture-inline-icon'].includes(value.id))) {
      check(Math.abs(restored.find(item => item.id === value.id).width - value.width) < 1, `${value.id} 加载后宽度未恢复`)
    }
    return { variants: idle.length, gap: '8px', centered: true, loading: true, disabled: true, click: true }
  } finally {
    await page.mouse.up()
    await page.evaluate(() => {
      document.documentElement.classList.toggle('dark', window.__uiButtonFixture.state.dark)
      window.__uiButtonFixture.app.unmount()
      window.__uiButtonFixture.host.remove()
      delete window.__uiButtonFixture
    })
  }
}
