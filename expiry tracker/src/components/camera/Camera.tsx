import React, { useEffect, useRef, useState } from 'react';
import { X, Camera as CameraIcon } from 'lucide-react';
import { Button } from '../ui/Button';
import { v4 as uuidv4 } from 'uuid';
import { useProducts } from '../../context/ProductContext';

interface CameraProps {
  onClose: () => void;
  onCapture?: (productName: string, expiryDate: Date) => void;
}

export const Camera: React.FC<CameraProps> = ({ onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCaptureProcessing, setIsCaptureProcessing] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const { addProduct } = useProducts();

  // Start camera stream
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode }
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraReady(true);
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        alert('Unable to access camera. Please ensure you have granted permission.');
      }
    };

    startCamera();

    // Clean up function to stop camera when component unmounts
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const toggleCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current || !isCameraReady) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    if (!context) return;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw the video frame to the canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Process the image (mock OCR)
    processImage();
  };

  // Mock OCR function - in a real app this would analyze the image
  const processImage = () => {
    setIsCaptureProcessing(true);
    
    // Simulate processing delay
    setTimeout(() => {
      setIsCaptureProcessing(false);
      
      // Generate fake product data
      const productName = 'Scanned Product';
      
      // Create expiry date (random between 1-10 days from now)
      const daysToAdd = Math.floor(Math.random() * 10) + 1;
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + daysToAdd);
      
      if (onCapture) {
        onCapture(productName, expiryDate);
      } else {
        // Add product directly to storage
        addProduct({
          name: productName,
          category: 'packaged',
          expiryDate,
          purchaseDate: new Date()
        });
        
        // Close camera and alert user
        onClose();
        alert(`Product "${productName}" added with expiry date ${expiryDate.toLocaleDateString()}`);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex flex-col">
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-white text-lg font-semibold">Scan Product</h2>
        <Button
          variant="ghost"
          onClick={onClose}
          aria-label="Close"
          className="text-white"
          icon={<X className="w-6 h-6" />}
        />
      </div>
      
      <div className="flex-grow flex flex-col items-center justify-center p-4">
        <div className="relative w-full max-w-md rounded-lg overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          
          {/* Overlay with scanning animation */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="h-full w-full flex flex-col">
              <div className="flex-1 border-2 border-white border-opacity-30 rounded-lg">
                <div 
                  className={`w-full h-2 bg-green-500 opacity-70 ${isCaptureProcessing ? 'animate-none' : 'animate-scan'}`}
                ></div>
              </div>
            </div>
          </div>
          
          {/* Hidden canvas for image processing */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
        
        <div className="mt-8 w-full max-w-md flex justify-center space-x-4">
          <Button
            variant="primary"
            size="lg"
            icon={<CameraIcon className="w-5 h-5" />}
            onClick={captureImage}
            disabled={!isCameraReady || isCaptureProcessing}
            className="px-8"
          >
            {isCaptureProcessing ? 'Processing...' : 'Capture'}
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            onClick={toggleCamera}
            disabled={isCaptureProcessing}
            className="bg-white/10 text-white border-white/30"
          >
            Flip Camera
          </Button>
        </div>
        
        <p className="text-white text-center mt-4 text-sm opacity-80 max-w-md">
          Position the product barcode or expiry date within the frame and tap Capture.
        </p>
      </div>
    </div>
  );
};