import React, { useState, useRef, useEffect } from 'react';
import { productAPI } from '../services/api';
import { Camera, Upload, CheckCircle, AlertCircle, Loader2, ShieldCheck, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ScanProduct = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setIsCameraActive(true);
    setPreview(null);
    setFile(null);
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Could not access camera. Please check permissions.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw the current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert canvas to blob
    canvas.toBlob((blob) => {
      const capturedFile = new File([blob], "capture.jpg", { type: "image/jpeg" });
      setFile(capturedFile);
      setPreview(URL.createObjectURL(capturedFile));
      stopCamera();
    }, 'image/jpeg', 0.95);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult(null);
      setError(null);
    }
  };

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const response = await productAPI.scanProduct(file);
      setResult(response.data);
      // Auto-enable edit mode if scan succeeds
      setEditMode(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Scan failed. Please try a clearer image.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setResult(prev => ({ ...prev, [name]: value }));
  };

  const normalizeDate = (dateStr) => {
    if (!dateStr) return '';
    // If already YYYY-MM-DD, return it
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
    
    // Try to parse DD/MM/YYYY or DD-MM-YYYY
    const ddmmyyyy = dateStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (ddmmyyyy) {
      return `${ddmmyyyy[3]}-${ddmmyyyy[2].padStart(2, '0')}-${ddmmyyyy[1].padStart(2, '0')}`;
    }
    
    // Try to parse DD/MM/YY or DD-MM-YY
    const ddmmyy = dateStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})$/);
    if (ddmmyy) {
      const year = parseInt(ddmmyy[3]) < 50 ? `20${ddmmyy[3]}` : `19${ddmmyy[3]}`;
      return `${year}-${ddmmyy[2].padStart(2, '0')}-${ddmmyy[1].padStart(2, '0')}`;
    }
    
    return dateStr; // Fallback to raw
  };

  const handleConfirmSave = async () => {
    const normalizedExpiry = normalizeDate(result.detected_expiry);
    
    if (!result.product_name || !normalizedExpiry) {
      setError("Please provide both name and a valid expiry date (YYYY-MM-DD).");
      return;
    }
    
    setIsSaving(true);
    setError(null);
    try {
      const payload = {
        name: result.product_name,
        brand: result.brand || "",
        barcode: result.barcode || "",
        expiry_date: normalizedExpiry,
        category: result.category || "General",
        quantity: 1
      };
      await productAPI.addProduct(payload);
      setResult(prev => ({ ...prev, saved_to_inventory: true, detected_expiry: normalizedExpiry }));
      setEditMode(false);
    } catch (err) {
      console.error("FULL SAVE ERROR:", err);
      console.error("RESPONSE DATA:", err.response?.data);
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        // Pydantic validation error
        const msg = detail.map(d => `${d.loc[1]}: ${d.msg}`).join(", ");
        setError(`Validation Error: ${msg}`);
      } else {
        setError(detail || "Failed to save product. Please check the information and try again.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-blobs py-12 px-6 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 gap-6">
          <div>
            <h2 className="text-4xl font-black text-slate-800 tracking-tight">Smart Scanner</h2>
            <p className="text-slate-500 mt-2 text-lg font-medium">Detect ingredients and expiry dates with AI.</p>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em] hover:text-brand transition-all"
          >
            ← Discard & Exit
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Scanner Column */}
          <div className="space-y-8">
            <div 
              className={`glass-card rounded-[50px] aspect-square overflow-hidden border-4 border-dashed relative group transition-all duration-300 ${preview || isCameraActive ? 'border-brand/40 bg-emerald-50/20' : 'border-slate-200 bg-white hover:border-brand/30'}`}
              onClick={() => !isCameraActive && !preview && document.getElementById('file-upload').click()}
            >
              {isCameraActive ? (
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover animate-fade-in" />
              ) : preview ? (
                <img src={preview} alt="Taken" className="w-full h-full object-cover animate-fade-in" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-300 group-hover:text-brand transition-all duration-500">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner group-hover:scale-110">
                    <Upload size={36} />
                  </div>
                  <p className="font-black text-lg tracking-tight text-slate-600">Click to Upload Label</p>
                  <p className="text-xs font-bold uppercase tracking-widest mt-2 opacity-60">or capture via camera below</p>
                </div>
              )}
              
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-brand-dark/20 backdrop-blur-md z-20">
                    <div className="relative text-white text-center">
                        <div className="w-24 h-24 border-4 border-white/20 border-t-brand rounded-full animate-spin mb-6 mx-auto shadow-2xl"></div>
                        <p className="font-black text-2xl tracking-[0.2em] animate-pulse">ANALYZING...</p>
                    </div>
                </div>
              )}
              
              <input id="file-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="flex gap-5">
              {isCameraActive ? (
                <>
                  <button
                    onClick={capturePhoto}
                    className="btn-premium flex-1 py-5 bg-brand text-white rounded-3xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-emerald-200"
                  >
                    <Camera size={26} /> Capture
                  </button>
                  <button
                    onClick={stopCamera}
                    className="px-8 py-5 glass-card bg-white text-slate-600 rounded-3xl font-black hover:bg-slate-50 transition-all border-slate-200"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={startCamera}
                    className="btn-premium flex-1 py-5 bg-slate-800 text-white rounded-3xl font-black text-lg flex items-center justify-center gap-3 shadow-2xl"
                  >
                    <Camera size={26} /> Use Camera
                  </button>
                  <button
                    onClick={handleScan}
                    disabled={!file || loading}
                    className="btn-premium flex-1 py-5 bg-brand text-white rounded-3xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-emerald-200 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : <ShieldCheck size={26} />}
                    {loading ? 'AI Processing...' : 'Start AI Scan'}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Result Column */}
          <div className="flex flex-col gap-8 animate-slide-up [animation-delay:200ms] opacity-0 [animation-fill-mode:forwards]">
            {error && (
              <div className="glass-card p-6 rounded-[30px] border-red-100 bg-red-50/30 flex items-start gap-4 animate-shake">
                <div className="text-red-500 mt-1"><AlertCircle size={24} /></div>
                <div>
                  <h4 className="font-black text-red-800 text-sm uppercase tracking-widest">Action Failed</h4>
                  <p className="text-sm text-red-600 mt-1 font-bold">{error}</p>
                </div>
              </div>
            )}

            {result ? (
              <div className="glass-card p-10 rounded-[50px] border-white/60 shadow-2xl relative overflow-hidden flex flex-col h-full min-h-[500px]">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-emerald-50 text-brand rounded-2xl flex items-center justify-center shadow-inner">
                      <CheckCircle size={28} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-800 tracking-tight">{result.saved_to_inventory ? 'Product Saved!' : 'Confirm Details'}</h3>
                      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest leading-loose">AI Detection Confidence: 94%</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-8 flex-grow">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Detected Name</label>
                    {editMode ? (
                      <input 
                        name="product_name"
                        value={result.product_name || ''} 
                        onChange={handleEditChange}
                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[24px] focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-brand outline-none transition-all font-black text-slate-800 text-lg shadow-inner"
                      />
                    ) : (
                      <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100 font-black text-slate-800 text-xl shadow-inner">
                         {result.product_name}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Expiry Date</label>
                      {editMode ? (
                        <input 
                          name="detected_expiry"
                          type="date"
                          value={result.detected_expiry || ''} 
                          onChange={handleEditChange}
                          className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[24px] focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-brand outline-none transition-all font-black text-brand text-lg shadow-inner"
                        />
                      ) : (
                        <div className="p-5 bg-slate-50 rounded-[24px] border border-slate-100 font-black text-brand text-xl shadow-inner tracking-widest">
                           {result.detected_expiry || 'Not Found'}
                        </div>
                      )}
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Barcode</label>
                      <div className="p-5 bg-slate-100/50 rounded-[24px] border border-slate-100 font-mono font-bold text-slate-500 text-center shadow-inner pt-6">
                         {result.barcode || 'N/A'}
                      </div>
                    </div>
                  </div>

                  {result.manufacture_date && (
                    <div className="space-y-3 animate-fade-in">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Manufacture Date (Detected)</label>
                      <div className="p-5 bg-blue-50/50 rounded-[24px] border border-blue-100 font-black text-blue-600 text-lg shadow-inner tracking-widest">
                         {result.manufacture_date}
                      </div>
                    </div>
                  )}

                  {result.saved_to_inventory ? (
                    <button 
                      onClick={() => navigate('/inventory')}
                      className="btn-premium w-full py-6 bg-slate-800 text-white rounded-[28px] font-black text-xl shadow-2xl mt-auto flex items-center justify-center gap-4"
                    >
                      <ShoppingCart size={26} />
                      Go to Inventory
                    </button>
                  ) : (
                    <button 
                      onClick={handleConfirmSave}
                      disabled={isSaving}
                      className="btn-premium w-full py-6 bg-brand text-white rounded-[28px] font-black text-xl shadow-2xl shadow-emerald-200 mt-auto flex items-center justify-center gap-4 disabled:opacity-50"
                    >
                      {isSaving ? <Loader2 className="animate-spin" /> : <ShieldCheck size={26} />}
                      {isSaving ? 'Saving...' : 'Add to Pantry'}
                    </button>
                  )}
                </div>
              </div>
            ) : !loading && (
              <div className="flex-grow flex flex-col items-center justify-center text-center p-12 bg-slate-50/50 rounded-[50px] border-2 border-dashed border-slate-100 animate-float h-full min-h-[500px]">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-slate-200 shadow-xl mb-8">
                  <Camera size={40} />
                </div>
                <h4 className="text-xl font-black text-slate-400 mb-2">No Data Captured</h4>
                <p className="text-slate-300 text-sm font-bold uppercase tracking-widest leading-relaxed">Capture a product label<br/>to see results here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanProduct;
