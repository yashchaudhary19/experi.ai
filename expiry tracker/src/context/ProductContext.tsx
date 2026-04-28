import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product, Recipe, Notification } from '../types';
import { getProducts, saveProducts, addProduct as addProductToStorage, deleteProduct as deleteProductFromStorage, updateProduct as updateProductInStorage, getRecipes, saveRecipes, getNotifications, saveNotifications } from '../utils/storage';
import { calculateCarbonSavings } from '../utils/storage';
import { checkForExpiryNotifications, requestNotificationPermission } from '../utils/notifications';
import { v4 as uuidv4 } from 'uuid';

interface ProductContextType {
  products: Product[];
  recipes: Recipe[];
  notifications: Notification[];
  addProduct: (product: Omit<Product, 'id' | 'notified'>) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  getRecipesForProduct: (productId: string) => Recipe[];
  addRecipe: (recipe: Omit<Recipe, 'id'>) => void;
  markNotificationAsRead: (notificationId: string) => void;
  carbonSaved: number;
  resetNotifications: () => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [carbonSaved, setCarbonSaved] = useState<number>(0);

  // Load initial data
  useEffect(() => {
    // Load products from storage
    const storedProducts = getProducts();
    setProducts(storedProducts);
    
    // Load recipes from storage
    const storedRecipes = getRecipes();
    setRecipes(storedRecipes);
    
    // Load notifications
    setNotifications(getNotifications());
    
    // Request notification permissions
    requestNotificationPermission();
    
    // Check for expiry notifications immediately and then every minute
    checkForExpiryNotifications();
    const notificationInterval = setInterval(checkForExpiryNotifications, 60000);
    
    // Calculate carbon savings
    setCarbonSaved(calculateCarbonSavings(storedProducts));
    
    return () => {
      clearInterval(notificationInterval);
    };
  }, []);

  // Update carbon savings whenever products change
  useEffect(() => {
    setCarbonSaved(calculateCarbonSavings(products));
  }, [products]);

  // Add a new product
  const addProduct = (productData: Omit<Product, 'id' | 'notified'>) => {
    const newProduct: Product = {
      ...productData,
      id: uuidv4(),
      notified: {
        twoDays: false,
        oneDay: false,
        oneHour: false
      }
    };
    
    setProducts(prev => [...prev, newProduct]);
    addProductToStorage(newProduct);
  };

  // Update an existing product
  const updateProduct = (updatedProduct: Product) => {
    setProducts(prev => 
      prev.map(product => 
        product.id === updatedProduct.id ? updatedProduct : product
      )
    );
    updateProductInStorage(updatedProduct);
  };

  // Delete a product
  const deleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(product => product.id !== productId));
    setRecipes(prev => prev.filter(recipe => recipe.productId !== productId));
    deleteProductFromStorage(productId);
  };

  // Get recipes for a specific product
  const getRecipesForProduct = (productId: string) => {
    return recipes.filter(recipe => recipe.productId === productId);
  };

  // Add a new recipe
  const addRecipe = (recipeData: Omit<Recipe, 'id'>) => {
    const newRecipe: Recipe = {
      ...recipeData,
      id: uuidv4()
    };
    
    setRecipes(prev => [...prev, newRecipe]);
    saveRecipes([...recipes, newRecipe]);
  };

  // Mark notification as read
  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true } 
          : notification
      )
    );
    
    saveNotifications(
      notifications.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true } 
          : notification
      )
    );
  };

  // Reset all notifications
  const resetNotifications = () => {
    setNotifications([]);
    saveNotifications([]);
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        recipes,
        notifications,
        addProduct,
        updateProduct,
        deleteProduct,
        getRecipesForProduct,
        addRecipe,
        markNotificationAsRead,
        carbonSaved,
        resetNotifications
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

// Custom hook to use the product context
export const useProducts = () => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};