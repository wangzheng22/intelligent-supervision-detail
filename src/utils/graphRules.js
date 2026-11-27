/**
 * 图谱展示规则（与设计说明一致，n / m / 页面上限可调）
 *
 * 1. 默认同级最多展示 9 个单节点，第 10 个用聚合节点
 * 2. 聚合节点本身算 1 个节点
 * 3. 折叠在内的子节点不计入全局节点上限
 * 4. 只有展开后的真实子节点才计入
 * 5. 新增的聚合节点继续复用本套展开规则
 * 6. 用户收起分支后，被折叠的子节点重新不计入全局节点上限
 * 7. n、m、pageNodeLimit 为变量，后续可调
 *
 * 点击聚合节点：
 * - 展开后未达页面上限，且剩余数量 ≤ n：显示全部
 * - 展开后未达页面上限，且剩余数量 > n：显示 (n - 1) 个单节点 + 1 个聚合节点
 * - 展开后达到页面上限：不展开，顶部提示
 *
 * 添加图示：
 * - 待添加节点数 > m：添加区域提示「节点过多，请保留至 m 以下」
 * - 添加后达到页面上限：顶部提示，不添加
 * - 否则加入「项目」节点，且这些节点为收起状态
 */

export const RULES = {
  siblingSingleMax: 9,
  n: 10,
  m: 10,
  pageNodeLimit: 36,
  limitMessage: '当前图谱实体数量已达上限，请先收起部分分支后再继续探查',
}

function clone(model) {
  return JSON.parse(JSON.stringify(model))
}

/** 节点是否计入当前页面（祖先未收起，且不在聚合节点的隐藏列表里） */
export function isCounted(model, id, trail = new Set()) {
  const node = model.nodes[id]
  if (!node || trail.has(id)) return false
  if (!node.parentId) return true
  trail.add(id)
  const parent = model.nodes[node.parentId]
  if (!parent || parent.collapsed) return false
  if (!(model.children[parent.id] || []).includes(id)) return false
  return isCounted(model, parent.id, trail)
}

export function visibleCount(model) {
  return Object.keys(model.nodes).filter((id) => isCounted(model, id)).length
}

function layoutRevealed(model, ids, anchor) {
  ids.forEach((id, index) => {
    const col = index % 5
    const row = Math.floor(index / 5)
    const node = model.nodes[id]
    node.x = Math.min(90, Math.max(8, anchor.x - 36 + col * 16))
    node.y = Math.min(90, anchor.y - 14 - row * 11)
  })
}

/**
 * 点击聚合节点。
 * @returns {{ model: object, toast: string }}
 */
export function expandAggregate(model, aggregateId) {
  const source = model.nodes[aggregateId]
  if (!source?.aggregate) return { model, toast: '' }

  const next = clone(model)
  const agg = next.nodes[aggregateId]
  const hidden = agg.hiddenIds || []
  const remaining = hidden.length
  if (!remaining) return { model, toast: '' }

  const visible = visibleCount(next)
  const showAll = remaining <= RULES.n
  const revealCount = showAll ? remaining : RULES.n - 1
  const keepAggregate = !showAll
  const added = revealCount + (keepAggregate ? 1 : 0)
  const after = visible - 1 + added

  if (after > RULES.pageNodeLimit) {
    return { model, toast: RULES.limitMessage }
  }

  const reveal = hidden.slice(0, revealCount)
  const rest = hidden.slice(revealCount)
  const siblings = next.children[agg.parentId]
  const index = siblings.indexOf(aggregateId)

  if (keepAggregate) {
    agg.hiddenIds = rest
    const folded = (agg.props || []).find((item) => item.label === '折叠主体')
    if (folded) folded.value = `${rest.length} 家投标单位`
    siblings.splice(index, 0, ...reveal)
  } else {
    siblings.splice(index, 1, ...reveal)
    delete next.nodes[aggregateId]
    if (next.selectedId === aggregateId) next.selectedId = reveal[0] || agg.parentId
  }

  reveal.forEach((id) => {
    const node = next.nodes[id]
    node.parentId = agg.parentId
    node.collapsed = true
  })
  layoutRevealed(next, reveal, source)
  return { model: next, toast: '' }
}

/** 收起 / 展开某个已有子节点的分支。收起后其子节点不再计入上限。 */
export function toggleCollapse(model, id) {
  const next = clone(model)
  const node = next.nodes[id]
  const kids = next.children[id] || []
  if (!node || node.aggregate || !kids.length) return next
  node.collapsed = !node.collapsed
  return next
}

/**
 * 把一组新节点作为「项目」加入图谱，初始为收起状态。
 * @returns {{ model: object, toast: string, areaMessage: string }}
 */
export function addEntities(model, entities, parentId) {
  const fresh = (entities || []).filter((item) => item?.id && !model.nodes[item.id])
  if (fresh.length > RULES.m) {
    return {
      model,
      toast: '',
      areaMessage: `节点过多，请保留至${RULES.m}以下`,
    }
  }
  if (visibleCount(model) + fresh.length > RULES.pageNodeLimit) {
    return { model, toast: RULES.limitMessage, areaMessage: '' }
  }
  if (!fresh.length) return { model, toast: '', areaMessage: '' }

  const next = clone(model)
  const parent = next.nodes[parentId]
  next.children[parentId] = next.children[parentId] || []
  fresh.forEach((item, index) => {
    next.nodes[item.id] = {
      id: item.id,
      type: item.type || 'xiang',
      name: item.name,
      parentId,
      x: 8 + (index % 3) * 12,
      y: 26 + Math.floor(index / 3) * 12,
      collapsed: true,
      checked: false,
      aggregate: false,
      hiddenIds: [],
      props: item.props || [],
    }
    next.children[item.id] = []
    next.children[parentId].push(item.id)
  })
  return { model: next, toast: '', areaMessage: '' }
}
