# Ultravox Call Stage Parameters

This document outlines all configurable parameters for Ultravox call stages based on official documentation and example code.

## Core Call Stage Parameters

These are the primary parameters that can be changed when transitioning between call stages:

| Parameter | Description | Type | Required | Can Change with New Stage |
|-----------|-------------|------|----------|---------------------------|
| `systemPrompt` | The prompt that guides the AI's behavior and provides context for the current stage | String | Yes | Yes |
| `temperature` | Controls randomness in response generation (0-1), lower is more deterministic | Number | No | Yes |
| `voice` | The voice to use for text-to-speech (e.g., "Conversationalist-English") | String | No | Yes |
| `languageHint` | The language of the conversation (e.g., "en" for English) | String | No | Yes |
| `initialMessages` | Messages to seed the conversation at the beginning of the stage | Array | No | Yes |
| `selectedTools` | Tools available to the AI in this stage | Array | No | Yes |

## Parameters That Cannot Be Changed

These parameters are set at call creation and cannot be changed during stage transitions:

| Parameter | Description | Type | Required | Can Change with New Stage |
|-----------|-------------|------|----------|---------------------------|
| `firstSpeaker` | Determines who speaks first in the conversation | String | No | No |
| `model` | The AI model to use | String | No | No |
| `joinTimeout` | Maximum time to wait for joining a call | Number | No | No |
| `maxDuration` | Maximum duration of the call | Number | No | No |
| `timeExceededMessage` | Message to play when time is exceeded | String | No | No |
| `inactivityMessages` | Messages to play during periods of inactivity | Array | No | No |
| `medium` | Communication medium (e.g., web, phone) | String | No | No |
| `recordingEnabled` | Whether to record the call | Boolean | No | No |

## Navigation Tool Configuration

Navigation tools are essential for transitioning between stages. Here's how they're configured:

### Key Components of a Navigation Tool

1. **Tool Definition**:
   ```json
   {
     "temporaryTool": {
       "modelToolName": "navigateStage",
       "description": "Call this tool to navigate to the next stage in the conversation.",
       "dynamicParameters": [...],
       "automaticParameters": [...],
       "http": {...}
     }
   }
   ```

2. **Dynamic Parameters** - Parameters that the AI provides:
   ```json
   {
     "name": "stageName",
     "location": "PARAMETER_LOCATION_BODY",
     "schema": {
       "description": "The stage to navigate to.",
       "type": "string",
       "enum": ["stageName1", "stageName2"]
     },
     "required": true
   }
   ```

3. **Automatic Parameters** - Parameters automatically added to the request:
   ```json
   {
     "name": "call_id",
     "location": "PARAMETER_LOCATION_BODY",
     "knownValue": "KNOWN_PARAM_CALL_ID"
   }
   ```

4. **HTTP Configuration** - Endpoint for the tool:
   ```json
   {
     "baseUrlPattern": "${toolBaseUrl}/navigateStage",
     "httpMethod": "POST"
   }
   ```

### Example Navigation Tool Implementation

```javascript
// Example navigation tool that transitions between stages
NAVIGATE_STAGE_TOOL = {
  "temporaryTool": {
    "modelToolName": "navigateStage",
    "description": "Call this tool when [condition] to navigate to the next stage.",
    "dynamicParameters": [
      {
        "name": "stageName",
        "location": "PARAMETER_LOCATION_BODY",
        "schema": {
          "description": "The stage to navigate to based on [condition].",
          "type": "string",
          "enum": ["stage1", "stage2"],
        },
        "required": true,
      }
    ],
    "automaticParameters": [
      {
        "name": "call_id",
        "location": "PARAMETER_LOCATION_BODY",
        "knownValue": "KNOWN_PARAM_CALL_ID",
      }
    ],
    "http": {
      "baseUrlPattern": "https://example.com/api/navigateStage",
      "httpMethod": "POST",
    },
  }
}
```

## Tool Response for Stage Transitions

When a navigation tool is called, the server responds with:

1. The `X-Ultravox-Response-Type: new-stage` header
2. A JSON body containing the new stage configuration:
   ```json
   {
     "systemPrompt": "New system prompt for the next stage",
     "selectedTools": [...],
     "voice": "Conversationalist-English",
     "toolResultText": "(New Stage) Transitioning to the next phase..."
   }
   ```

## Best Practices for Call Stages

1. **Meaningful Stage Names**: Use descriptive names for stages that reflect their purpose
2. **Clear Transition Conditions**: In navigation tool descriptions, clearly specify when the AI should transition
3. **Consistent Tools**: Ensure that tools needed throughout the conversation are available in all relevant stages
4. **Context Preservation**: Make sure the new system prompt carries forward relevant context
5. **Proper Error Handling**: Implement checks to ensure stage transitions occur as expected

## Flow Editor Implementation Notes

For the visual flow editor, each node will represent a call stage with these configurable properties:
- Node title: Stage name
- Node content: Summary of system prompt
- Style indicators: Voice, temperature, and other settings
- Edge definitions: Transition conditions and navigation tools connecting stages

The connections between nodes will be represented by navigation tools like `NAVIGATE_STAGE_TOOL` and will be included in the `selectedTools` array of the source node. 