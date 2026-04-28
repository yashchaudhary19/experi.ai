import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useProducts } from '../../context/ProductContext';
import { Bell, Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';

export const Header: React.FC = () => {
  const location = useLocation();
  const { isMenuOpen, toggleMenu, closeMenu } = useApp();
  const { notifications } = useProducts();
  
  const unreadNotifications = notifications.filter(n => !n.read).length;
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="sticky top-0 z-10 bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2" onClick={closeMenu}>
            <span className="text-green-600 text-2xl font-bold">ExpiryTracker</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex items-center space-x-6">
              <Link 
                to="/" 
                className={`text-sm font-medium ${isActive('/') ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
              >
                Dashboard
              </Link>
              <Link 
                to="/add" 
                className={`text-sm font-medium ${isActive('/add') ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
              >
                Add Product
              </Link>
              <Link 
                to="/recipes" 
                className={`text-sm font-medium ${isActive('/recipes') ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
              >
                Recipes
              </Link>
              <Link 
                to="/carbon" 
                className={`text-sm font-medium ${isActive('/carbon') ? 'text-green-600' : 'text-gray-600 hover:text-green-600'}`}
              >
                Carbon Savings
              </Link>
            </nav>
            
            <Link to="/notifications" className="relative">
              <Bell className="w-5 h-5 text-gray-600" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Link>
          </div>
          
          <div className="md:hidden flex items-center">
            <Link to="/notifications" className="relative mr-4">
              <Bell className="w-5 h-5 text-gray-600" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Link>
            
            <Button
              variant="ghost"
              onClick={toggleMenu}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              className="p-1"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden py-4 px-4 bg-white border-t border-gray-100">
          <nav className="flex flex-col space-y-4">
            <Link 
              to="/" 
              className={`text-sm font-medium ${isActive('/') ? 'text-green-600' : 'text-gray-600'}`}
              onClick={closeMenu}
            >
              Dashboard
            </Link>
            <Link 
              to="/add" 
              className={`text-sm font-medium ${isActive('/add') ? 'text-green-600' : 'text-gray-600'}`}
              onClick={closeMenu}
            >
              Add Product
            </Link>
            <Link 
              to="/recipes" 
              className={`text-sm font-medium ${isActive('/recipes') ? 'text-green-600' : 'text-gray-600'}`}
              onClick={closeMenu}
            >
              Recipes
            </Link>
            <Link 
              to="/carbon" 
              className={`text-sm font-medium ${isActive('/carbon') ? 'text-green-600' : 'text-gray-600'}`}
              onClick={closeMenu}
            >
              Carbon Savings
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};