import { differenceInDays, differenceInHours, differenceInMinutes, format } from 'date-fns';

export const calculateTimeLeft = (expiryDate: Date): {
  days: number;
  hours: number;
  minutes: number;
  isExpired: boolean;
} => {
  const now = new Date();
  const isExpired = now > expiryDate;
  
  if (isExpired) {
    return { days: 0, hours: 0, minutes: 0, isExpired: true };
  }
  
  const days = differenceInDays(expiryDate, now);
  const hours = differenceInHours(expiryDate, now) % 24;
  const minutes = differenceInMinutes(expiryDate, now) % 60;
  
  return { days, hours, minutes, isExpired: false };
};

export const formatDate = (date: Date): string => {
  return format(date, 'MMM dd, yyyy');
};

export const formatDateTime = (date: Date): string => {
  return format(date, 'MMM dd, yyyy h:mm a');
};

export const getExpiryStatus = (expiryDate: Date): 'expired' | 'warning' | 'normal' => {
  const timeLeft = calculateTimeLeft(expiryDate);
  
  if (timeLeft.isExpired) {
    return 'expired';
  }
  
  if (timeLeft.days <= 2) {
    return 'warning';
  }
  
  return 'normal';
};