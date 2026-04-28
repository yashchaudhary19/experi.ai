import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Product } from '../../types';
import { Info, Clock, Trash2, Edit } from 'lucide-react';
import { calculateTimeLeft, formatDate, getExpiryStatus } from '../../utils/dateUtils';
import { useProducts } from '../../context/ProductContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { deleteProduct } = useProducts();
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(product.expiryDate));
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(product.expiryDate));
    }, 60000); // Update every minute
    
    return () => clearInterval(timer);
  }, [product.expiryDate]);
  
  const expiryStatus = getExpiryStatus(product.expiryDate);
  
  const statusConfig = {
    expired: {
      badgeVariant: 'danger' as const,
      badgeText: 'Expired',
      cardBorder: 'border-red-300 border-2'
    },
    warning: {
      badgeVariant: 'warning' as const,
      badgeText: 'Expiring Soon',
      cardBorder: 'border-amber-300 border-2'
    },
    normal: {
      badgeVariant: 'success' as const,
      badgeText: 'Good to Use',
      cardBorder: ''
    }
  };
  
  const { badgeVariant, badgeText, cardBorder } = statusConfig[expiryStatus];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'fruit':
        return '🍎';
      case 'vegetable':
        return '🥦';
      case 'packaged':
        return '📦';
      default:
        return '🍽️';
    }
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProduct(product.id);
    }
  };

  return (
    <Card className={`h-full transition-all duration-300 hover:shadow-lg ${cardBorder}`}>
      <div className="h-40 overflow-hidden relative">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center text-4xl">
            {getCategoryIcon(product.category)}
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge variant={badgeVariant}>{badgeText}</Badge>
        </div>
      </div>
      
      <CardContent className="pt-4">
        <h3 className="text-lg font-semibold mb-2 text-gray-800">{product.name}</h3>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600 flex items-center">
              <Clock className="w-4 h-4 mr-1 text-gray-400" /> Expires:
            </span>
            <span className="font-medium text-gray-800">{formatDate(product.expiryDate)}</span>
          </div>
          
          {!timeLeft.isExpired && (
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div className="bg-gray-100 rounded p-2 text-center">
                <div className="text-lg font-bold text-gray-800">{timeLeft.days}</div>
                <div className="text-xs text-gray-600">days</div>
              </div>
              <div className="bg-gray-100 rounded p-2 text-center">
                <div className="text-lg font-bold text-gray-800">{timeLeft.hours}</div>
                <div className="text-xs text-gray-600">hours</div>
              </div>
              <div className="bg-gray-100 rounded p-2 text-center">
                <div className="text-lg font-bold text-gray-800">{timeLeft.minutes}</div>
                <div className="text-xs text-gray-600">mins</div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between border-t pt-4">
        <Link to={`/product/${product.id}`}>
          <Button 
            variant="outline" 
            size="sm" 
            icon={<Info className="w-4 h-4" />}
          >
            Details
          </Button>
        </Link>
        
        <div className="flex space-x-2">
          <Link to={`/edit/${product.id}`}>
            <Button 
              variant="ghost" 
              size="sm" 
              icon={<Edit className="w-4 h-4" />}
              aria-label="Edit"
            />
          </Link>
          <Button 
            variant="ghost" 
            size="sm" 
            icon={<Trash2 className="w-4 h-4 text-red-500" />}
            aria-label="Delete"
            onClick={handleDelete}
          />
        </div>
      </CardFooter>
    </Card>
  );
};