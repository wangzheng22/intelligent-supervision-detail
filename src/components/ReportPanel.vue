<script setup>
import { ref } from 'vue'
import { NODE_TYPES } from '../data/model.js'

defineProps({
  report: { type: Object, required: true },
})

const emit = defineEmits(['close', 'remove', 'toggle', 'upload', 'generate'])
const menu = ref(false)
const names = ['观山湖区第八小学扩建工程', '观山湖区第八小学施工标段']

function pick(report, name) {
  report.name = name
  menu.value = false
}
</script>

<template>
  <aside class="report">
    <div class="report-head">
      <h2>分析报告</h2>
      <button class="fold" @click="emit('close')">
        <img src="/assets/report/fold.svg" alt="" />
        收起报告
      </button>
    </div>
    <div class="report-body">
      <div class="form-row">
        <div>
          <label>报告编号</label>
          <input v-model="report.code" class="field-input" />
        </div>
        <div>
          <label>报告名称</label>
          <input v-model="report.name" class="field-input" />
        </div>
        <button class="pick" title="选择报告名称" @click="menu = !menu">
          <img src="/assets/report/pick.svg" alt="" />
        </button>
      </div>
      <div v-if="menu" class="name-menu">
        <button v-for="name in names" :key="name" @click="pick(report, name)">{{ name }}</button>
      </div>

      <div class="block">
        <span class="block-label">发现问题</span>
        <div class="area-wrap">
          <textarea v-model="report.problem" class="area" />
          <img class="grip" src="/assets/report/resize.svg" alt="" />
        </div>
      </div>
      <div class="block">
        <span class="block-label">法律法规依据</span>
        <div class="laws">
          <button v-for="law in report.laws" :key="law" class="law" :class="{ alt: law.includes('劳动法') }" type="button">{{ law }}</button>
        </div>
      </div>
      <div class="block">
        <span class="block-label">办案指引</span>
        <div class="area-wrap">
          <textarea v-model="report.guide" class="area guide" />
          <img class="grip" src="/assets/report/resize.svg" alt="" />
        </div>
      </div>

      <p class="sec-title">预警详情</p>
      <article
        v-for="item in report.items"
        :id="'report-' + item.id"
        :key="item.id"
        class="r-card"
        :class="item.levelTone"
      >
        <div class="top">
          <header>
            <span class="lv" :class="item.levelTone">{{ item.levelText }}</span>
            <span class="mini-chip" :style="{ background: item.subjectType === 'xiang' ? 'rgba(246,154,47,0.2)' : NODE_TYPES[item.subjectType].chip }">{{ NODE_TYPES[item.subjectType].char }}</span>
            <strong>{{ item.subject }}</strong>
            <span class="ops">
              <button @click="emit('remove', item)">
                <img src="/assets/report/delete.svg" alt="" />
                移除
              </button>
              <button :title="item.expanded ? '收起' : '展开'" @click="emit('toggle', item)">
                <img class="chev" :class="{ down: !item.expanded }" src="/assets/report/arrow-up.svg" alt="" />
              </button>
            </span>
          </header>
          <p class="problem">预警问题：<b>{{ item.problem }}</b></p>
        </div>
        <div v-if="item.expanded" class="r-body">
          <div class="r-grid">
            <div v-for="field in item.fields" :key="field.label" class="field">
              <div class="k">{{ field.label }}</div>
              <div class="v">{{ field.value }}</div>
            </div>
          </div>
          <div class="field explain">
            <div class="k">异常说明</div>
            <p class="evidence">{{ item.evidence }}<b>{{ item.evidenceBold }}</b></p>
          </div>
        </div>
      </article>

      <p class="sec-title attach-title">
        附件
        <button class="upload" @click="emit('upload')">
          <img src="/assets/report/upload.svg" alt="" />
          上传附件
        </button>
      </p>
      <div v-for="folder in report.folders" :key="folder.id" class="rf">
        <div class="rf-folder">
          <img src="/assets/report/folder-open.svg" alt="" />
          {{ folder.name }}
        </div>
        <ul>
          <li v-for="file in folder.files" :key="file">
            <img src="/assets/report/document.svg" alt="" />
            {{ file }}
          </li>
        </ul>
      </div>
    </div>
    <footer class="report-foot">
      <div class="status">
        报告状态
        <span class="tag" :class="report.status === '已生成' ? 'ok' : 'wait'">{{ report.status }}</span>
      </div>
      <button class="btn primary lg" @click="emit('generate')">生成分析报告</button>
    </footer>
  </aside>
</template>
