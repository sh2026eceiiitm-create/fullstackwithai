import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { House, Menu, ShoppingCart, User, LogOut, Sun, Moon, Flame } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet'
import { Button } from '../ui/button'
import { useDispatch, useSelector } from 'react-redux'
import { shoppingViewHeaderMenuItems } from '@/config/pt'
// import { DropdownMenu } from '@radix-ui/react-dropdown-menu'
import { DropdownMenuTrigger,DropdownMenu,DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from '../ui/dropdown-menu'
import { Avatar } from '../ui/avatar'
import { AvatarFallback } from '@radix-ui/react-avatar'
import { logoutUser } from '@/store/auth-slice/slice'
import UserCartWrapper from './cart-wrapper'
import { fetchCartItems } from '@/store/shop/cart-slice'
import { Label } from '../ui/label'
import HeaderChatbot from './chatbot'
 

function MenuItems(){
const navigate=useNavigate();
const location=useLocation();

function handleNavigate(getCurrentMenuItem) {
  sessionStorage.removeItem('filters');

  const isHome = getCurrentMenuItem.id === 'home';

  const currentFilter = isHome ? null : { category: [getCurrentMenuItem.id] };

  if (currentFilter) {
    sessionStorage.setItem('filters', JSON.stringify(currentFilter));
    const query = new URLSearchParams({ category: getCurrentMenuItem.id }).toString();
    navigate(`${getCurrentMenuItem.path}?${query}`);
  } else {
    navigate(getCurrentMenuItem.path);
  }
}

  
  return <nav className='flex flex-col mb-3 lg:mb-0 lg:items-center gap-6 lg:flex-row'>
{
  shoppingViewHeaderMenuItems.map(menuItem => {
    let isActive = false;
    if (menuItem.id === 'home' || menuItem.id === 'search') {
      isActive = location.pathname.includes(menuItem.id);
    } else {
      const searchParams = new URLSearchParams(location.search);
      isActive = location.pathname.includes('listing') && searchParams.get('category') === menuItem.id;
    }

    return (
      <Label 
        onClick={()=>handleNavigate(menuItem)}
        className={`text-sm cursor-pointer transition-colors hover:text-primary ${isActive ? 'text-primary font-extrabold border-b-2 border-primary pb-1' : 'font-medium text-slate-600 dark:text-slate-300'}`} 
        key={menuItem.id}
      >
        {menuItem.label}
      </Label>
    );
  })
}

  </nav>
}

function HeaderRightContent(){

  const {user}=useSelector(state=>state.auth)
  const {cartItems}=useSelector(state=>state.shoppingCart)

const [openCartSheet,setOpenCartSheet]=useState(false);

  const navigate=useNavigate();
const dispatch=useDispatch();
function handleLogout(){
  dispatch(logoutUser());
}


  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check if user previously selected dark mode
    if (localStorage.getItem('theme') === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
    setIsDarkMode(!isDarkMode);
  };

  useEffect(()=>{
  dispatch(fetchCartItems(user.id))
},[dispatch])

  //console.log(user.userName)

  return <div className='flex items-center gap-3'>
    {user && <HeaderChatbot user={user} />}
    
  <Sheet open={openCartSheet} onOpenChange={()=>setOpenCartSheet(false)}>
    <Button onClick={()=>setOpenCartSheet(true)} variant='outline' size='icon' className="rounded-full">
    <ShoppingCart className='h-5 w-5' />
      <span className='sr-only'>User cart</span>
    </Button>
    <UserCartWrapper setOpenCartSheet={setOpenCartSheet} cartItems={cartItems || []}/>
    </Sheet>

    <Button onClick={toggleDarkMode} variant='outline' size='icon' className='rounded-full'>
      {isDarkMode ? <Sun className='h-5 w-5 text-yellow-500' /> : <Moon className='h-5 w-5 text-slate-700' />}
      <span className='sr-only'>Toggle Dark Mode</span>
    </Button>

<DropdownMenu>
  <DropdownMenuTrigger asChild>
<Avatar className='bg-black'>
  <AvatarFallback className='bg-black text-white font-extrabold'>
    {user.userName.toUpperCase()}
  </AvatarFallback>

</Avatar>

  </DropdownMenuTrigger>
  <DropdownMenuContent side='right' className='w-56'>
    <DropdownMenuLabel>
      Logged in as {user.userName}
    </DropdownMenuLabel>
    <DropdownMenuSeparator/>
    {user.role === 'admin' && (
      <>
        <DropdownMenuItem onClick={()=>navigate('/admin/dashboard')}>
          <User className='mr-2 h-4 w-4'/>
          Admin Panel
        </DropdownMenuItem>
        <DropdownMenuSeparator/>
      </>
    )}
    <DropdownMenuItem  onClick={()=>navigate('/shop/account')}>
    <User className='mr-2 h-4 w-4'/>
    Account
    </DropdownMenuItem>
    <DropdownMenuSeparator/>
    <DropdownMenuItem onClick={handleLogout}>
    <LogOut  className='mr-2 h-4 w-4'/>
    Logout
    </DropdownMenuItem>

  </DropdownMenuContent>
</DropdownMenu>
  </div>
}

export default function ShoppingHeader() {
  const [timeLeft, setTimeLeft] = useState(null);
  const [hasSale, setHasSale] = useState(false);

  useEffect(() => {
    // Fetch flash sale config from backend
    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
    axios.get(`${API_URL}/api/admin/config/flashSaleEndDate`)
      .then(res => {
        if (res.data.success && res.data.data) {
          const endDate = new Date(res.data.data);
          
          const timer = setInterval(() => {
            const now = new Date();
            const difference = endDate - now;
            
            if (difference <= 0) {
              setHasSale(false);
              clearInterval(timer);
            } else {
              setHasSale(true);
              const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
              const minutes = Math.floor((difference / 1000 / 60) % 60);
              const seconds = Math.floor((difference / 1000) % 60);
              setTimeLeft({ hours, minutes, seconds });
            }
          }, 1000);
          
          return () => clearInterval(timer);
        }
      }).catch(err => console.log('No flash sale active'));
  }, []);

  return (
    <>
      {/* Flash Sale Banner */}
      {hasSale && timeLeft && (
        <div className="bg-red-600 text-white text-xs font-medium py-1.5 px-4 flex justify-center items-center gap-2">
          <Flame className="w-3.5 h-3.5 animate-pulse" />
          Mega Flash Sale Ends In: 
          <span className="font-bold tracking-wider">
            {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
          </span>
        </div>
      )}

      <header className='sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-lg shadow-sm'>
   <div className='flex h-16 items-center justify-between px-4 md:px-6'>
    <Link to="/shop/home" className='flex items-center gap-2'>
    <House  className='h-6 w-6'/>
    <span className='font-bold'>Ecommerece</span>
    </Link>
    <Sheet>
    <SheetTrigger asChild>
  <Button variant="outline" size="icon" className="lg:hidden">
    <Menu className="h-6 w-6" />
    <span className="sr-only">Toggle header menu</span>
  </Button>
</SheetTrigger>

      <SheetContent  side="left" className="w-full max-w-xs">


<MenuItems/>
<HeaderRightContent/>
         
      </SheetContent>
    </Sheet>
    <div className='hidden lg:block'>
 <MenuItems/>

    </div>
    {
      <div className='hidden lg:block'>
        <HeaderRightContent/>
      </div>
    }
    </div> 
  </header>
  </>
  )
}

