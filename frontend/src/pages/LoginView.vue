<template>
  <div class="login-view">
    <!-- 服务状态提示：位于顶部文档流，重试成功后移除 -->
    <div v-if="serverStatus === 'error'" class="server-status-alert" role="alert">
      <div class="alert-content">
        <AlertTriangle class="alert-icon" :size="16" aria-hidden="true" />
        <span class="alert-message" :title="serverError">服务连接失败，请检查网络连接。</span>
        <button
          type="button"
          class="alert-retry"
          :disabled="healthChecking"
          :aria-busy="healthChecking"
          @click="checkServerHealth"
        >
          <Loader2 v-if="healthChecking" class="alert-spinner" :size="14" aria-hidden="true" />
          {{ healthChecking ? '重试中' : '重试' }}
        </button>
      </div>
    </div>

    <header class="login-header">
      <button type="button" class="back-home" @click="goHome">
        <ArrowLeft :size="16" aria-hidden="true" />
        <span>返回首页</span>
      </button>
      <button
        type="button"
        class="theme-toggle lucide-icon-btn"
        :aria-label="`切换主题，当前${themeStore.themeLabel}`"
        :title="`主题：${themeStore.themeLabel}`"
        @click="themeStore.toggleTheme()"
      >
        <Sun v-if="themeStore.themeMode === 'light'" :size="18" aria-hidden="true" />
        <Moon v-else-if="themeStore.themeMode === 'dark'" :size="18" aria-hidden="true" />
        <Monitor v-else :size="18" aria-hidden="true" />
      </button>
    </header>

    <main class="login-main">
      <div class="login-shell" :class="{ 'has-custom-bg': showLoginBgPanel, 'is-initializing': isFirstRun }">
        <div v-if="showLoginBgPanel" class="login-bg-panel">
          <img
            :src="customLoginBg"
            alt="登录背景"
            class="login-bg-image"
            @error="handleLoginBgError"
          />
        </div>

        <div class="login-card">
          <div class="form-wrapper">
            <header class="form-header">
              <img v-if="brandLogo" :src="brandLogo" alt="" class="login-brand-logo" />
              <template v-if="isFirstRun">
                <h1 class="login-title">创建超级管理员</h1>
                <p class="login-subtitle">首次使用，请完成系统初始化</p>
              </template>
              <h1 v-else class="login-title">登录 {{ brandName }}</h1>
            </header>

            <div class="login-content">
              <!-- 初始化管理员表单 -->
              <div v-if="isFirstRun" class="login-form login-form--init">
                <UiForm
                  :model="adminForm"
                  layout="vertical"
                  validate-trigger="submit"
                  @finish="handleInitialize"
                  @finish-failed="handleFormInvalid"
                >
                  <UiFormItem
                    label="UID"
                    name="uid"
                    :rules="[
                      { required: true, message: '请输入UID' },
                      {
                        pattern: /^[a-zA-Z0-9_]+$/,
                        message: 'UID只能包含字母、数字和下划线'
                      },
                      {
                        min: 3,
                        max: 20,
                        message: 'UID长度必须在3-20个字符之间'
                      }
                    ]"
                  >
                    <UiInput
                      v-model:value="adminForm.uid"
                      name="uid"
                      placeholder="3–20 位字母、数字或下划线"
                      autocomplete="username"
                      autocapitalize="off"
                      spellcheck="false"
                      :maxlength="20"
                    />
                  </UiFormItem>

                  <UiFormItem
                    label="手机号（可选）"
                    name="phone_number"
                    :rules="[
                      {
                        validator: async (rule, value) => {
                          if (!value || value.trim() === '') {
                            return // 空值允许
                          }
                          const phoneRegex = /^1[3-9]\d{9}$/
                          if (!phoneRegex.test(value)) {
                            throw new Error('请输入正确的手机号格式')
                          }
                        }
                      }
                    ]"
                  >
                    <UiInput
                      v-model:value="adminForm.phone_number"
                      name="phone_number"
                      placeholder="请输入手机号"
                      autocomplete="tel"
                      inputmode="numeric"
                      :maxlength="11"
                    />
                  </UiFormItem>

                  <UiFormItem
                    label="密码"
                    name="password"
                    :rules="[
                      { required: true, message: '请输入密码' },
                      {
                        min: MIN_PASSWORD_LENGTH,
                        message: `密码至少需要 ${MIN_PASSWORD_LENGTH} 个字符`
                      }
                    ]"
                  >
                    <UiInputPassword
                      v-model:value="adminForm.password"
                      name="password"
                      placeholder="至少 8 个字符"
                      autocomplete="new-password"
                      :minlength="MIN_PASSWORD_LENGTH"
                    />
                  </UiFormItem>

                  <UiFormItem
                    label="确认密码"
                    name="confirmPassword"
                    :rules="[
                      { required: true, message: '请确认密码' },
                      { validator: validateConfirmPassword }
                    ]"
                  >
                    <UiInputPassword
                      v-model:value="adminForm.confirmPassword"
                      name="confirmPassword"
                      placeholder="再次输入密码"
                      autocomplete="new-password"
                    />
                  </UiFormItem>

                  <UiFormItem v-if="showAgreementConsent" class="agreement-form-item">
                    <div class="agreement-row">
                      <UiCheckbox v-model:checked="agreementAccepted" class="agreement-checkbox">
                        我已阅读并同意
                        <a
                          class="agreement-link"
                          :href="userAgreementUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          @click.stop
                          >《用户协议》</a
                        >
                        <a
                          class="agreement-link"
                          :href="privacyPolicyUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          @click.stop
                          >《隐私协议》</a
                        >
                      </UiCheckbox>
                    </div>
                  </UiFormItem>

                  <UiFormItem class="form-submit-item">
                    <UiButton
                      type="primary"
                      html-type="submit"
                      :loading="loading"
                      block
                      class="login-submit"
                    >
                      <span>创建管理员账户</span>
                    </UiButton>
                  </UiFormItem>
                </UiForm>
              </div>

              <!-- 登录表单 -->
              <div v-else class="login-form">
                <UiForm
                  :model="loginForm"
                  layout="vertical"
                  validate-trigger="submit"
                  @finish="handleLogin"
                  @finish-failed="handleFormInvalid"
                >
                  <UiFormItem
                    label="登录账号"
                    name="loginId"
                    :rules="[{ required: true, message: '请输入 UID 或手机号' }]"
                  >
                    <UiInput
                      v-model:value="loginForm.loginId"
                      name="loginId"
                      placeholder="请输入 UID 或手机号"
                      autocomplete="username"
                      autocapitalize="off"
                      spellcheck="false"
                    />
                  </UiFormItem>

                  <UiFormItem
                    label="密码"
                    name="password"
                    :rules="[{ required: true, message: '请输入密码' }]"
                  >
                    <UiInputPassword
                      v-model:value="loginForm.password"
                      name="password"
                      placeholder="请输入密码"
                      autocomplete="current-password"
                    />
                  </UiFormItem>

                  <UiFormItem v-if="showAgreementConsent" class="agreement-form-item">
                    <div class="agreement-row">
                      <UiCheckbox v-model:checked="agreementAccepted" class="agreement-checkbox">
                        我已阅读并同意
                        <a
                          class="agreement-link"
                          :href="userAgreementUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          @click.stop
                          >《用户协议》</a
                        >
                        <a
                          class="agreement-link"
                          :href="privacyPolicyUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          @click.stop
                          >《隐私协议》</a
                        >
                      </UiCheckbox>
                    </div>
                  </UiFormItem>

                  <UiFormItem class="form-submit-item">
                    <UiButton
                      type="primary"
                      html-type="submit"
                      :loading="loading"
                      :disabled="isLocked"
                      block
                      class="login-submit"
                    >
                      <span v-if="isLocked"
                        >账户已锁定，{{ formatCountdown(lockRemainingTime) }} 后重试</span
                      >
                      <span v-else-if="loading">正在登录</span>
                      <span v-else>登录</span>
                    </UiButton>
                  </UiFormItem>
                </UiForm>

                <!-- 企业统一登录：仅在确认启用 OIDC 后显示，避免禁用时闪现“或”分隔 -->
                <div v-if="oidcEnabled" class="third-party-login">
                  <div class="divider"><span>或</span></div>
                  <div class="login-icons">
                    <UiButton
                      type="default"
                      size="large"
                      block
                      :loading="oidcLoading"
                      class="oidc-button"
                      @click="handleOIDCLogin"
                    >
                      <template #icon>
                        <Key :size="18" aria-hidden="true" />
                      </template>
                      {{ oidcButtonText }}
                    </UiButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <footer class="page-footer">
      <p class="copyright">{{ footerCopyright }}</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/modules/identity/model/user'
import { useInfoStore } from '@/modules/settings/model/info'
import { useAgentStore } from '@/modules/agents/model/agent'
import { message } from '#feedback'
import { healthApi } from '@/apis/system_api'
import { authApi } from '@/apis/auth_api'
import {
  AlertTriangle,
  ArrowLeft,
  Key,
  Loader2,
  Monitor,
  Moon,
  Sun
} from '@/shared/lib/icons.js'
import { tryAutoStartOIDC, sanitizeRedirect } from '@/modules/identity/model/oidcAutoStart'
import { MIN_PASSWORD_LENGTH } from '@/modules/identity/model/passwordValidation'
import { useThemeStore } from '@/shared/model/theme'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const infoStore = useInfoStore()
const agentStore = useAgentStore()
const themeStore = useThemeStore()
const currentYear = new Date().getFullYear()

// 未配置 login_bg 时使用纯色单列表单；配置图片时仅宽屏展示视觉栏，加载失败则回退单列。
const loginBgFailed = ref(false)
watch(
  () => infoStore.branding.login_bg,
  () => {
    loginBgFailed.value = false
  }
)
const customLoginBg = computed(() => infoStore.branding.login_bg?.trim() || '')
const showLoginBgPanel = computed(() => Boolean(customLoginBg.value) && !loginBgFailed.value)
const handleLoginBgError = () => {
  loginBgFailed.value = true
}
const brandLogo = computed(() => infoStore.branding.logo || '')
const brandName = computed(() => infoStore.branding.name?.trim() || 'hahaRag')
const footerCopyright = computed(
  () => infoStore.footer?.copyright?.trim() || `© ${brandName.value} ${currentYear}`
)
const userAgreementUrl = computed(() => {
  return infoStore.footer?.user_agreement_url?.trim() || ''
})
const privacyPolicyUrl = computed(() => {
  return infoStore.footer?.privacy_policy_url?.trim() || ''
})
const showAgreementConsent = computed(() => {
  return Boolean(userAgreementUrl.value && privacyPolicyUrl.value)
})

// 状态
const isFirstRun = ref(false)
const loading = ref(false)
const agreementAccepted = ref(false)
const serverStatus = ref('loading')
const serverError = ref('')
const healthChecking = ref(false)

// OIDC 相关状态
const oidcEnabled = ref(false)
const oidcLoading = ref(false)
const oidcButtonText = ref('企业统一登录')

// 登录锁定相关状态
const isLocked = ref(false)
const lockRemainingTime = ref(0)
const lockCountdown = ref(null)

// 登录表单
const loginForm = reactive({
  loginId: '', // 支持uid或phone_number登录
  password: ''
})

// 管理员初始化表单
const adminForm = reactive({
  uid: '', // 改为直接输入uid
  password: '',
  confirmPassword: '',
  phone_number: '' // 手机号字段（可选）
})

const goHome = () => {
  router.push('/')
}

// 清理倒计时器
const clearLockCountdown = () => {
  if (lockCountdown.value) {
    clearInterval(lockCountdown.value)
    lockCountdown.value = null
  }
}

// 启动锁定倒计时
const startLockCountdown = (remainingSeconds) => {
  clearLockCountdown()
  const seconds = Math.max(0, Math.floor(Number(remainingSeconds) || 0))
  if (!seconds) {
    isLocked.value = false
    lockRemainingTime.value = 0
    return
  }
  isLocked.value = true
  lockRemainingTime.value = seconds

  lockCountdown.value = setInterval(() => {
    lockRemainingTime.value--
    if (lockRemainingTime.value <= 0) {
      clearLockCountdown()
      lockRemainingTime.value = 0
      isLocked.value = false
    }
  }, 1000)
}

// 锁定倒计时显示为 mm:ss（超过一小时为 hh:mm:ss）
const formatCountdown = (seconds) => {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0))
  const pad = (value) => String(value).padStart(2, '0')
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const secs = safe % 60
  return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(secs)}` : `${pad(minutes)}:${pad(secs)}`
}

// 密码确认验证
const validateConfirmPassword = async (rule, value) => {
  if (value === '') {
    throw new Error('请确认密码')
  }
  if (value !== adminForm.password) {
    throw new Error('两次输入的密码不一致')
  }
}

const showLoginError = (content) => {
  const text = typeof content === 'string' ? content.trim() : ''
  if (text) {
    message.error(text)
  }
}

const handleFormInvalid = ({ errorFields } = {}) => {
  const fields = errorFields || []
  const errors = [...new Set(fields.flatMap((field) => field.errors || []).filter(Boolean))]
  showLoginError(errors.join('；') || '请检查输入内容')
  // 聚焦第一个错误字段，便于键盘用户直接修正
  const firstName = fields[0]?.name
  const name = Array.isArray(firstName) ? firstName[0] : firstName
  if (name) {
    document.querySelector(`.login-view .login-form [name="${name}"]`)?.focus()
  }
}

const ensureAgreementAccepted = () => {
  if (!showAgreementConsent.value || agreementAccepted.value) {
    return true
  }

  message.warning('请先阅读并同意《用户协议》和《隐私协议》')
  return false
}

// 处理登录
const handleLogin = async () => {
  // 如果当前被锁定，不允许登录
  if (isLocked.value) {
    message.warning('账户已锁定，请在倒计时结束后重试')
    return
  }

  if (!ensureAgreementAccepted()) {
    return
  }

  try {
    loading.value = true
    clearLockCountdown()

    await userStore.login({
      loginId: loginForm.loginId,
      password: loginForm.password
    })

    message.success('登录成功')

    // 获取重定向路径
    const redirectPath = sessionStorage.getItem('redirect') || '/'
    sessionStorage.removeItem('redirect') // 清除重定向信息

    // 根据用户角色决定重定向目标
    if (redirectPath === '/') {
      // 统一跳转到聊天页面（管理员与普通用户共享同一聊天界面）
      try {
        await agentStore.initialize()
        router.push('/agent')
      } catch (error) {
        console.error('获取智能体信息失败:', error)
        router.push('/agent')
      }
    } else {
      // 跳转到其他预设的路径
      router.push(redirectPath)
    }
  } catch (error) {
    console.error('登录失败:', error)

    // 检查是否是锁定错误（HTTP 423）
    if (error.status === 423) {
      // 尝试从响应头中获取剩余时间
      let remainingTime = 0
      if (error.headers && error.headers.get) {
        const lockRemainingHeader = error.headers.get('X-Lock-Remaining')
        if (lockRemainingHeader) {
          remainingTime = Number.parseInt(lockRemainingHeader, 10) || 0
        }
      }

      // 如果没有从头中获取到，尝试从错误消息中解析
      if (remainingTime === 0) {
        const lockTimeMatch = error.message.match(/(\d+)\s*秒/)
        if (lockTimeMatch) {
          remainingTime = Number.parseInt(lockTimeMatch[1], 10) || 0
        }
      }

      if (remainingTime > 0) {
        startLockCountdown(remainingTime)
        showLoginError('账户已锁定，请在倒计时结束后重试')
      } else {
        showLoginError(error.message || '账户已锁定，请在倒计时结束后重试')
      }
    } else {
      showLoginError(error.message || '账号或密码错误，请重新输入')
    }
  } finally {
    loading.value = false
  }
}

// 处理 OIDC 登录
const handleOIDCLogin = async () => {
  if (!ensureAgreementAccepted()) {
    return
  }

  try {
    oidcLoading.value = true

    // 获取 OIDC 登录 URL
    const response = await authApi.getOIDCLoginUrl()
    if (response.login_url) {
      // 保存当前路径，以便登录后返回
      const redirectPath =
        sessionStorage.getItem('redirect') || router.currentRoute.value.query.redirect || '/'
      sessionStorage.setItem('oidc_redirect', redirectPath)

      // 跳转到 OIDC Provider
      window.location.href = response.login_url
    } else {
      showLoginError('企业登录暂时不可用，请稍后重试')
    }
  } catch (error) {
    console.error('OIDC 登录失败:', error)
    showLoginError(error.message || '企业登录暂时不可用，请稍后重试')
  } finally {
    oidcLoading.value = false
  }
}

// 检查 OIDC 配置
const checkOIDCConfig = async () => {
  try {
    const config = await authApi.getOIDCConfig()
    oidcEnabled.value = config.enabled
    oidcButtonText.value = config.provider_name || '企业统一登录'
    return config
  } catch (error) {
    console.error('检查 OIDC 配置失败:', error)
    oidcEnabled.value = false
    return null
  }
}

// 处理初始化管理员
const handleInitialize = async () => {
  if (!ensureAgreementAccepted()) {
    return
  }

  try {
    loading.value = true

    if (adminForm.password !== adminForm.confirmPassword) {
      showLoginError('两次输入的密码不一致')
      return
    }

    await userStore.initialize({
      uid: adminForm.uid,
      password: adminForm.password,
      phone_number: adminForm.phone_number || null // 空字符串转为null
    })

    message.success('管理员账户创建成功')
    router.push('/')
  } catch (error) {
    console.error('初始化失败:', error)
    showLoginError(error.message || '初始化失败，请重试')
  } finally {
    loading.value = false
  }
}

// 检查是否是首次运行
const checkFirstRunStatus = async () => {
  try {
    loading.value = true
    const isFirst = await userStore.checkFirstRun()
    isFirstRun.value = isFirst
  } catch (error) {
    console.error('检查首次运行状态失败:', error)
    showLoginError('系统出错，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 检查服务器健康状态
const checkServerHealth = async () => {
  try {
    healthChecking.value = true
    const response = await healthApi.checkHealth()
    if (response.status === 'ok') {
      serverStatus.value = 'ok'
    } else {
      serverStatus.value = 'error'
      serverError.value = response.message || '服务端状态异常'
    }
  } catch (error) {
    console.error('检查服务器健康状态失败:', error)
    serverStatus.value = 'error'
    serverError.value = error.message || '无法连接到服务端，请检查网络连接'
  } finally {
    healthChecking.value = false
  }
}

// 组件挂载时
onMounted(async () => {
  // 如果已登录，按 redirect 参数跳转（不固定跳首页）
  if (userStore.isLoggedIn) {
    router.push(sanitizeRedirect(route.query.redirect))
    return
  }

  // 显示 OIDC 认证失败的错误信息（由后端重定向携带）
  if (route.query.oidc_error) {
    showLoginError(String(route.query.oidc_error))
  }

  // OIDC 配置与健康、首次运行检查并行请求：配置先返回时启用场景不会迟滞跳动，
  // 禁用场景在确认前也不渲染任何“或”分隔占位。
  const oidcConfigPromise = checkOIDCConfig()

  // 首先检查服务器健康状态
  await checkServerHealth()

  // 检查是否是首次运行
  await checkFirstRunStatus()

  // 如果处于首次运行状态，不需要 OIDC 自动登录
  if (isFirstRun.value) {
    return
  }

  // 等待 OIDC 配置完成后，尝试自动触发 OIDC 登录（跨系统跳转场景）
  const config = await oidcConfigPromise
  if (config && config.enabled) {
    const autoStarted = await tryAutoStartOIDC(async () => await authApi.getOIDCLoginUrl(), config)
    // 如果已发起 OIDC 跳转，页面会被重定向，不需要继续
    if (autoStarted) return
  }
})

// 组件卸载时清理定时器
onUnmounted(() => {
  clearLockCountdown()
})
</script>

<style lang="less" scoped>
.login-view {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
  color: var(--landing-text);
  background: var(--landing-bg);
  transition: background-color 150ms ease, color 150ms ease;
}
.login-view :where(a, button):focus-visible {
  outline: 2px solid var(--landing-focus);
  outline-offset: 3px;
}

/* 顶部连接失败状态条 */
.server-status-alert {
  flex-shrink: 0;
  padding: 10px 20px;
  border-bottom: 1px solid var(--landing-error-border);
  background: var(--landing-error-bg);
  color: var(--landing-error-text);
}
.alert-content {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(920px, 100%);
  min-height: 24px;
  margin: 0 auto;
  font-size: 13px;
  line-height: 20px;
}
.alert-icon {
  flex-shrink: 0;
  color: var(--landing-error-text);
}
.alert-message {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.alert-retry {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-shrink: 0;
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--landing-error-border);
  border-radius: 14px;
  background: transparent;
  color: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  cursor: pointer;
  transition: background-color 120ms ease;
}
.alert-retry:hover:not(:disabled) {
  background: color-mix(in srgb, var(--landing-error) 10%, transparent);
}
.alert-retry:disabled {
  opacity: 0.7;
  cursor: wait;
}
.alert-spinner {
  animation: login-spin 900ms linear infinite;
}

/* 顶栏：返回首页与主题切换保持轻量 */
.login-header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 32px 8px;
}
.back-home {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  margin-left: -10px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--landing-text-secondary);
  font-size: 14px;
  line-height: 22px;
  cursor: pointer;
  transition: color 120ms ease, background-color 120ms ease;
}
.back-home:hover {
  color: var(--landing-title);
  background: var(--landing-icon-hover);
}
.theme-toggle {
  display: grid;
  place-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--landing-icon);
  transition: color 120ms ease, background-color 120ms ease;
}
.theme-toggle:hover {
  color: var(--landing-title);
  background: var(--landing-icon-hover);
}

/* 主体：默认单列居中，自定义登录背景仅在宽屏扩展视觉栏 */
.login-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 32px 32px;
}
.login-shell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 48px;
  width: 100%;
  max-width: 960px;
}
.login-card {
  flex: 0 1 360px;
  width: 100%;
  max-width: 360px;
  min-width: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}
.login-shell.is-initializing .login-card {
  flex-basis: 368px;
  max-width: 368px;
}
.form-wrapper {
  display: flex;
  flex-direction: column;
  gap: 28px;
  width: 100%;
  animation: login-fade-in 180ms ease both;
}
.form-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.login-brand-logo {
  display: block;
  width: 56px;
  height: 56px;
  margin-bottom: 16px;
  object-fit: contain;
}
.login-title {
  margin: 0;
  color: var(--landing-title);
  font-size: 24px;
  font-weight: 600;
  line-height: 34px;
  overflow-wrap: anywhere;
}
.login-subtitle {
  margin: 8px 0 0;
  color: var(--landing-text-tertiary);
  font-size: 14px;
  line-height: 22px;
}
.login-content {
  width: 100%;
}
.login-form {
  width: 100%;
}
.login-form :deep(.ui-form) {
  display: flex;
  flex-direction: column;
}
.login-form :deep(.ui-form-item) {
  margin-bottom: 18px;
}
.login-form :deep(.ui-form-item:last-child) {
  margin-bottom: 0;
}
.login-form :deep(.ui-form-item-label) {
  margin-bottom: 8px;
}
.login-form :deep(.ui-form-item-label > label) {
  color: var(--landing-text);
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
}
.login-form :deep(.ui-form-item-control) {
  min-width: 0;
}
.login-form :deep(.ui-form-item-explain-error) {
  display: none !important;
}

/* 输入框：46px 高、12px 圆角、浅灰表面与轻边框 */
.login-form :deep(.ui-input) {
  display: block;
  width: 100%;
  height: 46px;
  min-width: 0;
  padding: 0 14px;
  border: 1px solid var(--landing-border);
  border-radius: 12px;
  background: var(--landing-surface);
  color: var(--landing-text);
  font-size: 15px;
  line-height: 22px;
  box-shadow: none;
  transition: border-color 150ms ease, background-color 150ms ease;
}
.login-form :deep(.ui-input::placeholder) {
  color: var(--landing-placeholder);
  opacity: 1;
}
.login-form :deep(.ui-input:hover) {
  border-color: var(--landing-border-hover);
}
.login-form :deep(.ui-input:focus),
.login-form :deep(.ui-input:focus-visible) {
  border-color: var(--landing-border-focus);
  outline: none;
  box-shadow: none;
}
.login-form :deep(.ui-input-affix-wrapper) {
  display: flex;
  align-items: center;
  gap: 0;
  width: 100%;
  height: 46px;
  padding: 0 6px 0 14px;
  border: 1px solid var(--landing-border);
  border-radius: 12px;
  background: var(--landing-surface);
  box-shadow: none;
  transition: border-color 150ms ease, background-color 150ms ease;
}
.login-form :deep(.ui-input-affix-wrapper:hover) {
  border-color: var(--landing-border-hover);
}
.login-form :deep(.ui-input-affix-wrapper:focus-within) {
  border-color: var(--landing-border-focus);
  box-shadow: none;
}
.login-form :deep(.ui-input-affix-wrapper .ui-input) {
  flex: 1;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}
.login-form :deep(.ui-input-affix-wrapper > button) {
  display: grid;
  place-content: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--landing-icon);
  cursor: pointer;
  transition: color 120ms ease, background-color 120ms ease;
}
.login-form :deep(.ui-input-affix-wrapper > button:hover) {
  color: var(--landing-title);
  background: var(--landing-icon-hover);
}
.login-form :deep(.ui-input-affix-wrapper > button:focus-visible) {
  outline: 2px solid var(--landing-focus);
  outline-offset: 2px;
}
.login-form :deep(.ui-input-affix-wrapper > button svg) {
  width: 18px;
  height: 18px;
}
.login-form :deep(.ui-form-item-has-error .ui-input),
.login-form :deep(.ui-form-item-has-error .ui-input-affix-wrapper),
.login-form :deep(.ui-form-item-has-error .ui-input:focus),
.login-form :deep(.ui-form-item-has-error .ui-input-affix-wrapper:focus-within) {
  border-color: var(--landing-error);
}

/* 协议勾选 */
.login-form :deep(.agreement-form-item) {
  margin-bottom: 18px;
}
.agreement-row {
  color: var(--landing-text-secondary);
  font-size: 13px;
  line-height: 20px;
}
.agreement-row :deep(.ui-checkbox-wrapper) {
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
}
.agreement-row :deep(.ui-checkbox) {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  margin-top: 2px;
  border: 1px solid var(--landing-border-hover);
  border-radius: 4px;
  background: var(--landing-bg);
  color: var(--landing-primary-text);
  box-shadow: none;
}
.agreement-row :deep(.ui-checkbox[data-state='checked']) {
  border-color: var(--landing-primary-bg);
  background: var(--landing-primary-bg);
  color: var(--landing-primary-text);
}
.agreement-row :deep(.ui-checkbox:focus-visible) {
  outline: 2px solid var(--landing-focus);
  outline-offset: 2px;
  box-shadow: none;
}
.agreement-link {
  color: var(--landing-text);
  text-decoration: none;
  transition: color 120ms ease;
}
.agreement-link:hover {
  color: var(--landing-title);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.agreement-link:focus-visible {
  outline: 2px solid var(--landing-focus);
  outline-offset: 2px;
  border-radius: 2px;
}

/* 主按钮：全宽胶囊，黑白反转 */
.login-form :deep(.ui-btn.login-submit) {
  width: 100%;
  height: 46px;
  min-height: 46px;
  padding: 0 20px;
  border: 1px solid var(--landing-primary-bg);
  border-radius: 23px;
  background: var(--landing-primary-bg);
  color: var(--landing-primary-text);
  font-size: 15px;
  font-weight: 500;
  line-height: 22px;
  box-shadow: none;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.login-form :deep(.ui-btn.login-submit:hover:not(:disabled)) {
  border-color: var(--landing-primary-hover);
  background: var(--landing-primary-hover);
}
.login-form :deep(.ui-btn.login-submit:active:not(:disabled)) {
  border-color: var(--landing-primary-active);
  background: var(--landing-primary-active);
}
.login-form :deep(.ui-btn.login-submit[aria-busy='true']) {
  border-color: var(--landing-primary-bg);
  background: var(--landing-primary-bg);
  color: var(--landing-primary-text);
}
.login-form :deep(.ui-btn.login-submit:disabled:not([aria-busy='true'])) {
  border-color: var(--landing-primary-disabled-bg);
  background: var(--landing-primary-disabled-bg);
  color: var(--landing-primary-disabled-text);
  opacity: 1;
}
.login-form :deep(.ui-btn:focus-visible) {
  outline: 2px solid var(--landing-focus);
  outline-offset: 2px;
  box-shadow: none;
}

/* 企业统一登录 */
.third-party-login {
  margin-top: 20px;
}
.third-party-login .divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 16px;
  color: var(--landing-text-tertiary);
  font-size: 13px;
  line-height: 20px;
}
.third-party-login .divider::before,
.third-party-login .divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--landing-divider);
}
.third-party-login .divider span {
  white-space: nowrap;
}
.login-icons :deep(.ui-btn) {
  width: 100%;
  height: 46px;
  min-height: 46px;
  padding: 0 20px;
  border: 1px solid var(--landing-secondary-border);
  border-radius: 23px;
  background: var(--landing-secondary-bg);
  color: var(--landing-text);
  font-size: 15px;
  font-weight: 500;
  line-height: 22px;
  box-shadow: none;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.login-icons :deep(.ui-btn:hover:not(:disabled)) {
  border-color: var(--landing-border-hover);
  background: var(--landing-secondary-hover);
  color: var(--landing-title);
}
.login-icons :deep(.ui-btn svg) {
  color: var(--landing-icon);
}

/* 自定义登录背景：仅宽屏且配置有效时显示 */
.login-bg-panel {
  flex: 0 0 420px;
  width: 420px;
  height: 560px;
  overflow: hidden;
  border-radius: 24px;
  background: var(--landing-surface);
}
.login-bg-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

/* 页脚 */
.page-footer {
  flex-shrink: 0;
  padding: 12px 24px 24px;
  color: var(--landing-text-tertiary);
  text-align: center;
}
.copyright {
  margin: 0;
  color: var(--landing-text-tertiary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}

@keyframes login-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes login-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1023px) {
  .login-bg-panel {
    display: none;
  }
  .login-shell.has-custom-bg {
    gap: 0;
  }
}
@media (max-width: 1024px) {
  .login-header {
    padding: 18px 24px 8px;
  }
  .login-main {
    padding: 16px 24px 28px;
  }
}
@media (max-width: 860px) {
  .login-header {
    padding: 16px 20px 8px;
  }
  .login-main {
    padding: 12px 20px 24px;
  }
}
@media (max-width: 560px) {
  .login-header {
    padding: 12px 16px 4px;
  }
  .back-home {
    margin-left: -6px;
  }
  .login-main {
    padding: 8px 16px 24px;
  }
  .login-card,
  .login-shell.is-initializing .login-card {
    flex-basis: auto;
    max-width: 342px;
  }
  .login-title {
    font-size: 22px;
    line-height: 32px;
  }
  .login-form :deep(.ui-btn.login-submit),
  .login-icons :deep(.ui-btn) {
    height: 48px;
    min-height: 48px;
    border-radius: 24px;
  }
  .page-footer {
    padding: 8px 16px 20px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .form-wrapper,
  .alert-spinner {
    animation: none;
  }
  .login-view,
  .login-view *,
  .login-form :deep(*) {
    transition: none !important;
  }
}
</style>