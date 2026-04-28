import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import { ChevronLeft, Save, Loader2, AlertCircle, Calendar, Tag, Package, Hash } from 'lucide-react';

const AddProduct = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        brand: '',
        barcode: '',
        expiry_date: '',
        category: 'Pantry',
        quantity: 1
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const normalizeDate = (dateStr) => {
        if (!dateStr) return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
        
        const ddmmyyyy = dateStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
        if (ddmmyyyy) {
            return `${ddmmyyyy[3]}-${ddmmyyyy[2].padStart(2, '0')}-${ddmmyyyy[1].padStart(2, '0')}`;
        }
        
        const ddmmyy = dateStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})$/);
        if (ddmmyy) {
            const year = parseInt(ddmmyy[3]) < 50 ? `20${ddmmyy[3]}` : `19${ddmmyy[3]}`;
            return `${year}-${ddmmyy[2].padStart(2, '0')}-${ddmmyy[1].padStart(2, '0')}`;
        }
        
        return dateStr;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const normalizedDate = normalizeDate(formData.expiry_date);
        
        try {
            await productAPI.addProduct({
                ...formData,
                expiry_date: normalizedDate
            });
            navigate('/inventory');
        } catch (err) {
            console.error("Save Error:", err);
            const detail = err.response?.data?.detail;
            if (Array.isArray(detail)) {
                setError(detail.map(d => `${d.loc[1]}: ${d.msg}`).join(", "));
            } else {
                setError(detail || "Failed to save product. Please check the information.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-blobs py-16 px-6 animate-fade-in">
            <div className="max-w-3xl mx-auto">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-400 hover:text-brand transition-all mb-10 group font-bold tracking-tight"
                >
                    <ChevronLeft size={22} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Pantry
                </button>

                <div className="glass-card rounded-[50px] overflow-hidden animate-slide-up shadow-2xl border-white/40">
                    <div className="bg-brand-dark p-12 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-20 -mt-20 blur-3xl animate-float"></div>
                        <div className="relative z-10">
                            <h2 className="text-4xl font-black tracking-tight">Add Manually</h2>
                            <p className="text-emerald-100 opacity-80 mt-3 text-lg font-medium">Add fresh items to your digital inventory.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-12 space-y-10">
                        {error && (
                            <div className="p-5 bg-red-50 border border-red-100 text-red-600 rounded-3xl flex items-start gap-4 animate-shake">
                                <AlertCircle size={24} className="shrink-0 mt-0.5" />
                                <p className="text-sm font-bold leading-relaxed">{error}</p>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-10">
                            <div className="space-y-3">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                                    <Package size={16} className="text-brand" /> Product Name
                                </label>
                                <input 
                                    required
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Fresh Almond Milk"
                                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-brand outline-none transition-all font-bold text-slate-800 text-lg shadow-inner"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-3">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                                        <Calendar size={16} className="text-brand" /> Expiry Date
                                    </label>
                                    <input 
                                        required
                                        name="expiry_date"
                                        type="date"
                                        value={formData.expiry_date}
                                        onChange={handleChange}
                                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-brand outline-none transition-all font-black text-brand text-lg shadow-inner"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                                        <Tag size={16} className="text-brand" /> Category
                                    </label>
                                    <select 
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-brand outline-none transition-all font-bold text-slate-700 text-lg shadow-inner appearance-none cursor-pointer"
                                    >
                                        <option>Pantry</option>
                                        <option>Fridge</option>
                                        <option>Freezer</option>
                                        <option>Veggies</option>
                                        <option>Dairy</option>
                                        <option>Meat</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-3">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                                        <Hash size={16} className="text-brand" /> Barcode (Ref)
                                    </label>
                                    <input 
                                        name="barcode"
                                        value={formData.barcode}
                                        onChange={handleChange}
                                        placeholder="Scan or enter ID"
                                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-brand outline-none transition-all font-mono font-bold text-slate-500 shadow-inner"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 px-1">
                                        <Package size={16} className="text-brand" /> Brand
                                    </label>
                                    <input 
                                        name="brand"
                                        value={formData.brand}
                                        onChange={handleChange}
                                        placeholder="e.g. Nestlé"
                                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-brand outline-none transition-all font-bold text-slate-800 shadow-inner"
                                    />
                                </div>
                            </div>
                        </div>

                        <button 
                            type="submit"
                            disabled={loading}
                            className="btn-premium w-full py-6 bg-brand text-white rounded-[28px] font-black text-xl shadow-2xl shadow-emerald-200 disabled:opacity-50 flex items-center justify-center gap-4 mt-6"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <Save size={26} />}
                            {loading ? 'Adding to Pantry...' : 'Save Product'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddProduct;
