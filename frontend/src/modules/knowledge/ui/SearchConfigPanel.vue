<template>
  <div class="search-config-panel">
    <div v-if="loading" class="config-loading">
      <UiSpin />
      <p>加载配置参数中...</p>
    </div>

    <UiResult v-else-if="error" status="error" title="配置加载失败" :sub-title="error">
      <template #extra>
        <UiButton type="primary" @click="loadQueryParams">重新加载</UiButton>
      </template>
    </UiResult>

    <template v-else>
      <UiEmpty v-if="visibleQueryParams.length === 0" description="暂无可配置参数" />
      <UiForm layout="vertical">
        <UiRow :gutter="16">
          <UiCol :span="12" v-for="param in visibleQueryParams" :key="param.key">
            <UiFormItem :label="param.label">
              <template #extra v-if="param.description">
                <div class="param-description">{{ param.description }}</div>
              </template>
              <UiSelect
                v-if="param.type === 'select'"
                v-model:value="meta[param.key]"
                style="width: 100%"
              >
                <UiSelectOption
                  v-for="option in param.options"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </UiSelectOption>
              </UiSelect>
              <UiSelect
                v-else-if="param.type === 'boolean'"
                :value="computedMeta[param.key]"
                @update:value="(value) => updateMeta(param.key, value)"
                style="width: 100%"
              >
                <UiSelectOption value="true">启用</UiSelectOption>
                <UiSelectOption value="false">关闭</UiSelectOption>
              </UiSelect>
              <UiInputNumber
                v-else-if="param.type === 'number'"
                v-model:value="meta[param.key]"
                style="width: 100%"
                :min="param.min || 0"
                :max="param.max || 100"
                :step="param.step"
              />
              <UiInput v-else v-model:value="meta[param.key]" />
            </UiFormItem>
          </UiCol>
        </UiRow>
      </UiForm>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { message } from '#feedback'
import { queryApi } from '@/apis/knowledge_api'
import { createSearchConfigSnapshot, searchConfigChanged } from '@/modules/knowledge/model/searchConfig'

const props = defineProps({
  kbId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['save'])

const loading = ref(false)
const error = ref('')
const queryParams = ref([])
const meta = reactive({})
const initialConfig = ref({})

const getConfigSnapshot = () => createSearchConfigSnapshot(queryParams.value, meta)
const hasChanges = () => searchConfigChanged(getConfigSnapshot(), initialConfig.value)

const isDependencySatisfied = (param) => {
  const dependency = param.depend_on
  if (!dependency || dependency.length < 2) return true
  const [key, expectedValue] = dependency
  return meta[key] === expectedValue
}

const visibleQueryParams = computed(() => queryParams.value.filter(isDependencySatisfied))

const computedMeta = computed(() => {
  const result = {}
  for (const key in meta) {
    const param = queryParams.value.find((p) => p.key === key)
    if (param?.type === 'boolean') {
      result[key] = meta[key].toString()
    } else {
      result[key] = meta[key]
    }
  }
  return result
})

const updateMeta = (key, value) => {
  const param = queryParams.value.find((p) => p.key === key)
  if (param?.type === 'boolean') {
    meta[key] = value === 'true'
  } else {
    meta[key] = value
  }
}

const loadQueryParams = async () => {
  if (!props.kbId) {
    queryParams.value = []
    initialConfig.value = {}
    return
  }

  loading.value = true
  error.value = ''
  try {
    const response = await queryApi.getKnowledgeBaseQueryParams(props.kbId)
    queryParams.value = (response.params?.options || []).filter(
      (param) => param.key !== 'include_distances'
    )

    const supportedKeys = new Set(queryParams.value.map((param) => param.key))
    for (const key in meta) {
      if (key !== 'include_distances' && !supportedKeys.has(key)) {
        delete meta[key]
      }
    }
    for (const param of queryParams.value) {
      delete meta[param.key]
      if (param.default !== undefined) {
        meta[param.key] = param.type === 'boolean' ? Boolean(param.default) : param.default
      }
    }
    meta.include_distances = true
    initialConfig.value = getConfigSnapshot()
  } catch (err) {
    console.error('Failed to load query params:', err)
    error.value = err.message || '加载查询参数失败'
  } finally {
    loading.value = false
  }
}

const save = async ({ notify = true } = {}) => {
  if (!props.kbId) {
    message.error('无法保存配置：缺少知识库ID')
    return false
  }

  meta.include_distances = true
  const submitted = { ...meta }
  const submittedConfig = getConfigSnapshot()

  try {
    const response = await queryApi.updateKnowledgeBaseQueryParams(props.kbId, submitted)
    if (response.message === 'success') {
      initialConfig.value = submittedConfig
      if (notify) message.success('配置已保存')
      emit('save', submitted)
      return true
    } else {
      throw new Error(response.message || '保存失败')
    }
  } catch (err) {
    console.error('保存配置到知识库失败:', err)
    message.error('保存配置失败：' + (err.message || '未知错误'))
    return false
  }
}

watch(
  () => props.kbId,
  (newId) => {
    if (newId) {
      loadQueryParams()
    }
  },
  { immediate: true }
)

defineExpose({ save, hasChanges })
</script>

<style lang="less" scoped>
.search-config-panel {
  width: 100%;
  min-width: 0;
  max-width: 100%;

  :deep(.ui-row) {
    margin-inline: 0 !important;
  }

  :deep(.ui-col) {
    min-width: 0;
  }

  .config-loading {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 200px;
    color: var(--gray-500);

    p {
      margin-top: 16px;
      font-size: 14px;
    }
  }

  .param-description {
    font-size: 12px;
    color: var(--gray-500);
    line-height: 1.5;
    margin-top: 4px;
  }

  :deep(.ui-form-item) {
    margin-bottom: 16px;
  }

  :deep(.ui-form-item-label > label) {
    font-weight: 500;
    color: var(--gray-700);
  }

  :deep(.ui-input),
  :deep(.ui-select-selector) {
    border-radius: 6px;
  }
}
</style>
