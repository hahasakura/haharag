// 使用 playwright-cli run-code --filename 调用；fixture 只验证前端，真实 OIDC 另行联调。
// eslint-disable-next-line no-unused-vars -- playwright-cli 调用函数表达式。
async function verifyEnterpriseLoginAndWorkspace(page) {
  const origin = await page.evaluate(() => location.origin)
  let oidcEnabled = true
  let firstRun = false
  let healthFailed = false
  let tokenMode = 'invalid'
  let initializeRequests = 0
  let oidcConfigGate = null
  let releaseOidcConfig = () => {}
  await page.addInitScript(() => localStorage.removeItem('user_token'))
  await page.route('**/api/**', async (route) => {
    const url = route.request().url()
    const path = url.split('?')[0].replace(origin, '')
    const respond = (body, status = 200, headers = {}) =>
      route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) })
    if (path.endsWith('/system/health')) {
      if (healthFailed) return respond({ detail: '服务暂不可用' }, 503)
      return respond({ status: 'ok' })
    }
    if (path.endsWith('/check-first-run')) return respond({ first_run: firstRun })
    if (path.endsWith('/auth/oidc/config')) {
      if (oidcConfigGate) await oidcConfigGate
      return respond({ enabled: oidcEnabled, provider_name: '企业统一登录' })
    }
    if (path.endsWith('/auth/oidc/login-url'))
      return respond({ login_url: origin + '/mock-oidc-provider' })
    if (path.endsWith('/auth/token')) {
      if (tokenMode === 'locked')
        return respond({ detail: '账户已锁定' }, 423, { 'X-Lock-Remaining': '155' })
      return respond({ detail: '用户名或密码错误' }, 401)
    }
    if (path.endsWith('/auth/initialize')) {
      initializeRequests++
      return respond({
        access_token: 'fixture-token',
        token_type: 'bearer',
        user_id: 1,
        username: '管理员',
        uid: 'admin',
        phone_number: null,
        avatar: null,
        role: 'super_admin',
        department_id: null,
        department_name: null
      })
    }
    if (path.endsWith('/system/info'))
      return respond({
        success: true,
        data: {
          branding: { name: 'hahaRag', logo: '/favicon.svg', title: '让知识，成为行动。', login_bg: '' },
          footer: {
            user_agreement_url: 'https://example.com/agreement',
            privacy_policy_url: 'https://example.com/privacy'
          }
        }
      })
    if (path.endsWith('/auth/me'))
      return respond({
        id: 1,
        uid: 'fixture',
        username: 'Fixture user',
        role: 'user',
        department_id: 1
      })
    if (path.includes('/agents/sessions')) return respond({ data: [], has_more: false })
    if (path.includes('/workspace/tree')) return respond({ entries: [], path: '/' })
    if (path.includes('/knowledge')) return respond({ knowledge_bases: [] })
    return respond([])
  })
  const readCard = () =>
    page.locator('.login-card').evaluate((el) => {
      const style = getComputedStyle(el)
      return {
        width: Math.round(el.getBoundingClientRect().width),
        border: style.borderTopWidth,
        background: style.backgroundColor,
        shadow: style.boxShadow
      }
    })
  const fillLogin = async () => {
    await page.locator('.login-form input[name="loginId"]').fill('fixture')
    await page.locator('.login-form input[name="password"]').fill('wrong-password')
  }
  const acceptAgreement = async () => {
    const checkbox = page.locator('.agreement-row [role="checkbox"]')
    if ((await checkbox.getAttribute('data-state')) !== 'checked') await checkbox.click()
  }

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(origin + '/login')
  await page.getByRole('button', { name: '企业统一登录', exact: true }).waitFor()
  await page.locator('.agreement-row').waitFor()
  await page.locator('input[type="password"]').waitFor()
  if ((await page.locator('.login-title').innerText()) !== '登录 hahaRag')
    throw new Error('登录标题未展示品牌名称')
  const defaultCard = await readCard()
  if (defaultCard.width !== 360 || defaultCard.border !== '0px' || defaultCard.background !== 'rgba(0, 0, 0, 0)' || defaultCard.shadow !== 'none')
    throw new Error(`默认登录表单不是 360px 无卡片布局：${JSON.stringify(defaultCard)}`)
  if ((await page.locator('.third-party-login .divider').innerText()).trim() !== '或')
    throw new Error('OIDC 分隔文案不是“或”')
  if ((await page.locator('.oidc-button svg').count()) !== 1)
    throw new Error('OIDC 按钮缺少图标')
  const agreement = page.locator('.agreement-row [role="checkbox"]')
  if ((await agreement.getAttribute('data-state')) === 'checked')
    throw new Error('协议复选框默认不应勾选')
  const agreementLinks = await page.locator('.agreement-link').evaluateAll((links) =>
    links.map((link) => ({ href: link.getAttribute('href'), target: link.getAttribute('target') }))
  )
  if (
    agreementLinks.length !== 2 ||
    agreementLinks.some((link) => !link.href || link.target !== '_blank')
  )
    throw new Error('协议链接配置或新窗口打开行为错误')
  await page.screenshot({ path: '/tmp/haharag-enterprise-login.png', fullPage: true })

  // 禁用 OIDC 且配置尚未返回时，不得先渲染“或”分隔或骨架占位，否则会闪现后消失造成抖动
  oidcEnabled = false
  oidcConfigGate = new Promise((resolve) => {
    releaseOidcConfig = resolve
  })
  await page.reload()
  await page.locator('input[type="password"]').waitFor()
  await page.waitForTimeout(150)
  if (await page.locator('.third-party-login, .login-skeleton').count())
    throw new Error('OIDC 配置未返回时提前渲染了第三方登录占位')
  releaseOidcConfig()
  oidcConfigGate = null
  await page.waitForLoadState('networkidle')
  if (await page.locator('.third-party-login').count())
    throw new Error('无 OIDC 时仍显示第三方区域')

  oidcEnabled = true
  await page.goto(origin + '/login')
  await page.locator('.agreement-row').waitFor()
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await page.locator('.ui-message-error').getByText('请输入 UID 或手机号').waitFor()
  await page.waitForFunction(() =>
    [...document.getAnimations()].every((animation) => animation.playState !== 'running')
  )
  const firstInvalid = await page.evaluate(() => {
    const active = document.activeElement
    const input = document.querySelector('.login-form input[name="loginId"]')
    const errorColor = input ? getComputedStyle(input).borderTopColor : ''
    return {
      focused: active?.name === 'loginId',
      red: errorColor === 'rgb(177, 52, 61)',
      errorItems: document.querySelectorAll('.login-form .ui-form-item-has-error').length
    }
  })
  if (!firstInvalid.focused || !firstInvalid.red || firstInvalid.errorItems !== 2)
    throw new Error(`登录表单校验错误状态不正确：${JSON.stringify(firstInvalid)}`)
  await page.locator('.login-form input[name="loginId"]').fill('fixture')
  const cleared = await page.locator('.login-form input[name="loginId"]').evaluate((el) =>
    !el.closest('.ui-form-item').classList.contains('ui-form-item-has-error')
  )
  if (!cleared) throw new Error('输入内容后字段错误状态未清除')

  await page.goto(origin + '/login')
  await page.locator('.agreement-row').waitFor()
  await fillLogin()
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await page.getByText('请先阅读并同意《用户协议》和《隐私协议》', { exact: true }).waitFor()

  await page.goto(origin + '/login')
  await page.locator('.agreement-row').waitFor()
  await fillLogin()
  await acceptAgreement()
  tokenMode = 'invalid'
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await page.locator('.ui-message-error').getByText('用户名或密码错误').waitFor()

  await page.goto(origin + '/login')
  await page.locator('.agreement-row').waitFor()
  await fillLogin()
  await acceptAgreement()
  tokenMode = 'locked'
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await page.locator('.ui-message-error').getByText('账户已锁定，请在倒计时结束后重试').waitFor()
  const lockButton = page.locator('.login-submit')
  await page.waitForFunction(() => /^账户已锁定，\d{2}:\d{2} 后重试$/.test(document.querySelector('.login-submit')?.innerText.trim() || ''))
  if (!(await lockButton.isDisabled())) throw new Error('锁定倒计时期间登录按钮仍可点击')

  await page.setViewportSize({ width: 800, height: 600 })
  for (const initializing of [false, true]) {
    firstRun = initializing
    const error = '身份认证服务暂时无法完成登录，请联系管理员确认账号和单点登录配置，检查身份提供方的连接状态后重试。'
    await page.goto(origin + '/login' + (initializing ? '' : '?oidc_error=' + encodeURIComponent(error)))
    await page.locator('.login-card').waitFor()
    if (initializing) {
      await page.locator('.agreement-row').waitFor()
      if (await page.locator('.third-party-login').count())
        throw new Error('首次初始化页面仍显示 OIDC 入口')
      if ((await page.locator('.login-title').innerText()) !== '创建超级管理员')
        throw new Error('首次初始化标题错误')
      if ((await page.locator('input[name="uid"]').getAttribute('placeholder')) !== '3–20 位字母、数字或下划线')
        throw new Error('UID 占位文案错误')
      if ((await page.locator('input[name="password"]').getAttribute('placeholder')) !== '至少 8 个字符')
        throw new Error('密码占位文案错误')
      await page.getByRole('button', { name: '显示密码' }).first().click()
      if ((await page.locator('input[name="password"]').getAttribute('type')) !== 'text')
        throw new Error('密码可见性切换未生效')
      await page.getByRole('button', { name: '隐藏密码' }).first().click()
      if ((await page.locator('input[name="password"]').getAttribute('type')) !== 'password')
        throw new Error('密码隐藏切换未生效')
      await page.locator('.login-form input[name="uid"]').fill('a')
      await page.locator('.login-form input[name="phone_number"]').fill('123')
      await page.locator('.login-form input[name="password"]').fill('example-password')
      await page.locator('.login-form input[name="confirmPassword"]').fill('different')
      await acceptAgreement()
      await page.getByRole('button', { name: '创建管理员账户' }).click()
      await page.locator('.ui-message-error').getByText('UID长度必须在3-20个字符之间').waitFor()
      await page.waitForFunction(() =>
        [...document.getAnimations()].every((animation) => animation.playState !== 'running')
      )
      const firstError = await page.evaluate(() => {
        const active = document.activeElement
        const input = document.querySelector('.login-form input[name="uid"]')
        return {
          focused: active?.name === 'uid',
          red: input ? getComputedStyle(input).borderTopColor === 'rgb(177, 52, 61)' : false
        }
      })
      if (!firstError.focused || !firstError.red)
        throw new Error(`初始化校验未聚焦首错或缺少红色边框：${JSON.stringify(firstError)}`)
      await page.locator('.login-form input[name="uid"]').fill('admin')
      const uidCleared = await page.locator('.login-form input[name="uid"]').evaluate((el) => {
        const item = el.closest('.ui-form-item')
        return !item.classList.contains('ui-form-item-has-error') && getComputedStyle(el).borderTopColor !== 'rgb(177, 52, 61)'
      })
      if (!uidCleared) throw new Error('修正 UID 后错误状态未清除')
    } else {
      await page.locator('.agreement-row').waitFor()
      await page.locator('.ui-message-error').getByText(error, { exact: true }).waitFor()
      await page.getByRole('button', { name: '企业统一登录', exact: true }).waitFor()
      const toast = await page.locator('.ui-message-error').filter({ hasText: error }).first().evaluate((el) => {
        const rect = el.getBoundingClientRect()
        return { centered: Math.abs(rect.left + rect.width / 2 - innerWidth / 2) < 2, top: rect.top }
      })
      if (!toast.centered || toast.top > 120)
        throw new Error(`登录错误提示未显示在顶部居中：${JSON.stringify(toast)}`)
    }
    if (await page.locator('.error-message').count())
      throw new Error('登录错误仍渲染在卡片内')
    await page.waitForFunction(() =>
      [...document.getAnimations()].every((animation) => animation.playState !== 'running')
    )
    const layout = await page.evaluate(() => {
      const card = document.querySelector('.login-card').getBoundingClientRect()
      const form = document.querySelector('.form-wrapper')
      const formRect = form.getBoundingClientRect()
      const button = document.querySelector('.login-submit')
      button.scrollIntoView({ block: 'nearest' })
      const buttonRect = button.getBoundingClientRect()
      return {
        width: Math.round(card.width),
        clipped: formRect.top < card.top - 1 || formRect.bottom > card.bottom + 1,
        overflowX: document.documentElement.scrollWidth > innerWidth + 1,
        scrollable: document.documentElement.scrollHeight >= innerHeight,
        buttonReachable: buttonRect.top >= 0 && buttonRect.bottom <= innerHeight + 1
      }
    })
    const expectedWidth = initializing ? 368 : 360
    if (layout.width !== expectedWidth)
      throw new Error(`登录表单宽度错误：${layout.width} != ${expectedWidth}`)
    if (layout.clipped || layout.overflowX || !layout.scrollable || !layout.buttonReachable)
      throw new Error(`短屏登录表单布局不可用：${JSON.stringify(layout)}`)
    await page.screenshot({
      path: initializing ? '/tmp/haharag-initialize-validation.png' : '/tmp/haharag-login-error.png',
      fullPage: true
    })
  }

  healthFailed = true
  firstRun = false
  oidcEnabled = false
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(origin + '/login')
  await page.locator('.server-status-alert').waitFor()
  if ((await page.locator('.alert-message').innerText()).trim() !== '服务连接失败，请检查网络连接。')
    throw new Error('服务端不可用提示文案错误')
  const alertLayout = await page.evaluate(() => {
    const alert = document.querySelector('.server-status-alert').getBoundingClientRect()
    const header = document.querySelector('.login-header').getBoundingClientRect()
    const back = document.querySelector('.back-home')
    const rect = back.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    return {
      overlaps: header.top < alert.bottom - 1,
      visible: rect.top >= 0 && rect.bottom <= innerHeight,
      clickable: hit === back || back.contains(hit)
    }
  })
  if (alertLayout.overlaps) throw new Error('服务端错误提示遮挡登录页顶部导航')
  if (!alertLayout.visible || !alertLayout.clickable)
    throw new Error('服务端不可用状态无法返回首页')
  await page.screenshot({ path: '/tmp/haharag-login-server-error.png', fullPage: true })
  healthFailed = false
  await page.getByRole('button', { name: '重试', exact: true }).click()
  await page.waitForFunction(() => !document.querySelector('.server-status-alert'))
  await page.locator('.back-home').click()
  await page.waitForURL(origin + '/')
  await page.locator('#home-title').waitFor()
  return {
    passed: [
      'OIDC and password entries with neutral single-column login layout',
      'no OIDC placeholder flash before config resolves',
      'optional SSO hidden',
      'login validation clears field error on input',
      'agreement warning and checkbox default',
      'wrong password error toast top-center',
      'lock countdown disables login button',
      'OIDC error uses top-center toast at 800×600',
      'initialization validation uses toast with inline field errors and scrollable form',
      'server error banner keeps header navigation visible and retry recovers'
    ],
    initializeRequests
  }
}