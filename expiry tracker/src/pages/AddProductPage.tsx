import React from 'react';
import { AddProductForm } from '../components/forms/AddProductForm';

export const AddProductPage: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Add New Product</h1>
      <AddProductForm />
    </div>
  );
};