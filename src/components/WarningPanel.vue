<script setup>
import { computed, reactive, ref } from 'vue'
import { FILE_TREE, NODE_TYPES } from '../data/model.js'
import FileBranch from './FileBranch.vue'

defineProps({
  tab: { type: String, required: true },
  warnings: { type: Array, required: true },
  openId: { type: String, default: '' },
  fileId: { type: String, default: '' },
  areaTipId: { type: String, default: '' },
  areaTip: { type: String, default: '' },
})

const emit = defineEmits(['tab', 'detail', 'add', 'open-file'])
const collapsed = ref(false)

const keyword = reactive({ value: '' })
const openMap = reactive({})

function walkFolders(nodes, visit) {
  nodes.forEach((node) => {
    if (!node.children) return
    visit(node)
    walkFolders(node.children, visit)
  })
}

walkFolders(FILE_TREE, (node) => {
  openMap[node.id] = true
})

function countFiles(nodes) {
  return nodes.reduce((sum, node) => sum + (node.children ? countFiles(node.children) : 1), 0)
}

function filterTree(nodes, query) {
  return nodes.flatMap((node) => {
    if (!node.children) return node.name.includes(query) ? [node] : []
    const children = filterTree(node.children, query)
    if (!children.length && !node.name.includes(query)) return []
    return [{ ...node, children }]
  })
}

const totalFiles = countFiles(FILE_TREE)
const query = computed(() => keyword.value.trim())
const visibleTree = computed(() => (query.value ? filterTree(FILE_TREE, query.value) : FILE_TREE))
const visibleCount = computed(() => (query.value ? countFiles(visibleTree.value) : totalFiles))
const folderIds = []
walkFolders(FILE_TREE, (node) => folderIds.push(node.id))
const allOpen = computed(() => folderIds.every((id) => openMap[id]))

function toggleFolder(id) {
  openMap[id] = !openMap[id]
}

function toggleAll() {
  const next = !allOpen.value
  folderIds.forEach((id) => {
    openMap[id] = next
  })
}

const phases = [
  { date: '2026.4.27', name: '项目进场登记' },
  { date: '2026.5.24', name: '开标' },
  { date: '2026.5.24', name: '评标' },
]
</script>

<template>
  <aside class="side" :class="{ collapsed }">
    <div class="side-head">
      <div v-if="!collapsed" class="entity-chip" :style="{ background: NODE_TYPES.xiang.chip }">
        <span class="ch">项</span>
        <em>观山湖区第八小学扩建工程</em>
      </div>
      <button class="icon-btn collapse-btn" :class="{ out: collapsed }" :title="collapsed ? '展开' : '收起'" @click="collapsed = !collapsed">
        <img src="/assets/panel-collapse.svg" width="16" height="16" alt="" />
      </button>
    </div>
    <div v-if="!collapsed" class="tabs">
      <button :class="{ on: tab === 'warning' }" @click="emit('tab', 'warning')">预警信息</button>
      <button :class="{ on: tab === 'file' }" @click="emit('tab', 'file')">文件查看</button>
    </div>
    <div v-if="!collapsed" class="side-body">
      <template v-if="tab === 'warning'">
        <div class="tl">
          <img class="tl-line" src="/assets/timeline-line.svg" alt="" />
          <div v-for="item in phases" :key="item.name" class="phase">
            <img class="tl-dot" src="/assets/timeline-dot.svg" width="6" height="6" alt="" />
            <span>{{ item.date }}</span>
            <em>{{ item.name }}</em>
          </div>
          <div class="cards">
          <article v-for="card in warnings" :key="card.id" class="w-card" :class="[card.tone, { active: openId === card.id }]">
            <header>
              <span class="lv" :class="card.tone">{{ card.level }}</span>
              <span class="mini-chip">项</span>
              <strong>观山湖区第八小学扩建工程</strong>
            </header>
            <p class="w-meta">预警问题：<b>{{ card.problem }}</b></p>
            <p class="w-meta">预警时间：<span style="color:#333;font-size:14px">{{ card.time }}</span></p>
            <footer>
              <span class="tag" :class="card.status === '未处置' ? 'open' : ''">{{ card.status }}</span>
              <button class="btn soft" @click="emit('detail', card)">查看详情</button>
              <button class="btn primary" @click="emit('add', card)">添加</button>
            </footer>
            <p v-if="areaTipId === card.id && areaTip" class="area-tip">{{ areaTip }}</p>
          </article>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="file-search">
          <input v-model="keyword.value" placeholder="请输入关键词" />
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="4.2" stroke="#999"/>
            <path d="m10.4 10.4 3 3" stroke="#999" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="file-bar">
          <span>全部文件（{{ visibleCount }}）</span>
          <button @click="toggleAll">
            {{ allOpen ? '全部收起' : '全部展开' }}
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" :style="{ transform: allOpen ? 'rotate(180deg)' : '' }">
              <path d="M2 4.2 6 7.8 10 4.2" stroke="#666" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M2 7.2 6 10.8 10 7.2" stroke="#666" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <p v-if="!visibleTree.length" class="file-empty">没有匹配的文件</p>
        <FileBranch
          :nodes="visibleTree"
          :selected-id="fileId"
          :open-map="openMap"
          :force-open="Boolean(query)"
          @toggle="toggleFolder"
          @open="emit('open-file', $event)"
        />
      </template>
    </div>
  </aside>
</template>
