import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ShoppingCart, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleSignOut = () => {
    localStorage.removeItem('token');
    navigate('/auth');
  };

  return (
    <nav className="bg-white py-4 px-6 md:px-12 flex justify-between items-center sticky top-0 z-50 border-b border-gray-100">
      <div className="flex items-center gap-12">
        <Link to="/" className="text-brand font-bold text-xl flex items-center gap-2 hover:opacity-80 transition-opacity tracking-tight">
          <div className="w-8 h-8 bg-brand rounded-md flex items-center justify-center text-white">
            <ShoppingCart size={16} />
          </div>
          ExpiryTracker
        </Link>
        <div className="hidden md:flex items-center gap-8 text-slate-500 font-medium text-sm">
          <Link to="/" className="hover:text-slate-900 transition-colors">Dashboard</Link>
          <Link to="/inventory" className="hover:text-slate-900 transition-colors">Inventory</Link>
          <Link to="/scan" className="hover:text-slate-900 transition-colors">Scanner</Link>
          <Link to="/recipes" className="hover:text-slate-900 transition-colors">Recipes</Link>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        {token ? (
          <div className="flex items-center gap-4">
            <button 
              onClick={handleSignOut}
              className="p-2 text-slate-400 hover:text-slate-700 transition-colors rounded-full hover:bg-slate-50"
              title="Sign Out"
            >
              <LogOut size={20} />
            </button>
            <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200 cursor-pointer hover:bg-slate-200 transition-colors">
               <User size={18} />
            </div>
          </div>
        ) : (
          <button 
            onClick={() => navigate('/auth')}
            className="px-5 py-2 bg-brand text-white rounded-md font-medium hover:bg-brand-dark transition-colors text-sm"
          >
            Sign In
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
