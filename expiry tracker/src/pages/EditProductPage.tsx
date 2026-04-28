import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useProducts } from '../context/ProductContext';
import { formatDate } from '../utils/dateUtils';

export const EditProductPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { products, updateProduct, deleteProduct } = useProducts();
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    expiryDate: '',
    notes: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  useEffect(() => {
    if (!productId) return;
    
    const product = products.find(p => p.id === productId);
    
    if (!product) {
      navigate('/');
      return;
    }
    
    // Format date to YYYY-MM-DD for input field
    const expiryDate = new Date(product.expiryDate);
    const formattedDate = expiryDate.toISOString().split('T')[0];
    
    setFormData({
      name: product.name,
      category: product.category,
      expiryDate: formattedDate,
      notes: ''
    });
  }, [productId, products, navigate]);
  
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
    
    if (!validate() || !productId) return;
    
    const product = products.find(p => p.id === productId);
    
    if (!product) return;
    
    updateProduct({
      ...product,
      name: formData.name,
      category: formData.category as 'packaged' | 'vegetable' | 'fruit' | 'other',
      expiryDate: new Date(formData.expiryDate)
    });
    
    // Redirect to product details
    navigate(`/product/${productId}`);
  };
  
  const handleDelete = () => {
    if (!productId) return;
    
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProduct(productId);
      navigate('/');
    }
  };
  
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Product</h1>
      
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <h2 className="text-xl font-semibold text-gray-800">Update Product Details</h2>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} id="edit-product-form">
            <Input
              label="Product Name"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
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
            variant="danger"
            onClick={handleDelete}
          >
            Delete Product
          </Button>
          
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              type="button"
              variant="outline"
              onClick={() => navigate(`/product/${productId}`)}
            >
              Cancel
            </Button>
            
            <Button 
              type="submit"
              form="edit-product-form"
            >
              Save Changes
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};