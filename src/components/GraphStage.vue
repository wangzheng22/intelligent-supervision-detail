<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { NODE_TYPES } from '../data/model.js'
import { isCounted } from '../utils/graphRules.js'

const props = defineProps({
  model: { type: Object, required: true },
  zoom: { type: Number, default: 1 },
  toast: { type: String, default: '' },
  toolHint: { type: String, default: '' },
})

const emit = defineEmits(['select', 'expand', 'collapse', 'zoom', 'fit', 'tool', 'toggle-report'])

const canvasRef = ref(null)
const mapRef = ref(null)
const pan = ref({ x: 0, y: 0 })
const mapOpen = ref(false)
const mapHeight = ref(120)
const sizeTick = ref(0)
let mapDrag = null
let resizeObserver

const worldStyle = computed(() => ({
  transform: `translate(${pan.value.x}px, ${pan.value.y}px) scale(${props.zoom})`,
  transformOrigin: 'center center',
}))

const viewBox = computed(() => {
  sizeTick.value
  const el = canvasRef.value
  const width = el?.clientWidth || 1
  const height = el?.clientHeight || 1
  const zoom = props.zoom || 1
  const cx = 0.5 - pan.value.x / (width * zoom)
  const cy = 0.5 - pan.value.y / (height * zoom)
  const viewW = 1 / zoom
  const viewH = 1 / zoom
  return {
    left: `${(cx - viewW / 2) * 100}%`,
    top: `${(cy - viewH / 2) * 100}%`,
    width: `${viewW * 100}%`,
    height: `${viewH * 100}%`,
  }
})

function goHome() {
  pan.value = { x: 0, y: 0 }
  emit('fit')
}

function toggleMap() {
  mapOpen.value = !mapOpen.value
  if (!mapOpen.value || !canvasRef.value) return
  const rect = canvasRef.value.getBoundingClientRect()
  mapHeight.value = Math.max(96, Math.round(200 * rect.height / rect.width))
}

function onMapDown(event) {
  const map = mapRef.value
  const canvas = canvasRef.value
  if (!map || !canvas) return
  const rect = map.getBoundingClientRect()
  const zoom = props.zoom || 1
  const cx = 0.5 - pan.value.x / (canvas.clientWidth * zoom)
  const cy = 0.5 - pan.value.y / (canvas.clientHeight * zoom)
  mapDrag = {
    offsetX: (event.clientX - rect.left) / rect.width - cx,
    offsetY: (event.clientY - rect.top) / rect.height - cy,
  }
  try {
    map.setPointerCapture(event.pointerId)
  } catch {
    // Pointer capture is unavailable for some synthetic events; dragging still tracks pointermove.
  }
}

function onMapMove(event) {
  if (!mapDrag || !mapRef.value || !canvasRef.value) return
  const rect = mapRef.value.getBoundingClientRect()
  const canvas = canvasRef.value
  const zoom = props.zoom || 1
  let cx = (event.clientX - rect.left) / rect.width - mapDrag.offsetX
  let cy = (event.clientY - rect.top) / rect.height - mapDrag.offsetY
  cx = Math.min(1, Math.max(0, cx))
  cy = Math.min(1, Math.max(0, cy))
  pan.value = {
    x: canvas.clientWidth * (0.5 - cx) * zoom,
    y: canvas.clientHeight * (0.5 - cy) * zoom,
  }
}

function onMapUp() {
  mapDrag = null
}

onMounted(() => {
  if (!canvasRef.value) return
  resizeObserver = new ResizeObserver(() => {
    sizeTick.value += 1
  })
  resizeObserver.observe(canvasRef.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

const nodes = computed(() =>
  Object.values(props.model.nodes).filter((node) => isCounted(props.model, node.id)),
)

const edges = computed(() => {
  const list = []
  Object.entries(props.model.children).forEach(([parentId, kids]) => {
    const parent = props.model.nodes[parentId]
    if (!parent || parent.collapsed || !isCounted(props.model, parentId)) return
    kids.forEach((id) => {
      const child = props.model.nodes[id]
      if (!child || !isCounted(props.model, id)) return
      const x1 = parent.x
      const y1 = parent.y
      const x2 = child.x
      const y2 = child.y
      const mx = (x1 + x2) / 2
      const my = (y1 + y2) / 2
      const dx = x2 - x1
      const dy = y2 - y1
      const len = Math.hypot(dx, dy) || 1
      const cx = mx + (-dy / len) * 3
      const cy = my + (dx / len) * 3
      list.push({ id: `${parentId}-${id}`, d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}` })
    })
  })
  return list
})

function styleOf(node) {
  const type = NODE_TYPES[node.type]
  return {
    left: `${node.x}%`,
    top: `${node.y}%`,
    '--c1': type.start,
    '--c2': type.end,
  }
}

function onClick(node) {
  if (node.aggregate) emit('expand', node.id)
  else emit('select', node.id)
}

function canFold(node) {
  return !node.aggregate && (props.model.children[node.id] || []).length > 0
}
</script>

<template>
  <section class="stage">
    <div class="tools">
      <button type="button" class="tool-add" aria-label="定位到当前项目" title="定位到当前项目" @click="goHome">
        <img src="/assets/tools/add.svg" alt="" />
      </button>
      <span class="grow"></span>
      <button type="button" class="tool equity" :class="{ on: toolHint === 'equity' }" @click="emit('tool', 'equity')">
        <img src="/assets/tools/equity.svg" alt="" />
        股权穿透工具
      </button>
      <button type="button" class="tool similar" :class="{ on: toolHint === 'similar' }" @click="emit('tool', 'similar')">
        <img src="/assets/tools/similar.svg" alt="" />
        雷同性分析
      </button>
      <button type="button" class="tool-report" @click="emit('toggle-report')">
        <img src="/assets/tools/report.svg" alt="" />
        分析报告
      </button>
    </div>
    <p v-if="toolHint === 'equity'" class="banner">已按股权关系高亮招标人、代理机构与项目之间的穿透路径。</p>
    <p v-else-if="toolHint === 'similar'" class="banner">雷同性分析已标出 CA 联系人相同的投标主体，节点右下角为已核验标记。</p>
    <div ref="canvasRef" class="canvas-wrap">
      <div class="world" :style="worldStyle">
        <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path v-for="edge in edges" :key="edge.id" :d="edge.d" />
        </svg>
        <button
          v-for="node in nodes"
          :key="node.id"
          class="g-node"
          :class="[node.type, { selected: model.selectedId === node.id, aggregate: node.aggregate, center: node.id === 'project' }]"
          :style="styleOf(node)"
          @click="onClick(node)"
          @dblclick.stop="canFold(node) && emit('collapse', node.id)"
        >
          <span v-if="canFold(node)" class="hover-act" @click.stop="emit('collapse', node.id)">
            {{ node.collapsed ? '展开分支' : '收起分支' }}
          </span>
          <span class="orb-wrap">
            <template v-if="node.aggregate">
              <img class="stack-back" :src="NODE_TYPES[node.type].back" alt="" />
              <img class="stack-mid" :src="NODE_TYPES[node.type].mid" alt="" />
              <img class="stack-front" :class="{ bleed: NODE_TYPES[node.type].frontBleed }" :src="NODE_TYPES[node.type].front" alt="" />
            </template>
            <img v-else class="orb-face" :src="NODE_TYPES[node.type].face" alt="" />
            <span class="orb-char">{{ NODE_TYPES[node.type].char }}</span>
            <i v-if="node.checked" class="tick">
              <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5.1 4.1 7.2 8 3" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" /></svg>
            </i>
          </span>
          <span class="g-name">
            <template v-if="node.aggregate">其他<span class="num">{{ node.hiddenIds.length }}</span>家投标单位</template>
            <template v-else>{{ node.name }}</template>
          </span>
        </button>
      </div>
      <div v-if="toast" class="toast">{{ toast }}</div>
      <div v-if="mapOpen" class="minimap" :style="{ height: `${mapHeight}px` }">
        <div
          ref="mapRef"
          class="minimap-stage"
          @pointerdown="onMapDown"
          @pointermove="onMapMove"
          @pointerup="onMapUp"
          @pointercancel="onMapUp"
        >
          <i
            v-for="node in nodes"
            :key="node.id"
            class="mm-dot"
            :class="{ project: node.id === 'project' }"
            :style="{ left: `${node.x}%`, top: `${node.y}%`, background: NODE_TYPES[node.type].end }"
          ></i>
          <div class="mm-view" :style="viewBox"></div>
        </div>
      </div>
      <div class="viewbar">
        <img class="vb" src="/assets/toolbar/map-a.svg" alt="" style="left: 10.93px; top: 11.46px" />
        <img class="vb flip-x" src="/assets/toolbar/map-b.svg" alt="" style="left: 15.24px; top: 11.46px" />
        <img class="vb" src="/assets/toolbar/map-a.svg" alt="" style="left: 19.55px; top: 11.46px" />
        <img class="vb flip-x" src="/assets/toolbar/fit-b.svg" alt="" style="left: 42.8px; top: 10.86px" />
        <img class="vb" src="/assets/toolbar/fit-a.svg" alt="" style="left: 52.8px; top: 10.86px" />
        <img class="vb rot" src="/assets/toolbar/fit-b.svg" alt="" style="left: 42.8px; top: 20.86px" />
        <img class="vb rot-x" src="/assets/toolbar/fit-a.svg" alt="" style="left: 52.81px; top: 20.86px" />
        <img class="vb" src="/assets/toolbar/fit-box.svg" alt="" style="left: 45.7px; top: 13.72px" />
        <img class="vb" src="/assets/toolbar/fit-mark.svg" alt="" style="left: 46.01px; top: 14.67px" />
        <img class="vb" src="/assets/toolbar/split.svg" alt="" style="left: 73px; top: 7.5px" />
        <img class="vb" src="/assets/toolbar/minus.svg" alt="" style="left: 98px; top: 10px" />
        <img class="vb" src="/assets/toolbar/plus.svg" alt="" style="left: 173px; top: 10px" />
        <span class="vb-pct">{{ Math.round(zoom * 100) }}%</span>
        <button type="button" class="vb-hit" :class="{ on: mapOpen }" style="left: 4px" aria-label="小地图" title="小地图" @click="toggleMap"></button>
        <button type="button" class="vb-hit" style="left: 36px" aria-label="回到主视图" title="回到主视图" @click="goHome"></button>
        <button type="button" class="vb-hit" style="left: 92px" aria-label="缩小" title="缩小" @click="emit('zoom', -0.1)"></button>
        <button type="button" class="vb-hit" style="left: 167px" aria-label="放大" title="放大" @click="emit('zoom', 0.1)"></button>
      </div>
    </div>
  </section>
</template>
