import React from 'react';
import { Card } from './Card';

// KPI tile: small caps label, big value, optional hint line.
// tone: 'amber' | 'blue' | 'green' | 'red' (default is white).
export const Stat = ({ label, value, hint, tone }) => (
  <Card compact className={tone ? `ui-stat ui-stat--${tone}` : 'ui-stat'}>
    <span className="ui-stat__label">{label}</span>
    <div className="ui-stat__value">{value}</div>
    {hint ? <div className="ui-stat__hint">{hint}</div> : null}
  </Card>
);
