import React from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { House, Search, ShoppingCart, User } from 'lucide-react'
import ShoppingHeader from './header'
import ShoppingFooter from './footer'

export default function ShoppingLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: House, label: 'Home', path: '/shop/home' },
    { icon: Search, label: 'Shop', path: '/shop/listing' },
    { icon: ShoppingCart, label: 'Cart', path: '/shop/checkout' }, // Assuming checkout is the cart page
    { icon: User, label: 'Profile', path: '/shop/account' },
  ];
  return (
    <div className='flex flex-col min-h-screen bg-white'>
      {/* common header */}
      <ShoppingHeader/>
      <main className='flex flex-col w-full flex-1 pb-16 md:pb-0'>
        <Outlet/>
      </main>
      <ShoppingFooter />

      {/* Mobile Bottom Navigation Bar (Glassmorphism) */}
      <div className='md:hidden fixed bottom-0 left-0 w-full bg-background/80 backdrop-blur-lg border-t border-border/40 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] z-50 flex justify-around items-center h-16 pb-safe animate-fade-in-up'>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'fill-primary/20 scale-110' : ''} transition-transform`} />
              <span className='text-[10px] font-medium'>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  )
}
