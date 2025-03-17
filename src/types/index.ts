// Ultravox Flow Editor Types

// Node Type Enum
export enum NodeType {
  STAGE = 'stage',
  TOOL = 'tool',
}

// Stage Node Data
export interface StageNodeData {
  stageName: string;
  systemPrompt: string;
  selectedTools: ToolDefinition[];
  voice?: string;
  temperature?: number;
  languageHint?: string;
}

// Tool Definition
export interface ToolDefinition {
  temporaryTool: {
    modelToolName: string;
    description: string;
    dynamicParameters: ToolParameter[];
    automaticParameters?: ToolParameter[];
    http?: {
      baseUrlPattern: string;
      httpMethod: string;
    };
  };
}

// Tool Parameter
export interface ToolParameter {
  name: string;
  location: string; // PARAMETER_LOCATION_BODY etc.
  schema?: {
    description: string;
    type: string;
    enum?: string[];
    [key: string]: any;
  };
  required?: boolean;
  knownValue?: string;
}

// Edge Data (Transition)
export interface TransitionEdgeData {
  conditionType: 'user-response' | 'tool-call' | 'time-based';
  condition: string;
  toolDefinition?: ToolDefinition;
}

// Full Flow Definition
export interface FlowDefinition {
  name: string;
  description: string;
  stages: Record<string, StageNodeData>;
  navigationTools: Record<string, ToolDefinition>;
}

// Code Generation Options
export interface CodeGenOptions {
  toolUrlBase: string;
  language: 'javascript' | 'typescript' | 'python';
  includeComments: boolean;
} 