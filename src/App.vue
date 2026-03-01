<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { MediaEnum, type MediaItem, type MediaType } from './types'

const items = ref<MediaItem[]>([])
const loading = ref(true)
const error = ref('')
const filter = ref<MediaType>(MediaEnum.ALL)
const copied = ref(false)
const searchQuery = ref('')

const filtered = computed(() => {
  let list = items.value
  if (filter.value !== MediaEnum.ALL) {
    list = list.filter((i) => i.type === filter.value)
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter((i) => i.url.toLowerCase().includes(q))
  }
  return list
})

const imageCount = computed(() => items.value.filter((i) => i.type === MediaEnum.IMAGE).length)
const videoCount = computed(() => items.value.filter((i) => i.type === MediaEnum.VIDEO).length)

onMounted(async () => {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
    const tab = tabs[0]
    if (!tab?.id) throw new Error('No active tab')
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractMedia' })
    items.value = response.items
  } catch {
    error.value = 'Could not access page. Try refreshing.'
  } finally {
    loading.value = false
  }
})

const copyAll = async () => {
  if (!filtered.value.length) return
  const text = filtered.value.map((i) => i.url).join('\n')
  await navigator.clipboard.writeText(text)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

const copySingle = async (url: string) => {
  await navigator.clipboard.writeText(url)
}

const getFilename = (url: string): string => {
  try {
    const path = new URL(url).pathname
    return path.split('/').pop() || url
  } catch {
    return url
  }
}
</script>

<template>
  <div class="w-[480px] min-h-[300px] max-h-[600px] flex flex-col bg-gray-950 text-gray-100 font-sans">
    <div class="flex items-center gap-2 px-4 py-3 bg-gray-900 border-b border-gray-800">
      <div class="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">M</div>
      <h1 class="text-sm font-semibold text-white tracking-wide">Media Link Extractor</h1>
    </div>

    <div v-if="loading" class="flex-1 flex items-center justify-center gap-2 text-gray-400">
      <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
      </svg>
      <span class="text-sm">Scanning page…</span>
    </div>

    <div v-else-if="error" class="flex-1 flex items-center justify-center p-6 text-center">
      <p class="text-sm text-red-400">{{ error }}</p>
    </div>

    <template v-else>
      <div class="px-4 pt-3 pb-2 space-y-2 bg-gray-900">
        <div class="flex items-center gap-2">
          <button v-for="f in MediaEnum" :key="f" @click="filter = f as MediaType"
            :class="['px-3 py-1 rounded-full text-xs font-medium transition-colors', filter === f ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200']">
            {{ f === 'all' ? `All (${items.length})` : f === 'image' ? `Images (${imageCount})` : `Videos (${videoCount})` }}
          </button>
          <button @click="copyAll"
            :class="['ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all', copied ? 'bg-green-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white']">
            <svg v-if="!copied" class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
            <svg v-else class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            {{ copied ? 'Copied!' : 'Copy all' }}
          </button>
        </div>
        <input v-model="searchQuery" type="text" placeholder="Filter by URL…"
          class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-gray-200 placeholder-gray-500 outline-none focus:border-violet-500 transition-colors" />
      </div>

      <div v-if="!filtered.length" class="flex-1 flex flex-col items-center justify-center gap-2 text-gray-500 p-8">
        <svg class="w-10 h-10 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
        </svg>
        <p class="text-sm">No media found</p>
      </div>

      <ul v-else class="flex-1 overflow-y-auto divide-y divide-gray-800/50">
        <li v-for="(item, i) in filtered" :key="i" class="group flex items-center gap-3 px-4 py-2.5 hover:bg-gray-800/60 transition-colors">
          <span :class="['shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider', item.type === 'image' ? 'bg-violet-900/60 text-violet-300' : 'bg-blue-900/60 text-blue-300']">
            {{ item.type === 'image' ? 'IMG' : 'VID' }}
          </span>
          <div class="flex-1 min-w-0">
            <a :href="item.url" target="_blank" rel="noopener noreferrer" class="text-xs text-gray-300 hover:text-violet-300 truncate block transition-colors" :title="item.url">
              {{ getFilename(item.url) }}
            </a>
            <p class="text-[10px] text-gray-600 truncate">{{ item.url }}</p>
          </div>
          <button @click="copySingle(item.url)" class="shrink-0 opacity-0 group-hover:opacity-100 p-1 rounded text-gray-500 hover:text-gray-200 transition-all" title="Copy URL">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
            </svg>
          </button>
        </li>
      </ul>

      <div class="px-4 py-2 bg-gray-900 border-t border-gray-800 text-[10px] text-gray-500 text-right">
        {{ filtered.length }} of {{ items.length }} items
      </div>
    </template>
  </div>
</template>