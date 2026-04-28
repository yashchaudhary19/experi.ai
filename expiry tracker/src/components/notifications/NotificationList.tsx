import React from 'react';
import { useProducts } from '../../context/ProductContext';
import { formatDateTime } from '../../utils/dateUtils';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Bell, CheckCircle, AlertCircle, Info, Trash2 } from 'lucide-react';

export const NotificationList: React.FC = () => {
  const { notifications, markNotificationAsRead, resetNotifications } = useProducts();
  
  // Sort notifications by date (newest first)
  const sortedNotifications = [...notifications].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-amber-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };
  
  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all notifications?')) {
      resetNotifications();
    }
  };
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
        {notifications.length > 0 && (
          <Button 
            variant="outline" 
            size="sm" 
            icon={<Trash2 className="w-4 h-4" />}
            onClick={handleClearAll}
          >
            Clear All
          </Button>
        )}
      </div>
      
      {sortedNotifications.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex justify-center mb-4">
              <Bell className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">No notifications</h3>
            <p className="text-gray-500">
              You'll receive notifications here when your products are close to expiring.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sortedNotifications.map((notification) => (
            <Card 
              key={notification.id} 
              className={`transition-colors duration-200 border-l-4 ${
                notification.read 
                  ? 'border-l-gray-300 bg-white' 
                  : `border-l-${notification.type === 'success' ? 'green' : notification.type === 'warning' ? 'amber' : notification.type === 'error' ? 'red' : 'blue'}-500 bg-gray-50`
              }`}
            >
              <CardContent className="p-4">
                <div className="flex">
                  <div className="mr-4 mt-0.5">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <p className={`${notification.read ? 'text-gray-700' : 'text-gray-900 font-medium'}`}>
                        {notification.message}
                      </p>
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-gray-500 hover:text-gray-700 p-1 h-auto"
                          onClick={() => markNotificationAsRead(notification.id)}
                          aria-label="Mark as read"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatDateTime(notification.timestamp)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};