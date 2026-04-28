import { v4 as uuidv4 } from 'uuid';
import { NotificationType, Product } from '../types';
import { calculateTimeLeft } from './dateUtils';
import { addNotification, getProducts, updateProduct } from './storage';

// Check for products that need notifications
export const checkForExpiryNotifications = (): void => {
  const products = getProducts();
  
  products.forEach(product => {
    const { days, hours, isExpired } = calculateTimeLeft(product.expiryDate);
    
    if (isExpired) return;
    
    // Two days notification
    if (days === 2 && !product.notified.twoDays) {
      createExpiryNotification(product, 'warning', `${product.name} will expire in 2 days. Consider using it soon!`);
      
      // Update product notification status
      const updatedProduct = {
        ...product,
        notified: { ...product.notified, twoDays: true }
      };
      updateProduct(updatedProduct);
    }
    
    // One day notification
    if (days === 1 && !product.notified.oneDay) {
      createExpiryNotification(product, 'warning', `${product.name} will expire tomorrow. Time to use it!`);
      
      // Update product notification status
      const updatedProduct = {
        ...product,
        notified: { ...product.notified, oneDay: true }
      };
      updateProduct(updatedProduct);
    }
    
    // One hour notification
    if (days === 0 && hours === 1 && !product.notified.oneHour) {
      createExpiryNotification(product, 'error', `${product.name} will expire in 1 hour! Use it now to avoid waste.`);
      
      // Update product notification status
      const updatedProduct = {
        ...product,
        notified: { ...product.notified, oneHour: true }
      };
      updateProduct(updatedProduct);
    }
  });
};

// Create a notification for product expiry
const createExpiryNotification = (product: Product, type: NotificationType, message: string): void => {
  const notification = {
    id: uuidv4(),
    type,
    message,
    timestamp: new Date(),
    read: false
  };
  
  addNotification(notification);
  
  // Display browser notification if supported
  if ('Notification' in window) {
    if (Notification.permission === 'granted') {
      new Notification('Expiry Tracker', {
        body: message,
        icon: '/logo.png'
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }
};

// Request permission for browser notifications
export const requestNotificationPermission = (): void => {
  if ('Notification' in window && Notification.permission !== 'granted') {
    Notification.requestPermission();
  }
};