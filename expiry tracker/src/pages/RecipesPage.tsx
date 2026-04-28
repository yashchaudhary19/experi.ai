import React from 'react';
import { RecipeList } from '../components/recipes/RecipeList';

export const RecipesPage: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Quick Recipes</h1>
      <p className="text-gray-600 max-w-3xl mb-8">
        Discover quick and easy recipes to use your ingredients before they expire. All recipes take less than 10 minutes to prepare.
      </p>
      
      <RecipeList />
    </div>
  );
};