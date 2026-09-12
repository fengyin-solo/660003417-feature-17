<template>
  <div class="min-h-screen bg-slate-900 text-slate-200">
    <header class="border-b border-slate-700 px-6 py-4">
      <h1 class="text-2xl font-bold text-cyan-400">语言词源图谱与多语系演化追踪</h1>
      <p class="text-sm text-slate-500 mt-1">D3.js力导向图 · 印欧语系演化 · 同源词对照 · 500+词根</p>
    </header>
    <div class="p-4 space-y-4">
      <div class="grid lg:grid-cols-3 gap-4">
        <div class="lg:col-span-2 bg-slate-800 rounded-lg p-4 border border-slate-700">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-slate-400">词源力导向网络</h3>
            <div class="flex gap-3 text-xs">
              <span v-for="f in LANGUAGE_FAMILIES" :key="f.id" class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-full" :style="{backgroundColor: f.color}"></span>{{ f.name }}
              </span>
            </div>
          </div>
          <!-- 探索路径：前进/后退 + 联动面包屑 -->
          <div class="flex items-center gap-2 mb-2 text-xs flex-wrap">
            <button
              class="px-2 py-1 rounded border transition-colors"
              :class="store.canBack ? 'border-slate-600 text-slate-200 hover:bg-slate-700' : 'border-slate-700 text-slate-600 cursor-not-allowed'"
              :disabled="!store.canBack" title="返回上一步 (Alt+←)" @click="store.back()">← 后退</button>
            <button
              class="px-2 py-1 rounded border transition-colors"
              :class="store.canForward ? 'border-slate-600 text-slate-200 hover:bg-slate-700' : 'border-slate-700 text-slate-600 cursor-not-allowed'"
              :disabled="!store.canForward" title="前进一步 (Alt+→)" @click="store.forward()">前进 →</button>
            <button
              v-if="store.selectedNode"
              class="px-2 py-1 rounded border border-slate-600 hover:bg-slate-700 transition-colors"
              title="清空选择，回到全图总览" @click="store.resetSelection()">⌂ 全图</button>
            <div class="flex items-center flex-wrap gap-1 min-w-0">
              <template v-if="store.breadcrumbs.length">
                <span class="text-slate-500">探索路径：</span>
                <template v-for="(n, i) in store.breadcrumbs" :key="i">
                  <button
                    class="px-2 py-0.5 rounded max-w-[160px] truncate transition-colors"
                    :class="i === store.historyIndex
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                      : 'bg-slate-900 text-slate-400 border border-slate-700 hover:bg-slate-700'"
                    :title="`${n.word}（${n.language}）— 点击回到此步`"
                    @click="store.goToInHistory(i)">{{ n.word }}</button>
                  <span v-if="i < store.breadcrumbs.length - 1" class="text-slate-600">/</span>
                </template>
              </template>
              <span v-else class="text-slate-600">点击任意节点开始探索</span>
            </div>
          </div>
          <svg ref="svgRef" class="w-full bg-slate-900 rounded" style="height:460px"></svg>
        </div>
        <div class="space-y-4">
          <div class="bg-slate-800 rounded-lg p-4 border border-slate-700">
            <h3 class="text-sm font-bold text-slate-400 mb-3">语系概览</h3>
            <div class="space-y-2">
              <div v-for="f in LANGUAGE_FAMILIES" :key="f.id" class="flex items-start gap-2 text-sm">
                <span class="w-3 h-3 rounded-full mt-0.5 flex-shrink-0" :style="{backgroundColor: f.color}"></span>
                <div><div class="font-bold">{{ f.name }}</div><div class="text-xs text-slate-500">{{ f.era }} · {{ f.languages.join('/') }}</div></div>
              </div>
            </div>
          </div>
          <div v-if="store.selectedNode" class="bg-slate-800 rounded-lg p-4 border border-cyan-500/40">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-sm font-bold text-slate-400">当前节点</h3>
              <button
                v-if="store.canBack"
                class="text-xs px-2 py-0.5 rounded border border-slate-600 text-slate-300 hover:bg-slate-700 transition-colors"
                @click="store.back()">← 返回</button>
            </div>
            <div class="text-lg font-bold text-cyan-400">{{ store.selectedNode.word }}</div>
            <div class="text-sm text-slate-400">{{ store.selectedNode.language }} — {{ store.selectedNode.meaning }}</div>
            <div class="text-xs text-slate-500 mt-1" v-if="store.selectedNode.era">年代：{{ store.selectedNode.era }}</div>
            <div class="mt-3" v-if="neighbors.length">
              <div class="text-xs font-bold text-slate-400 mb-1">关联节点（点击继续探索）</div>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="nb in neighbors" :key="nb.id"
                  class="text-xs px-2 py-0.5 rounded bg-slate-900 border transition-colors"
                  :class="nb.id === store.selectedNode.id
                    ? 'border-slate-700 text-slate-600'
                    : 'border-slate-600 text-slate-300 hover:border-cyan-500 hover:text-cyan-300'"
                  :title="`${nb.word}（${nb.language}）`"
                  @click="store.selectNode(nb.id)">
                  {{ nb.word }}<span class="text-slate-500"> · {{ nb.language }}</span>
                </button>
              </div>
            </div>
          </div>
          <div class="bg-slate-800 rounded-lg p-4 border border-slate-700 text-xs text-slate-400">
            <h3 class="text-sm font-bold text-slate-400 mb-2">Grimm定律</h3>
            <div class="space-y-1">
              <div class="bg-slate-900 rounded p-2"><span class="text-cyan-400">p→f: </span>pater → father</div>
              <div class="bg-slate-900 rounded p-2"><span class="text-green-400">t→θ: </span>tres → three</div>
              <div class="bg-slate-900 rounded p-2"><span class="text-orange-400">k→h: </span>cord → heart</div>
            </div>
          </div>
        </div>
      </div>
      <div class="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <h3 class="text-sm font-bold text-slate-400 mb-3">同源词对照表</h3>
        <div class="flex gap-2 mb-3">
          <input v-model="store.searchQuery" placeholder="搜索词根/含义..." class="flex-1 bg-slate-900 border border-slate-600 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-cyan-500" />
          <select v-model="store.selectedFamily" class="bg-slate-900 border border-slate-600 rounded px-2 text-sm text-slate-300">
            <option value="all">全部语系</option>
            <option v-for="f in LANGUAGE_FAMILIES" :key="f.id" :value="f.id">{{ f.name }}</option>
          </select>
        </div>
        <div class="overflow-x-auto max-h-64 overflow-y-auto">
          <table class="w-full text-xs">
            <thead class="sticky top-0 bg-slate-700">
              <tr>
                <th class="px-2 py-2 text-left text-slate-300">词根</th>
                <th class="px-2 py-2 text-left text-slate-300">含义</th>
                <th class="px-2 py-2 text-left text-cyan-400">英语</th>
                <th class="px-2 py-2 text-left text-blue-400">法语</th>
                <th class="px-2 py-2 text-left text-green-400">德语</th>
                <th class="px-2 py-2 text-left text-orange-400">西班牙语</th>
                <th class="px-2 py-2 text-left text-purple-400">俄语</th>
                <th class="px-2 py-2 text-left text-yellow-400">拉丁语</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="cs in store.filteredCognates" :key="cs.root"
                class="border-t border-slate-700 cursor-pointer transition-colors"
                :class="isRootSelected(cs) ? 'bg-cyan-500/10' : 'hover:bg-slate-700'"
                title="点击在图谱中定位该词根"
                @click="selectRoot(cs)">
                <td class="px-2 py-1.5 font-mono font-bold" :class="isRootSelected(cs) ? 'text-cyan-300' : 'text-slate-200'">{{ cs.root }}</td>
                <td class="px-2 py-1.5 text-slate-400">{{ cs.meaning }}</td>
                <td class="px-2 py-1.5 font-mono text-cyan-300">{{ cs.languages['英语'] || '—' }}</td>
                <td class="px-2 py-1.5 font-mono text-blue-300">{{ cs.languages['法语'] || '—' }}</td>
                <td class="px-2 py-1.5 font-mono text-green-300">{{ cs.languages['德语'] || '—' }}</td>
                <td class="px-2 py-1.5 font-mono text-orange-300">{{ cs.languages['西班牙语'] || '—' }}</td>
                <td class="px-2 py-1.5 font-mono text-purple-300">{{ cs.languages['俄语'] || '—' }}</td>
                <td class="px-2 py-1.5 font-mono text-yellow-300">{{ cs.languages['拉丁语'] || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import * as d3 from 'd3'
import { useEtymologyStore, COGNATE_SETS, LANGUAGE_FAMILIES } from './store/etymology'

const store = useEtymologyStore()
const svgRef = ref<SVGSVGElement | null>(null)
const COLORS: Record<string, string> = { ie: '#3b82f6', st: '#22c55e', aa: '#f59e0b', ural: '#8b5cf6' }

// 词根（CognateSet.root）-> 图谱中 Proto-IE 节点 id 的映射
const rootNodeIdByRoot = new Map<string, string>()
COGNATE_SETS.forEach((cs, ci) => rootNodeIdByRoot.set(cs.root, 'root_' + ci))

// 邻接表：用于高亮当前节点的直接关联节点与连线
const adjacency = computed(() => {
  const adj = new Map<string, Set<string>>()
  store.graph.nodes.forEach((n: any) => adj.set(n.id, new Set()))
  store.graph.links.forEach((l: any) => {
    const s = typeof l.source === 'object' ? l.source.id : l.source
    const t = typeof l.target === 'object' ? l.target.id : l.target
    adj.get(s)?.add(t)
    adj.get(t)?.add(s)
  })
  return adj
})

const neighbors = computed(() => {
  const sel = store.selectedNode
  if (!sel) return []
  return [...(adjacency.value.get(sel.id) ?? [])]
    .map(id => store.graph.nodes.find((n: any) => n.id === id))
    .filter(Boolean)
})

function isRootSelected(cs: { root: string }) {
  const sel = store.selectedNode
  return !!sel && sel.id === rootNodeIdByRoot.get(cs.root)
}

function selectRoot(cs: { root: string }) {
  const id = rootNodeIdByRoot.get(cs.root)
  if (id) store.selectNode(id)
}

// ---- D3 图谱 ----
let circles: any = null
let labels: any = null
let linkEls: any = null
let zoomBehavior: d3.ZoomBehavior<SVGSVGElement, unknown> | null = null
let sim: d3.Simulation<any, any> | null = null

function endId(v: any) { return typeof v === 'object' ? v.id : v }

function applyHighlight() {
  if (!circles || !labels || !linkEls || !svgRef.value || !zoomBehavior) return
  const sel = store.selectedNode

  if (!sel) {
    circles.transition().duration(200).attr('r', (d: any) => d.language === 'Proto-IE' ? 12 : 7)
      .attr('stroke', '#1e293b').attr('stroke-width', 1.5).attr('opacity', 1)
    labels.transition().duration(200).attr('opacity', 1).attr('font-weight', 'normal')
    linkEls.transition().duration(200).attr('stroke', '#475569').attr('stroke-width', 1).attr('opacity', 0.5)
    const svg = d3.select(svgRef.value)
    svg.transition().duration(300).call(zoomBehavior.transform as any, d3.zoomIdentity)
    return
  }

  const neighborIds = adjacency.value.get(sel.id) ?? new Set<string>()
  circles
    .transition().duration(200)
    .attr('r', (d: any) => d.id === sel.id ? (d.language === 'Proto-IE' ? 16 : 11)
      : neighborIds.has(d.id) ? 9 : (d.language === 'Proto-IE' ? 12 : 7))
    .attr('stroke', (d: any) => d.id === sel.id ? '#22d3ee' : neighborIds.has(d.id) ? '#67e8f9' : '#1e293b')
    .attr('stroke-width', (d: any) => d.id === sel.id || neighborIds.has(d.id) ? 2.5 : 1.5)
    .attr('opacity', (d: any) => d.id === sel.id || neighborIds.has(d.id) ? 1 : 0.2)
  labels
    .transition().duration(200)
    .attr('opacity', (d: any) => d.id === sel.id || neighborIds.has(d.id) ? 1 : 0.15)
    .attr('font-weight', (d: any) => d.id === sel.id ? 'bold' : 'normal')
  linkEls
    .transition().duration(200)
    .attr('stroke', (d: any) => endId(d.source) === sel.id || endId(d.target) === sel.id ? '#22d3ee' : '#475569')
    .attr('stroke-width', (d: any) => endId(d.source) === sel.id || endId(d.target) === sel.id ? 2.5 : 1)
    .attr('opacity', (d: any) => endId(d.source) === sel.id || endId(d.target) === sel.id ? 0.9 : 0.1)

  // 将选中节点平滑移动到视口中心
  const W = svgRef.value.getBoundingClientRect().width || 700
  const H = 460
  const node = sim?.nodes().find((d: any) => d.id === sel.id)
  if (node && Number.isFinite(node.x) && Number.isFinite(node.y)) {
    d3.select(svgRef.value).transition().duration(350).call(
      zoomBehavior.transform as any,
      d3.zoomIdentity.translate(W / 2 - node.x, H / 2 - node.y)
    )
  }
}

watch(() => store.selectedNode?.id, () => applyHighlight(), { flush: 'post' })

function drawGraph() {
  if (!svgRef.value) return
  const svg = d3.select(svgRef.value)
  svg.selectAll('*').remove()
  const W = svgRef.value.getBoundingClientRect().width || 700, H = 460
  const nodes = store.graph.nodes.map((n: any) => ({ ...n }))
  const links = store.graph.links.map((l: any) => ({ ...l }))
  sim = d3.forceSimulation(nodes as any)
    .force('link', d3.forceLink(links as any).id((d: any) => d.id).distance(55))
    .force('charge', d3.forceManyBody().strength(-100))
    .force('center', d3.forceCenter(W / 2, H / 2))
    .force('collision', d3.forceCollide(22))
  const g = svg.append('g')
  zoomBehavior = d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.2, 3]).on('zoom', (e) => g.attr('transform', e.transform))
  svg.call(zoomBehavior as any)
  linkEls = g.append('g').selectAll('line').data(links).join('line')
    .attr('stroke', '#475569').attr('stroke-width', 1).attr('opacity', 0.5)
  const node = g.append('g').selectAll('g').data(nodes).join('g')
    .style('cursor', 'pointer')
    .call(d3.drag<any, any>()
      .on('start', (e, d: any) => { if (!e.active) sim!.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y })
      .on('drag', (e, d: any) => { d.fx = e.x; d.fy = e.y })
      .on('end', (e, d: any) => { if (!e.active) sim!.alphaTarget(0); d.fx = null; d.fy = null }))
    .on('click', (_: any, d: any) => store.selectNode(d.id))
  circles = node.append('circle')
    .attr('r', (d: any) => d.language === 'Proto-IE' ? 12 : 7)
    .attr('fill', (d: any) => COLORS[d.family] || '#64748b')
    .attr('stroke', '#1e293b').attr('stroke-width', 1.5)
  labels = node.append('text').attr('dy', -14).attr('text-anchor', 'middle').attr('font-size', 9).attr('fill', '#e2e8f0')
    .text((d: any) => d.word.length > 8 ? d.word.slice(0, 8) + '…' : d.word)
  node.append('title').text((d: any) => `${d.word} (${d.language}): ${d.meaning}`)
  sim.on('tick', () => {
    linkEls!.attr('x1', (d: any) => d.source.x).attr('y1', (d: any) => d.source.y)
      .attr('x2', (d: any) => d.target.x).attr('y2', (d: any) => d.target.y)
    node.attr('transform', (d: any) => `translate(${d.x},${d.y})`)
  })
  applyHighlight()
}

function onKeydown(e: KeyboardEvent) {
  if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); store.back() }
  if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); store.forward() }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  setTimeout(drawGraph, 100)
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>
