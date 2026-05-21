import { create } from 'zustand'
import type { FlowNode, FlowEdge, FlowData } from '../types'

interface CanvasState {
  nodes: FlowNode[]
  edges: FlowEdge[]
  selectedNode: FlowNode | null
  versionId: string | null
  agentId: string | null
  isDirty: boolean

  setNodes: (nodes: FlowNode[]) => void
  setEdges: (edges: FlowEdge[]) => void
  addNode: (node: FlowNode) => void
  updateNode: (id: string, data: Partial<FlowNode>) => void
  removeNode: (id: string) => void

  addEdge: (edge: FlowEdge) => void
  removeEdge: (id: string) => void

  setSelectedNode: (node: FlowNode | null) => void
  setVersionId: (id: string | null) => void
  setAgentId: (id: string | null) => void

  loadFlow: (flowData: FlowData) => void
  saveFlow: () => FlowData

  setDirty: (dirty: boolean) => void
  reset: () => void
}

const initialNodes: FlowNode[] = [
  {
    id: 'start',
    type: 'start',
    name: '开始',
    position: { x: 250, y: 50 },
    config: {},
    connections: {},
  },
]

export const useCanvasStore = create<CanvasState>()((set, get) => ({
  nodes: initialNodes,
  edges: [],
  selectedNode: null,
  versionId: null,
  agentId: null,
  isDirty: false,

  setNodes: (nodes) => set({ nodes, isDirty: true }),
  setEdges: (edges) => set({ edges, isDirty: true }),

  addNode: (node) =>
    set((state) => ({
      nodes: [...state.nodes, node],
      isDirty: true,
    })),

  updateNode: (id, data) =>
    set((state) => ({
      nodes: state.nodes.map((n) => (n.id === id ? { ...n, ...data } : n)),
      selectedNode:
        state.selectedNode?.id === id
          ? { ...state.selectedNode, ...data }
          : state.selectedNode,
      isDirty: true,
    })),

  removeNode: (id) =>
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== id),
      edges: state.edges.filter((e) => e.source !== id && e.target !== id),
      selectedNode: state.selectedNode?.id === id ? null : state.selectedNode,
      isDirty: true,
    })),

  addEdge: (edge) =>
    set((state) => ({
      edges: [...state.edges, edge],
      isDirty: true,
    })),

  removeEdge: (id) =>
    set((state) => ({
      edges: state.edges.filter((e) => e.id !== id),
      isDirty: true,
    })),

  setSelectedNode: (node) => set({ selectedNode: node }),
  setVersionId: (id) => set({ versionId: id }),
  setAgentId: (id) => set({ agentId: id }),

  loadFlow: (flowData) =>
    set({
      nodes: flowData.nodes.length > 0 ? flowData.nodes : initialNodes,
      edges: flowData.edges,
      isDirty: false,
    }),

  saveFlow: () => ({
    nodes: get().nodes,
    edges: get().edges,
    viewport: { x: 0, y: 0, zoom: 1 },
  }),

  setDirty: (dirty) => set({ isDirty: dirty }),

  reset: () =>
    set({
      nodes: initialNodes,
      edges: [],
      selectedNode: null,
      versionId: null,
      agentId: null,
      isDirty: false,
    }),
}))
