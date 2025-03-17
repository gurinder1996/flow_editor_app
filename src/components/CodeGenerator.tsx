import React, { useState } from 'react';
import { FiClipboard, FiDownload } from 'react-icons/fi';
import { Node, Edge } from 'reactflow';
import { StageNodeData, TransitionEdgeData } from '../types';

interface CodeGenOptions {
  toolUrlBase: string;
  language: 'javascript' | 'typescript' | 'python';
  includeComments: boolean;
}

interface CodeGeneratorProps {
  nodes: Node[];
  edges: Edge[];
  flowName: string;
  flowDescription: string;
  toolUrlBase: string;
}

const CodeGenerator: React.FC<CodeGeneratorProps> = ({ 
  nodes, 
  edges, 
  flowName, 
  flowDescription, 
  toolUrlBase 
}) => {
  const [options, setOptions] = useState<CodeGenOptions>({
    toolUrlBase: toolUrlBase,
    language: 'javascript',
    includeComments: true,
  });
  
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [toast, setToast] = useState<{ show: boolean; title: string; status: string }>({
    show: false,
    title: '',
    status: 'success',
  });
  
  const handleOptionChange = (key: keyof CodeGenOptions, value: any) => {
    setOptions({
      ...options,
      [key]: value,
    });
  };
  
  const showToast = (title: string, status: 'success' | 'error', message?: string) => {
    setToast({
      show: true,
      title,
      status,
    });
    
    // Hide toast after 3 seconds
    setTimeout(() => {
      setToast({ ...toast, show: false });
    }, 3000);
  };
  
  // Function to generate code for the stages
  const generateStagesCode = (currentFlow: any) => {
    const { language, includeComments } = options;
    
    let code = '';
    const stages = currentFlow.stages || {};
    
    if (language === 'javascript' || language === 'typescript') {
      // Add comments at the top
      if (includeComments) {
        code += `// Stage definitions for ${currentFlow.name}\n`;
        code += `// Generated on ${new Date().toLocaleString()}\n\n`;
      }
      
      // Create stages object
      if (Object.keys(stages).length > 0) {
        code += `const STAGES = {\n`;
        
        Object.entries(stages).forEach(([stageName, stageData]: [string, any], index, array) => {
          if (includeComments) {
            code += `  // Stage: ${stageName}\n`;
          }
          
          code += `  ${stageName}: {\n`;
          code += `    systemPrompt: \`${stageData.systemPrompt || ''}\`,\n`;
          
          if (stageData.voice) {
            code += `    voice: "${stageData.voice}",\n`;
          }
          
          if (stageData.temperature !== undefined) {
            code += `    temperature: ${stageData.temperature},\n`;
          }
          
          if (stageData.languageHint) {
            code += `    languageHint: "${stageData.languageHint}",\n`;
          }
          
          // Add tools if they exist
          if (stageData.selectedTools && stageData.selectedTools.length > 0) {
            code += `    selectedTools: [\n`;
            stageData.selectedTools.forEach((tool: any, toolIndex: number) => {
              code += `      ${tool.temporaryTool.modelToolName}${
                toolIndex < stageData.selectedTools.length - 1 ? ',' : ''
              }\n`;
            });
            code += `    ],\n`;
          } else {
            code += `    selectedTools: [],\n`;
          }
          
          code += `  }${index < array.length - 1 ? ',' : ''}\n`;
        });
        
        code += `};\n\n`;
      } else {
        if (includeComments) {
          code += `// No stages defined yet\n`;
        }
        code += `const STAGES = {};\n\n`;
      }
    } else if (language === 'python') {
      // Python version
      if (includeComments) {
        code += `# Stage definitions for ${currentFlow.name}\n`;
        code += `# Generated on ${new Date().toLocaleString()}\n\n`;
      }
      
      if (Object.keys(stages).length > 0) {
        code += `STAGES = {\n`;
        
        Object.entries(stages).forEach(([stageName, stageData]: [string, any], index, array) => {
          if (includeComments) {
            code += `    # Stage: ${stageName}\n`;
          }
          
          code += `    "${stageName}": {\n`;
          code += `        "systemPrompt": """${stageData.systemPrompt || ''}""",\n`;
          
          if (stageData.voice) {
            code += `        "voice": "${stageData.voice}",\n`;
          }
          
          if (stageData.temperature !== undefined) {
            code += `        "temperature": ${stageData.temperature},\n`;
          }
          
          if (stageData.languageHint) {
            code += `        "languageHint": "${stageData.languageHint}",\n`;
          }
          
          // Add tools if they exist
          if (stageData.selectedTools && stageData.selectedTools.length > 0) {
            code += `        "selectedTools": [\n`;
            stageData.selectedTools.forEach((tool: any, toolIndex: number) => {
              code += `            ${tool.temporaryTool.modelToolName}${
                toolIndex < stageData.selectedTools.length - 1 ? ',' : ''
              }\n`;
            });
            code += `        ],\n`;
          } else {
            code += `        "selectedTools": [],\n`;
          }
          
          code += `    }${index < array.length - 1 ? ',' : ''}\n`;
        });
        
        code += `}\n\n`;
      } else {
        if (includeComments) {
          code += `# No stages defined yet\n`;
        }
        code += `STAGES = {}\n\n`;
      }
    }
    
    return code;
  };
  
  // Function to generate code for navigation tools
  const generateToolsCode = (currentFlow: any) => {
    const { language, includeComments, toolUrlBase } = options;
    
    let code = '';
    const navigationTools = currentFlow.navigationTools || {};
    
    if (language === 'javascript' || language === 'typescript') {
      // Add comments
      if (includeComments) {
        code += `// Navigation tools for transitioning between stages\n\n`;
      }
      
      // Create tool definitions
      if (Object.keys(navigationTools).length > 0) {
        Object.entries(navigationTools).forEach(([toolName, toolData]: [string, any]) => {
          if (includeComments) {
            code += `// ${toolData.temporaryTool.description || 'Navigation tool'}\n`;
          }
          
          code += `const ${toolName.toUpperCase()} = {\n`;
          code += `  temporaryTool: {\n`;
          code += `    modelToolName: "${toolData.temporaryTool.modelToolName}",\n`;
          code += `    description: "${toolData.temporaryTool.description || 'Navigate to another stage'}",\n`;
          
          // Dynamic parameters
          if (
            toolData.temporaryTool.dynamicParameters &&
            toolData.temporaryTool.dynamicParameters.length > 0
          ) {
            code += `    dynamicParameters: [\n`;
            toolData.temporaryTool.dynamicParameters.forEach((param: any, paramIndex: number) => {
              code += `      {\n`;
              code += `        name: "${param.name}",\n`;
              code += `        location: "${param.location}",\n`;
              
              if (param.schema) {
                code += `        schema: {\n`;
                code += `          description: "${param.schema.description || ''}",\n`;
                code += `          type: "${param.schema.type || 'string'}",\n`;
                
                if (param.schema.enum && param.schema.enum.length) {
                  code += `          enum: [${param.schema.enum
                    .map((item: string) => `"${item}"`)
                    .join(', ')}],\n`;
                }
                
                code += `        },\n`;
              }
              
              if (param.required !== undefined) {
                code += `        required: ${param.required},\n`;
              }
              
              code += `      }${
                paramIndex < toolData.temporaryTool.dynamicParameters.length - 1 ? ',' : ''
              }\n`;
            });
            code += `    ],\n`;
          } else {
            code += `    dynamicParameters: [],\n`;
          }
          
          // Automatic parameters
          if (
            toolData.temporaryTool.automaticParameters &&
            toolData.temporaryTool.automaticParameters.length > 0
          ) {
            code += `    automaticParameters: [\n`;
            toolData.temporaryTool.automaticParameters.forEach(
              (param: any, paramIndex: number) => {
                code += `      {\n`;
                code += `        name: "${param.name}",\n`;
                code += `        location: "${param.location}",\n`;
                
                if (param.knownValue) {
                  code += `        knownValue: "${param.knownValue}",\n`;
                }
                
                code += `      }${
                  paramIndex < toolData.temporaryTool.automaticParameters.length - 1 ? ',' : ''
                }\n`;
              }
            );
            code += `    ],\n`;
          }
          
          // HTTP configuration
          if (toolData.temporaryTool.http) {
            code += `    http: {\n`;
            code += `      baseUrlPattern: "${toolData.temporaryTool.http.baseUrlPattern.replace(
              '${TOOL_URL}',
              toolUrlBase
            )}",\n`;
            code += `      httpMethod: "${toolData.temporaryTool.http.httpMethod}",\n`;
            code += `    },\n`;
          }
          
          code += `  }\n`;
          code += `};\n\n`;
        });
      } else {
        if (includeComments) {
          code += `// No navigation tools defined yet\n\n`;
        }
      }
    } else if (language === 'python') {
      // Python version
      if (includeComments) {
        code += `# Navigation tools for transitioning between stages\n\n`;
      }
      
      if (Object.keys(navigationTools).length > 0) {
        Object.entries(navigationTools).forEach(([toolName, toolData]: [string, any]) => {
          if (includeComments) {
            code += `# ${toolData.temporaryTool.description || 'Navigation tool'}\n`;
          }
          
          code += `${toolName.toUpperCase()} = {\n`;
          code += `    "temporaryTool": {\n`;
          code += `        "modelToolName": "${toolData.temporaryTool.modelToolName}",\n`;
          code += `        "description": "${
            toolData.temporaryTool.description || 'Navigate to another stage'
          }",\n`;
          
          // Dynamic parameters
          if (
            toolData.temporaryTool.dynamicParameters &&
            toolData.temporaryTool.dynamicParameters.length > 0
          ) {
            code += `        "dynamicParameters": [\n`;
            toolData.temporaryTool.dynamicParameters.forEach((param: any, paramIndex: number) => {
              code += `            {\n`;
              code += `                "name": "${param.name}",\n`;
              code += `                "location": "${param.location}",\n`;
              
              if (param.schema) {
                code += `                "schema": {\n`;
                code += `                    "description": "${param.schema.description || ''}",\n`;
                code += `                    "type": "${param.schema.type || 'string'}",\n`;
                
                if (param.schema.enum && param.schema.enum.length) {
                  code += `                    "enum": [${param.schema.enum
                    .map((item: string) => `"${item}"`)
                    .join(', ')}],\n`;
                }
                
                code += `                },\n`;
              }
              
              if (param.required !== undefined) {
                code += `                "required": ${param.required ? 'True' : 'False'},\n`;
              }
              
              code += `            }${
                paramIndex < toolData.temporaryTool.dynamicParameters.length - 1 ? ',' : ''
              }\n`;
            });
            code += `        ],\n`;
          } else {
            code += `        "dynamicParameters": [],\n`;
          }
          
          // Automatic parameters
          if (
            toolData.temporaryTool.automaticParameters &&
            toolData.temporaryTool.automaticParameters.length > 0
          ) {
            code += `        "automaticParameters": [\n`;
            toolData.temporaryTool.automaticParameters.forEach(
              (param: any, paramIndex: number) => {
                code += `            {\n`;
                code += `                "name": "${param.name}",\n`;
                code += `                "location": "${param.location}",\n`;
                
                if (param.knownValue) {
                  code += `                "knownValue": "${param.knownValue}",\n`;
                }
                
                code += `            }${
                  paramIndex < toolData.temporaryTool.automaticParameters.length - 1 ? ',' : ''
                }\n`;
              }
            );
            code += `        ],\n`;
          }
          
          // HTTP configuration
          if (toolData.temporaryTool.http) {
            code += `        "http": {\n`;
            code += `            "baseUrlPattern": "${toolData.temporaryTool.http.baseUrlPattern.replace(
              '${TOOL_URL}',
              toolUrlBase
            )}",\n`;
            code += `            "httpMethod": "${toolData.temporaryTool.http.httpMethod}",\n`;
            code += `        },\n`;
          }
          
          code += `    }\n`;
          code += `}\n\n`;
        });
      } else {
        if (includeComments) {
          code += `# No navigation tools defined yet\n\n`;
        }
      }
    }
    
    return code;
  };
  
  // Function to generate handler code
  const generateHandlerCode = (currentFlow: any) => {
    const { language, includeComments } = options;
    
    let code = '';
    
    if (language === 'javascript' || language === 'typescript') {
      // Handler code for Node.js environment
      if (includeComments) {
        code += `// Handler for ${currentFlow.name} flow\n`;
        code += `// This code sets up an Express server to handle stage transitions\n\n`;
      }
      
      code += `const express = require('express');\n`;
      code += `const bodyParser = require('body-parser');\n`;
      code += `const app = express();\n\n`;
      
      code += `app.use(bodyParser.json());\n\n`;
      
      if (includeComments) {
        code += `// Map to store active calls and their current stages\n`;
      }
      code += `const activeCalls = new Map();\n\n`;
      
      if (includeComments) {
        code += `// Endpoint to handle stage navigation\n`;
      }
      code += `app.post('/navigateStage', (req, res) => {\n`;
      code += `  const { call_id, stageName } = req.body;\n\n`;
      
      if (includeComments) {
        code += `  // Validate required parameters\n`;
      }
      code += `  if (!call_id || !stageName) {\n`;
      code += `    return res.status(400).json({\n`;
      code += `      error: 'Missing required parameters: call_id and stageName are required'\n`;
      code += `    });\n`;
      code += `  }\n\n`;
      
      if (includeComments) {
        code += `  // Check if the requested stage exists\n`;
      }
      code += `  if (!STAGES[stageName]) {\n`;
      code += `    return res.status(404).json({\n`;
      code += `      error: \`Stage "\${stageName}" not found\`\n`;
      code += `    });\n`;
      code += `  }\n\n`;
      
      if (includeComments) {
        code += `  // Get the stage data for the requested stage\n`;
      }
      code += `  const stageData = STAGES[stageName];\n\n`;
      
      if (includeComments) {
        code += `  // Update the current stage for this call\n`;
      }
      code += `  activeCalls.set(call_id, stageName);\n\n`;
      
      if (includeComments) {
        code += `  // Return the new stage configuration with required headers\n`;
      }
      code += `  res.setHeader('X-Ultravox-Response-Type', 'new-stage');\n`;
      code += `  return res.json({\n`;
      code += `    systemPrompt: stageData.systemPrompt,\n`;
      code += `    selectedTools: stageData.selectedTools || [],\n`;
      code += `    voice: stageData.voice,\n`;
      code += `    temperature: stageData.temperature,\n`;
      code += `    languageHint: stageData.languageHint,\n`;
      code += `    toolResultText: \`(New Stage) Transitioning to \${stageName}...\`\n`;
      code += `  });\n`;
      code += `});\n\n`;
      
      if (includeComments) {
        code += `// Start the server\n`;
      }
      code += `const PORT = process.env.PORT || 3000;\n`;
      code += `app.listen(PORT, () => {\n`;
      code += `  console.log(\`${currentFlow.name} flow server running on port \${PORT}\`);\n`;
      code += `});\n`;
    } else if (language === 'python') {
      // Handler code for Python environment
      if (includeComments) {
        code += `# Handler for ${currentFlow.name} flow\n`;
        code += `# This code sets up a Flask server to handle stage transitions\n\n`;
      }
      
      code += `from flask import Flask, request, jsonify\n\n`;
      
      code += `app = Flask(__name__)\n\n`;
      
      if (includeComments) {
        code += `# Dictionary to store active calls and their current stages\n`;
      }
      code += `active_calls = {}\n\n`;
      
      if (includeComments) {
        code += `# Endpoint to handle stage navigation\n`;
      }
      code += `@app.route('/navigateStage', methods=['POST'])\n`;
      code += `def navigate_stage():\n`;
      code += `    data = request.json\n`;
      code += `    call_id = data.get('call_id')\n`;
      code += `    stage_name = data.get('stageName')\n\n`;
      
      if (includeComments) {
        code += `    # Validate required parameters\n`;
      }
      code += `    if not call_id or not stage_name:\n`;
      code += `        return jsonify({\n`;
      code += `            'error': 'Missing required parameters: call_id and stageName are required'\n`;
      code += `        }), 400\n\n`;
      
      if (includeComments) {
        code += `    # Check if the requested stage exists\n`;
      }
      code += `    if stage_name not in STAGES:\n`;
      code += `        return jsonify({\n`;
      code += `            'error': f'Stage "{stage_name}" not found'\n`;
      code += `        }), 404\n\n`;
      
      if (includeComments) {
        code += `    # Get the stage data for the requested stage\n`;
      }
      code += `    stage_data = STAGES[stage_name]\n\n`;
      
      if (includeComments) {
        code += `    # Update the current stage for this call\n`;
      }
      code += `    active_calls[call_id] = stage_name\n\n`;
      
      if (includeComments) {
        code += `    # Return the new stage configuration with required headers\n`;
      }
      code += `    response = jsonify({\n`;
      code += `        'systemPrompt': stage_data.get('systemPrompt'),\n`;
      code += `        'selectedTools': stage_data.get('selectedTools', []),\n`;
      code += `        'voice': stage_data.get('voice'),\n`;
      code += `        'temperature': stage_data.get('temperature'),\n`;
      code += `        'languageHint': stage_data.get('languageHint'),\n`;
      code += `        'toolResultText': f'(New Stage) Transitioning to {stage_name}...'\n`;
      code += `    })\n`;
      code += `    response.headers['X-Ultravox-Response-Type'] = 'new-stage'\n`;
      code += `    return response\n\n`;
      
      if (includeComments) {
        code += `# Start the server\n`;
      }
      code += `if __name__ == '__main__':\n`;
      code += `    app.run(debug=True, port=3000)\n`;
    }
    
    return code;
  };
  
  // Generate full code
  const generateCode = () => {
    // Create a representation of the current flow
    const currentFlow = {
      name: flowName,
      description: flowDescription,
      stages: {},
      navigationTools: {},
    };
    
    // Populate stages
    nodes.forEach((node) => {
      const data = node.data as StageNodeData;
      if (data && data.stageName) {
        currentFlow.stages[data.stageName] = data;
      }
    });
    
    // Populate navigation tools
    edges.forEach((edge) => {
      const data = edge.data as TransitionEdgeData;
      if (data && data.toolDefinition) {
        const toolName = data.toolDefinition.temporaryTool.modelToolName;
        currentFlow.navigationTools[toolName] = data.toolDefinition;
      }
    });
    
    // Generate code sections
    const stagesCode = generateStagesCode(currentFlow);
    const toolsCode = generateToolsCode(currentFlow);
    const handlerCode = generateHandlerCode(currentFlow);
    
    const fullCode = stagesCode + toolsCode + handlerCode;
    setGeneratedCode(fullCode);
  };
  
  // Copy code to clipboard
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code).then(
      () => {
        showToast('Copied to clipboard', 'success');
      },
      (err) => {
        showToast('Failed to copy', 'error');
      }
    );
  };
  
  // Download code as file
  const downloadCode = (code: string, filename: string) => {
    const element = document.createElement('a');
    const extension = options.language === 'python' ? 'py' : options.language === 'typescript' ? 'ts' : 'js';
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(code));
    element.setAttribute('download', `${filename}.${extension}`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    
    showToast('Code downloaded', 'success');
  };
  
  return (
    <div>
      {/* Options panel */}
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ marginBottom: '12px' }}>Code Generation Options</h3>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '8px' }}>Language</label>
            <select
              value={options.language}
              onChange={(e) => handleOptionChange('language', e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #E2E8F0',
                borderRadius: '4px',
              }}
            >
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
            </select>
          </div>
          
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '8px' }}>Tool URL Base</label>
            <input
              type="text"
              value={options.toolUrlBase}
              onChange={(e) => handleOptionChange('toolUrlBase', e.target.value)}
              placeholder="https://example.com/api"
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #E2E8F0',
                borderRadius: '4px',
              }}
            />
          </div>
          
          <div style={{ flex: '1', minWidth: '200px', display: 'flex', alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={options.includeComments}
                onChange={(e) => handleOptionChange('includeComments', e.target.checked)}
              />
              Include Comments
            </label>
          </div>
        </div>
      </div>
      
      {/* Generate button */}
      <button
        onClick={generateCode}
        style={{
          padding: '8px 16px',
          backgroundColor: '#38B2AC',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          marginBottom: '16px',
        }}
      >
        Generate Code
      </button>
      
      {/* Code display */}
      {generatedCode && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <h3>Generated Code</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => copyToClipboard(generatedCode)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  backgroundColor: 'transparent',
                  border: '1px solid #E2E8F0',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <FiClipboard size={16} />
                Copy
              </button>
              <button
                onClick={() => downloadCode(generatedCode, flowName.replace(/\s+/g, '_').toLowerCase())}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  backgroundColor: 'transparent',
                  border: '1px solid #E2E8F0',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <FiDownload size={16} />
                Download
              </button>
            </div>
          </div>
          
          <div
            style={{
              backgroundColor: '#1A202C',
              color: '#E2E8F0',
              padding: '16px',
              borderRadius: '4px',
              overflow: 'auto',
              maxHeight: '600px',
              fontFamily: 'monospace',
              lineHeight: 1.5,
            }}
          >
            <pre>{generatedCode}</pre>
          </div>
        </div>
      )}
      
      {/* Toast notification */}
      {toast.show && (
        <div
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            padding: '10px 20px',
            backgroundColor: toast.status === 'success' ? '#38B2AC' : '#E53E3E',
            color: 'white',
            borderRadius: '4px',
            zIndex: 1000,
          }}
        >
          {toast.title}
        </div>
      )}
    </div>
  );
};

export default CodeGenerator; 