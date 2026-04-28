import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/Card';
import { Recipe } from '../../types';
import { Clock, ChefHat } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe }) => {
  return (
    <Card className="h-full hover:shadow-md transition-shadow duration-200">
      <CardHeader className="pb-2">
        <h3 className="text-lg font-semibold text-gray-800">{recipe.title}</h3>
        <div className="flex items-center text-sm text-gray-500">
          <Clock className="w-4 h-4 mr-1" />
          <span>{recipe.prepTime} mins</span>
        </div>
      </CardHeader>
      
      <CardContent className="pb-0">
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Ingredients:</h4>
          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={index}>{ingredient}</li>
            ))}
          </ul>
        </div>
        
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-1">Instructions:</h4>
          <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1">
            {recipe.instructions.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
      </CardContent>
      
      <CardFooter className="pt-4 text-xs text-gray-500 italic">
        <div className="flex items-center">
          <ChefHat className="w-4 h-4 mr-1" />
          <span>Quick recipe for soon-to-expire ingredients</span>
        </div>
      </CardFooter>
    </Card>
  );
};