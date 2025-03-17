import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FiPlus, FiChevronDown, FiChevronUp, FiX, FiRefreshCw } from 'react-icons/fi';
import { StageNodeData, ToolDefinition } from '../../types';
import { fetchVoices, Voice } from '../../services/api';
import { Node } from 'reactflow';

const FormGroup: React.FC<{
  label: React.ReactNode;
  children: React.ReactNode;
}> = ({ label, children }) => {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {children}
    </div>
  );
};

// Define props for NodeProperties component
interface NodePropertiesProps {
  selectedNode: Node | null;
  updateNodeData: (nodeId: string, data: Partial<StageNodeData>) => void;
}

const NodeProperties: React.FC<NodePropertiesProps> = ({ selectedNode, updateNodeData }) => {
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [isLoadingVoices, setIsLoadingVoices] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  
  // Local states for all node properties
  const [localStageData, setLocalStageData] = useState<StageNodeData>({
    stageName: '',
    systemPrompt: '',
    selectedTools: [],
    voice: '',
    temperature: 0.7,
    languageHint: 'en',
  });
  
  // Debounce timer for auto-saving
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Refs for state management
  const nodeIdRef = useRef<string | null>(null);
  
  // Update local data when selected node changes
  useEffect(() => {
    if (!selectedNode) {
      setLocalStageData({
        stageName: '',
        systemPrompt: '',
        selectedTools: [],
        voice: '',
        temperature: 0.7,
        languageHint: 'en',
      });
      nodeIdRef.current = null;
      return;
    }
    
    // Check if we're switching to a different node
    if (nodeIdRef.current !== selectedNode.id) {
      console.log('Selected node changed, updating local data');
      nodeIdRef.current = selectedNode.id;
      
      const data = selectedNode.data as StageNodeData;
      setLocalStageData({
        stageName: data.stageName || '',
        systemPrompt: data.systemPrompt || '',
        selectedTools: data.selectedTools || [],
        voice: data.voice || '',
        temperature: data.temperature ?? 0.7,
        languageHint: data.languageHint || 'en',
      });
    }
  }, [selectedNode]);
  
  // Function to handle changes to any field
  const handleFieldChange = (field: keyof StageNodeData, value: any) => {
    // Update local state
    setLocalStageData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear previous timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    
    // Set new timer for auto-save after 300ms of inactivity
    autoSaveTimerRef.current = setTimeout(() => {
      if (selectedNode) {
        console.log(`Auto-saving ${field}:`, value);
        updateNodeData(selectedNode.id, { [field]: value });
      }
    }, 300);
  };
  
  // Function to load voices
  const loadVoices = useCallback(async () => {
    setIsLoadingVoices(true);
    setVoiceError(null);
    
    try {
      console.log('Fetching voices for NodeProperties component...');
      const fetchedVoices = await fetchVoices();
      setVoices(fetchedVoices);
    } catch (error) {
      console.error('Voice fetch error in NodeProperties:', error);
      setVoiceError('Failed to fetch voices from API. Please check your API key and connection.');
    } finally {
      setIsLoadingVoices(false);
    }
  }, []);
  
  // Fetch voices from the API
  useEffect(() => {
    loadVoices();
  }, [loadVoices]);
  
  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, []);
  
  if (!selectedNode) {
    return (
      <div className="empty-properties">
        <p>Select a stage node to edit its properties</p>
      </div>
    );
  }
  
  const handleToolsChange = (tools: ToolDefinition[]) => {
    handleFieldChange('selectedTools', tools);
  };
  
  const addTool = () => {
    const newTool: ToolDefinition = {
      temporaryTool: {
        modelToolName: 'newTool',
        description: 'Description of this tool',
        dynamicParameters: [],
      }
    };
    
    handleToolsChange([...localStageData.selectedTools, newTool]);
  };
  
  const removeTool = (index: number) => {
    const updatedTools = [...localStageData.selectedTools];
    updatedTools.splice(index, 1);
    handleToolsChange(updatedTools);
  };

  return (
    <div className="properties-container">
      <div className="properties-section">
        <FormGroup label="Stage Name">
          <input 
            type="text"
            value={localStageData.stageName} 
            onChange={(e) => handleFieldChange('stageName', e.target.value)}
            className="form-input"
          />
        </FormGroup>
        
        <FormGroup label={
          <div className="form-label-with-action">
            <span>Voice</span>
            <button 
              onClick={loadVoices}
              disabled={isLoadingVoices}
              className="refresh-button"
            >
              <FiRefreshCw 
                className={isLoadingVoices ? 'spin-animation' : ''}
              /> 
              {isLoadingVoices ? 'Loading...' : 'Refresh Voices'}
            </button>
          </div>
        }>
          {isLoadingVoices ? (
            <div className="loading-indicator">
              <FiRefreshCw className="spin-animation" />
              Loading available voices...
            </div>
          ) : voiceError ? (
            <div>
              <div className="error-message">
                {voiceError}
                <div>
                  <button 
                    onClick={loadVoices}
                    className="btn btn-error-action"
                  >
                    <FiRefreshCw /> Try Again
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={localStageData.voice}
                onChange={(e) => handleFieldChange('voice', e.target.value)}
                placeholder="Enter voice name manually"
                className="form-input"
              />
            </div>
          ) : voices.length === 0 ? (
            <div className="info-message">
              No voices available. Make sure your API key is correct.
              <div>
                <button 
                  onClick={loadVoices} 
                  className="btn btn-primary-action"
                >
                  <FiRefreshCw /> Refresh
                </button>
              </div>
            </div>
          ) : (
            <select 
              value={localStageData.voice}
              onChange={(e) => handleFieldChange('voice', e.target.value)}
              className="form-select"
            >
              <option value="">Select a voice</option>
              {voices.map((voice) => (
                <option 
                  key={voice.id} 
                  value={voice.name}
                >
                  {voice.display_name} {voice.language ? `(${voice.language})` : ''}
                </option>
              ))}
            </select>
          )}
        </FormGroup>
        
        <FormGroup label="Temperature">
          <div className="range-input-container">
            <input 
              type="number"
              min={0}
              max={1}
              step={0.1}
              value={localStageData.temperature}
              onChange={(e) => handleFieldChange('temperature', parseFloat(e.target.value))}
              className="form-input"
            />
          </div>
        </FormGroup>
        
        <FormGroup label="Language Hint">
          <input 
            type="text"
            value={localStageData.languageHint}
            onChange={(e) => handleFieldChange('languageHint', e.target.value)}
            className="form-input"
          />
        </FormGroup>
        
        <FormGroup label="System Prompt">
          <textarea 
            value={localStageData.systemPrompt}
            onChange={(e) => handleFieldChange('systemPrompt', e.target.value)}
            className="form-textarea"
          />
        </FormGroup>
        
        <div className="tools-section">
          <button 
            onClick={() => setIsToolsOpen(!isToolsOpen)}
            className="tools-toggle-button"
          >
            <span>Tools ({localStageData.selectedTools ? localStageData.selectedTools.length : 0})</span>
            {isToolsOpen ? <FiChevronUp /> : <FiChevronDown />}
          </button>
          
          {isToolsOpen && (
            <div className="tools-content">
              <div className="tools-list">
                <button 
                  onClick={addTool}
                  className="btn btn-add-tool"
                >
                  <FiPlus /> Add Tool
                </button>
                
                {localStageData.selectedTools && localStageData.selectedTools.map((tool, index) => (
                  <div key={index} className="tool-item">
                    <div className="tool-badge">
                      <span>{tool.temporaryTool.modelToolName}</span>
                      <button 
                        onClick={() => removeTool(index)}
                        className="tool-remove-button"
                      >
                        <FiX />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NodeProperties; 