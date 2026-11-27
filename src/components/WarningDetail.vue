<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  card: { type: Object, required: true },
})

defineEmits(['close', 'toast'])

const panel = ref(null)
const full = ref(false)
const expanded = ref(false)

const fields = [
  { key: 'model', label: '监管模型' },
  { key: 'code', label: '预警编号' },
  { key: 'levelText', label: '预警级别' },
  { key: 'createdAt', label: '生成时间' },
  { key: 'anomaly', label: '异常模型' },
]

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
</script>

<template>
  <section ref="panel" class="detail-panel" :class="{ 'is-full': expanded }">
    <header class="panel-head">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 2.2h7.2L13 5v8.8H3V2.2Z" stroke="#2f78f6"/>
        <path d="M10 2.2V5h3M5 8h6M5 10.5h4" stroke="#2f78f6" stroke-linecap="round"/>
      </svg>
      <h2>预警详情</h2>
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
    <div class="detail-body">
      <article class="w-card" :class="card.tone">
        <header>
          <span class="lv" :class="card.tone">{{ card.level }}</span>
          <span class="mini-chip">项</span>
          <strong>观山湖区第八小学扩建工程</strong>
        </header>
        <p class="w-meta">预警问题：<b>{{ card.detail.headline }}</b></p>
        <p class="w-meta">预警时间：<span class="time">{{ card.time }}</span></p>
      </article>
      <div class="detail-grid">
        <div v-for="field in fields" :key="field.key" class="cell">
          <div class="dk">{{ field.label }}</div>
          <div class="dv">{{ card.detail[field.key] }}</div>
        </div>
        <div class="cell wide">
          <div class="dk">异常说明</div>
          <div class="dv">{{ card.detail.explain }}</div>
          <div class="dv strong">{{ card.detail.explainBold }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.detail-panel {
  flex: 1;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border: 1px solid #e6eaef;
  border-radius: 4px;
  box-shadow: 0 0 4px rgba(230, 234, 239, 0.8);
  display: flex;
  flex-direction: column;
  position: relative;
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
.panel-head h2 { margin: 0; font-size: 14px; font-weight: 400; }
.spacer { flex: 1; }
.icon-btn { margin-left: 0; }
.icon-btn img { display: block; }
.detail-panel.is-full,
.detail-panel:fullscreen {
  position: fixed;
  inset: 0;
  z-index: 40;
  width: 100%;
  height: 100%;
  background: #fff;
  border: 0;
  border-radius: 0;
}
.detail-body { flex: 1; min-height: 0; overflow: auto; padding: 16px 20px 24px; }
.detail-body .w-card { padding: 14px 16px 12px; }
.time { color: #333; font-size: 14px; }
.detail-grid {
  margin-top: 22px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: 28px;
  row-gap: 22px;
}
.dk { color: #999; font-size: 12px; line-height: 22px; }
.dv { color: #333; font-size: 14px; line-height: 22px; margin-top: 2px; }
.dv.strong { font-weight: 700; margin-top: 2px; }
.wide { grid-column: 1 / -1; }
</style>
