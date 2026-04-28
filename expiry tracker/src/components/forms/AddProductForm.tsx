import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/Card';
import { Input, Select, Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { Camera as CameraIcon } from 'lucide-react';
import { useProducts } from '../../context/ProductContext';
import { useApp } from '../../context/AppContext';

export const AddProductForm: React.FC = () => {
  const navigate = useNavigate();
  const { addProduct } = useProducts();
  const { openCamera } = useApp();
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'packaged',
    expiryDate: '',
    notes: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  
  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    }
    
    if (!formData.expiryDate) {
      newErrors.expiryDate = 'Expiry date is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    addProduct({
      name: formData.name,
      category: formData.category as 'packaged' | 'vegetable' | 'fruit' | 'other',
      expiryDate: new Date(formData.expiryDate),
      purchaseDate: new Date()
    });
    
    // Redirect to dashboard
    navigate('/');
  };
  
  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <h1 className="text-2xl font-bold text-gray-800">Add New Product</h1>
        <p className="text-gray-600 mt-1">
          Enter product details manually or scan with camera
        </p>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} id="add-product-form">
          <Input
            label="Product Name"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Milk, Apples, Bread"
            error={errors.name}
            required
          />
          
          <Select
            label="Category"
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            options={[
              { value: 'packaged', label: 'Packaged Food' },
              { value: 'fruit', label: 'Fruit' },
              { value: 'vegetable', label: 'Vegetable' },
              { value: 'other', label: 'Other' },
            ]}
          />
          
          <Input
            label="Expiry Date"
            id="expiryDate"
            name="expiryDate"
            type="date"
            value={formData.expiryDate}
            onChange={handleChange}
            error={errors.expiryDate}
            required
          />
          
          <Textarea
            label="Notes (Optional)"
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Any additional information about the product"
            rows={3}
          />
        </form>
      </CardContent>
      
      <CardFooter className="flex flex-col sm:flex-row gap-3 justify-between">
        <Button 
          type="button"
          variant="outline"
          icon={<CameraIcon className="w-5 h-5" />}
          onClick={openCamera}
          fullWidth
        >
          Scan Product
        </Button>
        
        <Button 
          type="submit"
          form="add-product-form"
          fullWidth
        >
          Add Product
        </Button>
      </CardFooter>
    </Card>
  );
};