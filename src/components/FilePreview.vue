<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { filePages } from '../data/model.js'

const props = defineProps({
  file: { type: Object, required: true },
})

defineEmits(['close', 'toast'])

const page = ref(1)
const zoom = ref('自动缩放')
const findOpen = ref(false)
const keyword = ref('')
const panel = ref(null)
const full = ref(false)
const expanded = ref(false)
const zooms = ['自动缩放', '75%', '100%', '125%', '150%']

const pages = computed(() => filePages(props.file))
const blocks = computed(() => pages.value[page.value - 1] || [])
const scale = computed(() => (zoom.value === '自动缩放' ? 1 : Number(zoom.value.replace('%', '')) / 100))

watch(() => props.file.id, () => {
  page.value = 1
  keyword.value = ''
})

function syncFull() {
  full.value = document.fullscreenElement === panel.value
}

async function toggleFull() {
  if (!panel.value) return
  if (document.fullscreenElement === panel.value) {
    await document.exitFullscreen()
    return
  }
  if (expanded.value) {
    expanded.value = false
    return
  }
  try {
    await panel.value.requestFullscreen()
  } catch {
    expanded.value = true
  }
}

onMounted(() => document.addEventListener('fullscreenchange', syncFull))
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFull))

function stepPage(delta) {
  page.value = Math.min(pages.value.length, Math.max(1, page.value + delta))
}

function stepZoom(delta) {
  const index = Math.max(0, zooms.indexOf(zoom.value))
  const next = index + delta
  if (next < 0 || next >= zooms.length) return
  zoom.value = zooms[next]
}

function escapeHtml(text) {
  return text.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))
}

function render(text) {
  const safe = escapeHtml(text)
  const query = keyword.value.trim()
  if (!query) return safe
  const pattern = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return safe.replace(new RegExp(pattern, 'gi'), (match) => `<mark>${match}</mark>`)
}

</script>

<template>
  <section ref="panel" class="file-panel" :class="{ 'is-full': expanded }">
    <header class="panel-head">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3.2 1.6h6.2L12.8 5V14H3.2V1.6Z" stroke="#2f78f6" fill="#fff"/>
        <path d="M9.2 1.6V5h3.6" stroke="#2f78f6"/>
      </svg>
      <h2>{{ file.name }}</h2>
      <span class="spacer"></span>
      <button class="icon-btn" :title="full || expanded ? '退出全屏' : '全屏查看'" @click="toggleFull">
        <img src="/assets/fullscreen.svg" alt="" />
      </button>
      <button class="icon-btn" title="关闭" @click="emit('close')">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m4 4 8 8M12 4 4 12" stroke="#666" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
      </button>
    </header>
    <div class="viewer-bar">
      <button class="bar-btn" :class="{ on: findOpen }" title="查找" @click="findOpen = !findOpen">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.2" stroke="currentColor"/><path d="m10.4 10.4 3 3" stroke="currentColor" stroke-linecap="round"/></svg>
      </button>
      <input v-if="findOpen" v-model="keyword" class="find" placeholder="在文档中查找" />
      <span class="bar-gap"></span>
      <button class="bar-btn" title="上一页" :disabled="page === 1" @click="stepPage(-1)">−</button>
      <span class="pager">{{ page }} / {{ pages.length }}</span>
      <button class="bar-btn" title="下一页" :disabled="page === pages.length" @click="stepPage(1)">+</button>
      <button class="bar-btn" title="缩小" @click="stepZoom(-1)">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.2" stroke="currentColor"/><path d="M5.2 7h3.6M10.4 10.4l3 3" stroke="currentColor" stroke-linecap="round"/></svg>
      </button>
      <button class="bar-btn" title="放大" @click="stepZoom(1)">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.2" stroke="currentColor"/><path d="M5.2 7h3.6M7 5.2v3.6M10.4 10.4l3 3" stroke="currentColor" stroke-linecap="round"/></svg>
      </button>
      <label class="zoom-select">
        <select v-model="zoom">
          <option v-for="item in zooms" :key="item" :value="item">{{ item }}</option>
        </select>
      </label>
    </div>
    <div class="viewer-stage">
      <article class="paper" :style="{ zoom: scale }">
        <p
          v-for="(block, index) in blocks"
          :key="index"
          :class="block.kind"
          v-html="render(block.text)"
        ></p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.file-panel {
  flex: 1;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid #e6eaef;
  border-radius: 4px;
  box-shadow: 0 0 4px rgba(230, 234, 239, 0.8);
  display: flex;
  flex-direction: column;
}
.panel-head {
  height: 51px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px 0 16px;
  border-bottom: 1px solid #eef1f5;
  position: relative;
}
.panel-head h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.spacer { flex: 1; }
.icon-btn { margin-left: 0; }
.icon-btn img { display: block; }
.file-panel.is-full,
.file-panel:fullscreen {
  position: fixed;
  inset: 0;
  z-index: 40;
  width: 100%;
  height: 100%;
  background: #fff;
  border: 0;
  border-radius: 0;
}
.viewer-bar {
  height: 36px;
  flex: none;
  background: #f9f9fa;
  border-bottom: 1px solid #ececf0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
}
.bar-btn {
  width: 26px;
  height: 26px;
  border: 0;
  background: transparent;
  color: #555;
  border-radius: 2px;
  display: grid;
  place-items: center;
  font-size: 16px;
}
.bar-btn.on, .bar-btn:hover:not(:disabled) { background: #e7eefb; color: #2f78f6; }
.bar-gap { width: 8px; }
.find {
  width: 160px;
  height: 26px;
  border: 1px solid #d2d2d2;
  border-radius: 2px;
  padding: 0 8px;
  font-size: 13px;
}
.pager { min-width: 52px; text-align: center; color: #333; font-size: 13px; }
.zoom-select select {
  height: 26px;
  border: 1px solid #d2d2d2;
  border-radius: 2px;
  background: #fff;
  color: #333;
  padding: 0 6px;
  font-size: 13px;
}
.viewer-stage {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: #d4d4d7;
  padding: 28px 24px 40px;
}
.paper {
  width: min(760px, 100%);
  margin: 0 auto;
  background: #fff;
  min-height: 980px;
  padding: 56px 64px 72px;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.12);
  color: #333;
}
.title {
  margin: 0 0 28px;
  text-align: center;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 1px;
}
.p {
  margin: 0 0 16px;
  font-size: 15px;
  line-height: 30px;
  text-indent: 2em;
}
.paper :deep(mark) { background: #ffe58f; color: inherit; padding: 0 1px; }
</style>
