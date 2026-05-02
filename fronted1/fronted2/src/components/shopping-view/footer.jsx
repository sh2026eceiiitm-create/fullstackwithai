import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, SparklesIcon } from 'lucide-react';

export default function ShoppingFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-950 border-t border-gray-900 pt-16 pb-8 mt-auto">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/shop/home" className="flex items-center gap-2 mb-6">
              <SparklesIcon className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl tracking-tight text-white">E-Commerce</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Discover premium products, curated just for you. Experience smart shopping with our AI-powered price trends.
            </p>
            <div className="flex items-center gap-4 text-gray-500">
              <a href="#" className="hover:text-primary transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="hover:text-primary transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="hover:text-primary transition-colors"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="hover:text-primary transition-colors"><Youtube className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-6">Shop</h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link to="/shop/listing?category=men" className="hover:text-primary transition-colors">Men's Fashion</Link></li>
              <li><Link to="/shop/listing?category=women" className="hover:text-primary transition-colors">Women's Fashion</Link></li>
              <li><Link to="/shop/listing?category=kids" className="hover:text-primary transition-colors">Kids & Baby</Link></li>
              <li><Link to="/shop/listing?category=accessories" className="hover:text-primary transition-colors">Accessories</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-white mb-6">Support</h3>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link to="/shop/account" className="hover:text-primary transition-colors">My Account</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Order Tracking</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Returns & Exchanges</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-semibold text-white mb-6">Stay in the Loop</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Get updates on the latest drops, exclusive deals, and AI trend predictions.
            </p>
            <div className="flex">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="bg-gray-900 border border-gray-800 text-white placeholder-gray-500 text-sm rounded-l-lg focus:ring-primary focus:border-primary block w-full p-2.5 outline-none transition-all"
              />
              <button className="bg-primary text-white text-sm font-medium px-4 py-2.5 rounded-r-lg hover:bg-primary/90 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {currentYear} E-Commerce Inc. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
