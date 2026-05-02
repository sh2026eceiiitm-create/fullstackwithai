import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Sparkles, TrendingUp, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PublicLandingPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen font-sans">
      
      {/* Top Navbar for Public View */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md shadow-sm">
        <div className="flex h-16 items-center justify-between px-6 md:px-12">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">LUXE</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth/login" className="text-sm font-medium hover:text-primary transition-colors">Log In</Link>
            <Button onClick={() => navigate('/auth/register')} className="rounded-full px-6">Sign Up</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section 
        className="relative h-[80vh] w-full bg-cover bg-center flex items-center"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/20"></div>
        <div className="relative z-10 px-6 md:px-16 max-w-3xl space-y-6">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-tight">
            Elevate Your <br /> Everyday Style
          </h1>
          <p className="text-lg md:text-xl text-slate-200 font-light max-w-xl">
            Discover the latest trends in luxury fashion. Shop exclusive collections designed for the modern trailblazer.
          </p>
          <div className="pt-4 flex gap-4">
            <Button size="lg" onClick={() => navigate('/auth/register')} className="rounded-full text-lg px-8 py-6 shadow-xl hover:-translate-y-1 transition-all">
              Start Shopping
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/auth/login')} className="rounded-full text-lg px-8 py-6 bg-transparent text-white border-white hover:bg-white hover:text-black transition-all">
              View Lookbook
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50 px-6 md:px-12">
        <div className="max-w-6xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Why Choose Us?</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">Experience a new standard of online shopping with our cutting-edge features.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-6xl mx-auto">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow text-center">
            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold mb-3">AI Personal Shopper</h3>
            <p className="text-slate-500 leading-relaxed">Our advanced AI chatbot helps you find the perfect outfit, track orders, and offers personalized recommendations 24/7.</p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow text-center">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold mb-3">Flash Sales</h3>
            <p className="text-slate-500 leading-relaxed">Get access to exclusive time-limited mega sales and dynamic pricing for the best deals on premium fashion.</p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow text-center">
            <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold mb-3">Premium Quality</h3>
            <p className="text-slate-500 leading-relaxed">Every item is rigorously checked for quality. Enjoy seamless returns and a 100% satisfaction guarantee.</p>
          </div>
        </div>
      </section>

      {/* Shop by Category Section */}
      <section className="py-24 px-6 md:px-12 bg-white animate-fade-in-up">
        <div className="max-w-6xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Shop by Category</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">Explore our curated collections for every style and occasion.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Men */}
          <div className="group relative rounded-2xl overflow-hidden shadow-lg h-96 cursor-pointer" onClick={() => navigate('/auth/login')}>
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/mens-cat.png')" }}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
            <div className="absolute bottom-0 left-0 p-8">
              <h3 className="text-2xl font-bold text-white mb-2 translate-y-4 group-hover:translate-y-0 transition-transform">Men's Collection</h3>
              <p className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300">Discover sharp, modern essentials.</p>
            </div>
          </div>
          {/* Women */}
          <div className="group relative rounded-2xl overflow-hidden shadow-lg h-96 cursor-pointer" onClick={() => navigate('/auth/login')}>
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/womens-cat.png')" }}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
            <div className="absolute bottom-0 left-0 p-8">
              <h3 className="text-2xl font-bold text-white mb-2 translate-y-4 group-hover:translate-y-0 transition-transform">Women's Collection</h3>
              <p className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300">Elegant dresses and chic streetwear.</p>
            </div>
          </div>
          {/* Kids */}
          <div className="group relative rounded-2xl overflow-hidden shadow-lg h-96 cursor-pointer" onClick={() => navigate('/auth/login')}>
            <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/kids-cat.png')" }}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
            <div className="absolute bottom-0 left-0 p-8">
              <h3 className="text-2xl font-bold text-white mb-2 translate-y-4 group-hover:translate-y-0 transition-transform">Kids' Collection</h3>
              <p className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300">Playful, trendy, and comfortable.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection Section */}
      <section className="py-24 px-6 md:px-12 bg-slate-50 animate-fade-in-up">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-extrabold tracking-tight">The Summer Collection</h2>
            <p className="text-lg text-slate-500 leading-relaxed">
              Vibrant colors, breathable fabrics, and cutting-edge designs. Upgrade your wardrobe with our latest arrivals handpicked by fashion experts.
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-primary"></span> Trendy apparel for men, women, and kids</li>
              <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-primary"></span> Free shipping on orders over $1000</li>
              <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-primary"></span> 30-day hassle-free returns</li>
            </ul>
            <Button size="lg" onClick={() => navigate('/auth/register')} className="mt-4 rounded-full px-8 py-6 text-lg">
              Explore Collection
            </Button>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-2xl relative h-[500px]">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
              style={{ backgroundImage: "url('/collection-bg.png')" }}
            ></div>
          </div>
        </div>
      </section>

      {/* Expanded Footer */}
      <footer className="bg-slate-950 text-slate-400 pt-20 pb-12">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 border-b border-slate-800 pb-16">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6 text-white">
              <ShoppingBag className="h-8 w-8" />
              <span className="text-3xl font-bold tracking-tight">LUXE</span>
            </div>
            <p className="max-w-sm mb-6 leading-relaxed">
              The ultimate e-commerce experience powered by AI. We bring you the latest fashion trends with cutting-edge technology for a seamless shopping journey.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Shop</h4>
            <ul className="space-y-4">
              <li><Link to="/auth/login" className="hover:text-white transition-colors">Men's Clothing</Link></li>
              <li><Link to="/auth/login" className="hover:text-white transition-colors">Women's Clothing</Link></li>
              <li><Link to="/auth/login" className="hover:text-white transition-colors">Kids & Baby</Link></li>
              <li><Link to="/auth/login" className="hover:text-white transition-colors">Accessories</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Company</h4>
            <ul className="space-y-4">
              <li><Link to="#" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="#" className="hover:text-white transition-colors">Careers</Link></li>
              <li><Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="text-center">
          <p className="text-sm text-slate-600">&copy; {new Date().getFullYear()} LUXE E-Commerce. All rights reserved. Built for the future of retail.</p>
        </div>
      </footer>
    </div>
  );
}
