export interface Product {
  id: string;
  name: string;
  category: 'packaged' | 'vegetable' | 'fruit' | 'other';
  expiryDate: Date;
  purchaseDate: Date;
  notified: {
    twoDays: boolean;
    oneDay: boolean;
    oneHour: boolean;
  };
  imageUrl?: string;
}

export interface Recipe {
  id: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime: number; // in minutes
  productId: string;
}

export type NotificationType = 'success' | 'warning' | 'error' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  timestamp: Date;
  read: boolean;
}