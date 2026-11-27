<script setup>
import { computed, reactive, ref } from 'vue'
import { FLOW_STEPS, NAV_ITEMS, NODE_TYPES, buildReportItem, createWorkspace } from './data/model.js'
import { addEntities, expandAggregate, toggleCollapse } from './utils/graphRules.js'
import GraphStage from './components/GraphStage.vue'
import WarningPanel from './components/WarningPanel.vue'
import WarningDetail from './components/WarningDetail.vue'
import FilePreview from './components/FilePreview.vue'
import ReportPanel from './components/ReportPanel.vue'

const ws = reactive(createWorkspace())
const nav = ref('预警办理')
const tab = ref('warning')
const reportOpen = ref(true)
const propOpen = ref(true)
const zoom = ref(1)
const toast = ref('')
const tool = ref('')
const openWarning = ref('')
const openFile = ref(null)
const areaTip = ref('')
const areaTipId = ref('')
const helpOpen = ref(false)
const fileInput = ref(null)
let toastTimer
let tipTimer

const selected = computed(() => ws.model.nodes[ws.model.selectedId] || ws.model.nodes.project)
const typeMeta = computed(() => NODE_TYPES[selected.value.type])

function showToast(message) {
  if (!message) return
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 3200)
}

function showArea(id, message) {
  areaTipId.value = id
  areaTip.value = message
  clearTimeout(tipTimer)
  tipTimer = setTimeout(() => {
    areaTip.value = ''
    areaTipId.value = ''
  }, 3200)
}

function applyModel(next) {
  ws.model.nodes = next.nodes
  ws.model.children = next.children
  ws.model.selectedId = next.selectedId
}

function selectNode(id) {
  ws.model.selectedId = id
  propOpen.value = true
}

function onExpand(id) {
  const result = expandAggregate(ws.model, id)
  applyModel(result.model)
  showToast(result.toast)
}

function onCollapse(id) {
  applyModel(toggleCollapse(ws.model, id))
}

function changeZoom(delta) {
  if (delta === 0) {
    zoom.value = 1
    selectNode('project')
    return
  }
  zoom.value = Math.min(1.6, Math.max(0.5, Math.round((zoom.value + delta) * 10) / 10))
}

function switchTool(key) {
  tool.value = tool.value === key ? '' : key
}

function viewWarning(card) {
  openFile.value = null
  openWarning.value = openWarning.value === card.id ? '' : card.id
}

function changeTab(next) {
  tab.value = next
  if (next === 'warning') openFile.value = null
  else openWarning.value = ''
}

function openDoc(file) {
  openWarning.value = ''
  openFile.value = file
}

function addWarning(card) {
  if (card.status === '已添加') {
    showArea(card.id, '该预警已添加')
    return
  }
  const result = addEntities(ws.model, card.entities, 'project')
  if (result.areaMessage) {
    showArea(card.id, result.areaMessage)
    return
  }
  if (result.toast) {
    showToast(result.toast)
    return
  }
  applyModel(result.model)
  card.status = '已添加'
  ws.report.items.unshift(buildReportItem(card, ws.report.items.length + 1))
  reportOpen.value = true
}

function removeItem(item) {
  ws.report.items = ws.report.items.filter((row) => row.id !== item.id)
  const warning = ws.warnings.find((row) => row.id === item.warningId)
  if (warning) warning.status = '未处置'
}

function uploadFile() {
  fileInput.value?.click()
}

function onFile(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const folder = ws.report.folders.find((item) => item.id === 'other-files')
  folder.files.push(file.name)
  event.target.value = ''
}

function generate() {
  if (ws.report.status === '已生成') {
    showToast('分析报告已生成')
    return
  }
  ws.report.status = '已生成'
  showToast('分析报告已生成')
}
</script>

<template>
  <div class="app">
    <header class="header">
      <div class="brand">
        <img src="/assets/logo.png" alt="" />
        <h1>贵州省公共资源交易大数据监督监管平台</h1>
      </div>
      <nav class="nav">
        <button v-for="item in NAV_ITEMS" :key="item" :class="{ active: nav === item }" @click="nav = item">{{ item }}</button>
      </nav>
      <div class="user">
        <span class="who"><img class="avatar" src="/assets/avatar.png" alt="" />吴杰</span>
        <button class="logout" @click="showToast('已退出当前办理页演示')">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M6 3.5H3.8v9h2.2M6.5 8h6M10.2 5.4 13 8l-2.8 2.6" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>
          退出
        </button>
      </div>
    </header>

    <div class="flow">
      <button class="back-btn" @click="showToast('返回预警办理列表')">
        <img src="/assets/back-arrow.svg" alt="" />
        返回预警列表
      </button>
      <div class="steps">
        <template v-for="(step, index) in FLOW_STEPS" :key="step.name">
          <div class="step" :class="step.state">
            <span class="mark">
              <svg v-if="step.state === 'done'" width="10" height="10" viewBox="0 0 10 10"><path d="M2 5.2 4.1 7.2 8 2.8" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>
              <svg v-else-if="step.state === 'current'" width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="2" fill="#fff"/></svg>
            </span>
            {{ step.name }}
          </div>
          <div v-if="index < FLOW_STEPS.length - 1" class="arrow-wrap">
            <div v-if="step.state === 'current'" class="remain"><i></i><b>剩余25天</b></div>
            <div v-else class="line"></div>
          </div>
        </template>
      </div>
      <span class="flow-spacer"></span>
      <button class="help-btn" @click="helpOpen = true">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="2.2" y="2.2" width="11.6" height="11.6" rx="1.2" stroke="currentColor"/><path d="M5 5.2h6M5 8h6M5 10.8h3.5" stroke="currentColor" stroke-linecap="round"/></svg>
        办理详情
      </button>
    </div>

    <div class="workspace">
      <WarningPanel
        :tab="tab"
        :warnings="ws.warnings"
        :open-id="openWarning"
        :file-id="openFile?.id || ''"
        :area-tip-id="areaTipId"
        :area-tip="areaTip"
        @tab="changeTab"
        @detail="viewWarning"
        @add="addWarning"
        @open-file="openDoc"
      />
      <div class="stage-col">
        <WarningDetail
          v-if="tab === 'warning' && openWarning"
          :card="ws.warnings.find((item) => item.id === openWarning)"
          @close="openWarning = ''"
          @toast="showToast"
        />
        <FilePreview
          v-else-if="openFile"
          :file="openFile"
          @close="openFile = null"
          @toast="showToast"
        />
        <GraphStage
          v-else
          :model="ws.model"
          :zoom="zoom"
          :toast="toast"
          :tool-hint="tool"
          @select="selectNode"
          @expand="onExpand"
          @collapse="onCollapse"
          @zoom="changeZoom"
          @fit="changeZoom(0)"
          @tool="switchTool"
          @toggle-report="reportOpen = !reportOpen"
        />
        <section v-if="!openWarning && !openFile" class="prop">
          <div class="prop-head">
            <h2>属性信息</h2>
            <span>已选实体：</span>
            <div class="entity-chip" :style="{ background: typeMeta.chip }">
              <span class="ch">{{ typeMeta.char }}</span>
              <em>{{ selected.name }}</em>
            </div>
            <button class="icon-btn" @click="propOpen = !propOpen">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" :style="{ transform: propOpen ? 'rotate(90deg)' : 'rotate(-90deg)' }">
                <path d="M6 3.5 10.5 8 6 12.5" stroke="#666" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
          <div v-if="propOpen" class="prop-grid">
            <div v-for="field in selected.props" :key="field.label" class="field" :style="field.span ? { gridColumn: '1 / -1' } : null">
              <div class="k">{{ field.label }}</div>
              <div class="v">{{ field.value }}</div>
            </div>
          </div>
        </section>
      </div>
      <ReportPanel
        v-if="reportOpen"
        :report="ws.report"
        @close="reportOpen = false"
        @remove="removeItem"
        @toggle="(item) => (item.expanded = !item.expanded)"
        @upload="uploadFile"
        @generate="generate"
      />
    </div>

    <input ref="fileInput" type="file" hidden @change="onFile" />

    <div v-if="helpOpen" class="mask" @click.self="helpOpen = false">
      <div class="dialog">
        <header>
          <h3>办理详情</h3>
          <button class="icon-btn" @click="helpOpen = false">✕</button>
        </header>
        <div class="body">
          <div>当前环节：<b>区县受理</b></div>
          <div>办理时限：<b>剩余 25 天</b></div>
          <div>项目：<b>观山湖区第八小学扩建工程</b></div>
          <div>流程：省受理 → 市办理 → 区县受理 → 市结果确认 → 省结果确认</div>
        </div>
        <footer>
          <button class="btn primary" @click="helpOpen = false">知道了</button>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stage-col { flex: 1; min-width: 0; display: flex; flex-direction: column; min-height: 0; }
.stage-col :deep(.stage) { flex: 1; min-height: 0; }
</style>
