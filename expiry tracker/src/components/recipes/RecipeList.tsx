import React, { useState } from 'react';
import { RecipeCard } from './RecipeCard';
import { useProducts } from '../../context/ProductContext';
import { Input } from '../ui/Input';
import { Search } from 'lucide-react';

export const RecipeList: React.FC = () => {
  const { recipes, products } = useProducts();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filter recipes based on search term
  const filteredRecipes = recipes.filter(recipe => 
    recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    recipe.ingredients.some(ingredient => 
      ingredient.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );
  
  // Get product name by ID
  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown Product';
  };
  
  // Group recipes by product
  const recipesByProduct = filteredRecipes.reduce((acc, recipe) => {
    const productName = getProductName(recipe.productId);
    if (!acc[productName]) {
      acc[productName] = [];
    }
    acc[productName].push(recipe);
    return acc;
  }, {} as Record<string, typeof recipes>);
  
  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Search recipes by name or ingredient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>
      
      {filteredRecipes.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-sm text-center">
          <div className="text-6xl mb-4">🍳</div>
          <h3 className="text-xl font-medium text-gray-800 mb-2">No recipes found</h3>
          <p className="text-gray-600">
            {searchTerm 
              ? "Try adjusting your search."
              : "Add some products to get recipe suggestions!"}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(recipesByProduct).map(([productName, productRecipes]) => (
            <div key={productName}>
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <span className="w-2 h-6 bg-green-500 rounded-full mr-2"></span>
                Recipes for {productName}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {productRecipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};