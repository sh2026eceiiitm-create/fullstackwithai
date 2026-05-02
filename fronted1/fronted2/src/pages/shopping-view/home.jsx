import React, { useEffect, useState } from 'react';
import bannerOne from '../../assets/banner-1.webp';
import bannerTwo from '../../assets/banner-2.webp';
import bannerThree from '../../assets/banner-3.webp';
import { Button } from '@/components/ui/button';
import {
  BabyIcon,
  ChevronLeftIcon,
  ChevronsRightIcon,
  CloudLightning,
  ShirtIcon,
  UmbrellaIcon,
  WatchIcon,
  Shirt,
  ShoppingBag,
  Tags,
  BadgeCheck,
  Store,
  Star,
  SparklesIcon
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAllFilterProducts,
  fetchProductDetails
} from '@/store/shop/product-slice';
import ShoppingProductTile from '@/components/shopping-view/product-tile';
import { useNavigate } from 'react-router-dom';
import {
  addToCart,
  fetchCartItems
} from '@/store/shop/cart-slice';
import { toast } from 'sonner';
import ProductDetailsDialog from '@/components/shopping-view/product-details';
import { getRecommendations, getDiscountCategories } from '../../api/ai';
import EmptyState from '@/components/common/empty-state';
import { PackageX } from 'lucide-react';

const categoriesWithIcon = [
  { id: 'men', label: 'Men', icon: ShirtIcon, color: 'from-blue-500 to-cyan-400' },
  { id: 'women', label: 'Women', icon: CloudLightning, color: 'from-pink-500 to-rose-400' },
  { id: 'kids', label: 'Kids', icon: BabyIcon, color: 'from-green-500 to-emerald-400' },
  { id: 'accessories', label: 'Accessories', icon: WatchIcon, color: 'from-purple-500 to-fuchsia-400' },
  { id: 'footwear', label: 'Footwear', icon: UmbrellaIcon, color: 'from-orange-500 to-amber-400' }
];

const brandWithIcon = [
  { id: 'nike', label: 'Nike', icon: Star, color: 'hover:border-orange-500 hover:shadow-orange-500/20' },
  { id: 'adidas', label: 'Adidas', icon: BadgeCheck, color: 'hover:border-blue-500 hover:shadow-blue-500/20' },
  { id: 'puma', label: 'Puma', icon: Tags, color: 'hover:border-emerald-500 hover:shadow-emerald-500/20' },
  { id: 'levi', label: "Levi's", icon: Shirt, color: 'hover:border-red-500 hover:shadow-red-500/20' },
  { id: 'zara', label: 'Zara', icon: Store, color: 'hover:border-gray-800 hover:shadow-gray-800/20' },
  { id: 'h&m', label: 'H&M', icon: ShoppingBag, color: 'hover:border-rose-500 hover:shadow-rose-500/20' }
];

// Helper to parse recommendations (split by line or bullet)
function parseRecommendations(text) {
  if (!text) return [];
  // Split by newlines, then only keep lines that look like list items
  return text
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.startsWith('-') || s.startsWith('*') || /^\d+\./.test(s) || s.startsWith('•'))
    .map(s => s.replace(/^[-*•]\s*|^\d+\.\s*/, '')); // Remove the bullet character at the start
}

// Helper to parse categories from summary text
function extractCategories(text) {
  if (!text) return [];
  // Try to extract 'Category: ...' lines
  const matches = text.match(/Category: ([^,\n]+)/g);
  if (matches) return matches.map(m => m.replace('Category: ', '').trim());
  // Fallback: look for capitalized words
  return text.split(/\n|,/).map(s => s.trim()).filter(Boolean);
}

export default function ShoppingHome() {
  const slides = [bannerOne, bannerTwo, bannerThree];
  const [currentSlide, setCurrentSlide] = useState(0);
  const { productList, productDetails } = useSelector(state => state.shoppingProduct);
  const { user } = useSelector(state => state.auth);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [recInput, setRecInput] = useState('');
  const [recResult, setRecResult] = useState('');
  const [isRecLoading, setIsRecLoading] = useState(false);
  const [discountResult, setDiscountResult] = useState('');
  const [parsedRecs, setParsedRecs] = useState([]);
  const [parsedDiscountCats, setParsedDiscountCats] = useState([]);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  function handleNavigateToListingPage(item, section) {
    const queryParam = `${section}=${item.id}`;
    navigate(`/shop/listing?${queryParam}`);
  }

  function handleGetProductDetails(productId) {
    dispatch(fetchProductDetails({ id: productId }));
  }

  function handleAddToCart(productId) {
    dispatch(addToCart({ userId: user?.id, productId, quantity: 1 })).then((data) => {
      if (data.payload?.success) {
        dispatch(fetchCartItems(user.id));
        toast.success('Successfully added to cart');
      } else {
        toast.error(data.payload?.message || 'Failed to add to cart');
      }
    }).catch((error) => {
      toast.error(error.message || 'Failed to add to cart');
    });
  }

  const handleRecommend = async (autoLoad = false) => {
    setIsRecLoading(true);
    setRecResult('');
    setParsedRecs([]);
    
    // If auto-loading, only send userId to base it on history. If manual, send both.
    const payload = autoLoad 
      ? { userId: user?.id } 
      : { interest: recInput, userId: user?.id };

    try {
      const res = await getRecommendations(payload);
      setRecResult(res.recommendations || JSON.stringify(res));
      setParsedRecs(parseRecommendations(res.recommendations));
    } catch (error) {
      setRecResult("Failed to load recommendations. Please try again later.");
    } finally {
      setIsRecLoading(false);
    }
  };

  // Auto-fetch personalized recommendations on mount
  useEffect(() => {
    if (user?.id && parsedRecs.length === 0 && !recResult) {
      handleRecommend(true);
    }
  }, [user]);

  const handleDiscounts = async () => {
    setDiscountResult('Loading...');
    setParsedDiscountCats([]);
    const res = await getDiscountCategories();
    setDiscountResult(res.summary || JSON.stringify(res));
    setParsedDiscountCats(extractCategories(res.summary));
  };

  useEffect(() => {
    if (productDetails !== null) {
      setOpenDetailsDialog(true);
    }
  }, [productDetails]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentSlide((prevSlide) =>
        prevSlide === slides.length - 1 ? 0 : prevSlide + 1
      );
    }, 3000);
    return () => clearInterval(intervalId);
  }, [slides.length]);

  useEffect(() => {
    dispatch(fetchAllFilterProducts({ filterParams: {}, sortParams: 'price-lowtohigh' }));
  }, [dispatch]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Slider */}
      <div className="relative w-full h-[500px] md:h-[650px] lg:h-[800px] overflow-hidden bg-gray-900">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40 z-10 pointer-events-none" />
        
        {slides.map((slide, index) => (
          <img
            key={index}
            src={slide}
            className={`${
              index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
            } absolute top-0 left-0 w-full h-full object-cover transition-all duration-1000 ease-in-out`}
            alt={`Slide ${index + 1}`}
          />
        ))}

        {/* Premium Cinematic Overlay Content */}
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-8 animate-fade-in-up">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-white text-xs font-semibold tracking-[0.2em] uppercase">
              Spring Collection Live
            </span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 tracking-tight drop-shadow-2xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            REDEFINE YOUR <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500">AESTHETIC</span>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl text-gray-300 max-w-2xl mb-10 font-light drop-shadow-md animate-fade-in-up px-2" style={{ animationDelay: '0.2s' }}>
            Experience the future of fashion. AI-curated styles tailored exclusively to your unique personality.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Button 
              size="lg" 
              onClick={() => navigate('/shop/listing')}
              className="bg-white text-black hover:bg-gray-200 text-base sm:text-lg px-8 py-6 rounded-full font-bold shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] hover:-translate-y-1 transition-all duration-300 w-full sm:w-auto"
            >
              Explore Collection
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={handleDiscounts}
              className="bg-black/20 backdrop-blur-md border-white/30 text-white hover:bg-white/20 hover:border-white/50 text-base sm:text-lg px-8 py-6 rounded-full font-bold transition-all duration-300 hover:-translate-y-1 w-full sm:w-auto"
            >
              View AI Offers
            </Button>
          </div>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="absolute top-1/2 left-6 transform -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md border-white/30 text-white z-20 rounded-full w-12 h-12 transition-all"
          onClick={() =>
            setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
          }
        >
          <ChevronLeftIcon className="w-6 h-6" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="absolute top-1/2 right-6 transform -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md border-white/30 text-white z-20 rounded-full w-12 h-12 transition-all"
          onClick={() =>
            setCurrentSlide((prev) => (prev + 1) % slides.length)
          }
        >
          <ChevronsRightIcon className="w-6 h-6" />
        </Button>
      </div>

      {/* AI Product Recommendations */}
      <section className="py-16 bg-gradient-to-b from-white to-gray-50/50 border-b border-gray-100 animate-fade-in-up opacity-0" style={{ animationDelay: '0.1s' }}>
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                <SparklesIcon className="w-6 h-6 text-primary" />
                Recommended for You
              </h2>
              <p className="text-muted-foreground mt-2">
                {user ? "Personalized AI suggestions based on your past purchases." : "AI-powered suggestions based on your interests."}
              </p>
            </div>
          </div>
          
          <div className="flex items-center mb-8 max-w-2xl bg-white p-2 rounded-2xl shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
            <input
              type="text"
              placeholder="Looking for something new? (e.g. running shoes)"
              value={recInput}
              onChange={e => setRecInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleRecommend(false)}
              className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-gray-700"
              disabled={isRecLoading}
            />
            <Button onClick={() => handleRecommend(false)} disabled={isRecLoading || !recInput.trim()} className="rounded-xl px-6 bg-primary hover:bg-primary/90 text-white shadow-sm transition-all">
              {isRecLoading ? 'Thinking...' : 'Inspire Me'}
            </Button>
          </div>

          {isRecLoading ? (
            <div className="flex flex-col space-y-4">
               <div className="h-24 bg-gray-100 rounded-2xl animate-pulse"></div>
               <div className="h-24 bg-gray-100 rounded-2xl animate-pulse delay-75"></div>
            </div>
          ) : parsedRecs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {parsedRecs.map((rec, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {idx + 1}
                    </div>
                    <span className="font-semibold text-gray-900">Insight</span>
                  </div>
                  <div className="text-gray-600 leading-relaxed">{rec}</div>
                </div>
              ))}
            </div>
          ) : recResult ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 min-h-[100px] whitespace-pre-wrap text-gray-600 leading-relaxed">{recResult}</div>
          ) : null}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50/50 animate-fade-in-up opacity-0" style={{ animationDelay: '0.2s' }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <h2 className="text-3xl font-bold tracking-tight text-center mb-10 text-gray-900">Shop by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            {categoriesWithIcon.map((item, index) => (
              <Card
                key={index}
                onClick={() => handleNavigateToListingPage(item, 'category')}
                className={`cursor-pointer group hover:-translate-y-2 transition-all duration-300 border-none shadow-sm hover:shadow-xl overflow-hidden rounded-2xl relative bg-gradient-to-br ${item.color}`}
              >
                <CardContent className="flex flex-col items-center justify-center p-8 text-center relative z-10">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm shadow-inner flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                    <item.icon className="w-8 h-8 text-white transition-colors duration-300" />
                  </div>
                  <span className="font-bold text-white tracking-wide">{item.label}</span>
                </CardContent>
                {/* Decorative background glow */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Discount Categories */}
      <section className="py-8 bg-white border-b animate-fade-in-up opacity-0" style={{ animationDelay: '0.3s' }}>
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-4">Discounted Categories (AI)</h2>
          <Button onClick={handleDiscounts}>Show Discounted Categories</Button>
          {parsedDiscountCats.length > 0 ? (
            <div className="flex flex-wrap gap-2 mt-3">
              {parsedDiscountCats.map((cat, idx) => (
                <span key={idx} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  {cat}
                </span>
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 rounded p-3 min-h-[40px] mt-2 whitespace-pre-wrap">{discountResult}</div>
          )}
        </div>
      </section>

      {/* Brands */}
      <section className="py-16 bg-white border-t border-gray-100 animate-fade-in-up opacity-0" style={{ animationDelay: '0.4s' }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <h2 className="text-3xl font-bold tracking-tight text-center mb-10 text-gray-900">Featured Brands</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6">
            {brandWithIcon.map((item, index) => (
              <Card
                key={index}
                onClick={() => handleNavigateToListingPage(item, 'brand')}
                className={`cursor-pointer group hover:-translate-y-2 transition-all duration-300 border-2 border-transparent bg-white shadow-sm hover:shadow-lg rounded-2xl overflow-hidden ${item.color}`}
              >
                <CardContent className="flex flex-col items-center justify-center p-6 text-center relative">
                  <div className="absolute inset-0 bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  <item.icon className="w-10 h-10 mb-3 text-slate-400 group-hover:text-slate-900 transition-all duration-300 group-hover:scale-110 relative z-10" />
                  <span className="font-bold text-slate-600 group-hover:text-slate-900 transition-colors duration-300 relative z-10">{item.label}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-gray-50/30 animate-fade-in-up opacity-0" style={{ animationDelay: '0.5s' }}>
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Featured Products</h2>
            <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">Discover our latest collection of premium items, handpicked just for you.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8">
            {productList?.length > 0 ? (
              productList.map((productItem) => (
                <ShoppingProductTile
                  key={productItem.id}
                  handleGetProductDetails={handleGetProductDetails}
                  handleAddtoCart={handleAddToCart}
                  product={productItem}
                />
              ))
            ) : (
              <div className="col-span-full">
                <EmptyState 
                  title="No Feature Products Yet" 
                  description="We are currently restocking our premium collection. Please check back later!"
                  icon={PackageX}
                  action={
                    <Button variant="outline" onClick={() => navigate('/shop/listing')}>
                      Explore All Categories
                    </Button>
                  }
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Product Details Modal */}
      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
}
