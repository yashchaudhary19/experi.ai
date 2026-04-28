import React, { useState } from 'react';
import { ProductGrid } from '../components/dashboard/ProductGrid';
import { Button } from '../components/ui/Button';
import { Plus, RefreshCw, Camera } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useProducts } from '../context/ProductContext';

export const DashboardPage: React.FC = () => {
  const { openCamera } = useApp();
  const { products } = useProducts();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const handleRefresh = () => {
    setIsRefreshing(true);
    
    // Simulate refresh after 800ms
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  return (
    <>
      {/* Hero section */}
      <div className="bg-gradient-to-br from-green-600 to-green-800 text-white mb-8">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              Track Food Expiry, Reduce Waste
            </h1>
            <p className="text-lg text-green-100 mb-6">
              Monitor your food expiry dates in real-time, get timely reminders, and reduce your carbon footprint.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="secondary"
                size="lg"
                icon={<Plus className="w-5 h-5" />}
                className="bg-white text-green-800 hover:bg-gray-100"
                as={Link}
                to="/add"
              >
                Add Product
              </Button>
              
              <Button 
                variant="outline"
                size="lg"
                icon={<Camera className="w-5 h-5" />}
                className="border-white/30 text-white hover:bg-white/10"
                onClick={openCamera}
              >
                Scan with Camera
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Your Products</h2>
          
          <div className="flex gap-2">
            <Button 
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />}
              onClick={handleRefresh}
            >
              Refresh
            </Button>
            
            <Button 
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              as={Link}
              to="/add"
            >
              Add
            </Button>
          </div>
        </div>
        
        {products.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">No products yet</h3>
            <p className="text-gray-600 mb-6">
              Start tracking your food expiry dates by adding products.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                variant="primary"
                icon={<Plus className="w-5 h-5" />}
                as={Link}
                to="/add"
              >
                Add Manually
              </Button>
              
              <Button 
                variant="outline"
                icon={<Camera className="w-5 h-5" />}
                onClick={openCamera}
              >
                Scan with Camera
              </Button>
            </div>
          </div>
        ) : (
          <ProductGrid />
        )}
      </div>
    </>
  );
};