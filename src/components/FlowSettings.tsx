import React, { useState } from 'react';

interface FlowSettingsProps {
  flowName: string;
  flowDescription: string;
  toolUrlBase: string;
  setFlowMetadata: (name: string, description: string, toolUrlBase: string) => void;
  onClose: () => void;
}

const FormGroup: React.FC<{
  label: string;
  children: React.ReactNode;
  helperText?: string;
  required?: boolean;
}> = ({ label, children, helperText, required }) => {
  return (
    <div className="form-group" style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
        {label} {required && <span style={{ color: 'red' }}>*</span>}
      </label>
      {children}
      {helperText && (
        <p style={{ fontSize: '12px', color: '#718096', marginTop: '4px' }}>{helperText}</p>
      )}
    </div>
  );
};

const FlowSettings: React.FC<FlowSettingsProps> = ({ 
  flowName, 
  flowDescription, 
  toolUrlBase, 
  setFlowMetadata, 
  onClose 
}) => {
  const [name, setName] = useState(flowName);
  const [description, setDescription] = useState(flowDescription);
  const [toolUrl, setToolUrl] = useState(toolUrlBase);
  const [toast, setToast] = useState<{
    show: boolean;
    title: string;
    status: 'success' | 'error';
    message?: string;
  }>({
    show: false,
    title: '',
    status: 'success',
  });

  // Show toast message
  const showToast = (title: string, status: 'success' | 'error', message?: string) => {
    setToast({
      show: true,
      title,
      status,
      message,
    });
    
    // Hide toast after 3 seconds
    setTimeout(() => {
      setToast({ ...toast, show: false });
    }, 3000);
  };

  const handleSave = () => {
    // Validate inputs
    if (!name.trim()) {
      showToast('Name required', 'error', 'Please provide a name for your flow');
      return;
    }

    if (!toolUrl.trim()) {
      showToast('Tool URL required', 'error', 'Please provide a base URL for your navigation tools');
      return;
    }

    // Update flow metadata
    setFlowMetadata(name, description, toolUrl);

    showToast('Settings saved', 'success', 'Your flow settings have been updated');

    onClose();
  };

  return (
    <div style={{ marginBottom: '16px' }}>
      {/* Toast notification */}
      {toast.show && (
        <div 
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            padding: '12px 20px',
            backgroundColor: toast.status === 'success' ? '#38B2AC' : '#E53E3E',
            color: 'white',
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            zIndex: 1000,
          }}
        >
          <div style={{ fontWeight: 'bold' }}>{toast.title}</div>
          {toast.message && <div style={{ fontSize: '14px' }}>{toast.message}</div>}
        </div>
      )}
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <FormGroup 
          label="Flow Name" 
          helperText="A descriptive name for your conversation flow"
          required
        >
          <input 
            type="text"
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="Enter flow name"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #E2E8F0',
              borderRadius: '4px'
            }}
          />
        </FormGroup>

        <FormGroup 
          label="Flow Description" 
          helperText="Briefly describe what this conversation flow does"
        >
          <textarea 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            placeholder="Describe the purpose of this flow"
            rows={3}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #E2E8F0',
              borderRadius: '4px',
              resize: 'vertical'
            }}
          />
        </FormGroup>

        <FormGroup 
          label="Tool URL Base" 
          helperText="The base URL for your navigation tool endpoints (e.g., https://example.com/api)"
          required
        >
          <input 
            type="text"
            value={toolUrl} 
            onChange={(e) => setToolUrl(e.target.value)} 
            placeholder="https://example.com/api"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #E2E8F0',
              borderRadius: '4px'
            }}
          />
        </FormGroup>

        <button
          onClick={handleSave}
          style={{
            width: '100%',
            padding: '8px 16px',
            backgroundColor: '#3182CE',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '500',
            marginTop: '16px'
          }}
        >
          Save Settings
        </button>
      </div>
    </div>
  );
};

export default FlowSettings; 