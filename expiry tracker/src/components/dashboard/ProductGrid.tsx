import React, { useState } from 'react';
import { ProductCard } from './ProductCard';
import { Product } from '../../types';
import { Search, Filter } from 'lucide-react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Input';
import { useProducts } from '../../context/ProductContext';

export const ProductGrid: React.FC = () => {
  const { products } = useProducts();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('expiringSoon');
  
  // Filter products based on search term and category
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  
  // Sort products based on sort option
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'expiringSoon':
        return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      case 'recentlyAdded':
        return new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime();
      case 'alphabetical':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <Input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Categories' },
              { value: 'packaged', label: 'Packaged Food' },
              { value: 'fruit', label: 'Fruits' },
              { value: 'vegetable', label: 'Vegetables' },
              { value: 'other', label: 'Other' },
            ]}
          />
          
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'expiringSoon', label: 'Expiring Soon' },
              { value: 'recentlyAdded', label: 'Recently Added' },
              { value: 'alphabetical', label: 'Alphabetical' },
            ]}
          />
        </div>
      </div>
      
      {sortedProducts.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-sm text-center">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-medium text-gray-800 mb-2">No products found</h3>
          <p className="text-gray-600">
            {searchTerm || categoryFilter !== 'all' 
              ? "Try adjusting your search or filters."
              : "Add some products to start tracking!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};