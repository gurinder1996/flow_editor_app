import { create } from 'zustand';
import { Node, Edge, Connection, addEdge, MarkerType } from 'reactflow';
import { StageNodeData, ToolDefinition, TransitionEdgeData, FlowDefinition } from '../types';

// Generate unique IDs for nodes and edges
const getId = () => `${Math.random().toString(36).substr(2, 9)}`;

interface FlowState {
  nodes: Node[];
  edges: Edge[];
  // Flow metadata
  flowName: string;
  flowDescription: string;
  toolUrlBase: string;
  // Selected elements
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  // Actions
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (nodeType: 'stage', position: { x: number, y: number }, data?: Partial<StageNodeData>) => void;
  updateNodeData: (nodeId: string, data: Partial<StageNodeData>) => void;
  removeNode: (nodeId: string) => void;
  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  onConnect: (connection: Connection) => void;
  updateEdgeData: (edgeId: string, data: Partial<TransitionEdgeData>) => void;
  removeEdge: (edgeId: string) => void;
  setSelectedNode: (node: Node | null) => void;
  setSelectedEdge: (edge: Edge | null) => void;
  // Flow management
  setFlowMetadata: (name: string, description: string, toolUrlBase: string) => void;
  exportFlow: () => FlowDefinition;
  importFlow: (flow: FlowDefinition) => void;
  clearFlow: () => void;
}

const defaultStageData: StageNodeData = {
  stageName: 'New Stage',
  systemPrompt: '',
  selectedTools: [],
  voice: '',
  temperature: 0.7,
  languageHint: 'en',
};

const useFlowStore = create<FlowState>((set, get) => ({
  nodes: [],
  edges: [],
  flowName: 'New Flow',
  flowDescription: 'A conversation flow for Ultravox',
  toolUrlBase: 'https://example.com/api',
  selectedNode: null,
  selectedEdge: null,

  setNodes: (nodes) => set({ nodes }),
  
  setEdges: (edges) => set({ edges }),
  
  addNode: (nodeType, position, data = {}) => {
    // Generate a unique id
    const nodeId = getId();
    
    // Ensure position is valid
    const posX = position.x || 250;
    const posY = position.y || 150;
    
    // Full node data with defaults
    const nodeData: StageNodeData = {
      ...defaultStageData,
      ...data,
    };
    
    // Create the node following the ReactFlow node structure
    const newNode: Node = {
      id: nodeId,
      type: nodeType,
      position: { x: posX, y: posY },
      data: nodeData,
      // Let's not use style directly on the node object
      // as ReactFlow may manage these styles itself
    };
    
    // Log for debugging
    console.log('Creating node with structure:', JSON.stringify(newNode, null, 2));
    
    set((state) => {
      const updatedNodes = [...state.nodes, newNode];
      console.log('Updated nodes array:', JSON.stringify(updatedNodes, null, 2));
      return { nodes: updatedNodes };
    });
    
    return newNode;
  },
  
  updateNodeData: (nodeId, data) => {
    set((state) => ({
      nodes: state.nodes.map((node) => 
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      ),
    }));
  },
  
  removeNode: (nodeId) => {
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== nodeId),
      edges: state.edges.filter(
        (edge) => edge.source !== nodeId && edge.target !== nodeId
      ),
    }));
  },
  
  onNodesChange: (changes) => {
    console.log('Node changes:', changes);
    
    set((state) => {
      // Make a deep copy of the current nodes to avoid reference issues
      const currentNodes = JSON.parse(JSON.stringify(state.nodes));
      
      const updatedNodes = changes.reduce((nodes, change) => {
        if (change.type === 'remove') {
          return nodes.filter(node => node.id !== change.id);
        }
        
        if (change.type === 'position') {
          return nodes.map(node => {
            if (node.id === change.id) {
              // Note: position change should include ALL position properties
              return {
                ...node,
                position: {
                  ...node.position,
                  ...(change.position || {}),
                },
                // Apply drag completion if present
                ...(change.dragging !== undefined ? { dragging: change.dragging } : {})
              };
            }
            return node;
          });
        }
        
        // Handle other change types like selection
        if (change.type === 'select') {
          return nodes.map(node => {
            if (node.id === change.id) {
              return { ...node, selected: change.selected };
            }
            return node;
          });
        }
        
        return nodes;
      }, currentNodes);
      
      console.log('Nodes after changes:', updatedNodes.length);
      return { nodes: updatedNodes };
    });
  },
  
  onEdgesChange: (changes) => {
    set((state) => ({
      edges: changes.reduce((edges, change) => {
        // Implement edge changes based on type
        if (change.type === 'remove') {
          return edges.filter(edge => edge.id !== change.id);
        }
        return edges;
      }, [...get().edges]),
    }));
  },
  
  onConnect: (connection) => {
    // Create a new edge with default transition data
    const newEdge = {
      id: `e${connection.source}-${connection.target}`,
      source: connection.source,
      target: connection.target,
      markerEnd: { type: MarkerType.ArrowClosed },
      data: {
        conditionType: 'user-response',
        condition: 'Default transition',
      } as TransitionEdgeData,
    };
    
    set((state) => ({
      edges: addEdge(newEdge, state.edges),
    }));
  },
  
  updateEdgeData: (edgeId, data) => {
    set((state) => ({
      edges: state.edges.map((edge) => 
        edge.id === edgeId ? { ...edge, data: { ...edge.data, ...data } } : edge
      ),
    }));
  },
  
  removeEdge: (edgeId) => {
    set((state) => ({
      edges: state.edges.filter((edge) => edge.id !== edgeId),
    }));
  },
  
  setSelectedNode: (node) => {
    set({ selectedNode: node, selectedEdge: null });
  },
  
  setSelectedEdge: (edge) => {
    set({ selectedEdge: edge, selectedNode: null });
  },
  
  setFlowMetadata: (name, description, toolUrlBase) => {
    set({ 
      flowName: name, 
      flowDescription: description,
      toolUrlBase: toolUrlBase,
    });
  },
  
  exportFlow: () => {
    const { nodes, edges, flowName, flowDescription } = get();
    
    // Create stages dictionary
    const stages: Record<string, StageNodeData> = {};
    nodes.forEach((node) => {
      const stageData = node.data as StageNodeData;
      stages[stageData.stageName] = stageData;
    });
    
    // Create navigation tools dictionary
    const navigationTools: Record<string, ToolDefinition> = {};
    edges.forEach((edge) => {
      const transitionData = edge.data as TransitionEdgeData;
      if (transitionData.toolDefinition) {
        const toolName = transitionData.toolDefinition.temporaryTool.modelToolName;
        navigationTools[toolName] = transitionData.toolDefinition;
      }
    });
    
    return {
      name: flowName,
      description: flowDescription,
      stages,
      navigationTools,
    };
  },
  
  importFlow: (flow: FlowDefinition) => {
    const { stages, navigationTools } = flow;
    
    // Create nodes from stages
    const nodes: Node[] = Object.entries(stages).map(([stageName, stageData], index) => ({
      id: getId(),
      type: 'stage',
      position: { x: 250 * index, y: 100 },
      data: stageData,
    }));
    
    // Create edges from navigation tools
    // This is simplified and would need more complex logic to properly recreate edges
    const edges: Edge[] = [];
    
    set({
      nodes,
      edges,
      flowName: flow.name,
      flowDescription: flow.description,
    });
  },
  
  clearFlow: () => {
    set({
      nodes: [],
      edges: [],
      flowName: 'New Flow',
      flowDescription: 'A conversation flow for Ultravox',
      selectedNode: null,
      selectedEdge: null,
    });
  },
}));

export default useFlowStore; 