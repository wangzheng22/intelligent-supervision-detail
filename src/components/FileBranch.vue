<script setup>
defineOptions({ name: 'FileBranch' })

defineProps({
  nodes: { type: Array, required: true },
  selectedId: { type: String, default: '' },
  openMap: { type: Object, required: true },
  forceOpen: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle', 'open'])
</script>

<template>
  <ul class="tree">
    <li v-for="node in nodes" :key="node.id">
      <button
        v-if="node.children"
        class="folder"
        @click="emit('toggle', node.id)"
      >
        <svg v-if="forceOpen || openMap[node.id]" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M1.5 6.1 3.2 4h2.6l1 1.2H7.6" fill="#F8D48A" stroke="#C48A2A" stroke-width="0.7" stroke-linejoin="round"/>
          <path d="M1.2 7.1h13.4L13.2 13H2.5L1.2 7.1Z" fill="#F5C16C" stroke="#C48A2A" stroke-width="0.7" stroke-linejoin="round"/>
        </svg>
        <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M1.4 4.2 3.1 2.8h2.8l1.1 1.2H14.6V13H1.4V4.2Z" fill="#F5C16C" stroke="#C48A2A" stroke-width="0.8"/>
        </svg>
        <span>{{ node.name }}</span>
      </button>
      <button
        v-else
        class="doc"
        :class="{ on: selectedId === node.id }"
        @click="emit('open', node)"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 1.6h5.2L12.4 4.8V14H4V1.6Z" stroke="#2f78f6" fill="#fff"/>
          <path d="M9.2 1.6V4.8h3.2" stroke="#2f78f6"/>
        </svg>
        <span>{{ node.name }}</span>
      </button>
      <FileBranch
        v-if="node.children && (forceOpen || openMap[node.id])"
        :nodes="node.children"
        :selected-id="selectedId"
        :open-map="openMap"
        :force-open="forceOpen"
        @toggle="emit('toggle', $event)"
        @open="emit('open', $event)"
      />
    </li>
  </ul>
</template>

<style scoped>
.tree { list-style: none; margin: 0; padding: 0; }
.tree .tree { position: relative; margin: 0; padding: 0 0 0 22px; }
.tree .tree > li { position: relative; }
.tree .tree > li::before,
.tree .tree > li::after {
  content: "";
  position: absolute;
  left: -8px;
  background: repeating-linear-gradient(to right, #c5c8d0 0 2px, transparent 2px 4px);
}
.tree .tree > li::before {
  top: 14px;
  width: 8px;
  height: 1px;
}
.tree .tree > li::after {
  top: 0;
  bottom: 0;
  width: 1px;
  background: repeating-linear-gradient(to bottom, #c5c8d0 0 2px, transparent 2px 4px);
}
.tree .tree > li:last-child::after { height: 14px; bottom: auto; }
.folder, .doc {
  width: 100%;
  height: 28px;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 6px;
  border-radius: 3px;
  font-size: 14px;
  color: #333;
  text-align: left;
}
.doc { color: #2f78f6; }
.doc.on { background: rgba(47, 120, 246, 0.2); }
.folder:hover, .doc:hover { background: rgba(47, 120, 246, 0.08); }
.doc.on:hover { background: rgba(47, 120, 246, 0.2); }
span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
