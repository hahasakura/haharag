// playwright-cli -s=<session> --raw run-code --filename=frontend/test/browser/loginBackdrop.js
// 固定品牌配置，验证默认无背景、自定义图片宽屏展示与缺图回退。
async originalPage => {
  const check = (condition, message) => { if (!condition) throw new Error(message) }
  const origin = originalPage.url().split('/').slice(0, 3).join('/')
  const context = await originalPage.context().browser().newContext()
  let loginBg = ''
  let imageAvailable = true
  try {
    const page = await context.newPage()
    await page.route('**/api/**', route => {
      const path = route.request().url().split('?')[0].replace(origin, '')
      let json = { data: [] }
      if (path.endsWith('/system/health')) json = { status: 'ok' }
      if (path.endsWith('/system/info')) json = { success: true, data: { branding: { name: 'hahaRag', logo: '/favicon.svg', title: '', login_bg: loginBg }, footer: {} } }
      if (path.endsWith('/check-first-run')) json = { first_run: false }
      if (path.endsWith('/auth/oidc/config')) json = { enabled: false }
      return route.fulfill({ json })
    })
    await page.route('**/login-bg.jpg*', route => imageAvailable
      ? route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="red"/></svg>' })
      : route.fulfill({ status: 404, body: 'missing' }))
    const loginFormLayout = () => page.locator('.login-card').evaluate(el => {
      const style = getComputedStyle(el)
      return { width: Math.round(el.getBoundingClientRect().width), border: style.borderTopWidth, background: style.backgroundColor, shadow: style.boxShadow }
    })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${origin}/login`)
    await page.locator('.login-title').waitFor()
    check(await page.locator('.login-title').innerText() === '登录 hahaRag', '登录标题错误')
    check(await page.locator('.login-bg-panel, .login-bg-art').count() === 0, '未配置 login_bg 时仍渲染背景或内置插画')
    const defaultLayout = await loginFormLayout()
    check(defaultLayout.width === 360 && defaultLayout.border === '0px' && defaultLayout.background === 'rgba(0, 0, 0, 0)' && defaultLayout.shadow === 'none', `默认登录表单仍有卡片装饰：${JSON.stringify(defaultLayout)}`)
    check(await page.locator('.back-home').isVisible() && await page.locator('.login-view .theme-toggle').isVisible(), '顶部返回或主题切换不可见')
    await page.screenshot({ path: 'output/playwright/haharag-login-review.png' })
    await page.evaluate(() => document.documentElement.classList.add('dark'))
    await page.locator('.login-view').evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)))
    check(await page.locator('.login-view').evaluate(el => getComputedStyle(el).backgroundColor) === 'rgb(31, 30, 29)', '深色主题登录页背景错误')
    check(await page.locator('.login-bg-art').count() === 0, '深色主题仍渲染内置背景')
    await page.evaluate(() => document.documentElement.classList.remove('dark'))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    check(await page.locator('.form-wrapper').evaluate(el => getComputedStyle(el).animationName) === 'none', '减少动效时登录表单仍在淡入')
    check(await page.locator('.login-view').evaluate(el => getComputedStyle(el).transitionDuration) === '0s', '减少动效时登录页仍有过渡')
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    loginBg = '/login-bg.jpg'
    await page.reload()
    await page.waitForFunction(() => document.querySelector('.login-bg-image')?.naturalWidth === 10)
    check(await page.locator('.login-bg-panel').isVisible(), '自定义登录背景在宽屏不可见')
    check(await page.locator('.login-bg-art').count() === 0, '自定义登录背景被内置图覆盖')
    const customLayout = await loginFormLayout()
    check(customLayout.width === 360, `自定义背景时登录表单宽度错误：${customLayout.width}`)

    await page.setViewportSize({ width: 1023, height: 900 })
    check(await page.locator('.login-bg-panel').isHidden(), '1023px 及以下仍展示登录背景图')
    check(await page.getByRole('button', { name: '登录', exact: true }).isVisible(), '窄屏登录入口不可见')
    await page.setViewportSize({ width: 1440, height: 900 })

    imageAvailable = false
    await page.reload()
    await page.waitForFunction(() => !document.querySelector('.login-bg-panel'))
    check(await page.locator('.login-bg-image, .login-bg-art').count() === 0, '缺失自定义图片时没有回退为单列表单')
    const fallbackLayout = await loginFormLayout()
    check(fallbackLayout.width === 360 && await page.getByRole('button', { name: '登录', exact: true }).isVisible(), '缺图回退后登录表单不可用')

    imageAvailable = true
    loginBg = ''
    await page.reload()
    await page.locator('.login-title').waitFor()
    check(await page.locator('.login-bg-panel').count() === 0, '清空 login_bg 后仍保留背景容器')

    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(50)
    check(await page.locator('.login-bg-panel').count() === 0, '窄屏默认出现背景容器')
    const mobileLayout = await loginFormLayout()
    check(mobileLayout.width === 342, `390px 登录表单宽度不是 342px：${mobileLayout.width}`)
    check(await page.getByRole('button', { name: '登录', exact: true }).isVisible(), '窄屏登录入口不可见')
    return { builtinRemoved: true, defaultCardlessSingleColumn: true, darkTheme: true, customWideImage: true, narrowHidden: true, missingImageFallback: true, reducedMotion: true, mobileWidth: mobileLayout.width }
  } finally {
    await context.close()
  }
}
