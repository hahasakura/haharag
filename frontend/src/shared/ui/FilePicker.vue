<script setup>
import { ref, watch } from 'vue'
import { X } from '@/shared/lib/icons.js'
const p = defineProps({
  directory: Boolean,
  multiple: Boolean,
  disabled: Boolean,
  accept: String,
  beforeUpload: Function,
  customRequest: Function,
  fileList: Array,
  action: String,
  headers: Object,
  name: String,
  showUploadList: { type: Boolean, default: true }
})
const emit = defineEmits(['change', 'update:fileList', 'drop', 'remove'])
const input = ref()
const requests = new Map()
/** 中止指定上传并移除对应句柄。 */
function abort(file) {
  requests.get(file.uid)?.abort?.()
  requests.delete(file.uid)
}
defineExpose({ abort })
const files = ref([])
watch(
  () => p.fileList,
  (v) => {
    if (v) files.value = v
  },
  { immediate: true }
)
/** 同一批上传异步完成时只更新仍在列表中的条目。 */
function publish(file) {
  emit('update:fileList', [...files.value])
  emit('change', { file, fileList: [...files.value] })
}
async function add(list) {
  if (p.disabled) return
  const batch = Array.from(list).slice(0, p.multiple || p.directory ? undefined : 1)
  for (const file of batch) {
    file.uid ??= crypto.randomUUID()
    if ((await p.beforeUpload?.(file, batch)) === false) continue
    const item = {
      uid: file.uid,
      name: file.name,
      size: file.size,
      originFileObj: file,
      status: p.customRequest ? 'uploading' : 'done',
      percent: 0
    }
    files.value = p.multiple || p.directory ? [...files.value, item] : [item]
    publish(item)
    const update = (patch) => {
      if (patch.status) requests.delete(file.uid)
      const entry = files.value.find((f) => f.uid === file.uid)
      if (entry) {
        Object.assign(entry, patch)
        publish(entry)
      }
    }
    const onError = (error, response) => update({ status: 'error', error, response })
    try {
      const request = p.customRequest?.({
        file,
        action: p.action,
        headers: p.headers,
        filename: p.name || 'file',
        onSuccess: (response) => update({ status: 'done', percent: 100, response }),
        onError,
        onProgress: (event) => update({ percent: event.percent })
      })
      request?.catch?.(onError)
      if (request?.abort && item.status === 'uploading') requests.set(file.uid, request)
    } catch (error) {
      onError(error)
    }
  }
}
function dropFiles(event) {
  emit('drop', event)
  add(event.dataTransfer.files)
}
function chooseFiles(event) {
  add(event.target.files)
  event.target.value = ''
}
function remove(file) {
  abort(file)
  files.value = files.value.filter((f) => f.uid !== file.uid)
  emit('remove', file)
  emit('update:fileList', files.value)
}
</script>
<template>
  <div
    class="ui-upload"
    @dragover.prevent
    @drop.prevent="dropFiles"
  >
    <input
      ref="input"
      hidden
      type="file"
      :accept="accept"
      :disabled="disabled"
      :multiple="multiple"
      :webkitdirectory="directory ? '' : undefined"
      @change="chooseFiles"
    />
    <div
      role="button"
      :tabindex="disabled ? -1 : 0"
      @click="input.click()"
      @keydown.enter.self.prevent="input.click()"
      @keydown.space.self.prevent="input.click()"
    >
      <slot />
    </div>
    <template v-if="showUploadList">
      <div v-for="file in files" :key="file.uid">
        {{ file.name
        }}<button type="button" aria-label="移除" :disabled="disabled" @click="remove(file)">
          <X />
        </button>
      </div>
    </template>
  </div>
</template>
