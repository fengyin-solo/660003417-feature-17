import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { COGNATE_SETS, LANGUAGE_FAMILIES, buildGraph } from '../mock/data'
export { LANGUAGE_FAMILIES, COGNATE_SETS }

export const useEtymologyStore = defineStore('etymology', () => {
  const graph = ref(buildGraph())
  const searchQuery = ref('')
  const selectedFamily = ref('all')

  // 浏览历史：以节点 id 记录探索路径，historyIndex 指向当前所在位置
  const historyIds = ref<string[]>([])
  const historyIndex = ref(-1)

  const nodeById = computed(() => {
    const map = new Map<string, any>()
    graph.value.nodes.forEach((n: any) => map.set(n.id, n))
    return map
  })

  const selectedNode = computed(() =>
    historyIndex.value >= 0 ? nodeById.value.get(historyIds.value[historyIndex.value]) ?? null : null
  )

  const canBack = computed(() => historyIndex.value > 0)
  const canForward = computed(() => historyIndex.value < historyIds.value.length - 1)

  const breadcrumbs = computed(() =>
    historyIds.value.slice(0, historyIndex.value + 1).map(id => nodeById.value.get(id)).filter(Boolean)
  )

  function selectNode(id: string) {
    if (!nodeById.value.has(id)) return
    // 点击当前节点不产生重复历史
    if (historyIds.value[historyIndex.value] === id) return
    // 从历史中间位置继续探索时，丢弃已前进的分支
    historyIds.value = historyIds.value.slice(0, historyIndex.value + 1)
    historyIds.value.push(id)
    historyIndex.value = historyIds.value.length - 1
  }

  function back() { if (canBack.value) historyIndex.value-- }
  function forward() { if (canForward.value) historyIndex.value++ }

  function goToInHistory(index: number) {
    if (index >= 0 && index <= historyIndex.value) historyIndex.value = index
  }

  function resetSelection() {
    historyIds.value = []
    historyIndex.value = -1
  }

  const filteredCognates = computed(() =>
    COGNATE_SETS.filter(cs => {
      const q = searchQuery.value.toLowerCase()
      const matchSearch = !q || cs.root.toLowerCase().includes(q) || cs.meaning.includes(q) || Object.values(cs.languages).some((w: string) => w.toLowerCase().includes(q))
      const matchFamily = selectedFamily.value === 'all' || cs.family === selectedFamily.value
      return matchSearch && matchFamily
    })
  )

  return {
    graph, searchQuery, selectedFamily, filteredCognates,
    selectedNode, historyIds, historyIndex, breadcrumbs, canBack, canForward,
    selectNode, back, forward, goToInHistory, resetSelection,
  }
})
