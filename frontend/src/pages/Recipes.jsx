import React, { useState, useEffect } from 'react';
import { recipeAPI, productAPI } from '../services/api';
import { Sparkles, Utensils, Info, Loader2, AlertTriangle, Clock, ChefHat, X, ArrowRight, ExternalLink, Leaf, Package, FlaskConical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Recipes = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFetchingRecipes, setIsFetchingRecipes] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Fetch both recommendations and full inventory
      const [recRes, invRes] = await Promise.all([
        recipeAPI.getRecommendations(),
        productAPI.getProducts()
      ]);
      
      setData(recRes.data);
      setInventory(invRes.data);
      
      if (recRes.data?.ingredient) {
        setSelectedItem(recRes.data.ingredient);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setAuthRequired(true);
      }
      console.error('Failed to initialize recipes page', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectItem = async (productName) => {
    if (selectedItem === productName) return;
    
    setSelectedItem(productName);
    setIsFetchingRecipes(true);
    try {
      const response = await recipeAPI.getManualRecipe(productName);
      const suggestion = response.data.recipe_suggestion;
      
      // Calculate actual days left from product's expiry_date
      const product = inventory.find(p => p.name === productName);
      let daysLeft = 3; // Default to normal
      if (product?.expiry_date) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const expiry = new Date(product.expiry_date);
        expiry.setHours(0, 0, 0, 0);
        daysLeft = Math.max(0, Math.round((expiry - today) / (1000 * 60 * 60 * 24)));
      }

      setData({
        ingredient: productName,
        days_left: daysLeft,
        ai_recommendation: suggestion
      });
    } catch (err) {
      console.error('Failed to fetch recipes for selection', err);
    } finally {
      setIsFetchingRecipes(false);
    }
  };

  const getUrgencyStyles = (days) => {
    if (days <= 1) return {
      container: "border-red-200 bg-red-50/30 shadow-red-100/20",
      accent: "bg-red-600",
      text: "text-red-700",
      pill: "bg-red-600",
      icon: <AlertTriangle className="text-white" size={24} />,
      label: "Critical Alert"
    };
    if (days === 2) return {
      container: "border-amber-200 bg-amber-50/30 shadow-amber-100/20",
      accent: "bg-amber-500",
      text: "text-amber-700",
      pill: "bg-amber-600",
      icon: <Clock className="text-white" size={24} />,
      label: "Needs Action"
    };
    return {
      container: "border-emerald-200 bg-emerald-50/30 shadow-emerald-100/20",
      accent: "bg-emerald-500",
      text: "text-emerald-700",
      pill: "bg-emerald-600",
      icon: <ChefHat className="text-white" size={24} />,
      label: "Chef Choice"
    };
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[70vh] gap-6">
      <div className="relative">
        <Loader2 size={64} className="animate-spin text-brand opacity-20" />
        <Utensils size={32} className="absolute inset-0 m-auto text-brand animate-pulse" />
      </div>
      <p className="text-slate-400 font-bold tracking-widest uppercase text-xs animate-pulse">Consulting the AI Kitchen Cabinet...</p>
    </div>
  );

  if (authRequired) return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md glass-card rounded-[60px] p-20 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand/10 rounded-full blur-3xl" />
        <div className="bg-brand/10 w-28 h-28 rounded-full flex items-center justify-center text-brand mx-auto mb-10 shadow-inner">
          <Utensils size={48} />
        </div>
        <h3 className="text-4xl font-black text-slate-800 mb-4 tracking-tight">Login Required</h3>
        <p className="text-slate-500 mb-12 text-xl font-medium leading-relaxed">
          Sign in to unlock professional-grade recipes tailored to your inventory.
        </p>
        <button 
          onClick={() => navigate('/auth')}
          className="w-full py-5 bg-brand text-white rounded-3xl font-black shadow-2xl shadow-emerald-200 hover:bg-brand-dark transition-all active:scale-95 text-lg"
        >
          Enter the Kitchen
        </button>
      </motion.div>
    </div>
  );

  const displayData = data?.ingredient ? { ...data, ...data.ai_recommendation } : null;
  const urgency = displayData ? getUrgencyStyles(data.days_left || 1) : null;

  return (
    <div className="max-w-7xl mx-auto py-16 px-8 min-h-screen">
      {/* Header & Inventory Selection Bar */}
      <div className="mb-20 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b-2 border-slate-50 pb-12">
          <div>
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center gap-4 mb-4"
            >
              <div className="p-4 bg-brand text-white rounded-[28px] shadow-2xl shadow-emerald-200">
                <ChefHat size={36} />
              </div>
              <h4 className="text-sm font-black text-brand uppercase tracking-[0.3em]">Precision Kitchen Assistant</h4>
            </motion.div>
            <h2 className="text-6xl font-black text-slate-800 tracking-tight leading-none">
              Recipe <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Workshop</span>
            </h2>
          </div>
          
          <div className="flex items-center gap-6 text-slate-400">
            <div className="text-right">
              <p className="text-xs font-black uppercase tracking-widest opacity-60">Your Inventory</p>
              <p className="text-2xl font-black text-slate-800">{inventory.length} Items</p>
            </div>
            <div className="w-px h-12 bg-slate-100" />
            <Package size={32} className="text-brand opacity-20" />
          </div>
        </div>

        {/* Interactive Inventory Bar */}
        <div className="relative">
          <div className="flex items-center gap-4 mb-6">
            <FlaskConical size={20} className="text-brand" />
            <h5 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Select an ingredient to cook with:</h5>
          </div>
          <div className="flex overflow-x-auto gap-4 pb-6 scrollbar-hide no-scrollbar -mx-2 px-2">
            {inventory.map((item) => (
              <motion.button
                key={item.id}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSelectItem(item.name)}
                className={`flex-shrink-0 px-8 py-4 rounded-[25px] font-black text-lg transition-all duration-300 border-2 ${
                  selectedItem === item.name 
                    ? "bg-brand text-white border-brand shadow-xl shadow-emerald-200 ring-4 ring-emerald-50" 
                    : "bg-white text-slate-600 border-slate-100 hover:border-brand/30 shadow-sm"
                }`}
              >
                {item.name}
              </motion.button>
            ))}
            {inventory.length === 0 && (
              <div className="py-4 px-8 bg-slate-50 rounded-3xl text-slate-400 font-bold italic">
                No items in inventory to select.
              </div>
            )}
          </div>
          {/* Subtle gradient fades for scrolling */}
          <div className="absolute right-0 top-12 bottom-0 w-20 bg-gradient-to-l from-white to-transparent pointer-events-none" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {displayData ? (
          <motion.div 
            key={displayData.ingredient}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className={`grid grid-cols-1 lg:grid-cols-12 gap-10 ${isFetchingRecipes ? 'opacity-50 grayscale pointer-events-none transition-all duration-500' : ''}`}
          >
            {/* Left Column: AI Personal Assistant Message */}
            <div className="lg:col-span-4 space-y-8">
              <div className={`glass-card p-10 rounded-[50px] border-2 ${urgency.container} relative overflow-hidden shadow-2xl`}>
                <div className={`absolute top-0 left-0 w-3 h-full ${urgency.accent}`} />
                
                <div className="flex items-center gap-5 mb-10">
                  <div className={`w-16 h-16 rounded-[22px] ${urgency.pill} shadow-xl flex items-center justify-center shrink-0`}>
                    {urgency.icon}
                  </div>
                  <div>
                    <h5 className={`text-xs font-black uppercase tracking-[0.2em] ${urgency.text} mb-1 opacity-70`}>{urgency.label}</h5>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight">{displayData.ingredient}</h3>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-white/60 p-8 rounded-[35px] border border-white shadow-sm">
                    <h4 className="text-lg font-black text-slate-800 mb-3 flex items-center gap-2">
                       <Sparkles size={20} className="text-brand" />
                       Chef's Instructions
                    </h4>
                    <p className="text-slate-600 font-bold leading-relaxed text-lg">
                      {displayData.alert_message}
                    </p>
                  </div>

                  <div className="px-4">
                    <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Master's Insight</h5>
                    <p className="text-slate-500 font-semibold italic text-lg leading-relaxed border-l-4 border-slate-100 pl-6">
                      "{displayData.chef_insight}"
                    </p>
                  </div>

                  <div className={`p-8 rounded-[35px] ${urgency.container} border-2 border-dashed`}>
                    <div className="flex items-center gap-3 mb-3">
                      <Leaf className={urgency.text} size={20} />
                      <h5 className={`font-black uppercase tracking-widest text-sm ${urgency.text}`}>Sustainability Pro-Tip</h5>
                    </div>
                    <p className="text-slate-600 font-bold leading-relaxed">
                      {displayData.sustainability_tip}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Recipe Cards Grid */}
            <div className="lg:col-span-8">
              <div className="flex items-center justify-between mb-8 px-2">
                <div className="flex items-center gap-3">
                   <h3 className="text-2xl font-black text-slate-800 tracking-tight">Rapid Recommendations</h3>
                   {isFetchingRecipes && <Loader2 size={24} className="animate-spin text-brand" />}
                </div>
                <div className="flex items-center gap-2 text-slate-400 font-bold text-sm uppercase tracking-widest">
                  <Clock size={16} />
                  Under 15 Minutes
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {displayData.recipes?.map((recipe, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="group"
                  >
                    <div className="bg-white p-10 rounded-[45px] border-2 border-slate-50 shadow-xl hover:shadow-2xl hover:border-brand/20 transition-all duration-500 relative overflow-hidden h-full flex flex-col">
                      <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      <div className="mb-6 flex justify-between items-start">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-brand group-hover:text-white transition-all transform group-hover:rotate-12">
                          <Utensils size={24} />
                        </div>
                        <div className="px-4 py-1.5 bg-slate-50 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:bg-emerald-50 group-hover:text-brand transition-colors">
                           Beginner Friendly
                        </div>
                      </div>

                      <h5 className="text-2xl font-black text-slate-800 mb-3 group-hover:text-brand transition-colors leading-tight">
                        {recipe.title}
                      </h5>
                      <p className="text-slate-500 font-bold leading-relaxed mb-6">
                        {recipe.description}
                      </p>

                      <div className="mt-auto pt-6 border-t border-slate-50">
                        <h6 className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-4">Required Ingredients</h6>
                        <div className="flex flex-wrap gap-2">
                          {recipe.ingredients?.map((ing, i) => (
                            <span key={i} className="px-3 py-1.5 bg-slate-50 text-slate-500 rounded-lg text-xs font-black shadow-sm group-hover:bg-white group-hover:border group-hover:border-slate-100 transition-all">
                              {ing}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card rounded-[80px] py-48 px-12 text-center border-4 border-dashed border-slate-50 shadow-inner max-w-4xl mx-auto"
          >
            <div className="bg-slate-50 w-48 h-48 rounded-full flex items-center justify-center text-slate-200 mx-auto mb-12 shadow-inner ring-[20px] ring-slate-50/50">
              <Utensils size={96} />
            </div>
            <h3 className="text-6xl font-black text-slate-800 tracking-tighter mb-6">Pantry in Harmony</h3>
            <p className="text-slate-500 max-w-2xl mx-auto text-2xl font-semibold leading-relaxed">
              Your digital inventory is perfectly optimized. Select an ingredient from the bar above to start your culinary experiment.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Recipes;
