import React from 'react';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { useProducts } from '../../context/ProductContext';
import { Leaf, Car, TreePine } from 'lucide-react';

export const CarbonSavings: React.FC = () => {
  const { carbonSaved, products } = useProducts();
  
  // Calculate equivalent metrics
  const carMilesSaved = Math.round(carbonSaved * 2.5); // 2.5 miles per kg of CO2
  const treesDaysEquivalent = Math.round(carbonSaved * 0.5); // 0.5 tree-days per kg of CO2
  
  // Count of products by status
  const expiredCount = products.filter(p => new Date(p.expiryDate) < new Date()).length;
  const usedCount = products.length - expiredCount;
  const wastePreventionRate = products.length > 0 
    ? Math.round((usedCount / products.length) * 100) 
    : 0;
  
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-green-500 to-emerald-700 rounded-lg shadow-lg p-8 text-white">
        <h2 className="text-3xl font-bold mb-2">Your Impact</h2>
        <p className="opacity-90 mb-6">
          By tracking and using products before they expire, you're helping reduce food waste and lowering your carbon footprint.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white/10 backdrop-blur border-white/20 text-white shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 p-3 rounded-full">
                  <Leaf className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{carbonSaved.toFixed(1)} kg</h3>
                  <p className="text-white/80">CO₂ Equivalent Saved</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 backdrop-blur border-white/20 text-white shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 p-3 rounded-full">
                  <Car className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{carMilesSaved} miles</h3>
                  <p className="text-white/80">Car Journey Equivalent</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/10 backdrop-blur border-white/20 text-white shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 p-3 rounded-full">
                  <TreePine className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{treesDaysEquivalent}</h3>
                  <p className="text-white/80">Tree Days Equivalent</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-800">Waste Prevention Rate</h2>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center">
              <div className="w-48 h-48 relative flex items-center justify-center mb-4">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="10"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#4ade80"
                    strokeWidth="10"
                    strokeDasharray={`${wastePreventionRate * 2.83} 283`}
                    strokeDashoffset="0"
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-4xl font-bold text-gray-800">{wastePreventionRate}%</span>
                  <span className="text-sm text-gray-500">Success Rate</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-8 w-full">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-800">{usedCount}</div>
                  <div className="text-sm text-gray-500">Products Used</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-800">{expiredCount}</div>
                  <div className="text-sm text-gray-500">Products Expired</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-800">Environmental Impact</h2>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Food waste is responsible for about 8% of global greenhouse gas emissions. By reducing your food waste:
            </p>
            
            <ul className="space-y-3">
              <li className="flex items-start">
                <div className="bg-green-100 p-1 rounded-full mr-3 mt-0.5">
                  <Leaf className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-gray-700">
                  You've saved approximately {carbonSaved.toFixed(1)} kg of CO₂ equivalent emissions
                </span>
              </li>
              <li className="flex items-start">
                <div className="bg-green-100 p-1 rounded-full mr-3 mt-0.5">
                  <Car className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-gray-700">
                  That's equivalent to not driving a car for {carMilesSaved} miles
                </span>
              </li>
              <li className="flex items-start">
                <div className="bg-green-100 p-1 rounded-full mr-3 mt-0.5">
                  <TreePine className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-gray-700">
                  Or the same as {treesDaysEquivalent} days of a tree absorbing carbon
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};