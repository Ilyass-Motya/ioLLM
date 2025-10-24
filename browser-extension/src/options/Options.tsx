import React from 'react';

interface OptionsProps {
  className?: string;
}

const Options: React.FC<OptionsProps> = ({ className }) => {
  return (
    <div className={className}>
      <h1>ioLLM Extension Options</h1>
      <p>Configure your ioLLM browser extension settings here.</p>
    </div>
  );
};

export default Options;
