import React from 'react';

interface PopupProps {
  className?: string;
}

const Popup: React.FC<PopupProps> = ({ className }) => {
  return (
    <div className={className}>
      <h1>ioLLM Extension</h1>
      <p>Quick access to ioLLM features.</p>
    </div>
  );
};

export default Popup;
