import React from 'react';
import { FiList, FiPlus } from 'react-icons/fi';
import { FiMoon, FiSun } from 'react-icons/fi';

interface TopMenuBarProps {
  isNodeListOpen: boolean;
  setIsNodeListOpen: (isOpen: boolean) => void;
  onAddNode: () => void;
  colorMode: 'light' | 'dark';
  setColorMode: (mode: 'light' | 'dark') => void;
}

const TopMenuBar: React.FC<TopMenuBarProps> = ({ 
  isNodeListOpen, 
  setIsNodeListOpen,
  onAddNode,
  colorMode,
  setColorMode
}) => {
  const isDarkMode = colorMode === 'dark';

  const toggleDarkMode = () => {
    setColorMode(isDarkMode ? 'light' : 'dark');
  };

  return (
    <div 
      className={`toolbar ${colorMode}`}
      style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        zIndex: 10,
      }}
    >
      <button
        className="toolbar-button"
        onClick={onAddNode}
        title="Add Stage"
        style={{
          backgroundColor: isDarkMode ? '#2d3748' : 'white',
        }}
      >
        <FiPlus size={18} />
      </button>

      <button
        className="toolbar-button"
        onClick={() => setIsNodeListOpen(!isNodeListOpen)}
        title="Node List"
        style={{
          backgroundColor: isNodeListOpen 
            ? isDarkMode ? '#4A5568' : '#4299E1'
            : isDarkMode ? '#2d3748' : 'white',
          color: isNodeListOpen ? 'white' : undefined,
          borderColor: isNodeListOpen 
            ? isDarkMode ? '#4A5568' : '#4299E1'
            : undefined,
        }}
      >
        <FiList size={18} />
      </button>

      <button
        className="toolbar-button"
        onClick={toggleDarkMode}
        title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        style={{
          backgroundColor: isDarkMode ? '#2d3748' : 'white',
        }}
      >
        {isDarkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
      </button>
    </div>
  );
};

export default TopMenuBar; 