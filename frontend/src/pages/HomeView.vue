<template>
  <div class="home-view">
    <div v-if="isLoading" class="loading-container" role="status">
      <UiSpin size="large" />
      <p>正在连接服务…</p>
    </div>
    <div v-else-if="error" class="error-container" role="alert">
      <AlertCircle :size="32" aria-hidden="true" />
      <h1>{{ error.title }}</h1>
      <p>{{ error.message }}</p>
      <div class="error-actions">
        <button type="button" class="retry-button" @click="loadData">重试</button>
        <a class="error-docs" :href="docsUrl" target="_blank" rel="noopener noreferrer"
          >常见问题</a
        >
      </div>
    </div>
    <template v-else>
      <header class="site-header">
        <a class="brand" href="/" :title="brandName" @click.prevent="goHome">
          <img
            v-if="infoStore.branding.logo"
            :src="infoStore.branding.logo"
            alt=""
            width="30"
            height="30"
          />
          <span>{{ brandName }}</span>
        </a>
        <nav class="header-actions" aria-label="首页导航">
          <a class="header-docs" :href="docsUrl" target="_blank" rel="noopener noreferrer"
            >使用文档</a
          >
          <a
            class="github-link"
            href="https://github.com/hahasakura/haharag"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            title="GitHub"
            ><svg
              aria-hidden="true"
              fill="currentColor"
              height="18"
              width="18"
              viewBox="0 0 16 16"
              version="1.1"
            >
              <path
                fill-rule="evenodd"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
              ></path></svg
          ></a>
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
          <button
            type="button"
            class="header-chat"
            :disabled="openingChat"
            :aria-busy="openingChat"
            @click="openChat"
          >
            {{ openingChat ? '打开中' : '去对话' }}
          </button>
        </nav>
      </header>

      <main class="home-main" aria-labelledby="home-title">
        <div class="home-content">
          <img
            v-if="infoStore.branding.logo === '/favicon.svg'"
            class="hero-flight"
            src="@/assets/flight.svg"
            alt=""
            width="360"
            height="109"
          />
          <h1 id="home-title" class="hero-title">{{ titleText }}</h1>

          <form class="entry-shell entry-composer" @submit.prevent="goToChat">
            <textarea
              id="home-prompt"
              ref="promptInput"
              v-model="prompt"
              aria-label="问题或任务"
              rows="1"
              placeholder="想问点什么？"
              @focus="inputFocused = true"
              @blur="inputFocused = false"
              @keydown="handlePromptKeydown"
            ></textarea>
            <div class="entry-toolbar">
              <HomeAgentPreview :paused="inputFocused || Boolean(prompt.trim())" />
              <div class="entry-actions">
                <span class="entry-model">
                  DeepSeek V4.1 Flash<ChevronDown :size="14" aria-hidden="true" />
                </span>
                <button
                  type="submit"
                  class="primary-button lucide-icon-btn"
                  aria-label="发送"
                  title="进入对话，确认后发送"
                >
                  <ArrowUp :size="20" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>

          <section class="suggestions" aria-labelledby="home-suggestions-title">
            <div class="suggestions-body" :class="{ 'is-hidden': suggestionsHidden }" :aria-hidden="suggestionsHidden">
              <h2 id="home-suggestions-title" class="suggestions-title">试试这些问题</h2>
              <div class="suggestion-grid">
                <button
                  v-for="item in suggestions"
                  :key="item.title"
                  type="button"
                  class="suggestion-item"
                  @click="applySuggestion(item)"
                >
                  <img :src="item.icon" class="suggestion-icon" alt="" width="34" height="34" />
                  <span class="suggestion-copy">
                    <span class="suggestion-title">{{ item.title }}</span>
                    <span class="suggestion-desc">{{ item.description }}</span>
                  </span>
                  <ArrowUpRight class="suggestion-arrow" :size="16" aria-hidden="true" />
                </button>
              </div>
            </div>
            <p v-if="suggestionsHidden && draftHint" class="draft-handoff-hint" role="status">
              已填入草稿，可继续编辑并按 Enter 进入对话
            </p>
          </section>
        </div>
      </main>

      <footer class="site-footer">
        <p>{{ footerCopyright }}</p>
      </footer>
    </template>
  </div>
</template>

<script setup>
import { computed, nextTick, onActivated, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Monitor,
  Moon,
  Sun
} from '@/shared/lib/icons.js'
import notesIcon from '@/assets/icons/tasks/notes.svg'
import bookIcon from '@/assets/icons/tasks/book.svg'
import penIcon from '@/assets/icons/tasks/pen.svg'
import graphIcon from '@/assets/icons/tasks/graph.svg'
import { useInfoStore } from '@/modules/settings/model/info'
import { healthApi } from '@/apis/system_api'
import HomeAgentPreview from '@/modules/home/ui/HomeAgentPreview.vue'
import { entryDraftHandoff } from '@/modules/session/model/thread_draft'
import { useThemeStore } from '@/shared/model/theme'

const router = useRouter()
const themeStore = useThemeStore()
const infoStore = useInfoStore()
const docsUrl = 'https://hahasakura.github.io/haharag/'
const isLoading = ref(true)
const error = ref(null)
const prompt = ref('')
const promptInput = ref(null)
const openingChat = ref(false)
const inputFocused = ref(false)
const draftHint = ref(false)
const PROMPT_MAX_HEIGHT = 164
const suggestions = [
  {
    icon: notesIcon,
    title: '整理会议纪要',
    description: '提取重点和待办事项',
    prompt: '请将下面的会议记录整理成会议纪要，列出关键结论、待办事项、负责人和截止时间：\n'
  },
  {
    icon: bookIcon,
    title: '制定学习计划',
    description: '按目标规划学习进度',
    prompt: '我想学习以下内容，请根据我的目标制定分阶段的学习计划：\n'
  },
  {
    icon: penIcon,
    title: '润色文案',
    description: '优化内容表达和结构',
    prompt: '请润色下面的文案，优化表达和结构，使其更清晰、更有说服力：\n'
  },
  {
    icon: graphIcon,
    title: '分析数据',
    description: '发现趋势与异常',
    prompt: '请分析下面的数据，总结关键趋势、异常和可能的原因：\n'
  }
]
const brandName = computed(() => infoStore.branding.name?.trim() || 'hahaRag')
const titleText = computed(() => infoStore.branding.title?.trim() || '让知识，成为行动。')
const footerCopyright = computed(
  () =>
    infoStore.footer?.copyright?.trim() ||
    `© ${brandName.value} ${new Date().getFullYear()}`
)
const suggestionsHidden = computed(() => Boolean(prompt.value.trim()))

/** 按内容高度扩展输入框，超过上限后在内部滚动。 */
function resizePrompt() {
  const element = promptInput.value
  if (!element) return
  element.style.height = 'auto'
  const minHeight = parseFloat(getComputedStyle(element).minHeight) || 0
  const height = Math.max(element.scrollHeight, minHeight)
  element.style.height = `${Math.min(height, PROMPT_MAX_HEIGHT)}px`
  element.style.overflowY = height > PROMPT_MAX_HEIGHT ? 'auto' : 'hidden'
}

function goHome() {
  void router.push('/')
}

/** 读取服务与品牌状态，失败时保留重试入口。 */
async function loadData() {
  isLoading.value = true
  error.value = null
  try {
    const response = await healthApi.checkHealth()
    if (response.status !== 'ok') throw new Error('服务不可用')
    await infoStore.loadInfoConfig()
  } catch {
    error.value = { title: '服务连接失败', message: '后端服务无法响应，请检查服务是否正常运行' }
  } finally {
    isLoading.value = false
  }
}

/** 顶部入口在路由加载期间显示反馈，输入框继续拥有草稿。 */
async function openChat() {
  openingChat.value = true
  try {
    await router.push('/agent')
  } finally {
    openingChat.value = false
  }
}

/** 文本作为新会话草稿交接，身份校验与登录返回由路由守卫处理。 */
async function goToChat() {
  const text = prompt.value.trim()
  if (text) entryDraftHandoff.save(text)
  const failure = await router.push('/agent')
  if (!failure) {
    prompt.value = ''
    draftHint.value = false
  }
}

/** 推荐问题只填充可编辑草稿，不自动发送。 */
function applySuggestion(item) {
  prompt.value = item.prompt
  draftHint.value = true
  nextTick(() => {
    const element = promptInput.value
    if (!element) return
    element.focus()
    const end = element.value.length
    element.setSelectionRange(end, end)
    resizePrompt()
  })
}

/** 中文候选词确认和 Shift+Enter 保留输入行为。 */
function handlePromptKeydown(event) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  void goToChat()
}

watch(prompt, () => {
  if (!prompt.value.trim()) draftHint.value = false
  nextTick(resizePrompt)
})
onMounted(() => {
  void loadData()
  window.addEventListener('resize', resizePrompt)
})
onActivated(() => {
  nextTick(resizePrompt)
})
onUnmounted(() => {
  window.removeEventListener('resize', resizePrompt)
})
</script>

<style lang="less" scoped>
.home-view {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow-x: clip;
  color: var(--landing-text);
  background: var(--landing-bg);
  transition: background-color 150ms ease, color 150ms ease;
}
.loading-container,
.error-container {
  flex: 1;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px 24px;
  text-align: center;
  color: var(--landing-text-secondary);
}
.loading-container :deep(.ui-spin) {
  color: var(--landing-text-secondary);
}
.loading-container p,
.error-container p {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
}
.error-container > svg {
  color: var(--landing-error);
}
.error-container h1 {
  margin: 4px 0 0;
  color: var(--landing-title);
  font-size: 22px;
  font-weight: 600;
  line-height: 30px;
}
.error-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
}
.retry-button,
.error-docs {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 20px;
  border-radius: 19px;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.retry-button {
  border: 1px solid var(--landing-primary-bg);
  background: var(--landing-primary-bg);
  color: var(--landing-primary-text);
}
.retry-button:hover {
  background: var(--landing-primary-hover);
  border-color: var(--landing-primary-hover);
}
.error-docs {
  border: 1px solid var(--landing-secondary-border);
  background: var(--landing-secondary-bg);
  color: var(--landing-text);
}
.error-docs:hover {
  background: var(--landing-secondary-hover);
}
.site-header {
  width: 100%;
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 32px;
  background: var(--landing-bg);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: var(--landing-title);
  text-decoration: none;
  border-radius: 8px;
}
.brand img {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  object-fit: contain;
}
.brand > span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 20px;
  font-weight: 600;
  line-height: 28px;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.header-docs {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 10px;
  border-radius: 8px;
  color: var(--landing-text-secondary);
  font-size: 14px;
  line-height: 22px;
  text-decoration: none;
  transition: color 120ms ease, background-color 120ms ease;
}
.header-docs:hover {
  color: var(--landing-title);
  background: var(--landing-icon-hover);
}
.github-link,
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
.github-link:hover,
.theme-toggle:hover {
  color: var(--landing-title);
  background: var(--landing-icon-hover);
}
.header-chat {
  height: 36px;
  padding: 0 18px;
  border: 1px solid var(--landing-primary-bg);
  border-radius: 18px;
  background: var(--landing-primary-bg);
  color: var(--landing-primary-text);
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.header-chat:hover:not(:disabled) {
  background: var(--landing-primary-hover);
  border-color: var(--landing-primary-hover);
}
.header-chat:active:not(:disabled) {
  background: var(--landing-primary-active);
  border-color: var(--landing-primary-active);
}
.header-chat:disabled {
  background: var(--landing-primary-disabled-bg);
  border-color: var(--landing-primary-disabled-bg);
  color: var(--landing-primary-disabled-text);
  cursor: wait;
}
.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  padding: 0;
  border: 1px solid var(--landing-primary-bg);
  border-radius: 50%;
  background: var(--landing-primary-bg);
  color: var(--landing-primary-text);
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.primary-button:hover {
  background: var(--landing-primary-hover);
  border-color: var(--landing-primary-hover);
}
.primary-button:active {
  background: var(--landing-primary-active);
  border-color: var(--landing-primary-active);
}
.home-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 32px 64px;
}
.home-content {
  width: 100%;
  max-width: 768px;
  animation: home-fade-in 200ms ease both;
}
.hero-flight {
  display: block;
  width: min(100%, 45vh, 408px);
  height: auto;
  margin: 0 auto 14px;
}
:global(:root.dark .home-view .suggestion-icon) {
  color-scheme: dark;
}
@media (max-height: 680px) {
  .hero-flight {
    display: none;
  }
}
.hero-title {
  margin: 0 0 24px;
  text-align: center;
  color: var(--landing-title);
  font-size: 32px;
  font-weight: 600;
  line-height: 44px;
  overflow-wrap: anywhere;
}
.entry-shell {
  display: flex;
  flex-direction: column;
  min-height: 136px;
  padding: 18px 20px 14px;
  border: 1px solid var(--landing-border);
  border-radius: 26px;
  background: var(--landing-surface);
  transition: border-color 150ms ease, background-color 150ms ease;
}
.entry-shell:hover {
  border-color: var(--landing-border-hover);
}
.entry-shell:focus-within {
  border-color: var(--landing-border-focus);
}
#home-prompt {
  display: block;
  width: 100%;
  height: 62px;
  min-height: 62px;
  max-height: 164px;
  padding: 0;
  border: 0;
  outline: none;
  resize: none;
  background: transparent;
  color: var(--landing-text);
  font-family: inherit;
  font-size: 16px;
  font-weight: 400;
  line-height: 26px;
  overflow-y: hidden;
  scrollbar-width: thin;
}
#home-prompt::placeholder {
  color: var(--landing-placeholder);
  opacity: 1;
}
.entry-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 40px;
  margin-top: auto;
}
.entry-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.entry-model {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--landing-text-tertiary);
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
}
.entry-model svg {
  color: var(--landing-text-tertiary);
}
.suggestions {
  position: relative;
  min-height: 156px;
  margin-top: 24px;
}
.suggestions-body {
  transition: opacity 150ms ease;
}
.suggestions-body.is-hidden {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 150ms ease, visibility 0s linear 150ms;
}
.suggestions-title {
  margin: 0 0 8px;
  padding: 0 8px;
  color: var(--landing-text-tertiary);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  text-align: left;
}
.suggestion-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;
}
.suggestion-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 60px;
  padding: 8px 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--landing-icon);
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.suggestion-item:hover {
  background: var(--landing-hover);
}
.suggestion-icon {
  flex-shrink: 0;
  margin-right: 2px;
}
.suggestion-copy {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
}
.suggestion-title {
  color: var(--landing-text);
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 120ms ease;
}
.suggestion-desc {
  color: var(--landing-text-tertiary);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.suggestion-item:hover .suggestion-title {
  color: var(--landing-title);
}
.suggestion-arrow {
  flex-shrink: 0;
  color: var(--landing-text-tertiary);
  opacity: 0;
  transition: opacity 120ms ease;
}
.suggestion-item:hover .suggestion-arrow,
.suggestion-item:focus-visible .suggestion-arrow {
  opacity: 1;
}
.draft-handoff-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0 16px;
  color: var(--landing-text-tertiary);
  font-size: 13px;
  line-height: 20px;
  text-align: center;
}
.site-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  flex-shrink: 0;
  padding: 0 24px;
  color: var(--landing-text-tertiary);
  font-size: 12px;
  line-height: 18px;
}
.site-footer p {
  margin: 0;
  text-align: center;
  overflow-wrap: anywhere;
}
:where(a, button):focus-visible {
  outline: 2px solid var(--landing-focus);
  outline-offset: 3px;
}
.suggestion-item:focus-visible {
  outline-offset: -2px;
  background: var(--landing-hover);
}
@keyframes home-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@media (max-width: 1100px) {
  .hero-title {
    font-size: 30px;
    line-height: 42px;
  }
}
@media (max-width: 1024px) {
  .site-header {
    padding: 0 24px;
  }
  .home-main {
    padding-inline: 24px;
  }
  .home-content {
    max-width: 720px;
  }
}
@media (max-width: 860px) {
  .site-header {
    height: 60px;
    padding: 0 20px;
  }
  .home-main {
    padding: 8px 20px 48px;
  }
  .home-content {
    max-width: 688px;
  }
  .hero-title {
    font-size: 28px;
    line-height: 40px;
  }
  .entry-shell {
    min-height: 128px;
    padding: 14px 18px 12px;
    border-radius: 24px;
  }
  #home-prompt {
    height: 60px;
    min-height: 60px;
  }
}
@media (max-width: 560px) {
  .site-header {
    height: 56px;
    padding: 0 16px;
    gap: 8px;
  }
  .header-actions {
    gap: 2px;
  }
  .header-docs {
    padding: 0 6px;
  }
  .header-chat {
    padding: 0 12px;
    font-size: 13px;
  }
  .home-main {
    padding: 8px 16px 32px;
  }
  .hero-title {
    margin-bottom: 20px;
    font-size: 24px;
    line-height: 34px;
  }
  .entry-shell {
    min-height: 124px;
    padding: 14px 16px 10px;
    border-radius: 22px;
  }
  #home-prompt {
    height: 58px;
    min-height: 58px;
    font-size: 16px;
  }
  .entry-toolbar {
    gap: 8px;
  }
  .entry-actions {
    gap: 8px;
  }
  .entry-model {
    display: inline-flex;
    line-height: 20px;
  }
  .suggestion-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .suggestions {
    min-height: 292px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .home-content {
    animation: none;
  }
  .entry-shell,
  .header-chat,
  .primary-button,
  .suggestion-item,
  .suggestions-body,
  .suggestion-title,
  .suggestion-arrow,
  .home-view {
    transition: none;
  }
}
</style>
