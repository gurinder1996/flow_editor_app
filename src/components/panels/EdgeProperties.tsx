import React, { useState } from 'react';
import { FiPlus, FiChevronDown, FiChevronUp, FiTrash2 } from 'react-icons/fi';
import { TransitionEdgeData, ToolParameter } from '../../types';
import { Edge } from 'reactflow';

const FormGroup: React.FC<{
  label: string;
  children: React.ReactNode;
  description?: string;
}> = ({ label, children, description }) => {
  return (
    <div className="form-group" style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>{label}</label>
      {children}
      {description && (
        <p style={{ fontSize: '12px', color: '#718096', marginTop: '4px' }}>{description}</p>
      )}
    </div>
  );
};

// Define props for EdgeProperties component
interface EdgePropertiesProps {
  selectedEdge: Edge<TransitionEdgeData> | null;
  updateEdgeData: (edgeId: string, data: Partial<TransitionEdgeData>) => void;
  removeEdge: (edgeId: string) => void;
}

const EdgeProperties: React.FC<EdgePropertiesProps> = ({ 
  selectedEdge, 
  updateEdgeData, 
  removeEdge 
}) => {
  const [isToolConfigOpen, setIsToolConfigOpen] = useState(true);
  
  if (!selectedEdge) {
    return (
      <div style={{ 
        padding: '16px', 
        backgroundColor: 'white', 
        borderRadius: '8px', 
        boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
      }}>
        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Transition Properties</h3>
        <p>Select a transition to edit its properties</p>
      </div>
    );
  }
  
  const data = selectedEdge.data as TransitionEdgeData;
  
  const handleChange = (field: keyof TransitionEdgeData, value: any) => {
    updateEdgeData(selectedEdge.id, { [field]: value });
  };
  
  const handleConditionTypeChange = (value: 'user-response' | 'tool-call' | 'time-based') => {
    // If changing to tool-call and we don't have a tool definition yet, create one
    if (value === 'tool-call' && !data.toolDefinition) {
      const sourceNodeId = selectedEdge.source;
      const targetNodeId = selectedEdge.target;
      
      const toolName = `navigateTo${targetNodeId}`;
      
      const newToolDefinition = {
        temporaryTool: {
          modelToolName: toolName,
          description: `Navigate to the next stage when the condition is met`,
          dynamicParameters: [
            {
              name: 'stageName',
              location: 'PARAMETER_LOCATION_BODY',
              schema: {
                description: 'The stage to navigate to',
                type: 'string',
                enum: [targetNodeId],
              },
              required: true,
            }
          ],
          automaticParameters: [
            {
              name: 'call_id',
              location: 'PARAMETER_LOCATION_BODY',
              knownValue: 'KNOWN_PARAM_CALL_ID',
            }
          ],
          http: {
            baseUrlPattern: '${TOOL_URL}/navigateStage',
            httpMethod: 'POST',
          },
        }
      };
      
      updateEdgeData(selectedEdge.id, { 
        conditionType: value,
        toolDefinition: newToolDefinition,
      });
    } else {
      handleChange('conditionType', value);
    }
  };
  
  // Tool parameters editing for tool-call transitions
  const addToolParameter = () => {
    if (!data.toolDefinition) return;
    
    const newParam: ToolParameter = {
      name: 'newParameter',
      location: 'PARAMETER_LOCATION_BODY',
      schema: {
        description: 'Description of this parameter',
        type: 'string',
      },
      required: false,
    };
    
    const updatedDefinition = { ...data.toolDefinition };
    updatedDefinition.temporaryTool.dynamicParameters.push(newParam);
    
    handleChange('toolDefinition', updatedDefinition);
  };
  
  return (
    <div style={{ 
      padding: '16px', 
      backgroundColor: 'white', 
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
      overflowY: 'auto',
      maxHeight: 'calc(100vh - 100px)'
    }}>
      <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Transition Properties</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <FormGroup 
          label="Transition Type" 
          description="How should the conversation move to the next stage?"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="transitionType" 
                value="user-response" 
                checked={data.conditionType === 'user-response'} 
                onChange={() => handleConditionTypeChange('user-response')}
              />
              User Response
            </label>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="transitionType" 
                value="tool-call" 
                checked={data.conditionType === 'tool-call'} 
                onChange={() => handleConditionTypeChange('tool-call')}
              />
              Tool Call
            </label>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="transitionType" 
                value="time-based" 
                checked={data.conditionType === 'time-based'} 
                onChange={() => handleConditionTypeChange('time-based')}
              />
              Time-based
            </label>
          </div>
        </FormGroup>
        
        <FormGroup 
          label="Condition Description" 
          description="This description will be shown on the transition arrow"
        >
          <textarea 
            value={data.condition || ''} 
            onChange={(e) => handleChange('condition', e.target.value)}
            placeholder="Describe when this transition should happen..."
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #E2E8F0',
              borderRadius: '4px',
              minHeight: '80px',
              resize: 'vertical'
            }}
          />
        </FormGroup>
        
        {data.conditionType === 'tool-call' && data.toolDefinition && (
          <div style={{ marginTop: '8px' }}>
            <button 
              onClick={() => setIsToolConfigOpen(!isToolConfigOpen)}
              style={{
                display: 'flex',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '8px 12px',
                backgroundColor: '#F7FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              <span>Navigation Tool Configuration</span>
              {isToolConfigOpen ? <FiChevronUp /> : <FiChevronDown />}
            </button>
            
            {isToolConfigOpen && (
              <div style={{ 
                padding: '12px', 
                border: '1px solid #E2E8F0', 
                borderTop: 'none', 
                borderBottomLeftRadius: '4px', 
                borderBottomRightRadius: '4px' 
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <FormGroup label="Tool Name">
                    <input 
                      type="text"
                      value={data.toolDefinition.temporaryTool.modelToolName} 
                      onChange={(e) => {
                        const updatedDefinition = { ...data.toolDefinition };
                        updatedDefinition.temporaryTool.modelToolName = e.target.value;
                        handleChange('toolDefinition', updatedDefinition);
                      }}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '4px'
                      }}
                    />
                  </FormGroup>
                  
                  <FormGroup label="Tool Description">
                    <textarea 
                      value={data.toolDefinition.temporaryTool.description} 
                      onChange={(e) => {
                        const updatedDefinition = { ...data.toolDefinition };
                        updatedDefinition.temporaryTool.description = e.target.value;
                        handleChange('toolDefinition', updatedDefinition);
                      }}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #E2E8F0',
                        borderRadius: '4px',
                        minHeight: '80px',
                        resize: 'vertical'
                      }}
                    />
                  </FormGroup>
                  
                  <FormGroup label="Parameters">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <button 
                        onClick={addToolParameter}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 12px',
                          backgroundColor: '#38B2AC',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        <FiPlus size={16} /> Add Parameter
                      </button>
                      
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                        {data.toolDefinition.temporaryTool.dynamicParameters.map((param, index) => (
                          <div 
                            key={index} 
                            style={{ 
                              display: 'flex', 
                              alignItems: 'center',
                              backgroundColor: '#4299E1',
                              color: 'white',
                              padding: '4px 12px',
                              borderRadius: '16px',
                              fontSize: '14px'
                            }}
                          >
                            {param.name}
                          </div>
                        ))}
                      </div>
                    </div>
                  </FormGroup>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div style={{ marginTop: '24px', borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
        <button
          onClick={() => {
            if (selectedEdge) {
              removeEdge(selectedEdge.id);
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '8px 16px',
            width: '100%',
            backgroundColor: '#FED7D7',
            color: '#E53E3E',
            border: '1px solid #FC8181',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '500',
          }}
        >
          <FiTrash2 size={16} />
          Delete Transition
        </button>
      </div>
    </div>
  );
};

export default EdgeProperties; 