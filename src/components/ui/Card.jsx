import React from 'react';
import './ui.css';

// Glass surface. `compact` trims the padding for dense tiles.
export const Card = ({ compact = false, className = '', children, ...rest }) => (
  <div
    className={`glass-card ui-card${compact ? ' ui-card--compact' : ''}${className ? ` ${className}` : ''}`}
    {...rest}
  >
    {children}
  </div>
);
