import { Product, Recipe, Notification } from '../types';

const PRODUCTS_KEY = 'expiry-tracker-products';
const RECIPES_KEY = 'expiry-tracker-recipes';
const NOTIFICATIONS_KEY = 'expiry-tracker-notifications';

// Product Storage
export const getProducts = (): Product[] => {
  const data = localStorage.getItem(PRODUCTS_KEY);
  if (!data) return [];
  
  const products = JSON.parse(data);
  return products.map((product: any) => ({
    ...product,
    expiryDate: new Date(product.expiryDate),
    purchaseDate: new Date(product.purchaseDate)
  }));
};

export const saveProducts = (products: Product[]): void => {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
};

export const addProduct = (product: Product): void => {
  const products = getProducts();
  saveProducts([...products, product]);
};

export const updateProduct = (updatedProduct: Product): void => {
  const products = getProducts();
  const index = products.findIndex(p => p.id === updatedProduct.id);
  
  if (index !== -1) {
    products[index] = updatedProduct;
    saveProducts(products);
  }
};

export const deleteProduct = (productId: string): void => {
  const products = getProducts();
  saveProducts(products.filter(p => p.id !== productId));
  
  // Also delete associated recipes
  const recipes = getRecipes();
  saveRecipes(recipes.filter(r => r.productId !== productId));
};

// Recipe Storage
export const getRecipes = (): Recipe[] => {
  const data = localStorage.getItem(RECIPES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRecipes = (recipes: Recipe[]): void => {
  localStorage.setItem(RECIPES_KEY, JSON.stringify(recipes));
};

export const addRecipe = (recipe: Recipe): void => {
  const recipes = getRecipes();
  saveRecipes([...recipes, recipe]);
};

// Notification Storage
export const getNotifications = (): Notification[] => {
  const data = localStorage.getItem(NOTIFICATIONS_KEY);
  if (!data) return [];
  
  const notifications = JSON.parse(data);
  return notifications.map((notification: any) => ({
    ...notification,
    timestamp: new Date(notification.timestamp)
  }));
};

export const saveNotifications = (notifications: Notification[]): void => {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
};

export const addNotification = (notification: Notification): void => {
  const notifications = getNotifications();
  saveNotifications([...notifications, notification]);
};

export const markNotificationAsRead = (notificationId: string): void => {
  const notifications = getNotifications();
  const index = notifications.findIndex(n => n.id === notificationId);
  
  if (index !== -1) {
    notifications[index].read = true;
    saveNotifications(notifications);
  }
};

// Carbon Footprint Calculation
export const calculateCarbonSavings = (products: Product[]): number => {
  // Average CO2 emissions per kg of food waste
  const CO2_PER_KG = 2.5;
  
  // Calculate based on products used before expiry
  const savedProducts = products.filter(product => {
    const expiryDate = new Date(product.expiryDate);
    const now = new Date();
    const purchaseDate = new Date(product.purchaseDate);
    
    // Product was used if it's either:
    // 1. Not expired yet, or
    // 2. Was used before expiry (we'll assume this if it was deleted before expiry)
    return expiryDate >= now || (expiryDate >= purchaseDate);
  });
  
  // Assume average weight of 0.5kg per product
  return savedProducts.length * 0.5 * CO2_PER_KG;
};