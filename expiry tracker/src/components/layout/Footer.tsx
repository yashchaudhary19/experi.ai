import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Instagram } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-50 border-t border-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-green-600 font-semibold text-lg mb-4">ExpiryTracker</h3>
            <p className="text-gray-600 text-sm">
              Track your food expiry dates, reduce waste, and save the planet one reminder at a time.
            </p>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-800 mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-600 hover:text-green-600 text-sm">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/add" className="text-gray-600 hover:text-green-600 text-sm">
                  Add Product
                </Link>
              </li>
              <li>
                <Link to="/recipes" className="text-gray-600 hover:text-green-600 text-sm">
                  Recipes
                </Link>
              </li>
              <li>
                <Link to="/carbon" className="text-gray-600 hover:text-green-600 text-sm">
                  Carbon Savings
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-800 mb-4">Resources</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-gray-600 hover:text-green-600 text-sm">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-600 hover:text-green-600 text-sm">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-600 hover:text-green-600 text-sm">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-gray-600 hover:text-green-600 text-sm">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-800 mb-4">Connect</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-600 hover:text-green-600" aria-label="Github">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-600 hover:text-green-600" aria-label="Twitter">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-600 hover:text-green-600" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
            <p className="mt-4 text-gray-600 text-sm">
              Contact us at: <a href="mailto:info@expirytracker.com" className="text-green-600">info@expirytracker.com</a>
            </p>
          </div>
        </div>
        
        <div className="mt-8 pt-4 border-t border-gray-200">
          <p className="text-center text-gray-600 text-sm">
            &copy; {new Date().getFullYear()} ExpiryTracker. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};