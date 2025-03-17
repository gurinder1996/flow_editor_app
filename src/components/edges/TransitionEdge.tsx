import React from 'react';
import { EdgeProps, getBezierPath, EdgeLabelRenderer } from 'reactflow';
import { TransitionEdgeData } from '../../types';
import { FaTools, FaUserAlt, FaClock } from 'react-icons/fa';

interface TransitionIconProps {
  type: string;
}

// Icons for different transition types
const TransitionIcon: React.FC<TransitionIconProps> = ({ type }) => {
  const iconStyle = { 
    fontSize: '14px',
    marginRight: '8px'
  };

  switch (type) {
    case 'tool-call':
      return <FaTools style={{...iconStyle, color: '#8B5CF6'}} />;
    case 'time-based':
      return <FaClock style={{...iconStyle, color: '#F59E0B'}} />;
    case 'user-response':
    default:
      return <FaUserAlt style={{...iconStyle, color: '#3B82F6'}} />;
  }
};

const TransitionEdge: React.FC<EdgeProps<TransitionEdgeData>> = ({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}) => {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  // Generate different colors based on the condition type
  const getEdgeColor = () => {
    if (!data) return '#ccc';
    
    switch (data.conditionType) {
      case 'tool-call':
        return '#8B5CF6'; // Purple for tool calls
      case 'time-based':
        return '#F59E0B'; // Amber for time-based transitions
      case 'user-response':
      default:
        return '#3B82F6'; // Blue for user responses
    }
  };

  // Get a short badge text based on the condition type
  const getConditionBadge = () => {
    if (!data) return 'Transition';
    
    switch (data.conditionType) {
      case 'tool-call':
        return 'Tool Call';
      case 'time-based':
        return 'Time-based';
      case 'user-response':
        return 'User Response';
      default:
        return 'Transition';
    }
  };

  // Get the tool name if this is a tool-call transition
  const getToolName = () => {
    if (data?.conditionType === 'tool-call' && data?.toolDefinition) {
      return data.toolDefinition.temporaryTool.modelToolName;
    }
    return null;
  };

  const edgeColor = getEdgeColor();
  const strokeWidth = selected ? 3 : 2;
  const toolName = getToolName();

  return (
    <>
      <path
        id={id}
        style={{ 
          stroke: edgeColor,
          strokeWidth,
          strokeDasharray: data?.conditionType === 'time-based' ? '5,5' : 'none',
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={`url(#${selected ? 'selected-arrow' : 'arrow'})`}
      />

      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '4px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              padding: '8px',
              border: `1px solid ${selected ? edgeColor : '#E2E8F0'}`,
              fontSize: '12px',
              maxWidth: '200px',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TransitionIcon type={data?.conditionType || 'user-response'} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span 
                  style={{
                    display: 'inline-block',
                    fontSize: '10px',
                    fontWeight: '500',
                    padding: '2px 6px',
                    borderRadius: '10px',
                    marginBottom: '4px',
                    backgroundColor: 
                      data?.conditionType === 'tool-call' ? '#8B5CF6' : 
                      data?.conditionType === 'time-based' ? '#F59E0B' : '#3B82F6',
                    color: 'white'
                  }}
                >
                  {getConditionBadge()}
                </span>
                
                {toolName && (
                  <span 
                    style={{ 
                      fontWeight: 'bold', 
                      fontSize: '11px', 
                      color: '#805AD5',
                      title: 'This transition uses a navigation tool'
                    }}
                  >
                    {toolName}
                  </span>
                )}
                
                <span 
                  style={{
                    fontSize: '11px',
                    fontWeight: selected ? '500' : 'normal',
                    color: '#4A5568',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {data?.condition || 'Default transition'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

export default TransitionEdge; 