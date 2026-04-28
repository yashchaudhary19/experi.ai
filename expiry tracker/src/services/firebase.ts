import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Product, Recipe, Notification } from '../types';

// Products
export const addProduct = async (product: Omit<Product, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, 'products'), {
    ...product,
    expiryDate: Timestamp.fromDate(new Date(product.expiryDate)),
    purchaseDate: Timestamp.fromDate(new Date(product.purchaseDate))
  });
  return docRef.id;
};

export const updateProduct = async (id: string, product: Partial<Product>): Promise<void> => {
  const productRef = doc(db, 'products', id);
  const updateData = { ...product };
  
  if (product.expiryDate) {
    updateData.expiryDate = Timestamp.fromDate(new Date(product.expiryDate));
  }
  if (product.purchaseDate) {
    updateData.purchaseDate = Timestamp.fromDate(new Date(product.purchaseDate));
  }
  
  await updateDoc(productRef, updateData);
};

export const deleteProduct = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, 'products', id));
};

export const getProducts = async (): Promise<Product[]> => {
  const q = query(collection(db, 'products'), orderBy('expiryDate'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    expiryDate: doc.data().expiryDate.toDate(),
    purchaseDate: doc.data().purchaseDate.toDate()
  })) as Product[];
};

// Recipes
export const addRecipe = async (recipe: Omit<Recipe, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, 'recipes'), recipe);
  return docRef.id;
};

export const getRecipes = async (productId?: string): Promise<Recipe[]> => {
  const recipesRef = collection(db, 'recipes');
  const q = productId 
    ? query(recipesRef, where('productId', '==', productId))
    : query(recipesRef);
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Recipe[];
};

// Notifications
export const addNotification = async (notification: Omit<Notification, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, 'notifications'), {
    ...notification,
    timestamp: Timestamp.fromDate(new Date(notification.timestamp))
  });
  return docRef.id;
};

export const markNotificationAsRead = async (id: string): Promise<void> => {
  const notificationRef = doc(db, 'notifications', id);
  await updateDoc(notificationRef, { read: true });
};

export const getNotifications = async (): Promise<Notification[]> => {
  const q = query(
    collection(db, 'notifications'), 
    orderBy('timestamp', 'desc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    timestamp: doc.data().timestamp.toDate()
  })) as Notification[];
};

export const deleteNotification = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, 'notifications', id));
};