import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RecipeCard } from '../components/recipes/RecipeCard';
import { useProducts } from '../context/ProductContext';
import { formatDate, calculateTimeLeft, getExpiryStatus } from '../utils/dateUtils';
import { Edit, Trash2, ArrowLeft, Calendar, ShoppingCart } from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { products, deleteProduct, getRecipesForProduct } = useProducts();
  
  const product = products.find(p => p.id === productId);
  
  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Product Not Found</h2>
        <p className="text-gray-600 mb-6">The product you're looking for doesn't exist or has been removed.</p>
        <Button as={Link} to="/" icon={<ArrowLeft className="w-5 h-5" />}>
          Back to Dashboard
        </Button>
      </div>
    );
  }
  
  const timeLeft = calculateTimeLeft(product.expiryDate);
  const expiryStatus = getExpiryStatus(product.expiryDate);
  const recipes = getRecipesForProduct(product.id);
  
  const statusConfig = {
    expired: {
      badgeVariant: 'danger' as const,
      badgeText: 'Expired',
      textColor: 'text-red-700'
    },
    warning: {
      badgeVariant: 'warning' as const,
      badgeText: 'Expiring Soon',
      textColor: 'text-amber-700'
    },
    normal: {
      badgeVariant: 'success' as const,
      badgeText: 'Good to Use',
      textColor: 'text-green-700'
    }
  };
  
  const { badgeVariant, badgeText, textColor } = statusConfig[expiryStatus];
  
  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProduct(product.id);
      navigate('/');
    }
  };

  return (
    <div>
      <div className="flex items-center mb-6">
        <Button 
          variant="ghost" 
          size="sm" 
          icon={<ArrowLeft className="w-5 h-5" />}
          onClick={() => navigate('/')}
          className="mr-4"
        />
        <h1 className="text-2xl font-bold text-gray-800">Product Details</h1>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card>
            <div className="h-64 overflow-hidden">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-6xl">
                  {product.category === 'fruit' ? '🍎' : 
                   product.category === 'vegetable' ? '🥦' : 
                   product.category === 'packaged' ? '📦' : '🍽️'}
                </div>
              )}
            </div>
            
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-1">{product.name}</h2>
                  <Badge variant={badgeVariant}>{badgeText}</Badge>
                </div>
                
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    icon={<Edit className="w-4 h-4" />}
                    as={Link}
                    to={`/edit/${product.id}`}
                  >
                    Edit
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-600 hover:bg-red-50"
                    icon={<Trash2 className="w-4 h-4" />}
                    onClick={handleDelete}
                  >
                    Delete
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Category</h3>
                  <p className="text-lg text-gray-800 capitalize">{product.category}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Purchase Date</h3>
                  <p className="text-lg text-gray-800">{formatDate(product.purchaseDate)}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Expiry Date</h3>
                  <p className="text-lg text-gray-800">{formatDate(product.expiryDate)}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
                  <p className={`text-lg font-medium ${textColor}`}>{badgeText}</p>
                </div>
              </div>
              
              {!timeLeft.isExpired && (
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Time Remaining</h3>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                      <div className="text-2xl font-bold text-gray-800">{timeLeft.days}</div>
                      <div className="text-sm text-gray-600">days</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                      <div className="text-2xl font-bold text-gray-800">{timeLeft.hours}</div>
                      <div className="text-sm text-gray-600">hours</div>
                    </div>
                    <div className="bg-white rounded-lg p-3 text-center shadow-sm">
                      <div className="text-2xl font-bold text-gray-800">{timeLeft.minutes}</div>
                      <div className="text-sm text-gray-600">minutes</div>
                    </div>
                  </div>
                </div>
              )}
              
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Product Information</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <Calendar className="w-5 h-5 text-gray-500 mr-3 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-800">Tracking Since</p>
                      <p className="text-gray-600">{formatDate(product.purchaseDate)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <ShoppingCart className="w-5 h-5 text-gray-500 mr-3 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-800">Storage Tips</p>
                      {product.category === 'fruit' && (
                        <p className="text-gray-600">Store most fruits in the refrigerator. Bananas, pineapples, and some tropical fruits are best at room temperature.</p>
                      )}
                      {product.category === 'vegetable' && (
                        <p className="text-gray-600">Most vegetables should be stored in the refrigerator. Some root vegetables can be stored in a cool, dark place.</p>
                      )}
                      {product.category === 'packaged' && (
                        <p className="text-gray-600">Follow storage instructions on the package. Once opened, most packaged foods should be refrigerated.</p>
                      )}
                      {product.category === 'other' && (
                        <p className="text-gray-600">Refer to packaging for proper storage instructions.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-800">Quick Recipes</h3>
              <p className="text-sm text-gray-600">
                Use {product.name} before it expires with these easy recipes
              </p>
            </CardHeader>
            
            <CardContent>
              {recipes.length > 0 ? (
                <div className="space-y-4">
                  {recipes.map(recipe => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="text-4xl mb-2">🍳</div>
                  <p className="text-gray-600">No recipes available for this product yet.</p>
                </div>
              )}
            </CardContent>
            
            <CardFooter>
              <Button 
                variant="outline" 
                fullWidth
                as={Link}
                to="/recipes"
              >
                View All Recipes
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};