import React, { useState, useEffect } from 'react';
import { Camera, Plus, RefreshCw, ShoppingCart, AlertTriangle, Calendar, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { productAPI, reminderAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, expiringSoon: 0 });
  const [loading, setLoading] = useState(true);
  const [recentProducts, setRecentProducts] = useState([]);
  const [authRequired, setAuthRequired] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [productsRes, expiringRes] = await Promise.all([
        productAPI.getProducts(),
        reminderAPI.getExpiringSoon()
      ]);
      
      setStats({
        total: productsRes.data.length,
        expiringSoon: expiringRes.data.length
      });
      
      // Get last 3 added products
      const sorted = [...productsRes.data].sort((a, b) => b.id - a.id).slice(0, 3);
      setRecentProducts(sorted);
    } catch (err) {
      if (err.response?.status === 401) {
        setAuthRequired(true);
      }
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/30">
      {/* Hero Banner - Green Top Half */}
      <section className="py-24 px-6 md:px-12 bg-brand relative overflow-hidden rounded-b-[40px] shadow-sm mb-12">
        {/* Subtle pattern dots/accent instead of heavy blur */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        <div className="max-w-7xl mx-auto flex flex-col gap-6 relative z-10 animate-slide-up">
          <h1 className="text-5xl md:text-7xl font-bold max-w-3xl leading-[1.1] tracking-tight text-white">
            Track Food Expiry, <span className="text-emerald-100">Save the Planet.</span>
          </h1>
          <p className="text-emerald-50 max-w-xl text-xl leading-relaxed">
            The smartest way to manage your pantry. Reduce waste, save money, and get inspired by AI-powered recipes.
          </p>
          
          <div className="flex flex-wrap gap-4 mt-6">
            <button 
              onClick={() => navigate('/scan')}
              className="bg-white text-brand px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 hover:bg-emerald-50 transition-all hover:shadow-lg active:scale-[0.98]"
            >
              <Camera size={24} />
              Scan Product
            </button>
            <button 
              onClick={() => navigate('/inventory')}
              className="bg-brand-dark/30 border border-white/20 text-white px-8 py-4 rounded-xl font-medium text-lg flex items-center gap-3 hover:bg-brand-dark/50 transition-all active:scale-[0.98]"
            >
              <ShoppingCart size={24} />
              My Inventory
            </button>
          </div>
        </div>
      </section>

      {/* Stats Quick View */}
      {authRequired ? (
        <section className="max-w-lg mx-auto w-full py-12 px-6 animate-slide-up [animation-delay:200ms] opacity-0 [animation-fill-mode:forwards] -mt-16 relative z-20">
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center text-slate-500 mx-auto mb-6">
              <ShoppingCart size={32} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Sign in to get started</h3>
            <p className="text-slate-500 mb-8 text-base">
              Sign in to track your food expiry dates and reduce waste.
            </p>
            <button 
              onClick={() => navigate('/auth')}
              className="px-8 py-3 bg-brand text-white rounded-lg font-medium hover:bg-brand-dark transition-colors w-full"
            >
              Sign In
            </button>
          </div>
        </section>
      ) : (
      <section className="max-w-7xl mx-auto w-full px-6 md:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up [animation-delay:200ms] opacity-0 [animation-fill-mode:forwards] -mt-24 relative z-20">
        <div className="bg-white border border-gray-100 p-6 rounded-2xl flex items-center gap-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="p-4 bg-slate-50 text-slate-600 rounded-xl border border-slate-100">
            <ShoppingCart size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Total Items</p>
            <h4 className="text-3xl font-bold text-slate-800">{loading ? '...' : stats.total}</h4>
          </div>
        </div>
        
        <div className="bg-white border border-gray-100 p-6 rounded-2xl flex items-center gap-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="p-4 bg-orange-50 text-orange-600 rounded-xl border border-orange-100">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Expiring Soon</p>
            <h4 className="text-3xl font-bold text-slate-800">{loading ? '...' : stats.expiringSoon}</h4>
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-2xl flex items-center gap-5 hidden lg:flex shadow-sm hover:shadow-md transition-shadow">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 mb-1">Impact Level</p>
            <h4 className="text-3xl font-bold text-slate-800">Eco-King</h4>
          </div>
        </div>
      </section>
      )}

      {!authRequired && (
      /* Product List Section */
      <section className="max-w-7xl mx-auto w-full py-20 px-6 md:px-12 animate-slide-up [animation-delay:400ms] opacity-0 [animation-fill-mode:forwards]">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8 gap-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Recent Activity</h2>
            <p className="text-slate-500 mt-1 text-base">Quickly manage your latest pantry additions.</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={fetchDashboardData}
              className="p-3 bg-white border border-gray-200 rounded-xl text-slate-400 hover:text-slate-900 transition-colors group shadow-sm hover:shadow-md"
              title="Refresh Data"
            >
              <RefreshCw size={20} className={loading ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-500"} />
            </button>
            <button 
              onClick={() => navigate('/add-product')}
              className="flex items-center gap-2 px-6 py-3 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-all hover:shadow-md active:scale-[0.98] text-sm"
            >
              <Plus size={20} />
              Manual Entry
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-32">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 border-4 border-brand/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        ) : recentProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProducts.map((product) => (
              <div 
                key={product.id} 
                className="bg-white border border-gray-100 p-6 rounded-2xl hover:border-brand/40 transition-all duration-300 cursor-pointer group shadow-sm hover:shadow-md hover:-translate-y-1" 
                onClick={() => navigate('/inventory')}
              >
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-brand text-xl font-bold group-hover:bg-brand group-hover:text-white transition-colors">
                    {product.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-base line-clamp-1">{product.name}</h4>
                    <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-2 py-1 rounded-md uppercase tracking-wider">{product.category || 'Pantry'}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                   <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                     <Calendar size={16} />
                     {product.expiry_date}
                   </div>
                   <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 group-hover:bg-brand group-hover:text-white transition-colors">
                      <Plus size={16} />
                   </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State Card */
          <div className="bg-white rounded-3xl border border-dashed border-gray-300 py-20 flex flex-col items-center text-center shadow-sm">
            <div className="bg-emerald-50 w-20 h-20 flex items-center justify-center rounded-2xl text-brand mb-6 transition-transform hover:scale-105">
              <ShoppingCart size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Your pantry is empty</h3>
            <p className="text-slate-500 max-w-sm mb-8 text-base">
              Start tracking your food expiry dates to reduce waste and save money.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-2">
              <button 
                onClick={() => navigate('/inventory')}
                className="flex items-center justify-center gap-2 px-8 py-3 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-all hover:shadow-md active:scale-[0.98]"
              >
                <Plus size={20} />
                Add Manually
              </button>
              <button 
                onClick={() => navigate('/scan')}
                className="flex items-center justify-center gap-2 px-8 py-3 border border-gray-200 rounded-xl font-medium text-slate-700 hover:bg-gray-50 transition-all hover:border-gray-300 active:scale-[0.98]"
              >
                <Camera size={20} />
                Scan Packaging
              </button>
            </div>
          </div>
        )}
      </section>
      )}
    </div>
  );
};

export default Dashboard;
