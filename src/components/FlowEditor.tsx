import React, { useState, useCallback, useEffect, createContext, useMemo } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  useReactFlow,
  Panel,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  Connection,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { FiPlus, FiSettings, FiCode, FiDownload, FiUpload, FiX } from 'react-icons/fi';

import StageNode from './nodes/StageNode';
import TransitionEdge from './edges/TransitionEdge';
import NodeProperties from './panels/NodeProperties';
import EdgeProperties from './panels/EdgeProperties';
import CodeGenerator from './CodeGenerator';
import FlowSettings from './FlowSettings';
import TopMenuBar from './TopMenuBar';
import { StageNodeData, TransitionEdgeData, ToolDefinition, FlowDefinition } from '../types';

// Basic styles - replace Chakra UI
import './styles.css';

// Create a context for passing application state to deeply nested components
export const FlowContext = createContext(null);

// Default stage data
const defaultStageData: StageNodeData = {
  stageName: 'New Stage',
  systemPrompt: '',
  selectedTools: [],
  voice: '',
  temperature: 0.7,
  languageHint: 'en',
};

// Memoize node types and edge types to avoid ReactFlow warnings
const nodeTypes = {
  stage: StageNode,
};

// Edge types are also memoized
const edgeTypes = {
  default: TransitionEdge,
};

// Generate unique IDs for nodes and edges
const getId = () => `${Math.random().toString(36).substr(2, 9)}`;

// CSS classes and inline styles instead of Chakra UI components
const styles = {
  container: {
    height: '100vh',
    width: '100vw',
  },
  toolbar: {
    display: 'flex',
    gap: '8px',
    padding: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: '6px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
  },
  iconButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    borderRadius: '4px',
    border: '1px solid #e2e8f0',
    backgroundColor: 'white',
    cursor: 'pointer',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  tealButton: {
    backgroundColor: '#38B2AC',
    color: 'white',
    border: 'none',
  },
  drawerContent: {
    position: 'fixed',
    top: 0,
    right: 0,
    height: '100vh',
    width: '350px',
    backgroundColor: 'white',
    boxShadow: '-2px 0 10px rgba(0,0,0,0.1)',
    zIndex: 1000,
    padding: '20px',
    overflowY: 'auto',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 999,
  },
  modalContent: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    maxWidth: '800px',
    width: '90%',
    maxHeight: '80vh',
    overflowY: 'auto',
    zIndex: 1000,
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#4a5568',
    cursor: 'pointer',
    padding: '4px',
    lineHeight: '1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    backgroundColor: '#f7fafc',
  },
  toast: {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    padding: '10px 20px',
    backgroundColor: '#38B2AC',
    color: 'white',
    borderRadius: '4px',
    zIndex: 1001,
  },
  nodeList: {
    position: 'fixed',
    top: 0,
    right: 0,
    height: '100vh',
    width: '250px',
    backgroundColor: 'white',
    boxShadow: '-2px 0 10px rgba(0,0,0,0.1)',
    zIndex: 1000,
    padding: '20px',
    overflowY: 'auto',
  },
  nodeListItem: {
    padding: '10px',
    margin: '5px 0',
    borderRadius: '4px',
    backgroundColor: '#f5f5f5',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nodeListItemActive: {
    backgroundColor: '#e6f7ff',
    borderLeft: '3px solid #1890ff',
  },
};

// Toolbar component for flow editor controls
const Toolbar = ({ onOpenCodeGenerator, onExportFlow, onImportFlow, onOpenSettings, colorMode }) => {
  const isDarkMode = colorMode === 'dark';
  
  return (
    <div 
      style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        zIndex: 10,
        display: 'flex',
        gap: '8px',
        backgroundColor: isDarkMode ? 'rgba(26, 32, 44, 0.8)' : 'rgba(255, 255, 255, 0.9)',
        padding: '8px',
        borderRadius: '6px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
      }}
    >
      <button
        onClick={onOpenSettings}
        title="Flow Settings"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '4px',
          border: isDarkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
          backgroundColor: isDarkMode ? '#2d3748' : 'white',
          color: isDarkMode ? '#e2e8f0' : '#1a202c',
          cursor: 'pointer',
        }}
      >
        <FiSettings size={18} />
      </button>
      
      <button
        onClick={onOpenCodeGenerator}
        title="Generate Code"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '4px',
          border: isDarkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
          backgroundColor: isDarkMode ? '#2d3748' : 'white',
          color: isDarkMode ? '#e2e8f0' : '#1a202c',
          cursor: 'pointer',
        }}
      >
        <FiCode size={18} />
      </button>
      
      <button 
        onClick={onExportFlow}
        title="Export Flow"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '4px',
          border: isDarkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
          backgroundColor: isDarkMode ? '#2d3748' : 'white',
          color: isDarkMode ? '#e2e8f0' : '#1a202c',
          cursor: 'pointer',
        }}
      >
        <FiDownload size={18} />
      </button>
      
      <button 
        onClick={onImportFlow}
        title="Import Flow"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '4px',
          border: isDarkMode ? '1px solid #4a5568' : '1px solid #e2e8f0',
          backgroundColor: isDarkMode ? '#2d3748' : 'white',
          color: isDarkMode ? '#e2e8f0' : '#1a202c',
          cursor: 'pointer',
        }}
      >
        <FiUpload size={18} />
      </button>
    </div>
  );
};

// Inner component with ReactFlow
const FlowEditorInner = () => {
  console.log('FlowEditorInner rendering');
  
  // ===== STATE MANAGEMENT (Formerly in Zustand store) =====
  // Flow data state
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  
  // Selection state
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  
  // Flow metadata state
  const [flowMetadata, setFlowMetadata] = useState({
    name: 'New Flow',
    description: 'A conversation flow for Ultravox',
    toolUrlBase: 'https://example.com/api'
  });
  
  // UI state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCodeOpen, setIsCodeOpen] = useState(false);
  const [isPropertiesOpen, setIsPropertiesOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [activeTab, setActiveTab] = useState('stage');
  const [isNodeListOpen, setIsNodeListOpen] = useState(false);
  const [codeGeneratorOpen, setCodeGeneratorOpen] = useState<boolean>(false);
  const [colorMode, setColorMode] = useState<'light' | 'dark'>('light');
  
  // Get the ReactFlow instance
  const reactFlowInstance = useReactFlow();
  
  // Add a function to handle color mode change
  const handleColorModeChange = (mode: 'light' | 'dark') => {
    setColorMode(mode);
  };
  
  // Define updateEdgeData and removeEdge functions before they're used in contextValue
  // Update edge data
  const updateEdgeData = useCallback((edgeId, data) => {
    setEdges((eds) => 
      eds.map((edge) => 
        edge.id === edgeId ? { ...edge, data: { ...edge.data, ...data } } : edge
      )
    );
  }, []);
  
  // Remove an edge
  const removeEdge = useCallback((edgeId) => {
    setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
  }, []);
  
  // Function to update node data (called from NodeProperties)
  function updateNodeData(nodeId, newData) {
    setNodes(nodes => 
      nodes.map(node => 
        node.id === nodeId 
          ? { ...node, data: { ...node.data, ...newData } } 
          : node
      )
    );
  }
  
  // Create context value for deeply nested components
  const contextValue = useMemo(() => ({
    nodes,
    edges,
    selectedNode,
    selectedEdge,
    flowMetadata,
    updateNodeData,
    updateEdgeData,
    removeEdge,
    colorMode,
    handleColorModeChange,
  }), [nodes, edges, selectedNode, selectedEdge, flowMetadata, colorMode, updateEdgeData, removeEdge]);
  
  // Log current state for debugging
  console.log('Current nodes:', JSON.stringify(nodes, null, 2));
  
  // ===== CALLBACK FUNCTIONS =====
  // Show toast notification
  const showToast = (title, description, status = 'success') => {
    setToast({ title, description, status });
    setTimeout(() => setToast(null), 3000);
  };
  
  // Handle node changes (position, selection, etc.)
  const onNodesChange = useCallback(
    (changes) => {
      console.log('Node changes:', changes);
      setNodes((nds) => applyNodeChanges(changes, nds));
    },
    []
  );
  
  // Handle edge changes
  const onEdgesChange = useCallback(
    (changes) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    []
  );
  
  // Handle new connections
  const onConnect = useCallback(
    (connection) => {
      const newEdge = {
        ...connection,
        id: `e${connection.source}-${connection.target}`,
        type: 'default',
        data: {
          conditionType: 'user-response',
          condition: 'Default transition',
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    []
  );
  
  // Handle selection changes
  const onSelectionChange = useCallback(
    ({ nodes: selectedNodes, edges: selectedEdges }) => {
      if (selectedNodes.length === 1) {
        setSelectedNode(selectedNodes[0]);
        setSelectedEdge(null);
        setIsPropertiesOpen(true);
      } else if (selectedEdges.length === 1) {
        setSelectedNode(null);
        setSelectedEdge(selectedEdges[0]);
        setIsPropertiesOpen(true);
      } else if (selectedNodes.length === 0 && selectedEdges.length === 0) {
        setSelectedNode(null);
        setSelectedEdge(null);
      }
    },
    []
  );
  
  // Handle pane click (background click)
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);
  
  // Add a new node
  const onAddNode = useCallback(() => {
    console.log('Adding new node');
    
    if (!reactFlowInstance) {
      console.error('ReactFlow instance not available');
      return;
    }
    
    // Generate a unique ID
    const uniqueId = Math.random().toString(36).substring(2, 8);
    
    // Create a position (center of the screen)
    const center = reactFlowInstance.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    
    // Add offset to avoid stacking
    const position = {
      x: center.x,
      y: center.y,
    };
    
    console.log('Adding node at position:', position);

    // Default data for a new node
    let nodeData = {
      stageName: `Stage ${uniqueId}`,
      systemPrompt: '',
      selectedTools: [],
      voice: '',
      temperature: 0.7,
      languageHint: 'en',
    };

    // Check if there is a selected node to copy properties from
    if (selectedNode) {
      const existingData = selectedNode.data as StageNodeData;
      // Copy everything except systemPrompt
      nodeData = {
        ...existingData,
        stageName: `Stage ${uniqueId}`,
        systemPrompt: '', // Start with empty system prompt
      };
    } else if (nodes.length > 0) {
      // If no node is selected but there are nodes, copy from the last node created
      const lastNode = nodes[nodes.length - 1];
      const lastNodeData = lastNode.data as StageNodeData;
      nodeData = {
        ...lastNodeData,
        stageName: `Stage ${uniqueId}`,
        systemPrompt: '', // Start with empty system prompt
      };
    }
    
    // Create the new node with properties from previous node
    const newNode = {
      id: `node-${uniqueId}`,
      type: 'stage',
      position,
      data: nodeData,
    };
    
    console.log('New node structure:', newNode);
    
    // Update local state
    setNodes((nds) => [...nds, newNode]);
    
    // Show feedback
    showToast('Node Added', 'A new stage node has been added to the canvas');
    
    return newNode;
  }, [reactFlowInstance, showToast, nodes, selectedNode]);
  
  // Focus on a specific node
  const focusNode = useCallback((nodeId) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (node && reactFlowInstance) {
      setSelectedNode(node);
      setSelectedEdge(null);
      setIsNodeListOpen(false);
      
      // Center view on node
      reactFlowInstance.setCenter(
        node.position.x + 140,
        node.position.y + 70,
        { duration: 800 }
      );
      
      // Zoom in
      reactFlowInstance.zoomTo(1.5, { duration: 800 });
    }
  }, [nodes, reactFlowInstance]);
  
  // Initialize with a default node
  useEffect(() => {
    if (reactFlowInstance && nodes.length === 0) {
      console.log('Creating initial node');
      
      const position = { x: 250, y: 150 };
      
      const initialNode = {
        id: 'initial-node',
        type: 'stage',
        position,
        data: {
          stageName: 'Welcome Stage',
          systemPrompt: 'Welcome to the flow editor. Click the + button to add more stages.',
          selectedTools: [],
          voice: '',
          temperature: 0.7,
          languageHint: 'en',
        },
      };
      
      setNodes([initialNode]);
      
      // Center the view after a moment
      setTimeout(() => {
        if (reactFlowInstance) {
          reactFlowInstance.fitView({ padding: 0.8 });
        }
      }, 100);
    }
  }, [reactFlowInstance, nodes.length]);
  
  // Remove a node and its connected edges
  const removeNodeHandler = useCallback((nodeId) => {
    // Remove node from local state
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    
    // Remove connected edges
    setEdges((eds) => 
      eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
    );
    
    // Clear selection if needed
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  }, [selectedNode]);
  
  // Export the flow
  const exportFlow = useCallback(() => {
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
    
    const flow = {
      name: flowMetadata.name,
      description: flowMetadata.description,
      stages,
      navigationTools,
    };
    
    return flow;
  }, [nodes, edges, flowMetadata]);
  
  // Handle export button click
  const handleExport = useCallback(() => {
    const flow = exportFlow();
    const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(flow, null, 2)
    )}`;
    
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', `${flow.name}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    
    showToast('Flow Exported', 'Your flow has been exported as JSON');
  }, [exportFlow, showToast]);
  
  // Handle flow metadata updates
  const handleSetFlowMetadata = useCallback((name, description, toolUrlBase) => {
    setFlowMetadata({
      name,
      description,
      toolUrlBase
    });
  }, []);

  const handleOpenCodeGenerator = () => {
    setCodeGeneratorOpen(true);
  };

  const handleCloseCodeGenerator = () => {
    setCodeGeneratorOpen(false);
  };
  
  return (
    <FlowContext.Provider value={contextValue}>
      <div className={colorMode} style={{ width: '100vw', height: '100vh' }}>
        <TopMenuBar 
          isNodeListOpen={isNodeListOpen}
          setIsNodeListOpen={setIsNodeListOpen}
          onAddNode={onAddNode}
          colorMode={colorMode}
          setColorMode={setColorMode}
        />
        
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onSelectionChange={onSelectionChange}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          colorMode={colorMode}
          fitView
          style={{ background: 'transparent' }}
          onInit={(instance) => {
            console.log('ReactFlow initialized with instance:', instance);
            console.log('Initial nodes during init:', nodes);
          }}
        >
          <Background />
          <Controls />
          <MiniMap 
            nodeStrokeWidth={3}
            zoomable 
            pannable
          />
          
          <Toolbar 
            onOpenCodeGenerator={handleOpenCodeGenerator}
            onExportFlow={handleExport}
            onImportFlow={() => {}}
            onOpenSettings={() => setIsSettingsOpen(true)}
            colorMode={colorMode}
          />
          
          {isNodeListOpen && (
            <div className={`sidebar-panel ${colorMode}`} style={{ 
              top: '70px', 
              left: '16px',
              borderRadius: '8px',
              padding: '16px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h2>Nodes</h2>
                <button 
                  className="toolbar-button"
                  onClick={() => setIsNodeListOpen(false)}
                  style={{ width: '32px !important', height: '32px !important' }}
                >
                  <FiX size={18} />
                </button>
              </div>
              
              {nodes.length === 0 ? (
                <p>No nodes yet. Click the + button to add a stage.</p>
              ) : (
                <div>
                  <p style={{ marginBottom: '12px' }}>Click on a node to focus:</p>
                  {nodes.map((node) => (
                    <div
                      key={node.id}
                      style={{
                        padding: '8px 12px',
                        margin: '4px 0',
                        borderRadius: '4px',
                        backgroundColor: selectedNode?.id === node.id 
                          ? colorMode === 'dark' ? '#2D3748' : '#EBF8FF'
                          : 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                      onClick={() => focusNode(node.id)}
                    >
                      <span>{node.data.stageName}</span>
                      <button
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: colorMode === 'dark' ? '#A0AEC0' : '#718096',
                          fontSize: '14px',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeNodeHandler(node.id);
                        }}
                      >
                        <FiX size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {isPropertiesOpen && (
            <div id="properties-drawer" className={colorMode}>
              <div style={{ 
                padding: '14px 16px',
                borderBottom: colorMode === 'dark' ? '1px solid #4A5568' : '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <h2 style={{ 
                  margin: 0, 
                  fontSize: '1.25rem',
                }}>
                  Properties
                </h2>
                <button
                  className="toolbar-button"
                  onClick={() => setIsPropertiesOpen(false)}
                  style={{ width: '32px !important', height: '32px !important' }}
                >
                  <FiX size={18} />
                </button>
              </div>
              
              <div id="properties-panel" style={{ padding: '16px' }}>
                <div className={`simple-tabs ${colorMode}`}>
                  <div className="tab-headers">
                    <button
                      className={`tab-header ${selectedNode ? 'active' : ''}`}
                      onClick={() => setActiveTab('stage')}
                      disabled={!selectedNode}
                    >
                      Stage
                    </button>
                    <button
                      className={`tab-header ${selectedEdge ? 'active' : ''}`}
                      onClick={() => setActiveTab('transition')}
                      disabled={!selectedEdge}
                    >
                      Transition
                    </button>
                  </div>
                  <div className="tab-content">
                    {activeTab === 'stage' && <NodeProperties 
                      selectedNode={selectedNode} 
                      updateNodeData={updateNodeData} 
                    />}
                    {activeTab === 'transition' && <EdgeProperties 
                      selectedEdge={selectedEdge}
                      updateEdgeData={updateEdgeData}
                      removeEdge={removeEdge}
                    />}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {isSettingsOpen && (
            <>
              <div style={styles.modalOverlay} onClick={() => setIsSettingsOpen(false)} />
              <div style={styles.modalContent}>
                <div style={styles.modalHeader}>
                  <h2>Flow Settings</h2>
                  <button style={styles.closeButton} onClick={() => setIsSettingsOpen(false)}>×</button>
                </div>
                <FlowSettings 
                  flowName={flowMetadata.name}
                  flowDescription={flowMetadata.description}
                  toolUrlBase={flowMetadata.toolUrlBase}
                  setFlowMetadata={handleSetFlowMetadata}
                  onClose={() => setIsSettingsOpen(false)} 
                />
              </div>
            </>
          )}
          
          {codeGeneratorOpen && (
            <div className="modal-backdrop">
              <div className="modal-content code-generator-modal">
                <div className="modal-header">
                  <h2>Generate Code</h2>
                  <button className="close-button" onClick={handleCloseCodeGenerator}>
                    <FiX size={24} />
                  </button>
                </div>
                <div className="modal-body">
                  <CodeGenerator
                    nodes={nodes}
                    edges={edges}
                    flowName={flowMetadata.name}
                    flowDescription={flowMetadata.description}
                    toolUrlBase={flowMetadata.toolUrlBase}
                  />
                </div>
              </div>
            </div>
          )}
        </ReactFlow>
        
        {toast && (
          <div
            style={{
              ...styles.toast,
              backgroundColor:
                toast.status === 'success'
                  ? '#38B2AC'
                  : toast.status === 'error'
                  ? '#E53E3E'
                  : '#4299E1',
            }}
          >
            {toast.title}
          </div>
        )}
      </div>
    </FlowContext.Provider>
  );
};

// Main component with provider
const FlowEditor = () => (
  <ReactFlowProvider>
    <FlowEditorInner />
  </ReactFlowProvider>
);

export default FlowEditor;