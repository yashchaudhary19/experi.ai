import React, { useState, useEffect } from 'react';
import { productAPI } from '../services/api';
import { Calendar, Tag, Trash2, ArrowRight, Plus, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Inventory = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getProducts();
      setProducts(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        setAuthRequired(true);
      }
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await productAPI.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const getExpiryStatus = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'Expired', color: 'bg-red-100 text-red-700' };
    if (diffDays === 0) return { label: 'Today', color: 'bg-orange-100 text-orange-700' };
    if (diffDays <= 2) return { label: 'Urgent', color: 'bg-yellow-100 text-yellow-700' };
    return { label: 'Safe', color: 'bg-emerald-100 text-emerald-700' };
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand"></div>
    </div>
  );

  if (authRequired) return (
    <div className="min-h-screen bg-blobs py-16 px-6 md:px-12 animate-fade-in">
      <div className="max-w-lg mx-auto text-center">
        <div className="glass-card rounded-[50px] p-16 shadow-2xl animate-slide-up">
          <div className="bg-emerald-50 w-24 h-24 rounded-full flex items-center justify-center text-brand mx-auto mb-8">
            <ShoppingCart size={40} />
          </div>
          <h3 className="text-3xl font-black text-slate-800 mb-3">Sign in to continue</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-10 text-lg font-medium">
            Sign in to manage your inventory and track your products.
          </p>
          <button 
            onClick={() => navigate('/auth')}
            className="px-10 py-4 bg-brand text-white rounded-2xl font-black shadow-xl hover:bg-brand-dark transition-all active:scale-95"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-blobs py-16 px-6 md:px-12 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-12 gap-6 animate-slide-up">
          <div>
            <h2 className="text-4xl font-black text-slate-800 tracking-tight">My Inventory</h2>
            <p className="text-slate-500 mt-2 text-lg font-medium">Manage and track your products before they expire.</p>
          </div>
          <button 
            onClick={() => navigate('/add-product')}
            className="btn-premium flex items-center gap-3 px-8 py-4 bg-brand text-white rounded-[20px] font-black shadow-lg shadow-emerald-200"
          >
            <Plus size={24} />
            Add Product
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, index) => {
            const status = getExpiryStatus(product.expiry_date);
            return (
              <div 
                key={product.id} 
                className="glass-card p-8 rounded-[40px] hover:border-brand/40 transition-all duration-500 group animate-slide-up hover:shadow-2xl"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex justify-between items-start mb-6">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${status.color}`}>
                    {status.label}
                  </span>
                  <button 
                    onClick={() => deleteProduct(product.id)}
                    className="text-slate-300 hover:text-red-500 transition-colors p-2 glass-card rounded-xl hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <h3 className="text-2xl font-black text-slate-800 mb-2 truncate group-hover:text-brand transition-colors">{product.name}</h3>
                <div className="flex flex-wrap gap-2 mb-8">
                  <span className="text-[10px] font-black bg-slate-50 text-slate-500 px-3 py-1 rounded-full uppercase tracking-widest">{product.brand || 'No Brand'}</span>
                  <span className="text-[10px] font-black bg-emerald-50 text-brand px-3 py-1 rounded-full uppercase tracking-widest">{product.category || 'Pantry'}</span>
                </div>
                
                <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-50">
                  <div className="flex items-center gap-3 text-slate-600 font-bold">
                    <Calendar size={20} className="text-brand" />
                    <span>{product.expiry_date}</span>
                  </div>
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300 group-hover:bg-brand group-hover:text-white transition-all duration-500">
                     <ArrowRight size={20} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {products.length === 0 && !loading && (
          <div className="glass-card rounded-[50px] border-2 border-dashed border-slate-200 py-32 text-center animate-slide-up">
            <div className="bg-emerald-50 w-24 h-24 rounded-full flex items-center justify-center text-brand mx-auto mb-8 animate-float">
               <ShoppingCart size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-3">Your pantry is empty</h3>
            <p className="text-slate-500 max-w-sm mx-auto mb-10 text-lg font-medium">Start adding products to see them track in real-time.</p>
            <button 
              onClick={() => navigate('/add-product')}
              className="px-10 py-4 bg-brand text-white rounded-2xl font-black shadow-xl hover:bg-brand-dark transition-all"
            >
              Add Your First Item
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;
