import React, { useState, memo, useEffect } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { FiChevronDown, FiChevronUp, FiEdit2 } from 'react-icons/fi';
import { StageNodeData } from '../../types';
import useFlowStore from '../../store/useFlowStore';

// Debug flag
const DEBUG = true;

interface PromptSummaryProps {
  prompt: string;
  isExpanded: boolean;
}

// Component to display a summary of the system prompt (no editing)
const PromptSummary: React.FC<PromptSummaryProps> = ({ prompt, isExpanded }) => {
  // If collapsed, show a very short summary
  if (!isExpanded) {
    const summary = prompt.length > 80
      ? prompt.substring(0, 80) + '...' 
      : prompt;
    
    return (
      <div>
        <p 
          style={{ 
            fontSize: '12px', 
            color: '#4A5568', 
            marginTop: '4px', 
            maxHeight: '2.5em', 
            overflow: 'hidden', 
            textOverflow: 'ellipsis',
            fontStyle: 'italic'
          }}
          title={prompt}
        >
          {summary}
        </p>
      </div>
    );
  }
  
  // If expanded, show a longer summary but still not editable
  const summary = prompt.length > 200
    ? prompt.substring(0, 200) + '...' 
    : prompt;
  
  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{
        padding: '8px',
        backgroundColor: '#f7fafc',
        border: '1px solid #E2E8F0',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#4A5568',
        position: 'relative',
        minHeight: '80px',
        maxHeight: '150px',
        overflow: 'auto'
      }}>
        <p style={{ whiteSpace: 'pre-wrap' }}>{summary}</p>
        <div style={{
          position: 'absolute',
          bottom: '4px',
          right: '4px',
          backgroundColor: 'rgba(255,255,255,0.8)',
          padding: '2px 6px',
          borderRadius: '4px',
          fontSize: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <FiEdit2 size={10} />
          <span>Edit in Properties Panel</span>
        </div>
      </div>
    </div>
  );
};

interface ToolsSummaryProps {
  toolCount: number;
}

// Component to display a summary of the tools
const ToolsSummary: React.FC<ToolsSummaryProps> = ({ toolCount }) => {
  if (toolCount === 0) return null;
  
  return (
    <span 
      style={{ 
        backgroundColor: '#805AD5', 
        color: 'white', 
        fontSize: '12px', 
        padding: '2px 8px', 
        borderRadius: '12px',
        marginTop: '4px',
        display: 'inline-block'
      }}
    >
      {toolCount} {toolCount === 1 ? 'Tool' : 'Tools'}
    </span>
  );
};

// StageNode component with enhanced visibility
const StageNode: React.FC<NodeProps<StageNodeData>> = ({ id, data, selected }) => {
  if (DEBUG) {
    console.log(`StageNode RENDERING for ID: ${id}`);
    console.log('Node data:', data);
  }
  
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Toggle expanded state
  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };
  
  // Get a vibrant background color based on the stage name
  const getBgColor = () => {
    // Use the first part of the stage name to determine purpose
    const stageName = (data?.stageName || '').toLowerCase();
    
    if (stageName.includes('greeting') || stageName.includes('welcome')) {
      return 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)'; // Deep blue for greeting
    } else if (stageName.includes('collection') || stageName.includes('gathering') || stageName.includes('input')) {
      return 'linear-gradient(135deg, #38a169 0%, #2f855a 100%)'; // Green for data collection
    } else if (stageName.includes('confirm') || stageName.includes('verification')) {
      return 'linear-gradient(135deg, #805ad5 0%, #6b46c1 100%)'; // Purple for confirmation
    } else if (stageName.includes('end') || stageName.includes('finish')) {
      return 'linear-gradient(135deg, #e53e3e 0%, #c53030 100%)'; // Red for ending
    }
    
    // Default color
    return 'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)';
  };
  
  if (!data) {
    console.error('StageNode received null or undefined data!');
    // Return a placeholder with error styling
    return (
      <div 
        style={{
          border: '3px solid red',
          borderRadius: '8px',
          background: '#ffeeee',
          color: 'red',
          padding: '10px',
          width: '200px',
          height: '100px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        Error: Missing node data
      </div>
    );
  }
  
  return (
    <div
      style={{
        border: selected ? '4px solid #4299E1' : '3px solid #a0aec0',
        borderRadius: '8px',
        backgroundColor: 'white',
        boxShadow: selected 
          ? '0 8px 16px rgba(0, 0, 0, 0.3)' 
          : '0 4px 8px rgba(0, 0, 0, 0.2)',
        width: '280px',
        minHeight: '140px',
        padding: '0',
        position: 'relative',
        zIndex: 10,
        display: 'block',
        transform: selected ? 'scale(1.02)' : 'scale(1)',
        transition: 'all 0.2s ease',
      }}
    >
      {/* Input handle with enhanced visibility */}
      <Handle
        type="target"
        position={Position.Top}
        style={{ 
          background: '#1a202c', 
          width: '12px',
          height: '12px',
          border: '2px solid white',
          zIndex: 20
        }}
        isConnectable={true}
      />
      
      {/* Node header with vibrant gradient background */}
      <div 
        style={{ 
          background: getBgColor(), 
          color: 'white', 
          padding: '12px', 
          borderTopLeftRadius: '6px',
          borderTopRightRadius: '6px'
        }}
      >
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <h3 style={{ 
            fontSize: '16px', 
            fontWeight: 'bold',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {data.stageName || 'Unnamed Stage'}
          </h3>
          <button
            aria-label={isExpanded ? "Collapse" : "Expand"}
            onClick={toggleExpanded}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {isExpanded ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
          </button>
        </div>
      </div>
      
      {/* Node content */}
      <div style={{ padding: '12px', backgroundColor: 'white' }}>
        {/* Badges section */}
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '4px', 
          marginTop: '4px' 
        }}>
          {data.voice && (
            <span style={{ 
              backgroundColor: '#4299E1', 
              color: 'white', 
              fontSize: '12px', 
              padding: '2px 8px', 
              borderRadius: '12px' 
            }}>
              Voice: {data.voice}
            </span>
          )}
          
          {data.temperature && (
            <span style={{ 
              backgroundColor: '#ED8936', 
              color: 'white', 
              fontSize: '12px', 
              padding: '2px 8px', 
              borderRadius: '12px' 
            }}>
              Temp: {data.temperature}
            </span>
          )}
          
          {data.languageHint && (
            <span style={{ 
              backgroundColor: '#38A169', 
              color: 'white', 
              fontSize: '12px', 
              padding: '2px 8px', 
              borderRadius: '12px' 
            }}>
              Lang: {data.languageHint}
            </span>
          )}
          
          {data.selectedTools && data.selectedTools.length > 0 && (
            <span style={{ 
              backgroundColor: '#805AD5', 
              color: 'white', 
              fontSize: '12px', 
              padding: '2px 8px', 
              borderRadius: '12px'
            }}>
              {data.selectedTools.length} {data.selectedTools.length === 1 ? 'Tool' : 'Tools'}
            </span>
          )}
        </div>
        
        {/* System prompt (read-only summary) */}
        <div style={{ marginTop: '8px' }}>
          <p style={{ 
            fontSize: '12px', 
            fontWeight: '500', 
            color: '#718096',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            System Prompt: 
          </p>
          <PromptSummary 
            prompt={data.systemPrompt} 
            isExpanded={isExpanded} 
          />
        </div>
      </div>
      
      {/* Output handle with enhanced visibility */}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{ 
          background: '#1a202c', 
          width: '12px',
          height: '12px',
          border: '2px solid white',
          zIndex: 20
        }}
        isConnectable={true}
      />
    </div>
  );
};

// Export with memo to prevent unnecessary re-renders
export default memo(StageNode); 