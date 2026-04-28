import React from 'react';
import { CarbonSavings } from '../components/carbon/CarbonSavings';

export const CarbonPage: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Carbon Footprint Savings</h1>
      <p className="text-gray-600 max-w-3xl mb-8">
        Track the positive environmental impact you're making by reducing food waste. Every item you consume before it expires helps reduce greenhouse gas emissions.
      </p>
      
      <CarbonSavings />
    </div>
  );
};