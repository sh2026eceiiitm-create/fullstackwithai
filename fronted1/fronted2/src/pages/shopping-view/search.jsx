import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getSearchResults, resetSearchResults } from '@/store/shop/search-slice';
import ShoppingProductTile from '@/components/shopping-view/product-tile';
import { addToCart, fetchCartItems } from '@/store/shop/cart-slice';
import { toast } from 'sonner';
import { fetchProductDetails } from '@/store/shop/product-slice';
import ProductDetailsDialog from '@/components/shopping-view/product-details';
import { smartSearch, visionSearch } from '@/api/ai';
import { Camera, Loader2 } from 'lucide-react';

export default function SearchPage() {
  const [keyword, setKeyword] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { searchResults = [] } = useSelector((state) => state.searchSlice);
  const { user } = useSelector((state) => state.auth);
  const { productDetails } = useSelector((state) => state.shoppingProduct);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [aiFilters, setAiFilters] = useState(null);
  const [isVisionLoading, setIsVisionLoading] = useState(false);
  const fileInputRef = useRef(null);

  // 🔁 Load keyword from URL on first mount
  useEffect(() => {
    const initialKeyword = searchParams.get('keyword');
    if (initialKeyword) {
      setKeyword(initialKeyword);
      dispatch(getSearchResults(initialKeyword));
    }
  }, []);

  // 🔍 Trigger search when keyword changes
  useEffect(() => {
    const trimmedKeyword = keyword.trim();
    if (trimmedKeyword.length > 3) {
      const delay = setTimeout(() => {
        setSearchParams(new URLSearchParams({ keyword: trimmedKeyword }));
        dispatch(getSearchResults(trimmedKeyword));
      }, 500);

      return () => clearTimeout(delay);
    } else {
      setSearchParams(new URLSearchParams({ keyword: trimmedKeyword }));
      dispatch(resetSearchResults());
    }
  }, [keyword]);

  function handleAddtoCart(getCurrentProductionId) {
    dispatch(
      addToCart({
        userId: user?.id,
        productId: getCurrentProductionId,
        quantity: 1,
      })
    ).then((data) => {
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

  function handleGetProductDetails(getCurrentProductionId) {
    dispatch(fetchProductDetails({ id: getCurrentProductionId })).then((res) => {
      if (res.payload?.data) {
        setOpenDetailsDialog(true);
      }
    });
  }

  const handleSmartSearch = async () => {
    if (!keyword.trim()) return;
    const res = await smartSearch(keyword);
    let filtersObj = null;
    try {
      let clean = res.filters.replace(/```json|```/g, '').trim();
      filtersObj = JSON.parse(clean);
      
      const activeFilters = [];
      if (filtersObj.category) activeFilters.push(`Category: ${filtersObj.category}`);
      if (filtersObj.brand) activeFilters.push(`Brand: ${filtersObj.brand}`);
      if (filtersObj.minPrice || filtersObj.maxPrice) activeFilters.push(`Price: $${filtersObj.minPrice || 0} - $${filtersObj.maxPrice || 'Any'}`);
      
      setAiFilters(activeFilters.length > 0 ? activeFilters.join(' | ') : 'No specific filters found');
    } catch (e) {
      filtersObj = null;
      setAiFilters(res.filters.length > 100 ? 'Filter match found.' : res.filters);
    }

    if (filtersObj) {
      // Map 'shoes' to 'footwear' for category visually
      if (filtersObj.category && filtersObj.category.toLowerCase() === 'shoes') {
        filtersObj.category = 'footwear';
      }
      
      const queryParams = new URLSearchParams();
      if (filtersObj.category) {
        // AI might return multiple categories (e.g. "men,women"). Pass the whole string so the Listing page selects all of them.
        queryParams.set('category', filtersObj.category.toLowerCase());
      }
      if (filtersObj.brand) {
        // Brand is usually singular, but we pass it exactly as received.
        queryParams.set('brand', filtersObj.brand.toLowerCase());
      }
      
      if (queryParams.toString()) {
        toast.success("AI found exact filters! Redirecting...");
        navigate(`/shop/listing?${queryParams.toString()}`);
        return;
      }
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 512;
        const MAX_HEIGHT = 512;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
        
        setIsVisionLoading(true);
        try {
          const keywords = await visionSearch(compressedBase64);
          if (keywords && !keywords.includes("Error")) {
            toast.success(`Vision AI found: ${keywords}`);
            setAiFilters(`Visual Match: ${keywords}`);
            setKeyword(keywords);
            dispatch(getSearchResults(keywords));
          } else {
            toast.error("Vision AI couldn't analyze this image.");
          }
        } catch (err) {
          toast.error("Vision AI failed. Please try a smaller image.");
        }
        setIsVisionLoading(false);
      };
    };
  };

  return (
    <div className="container mx-auto md:px-8 px-4 py-12 animate-fade-in-up">
      <div className="max-w-3xl mx-auto mb-12">
        <h1 className="text-3xl md:text-4xl font-extrabold text-center tracking-tight mb-8">
          What are you looking for?
        </h1>
        
        {/* Unified Search Input */}
        <div className="relative flex items-center w-full shadow-sm rounded-full bg-white border border-slate-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all overflow-hidden pl-6">
          <span className="text-2xl opacity-50">🔍</span>
          <input
            value={keyword}
            name="keyword"
            onChange={(e) => setKeyword(e.target.value)}
            className="py-4 px-4 w-full outline-none text-lg bg-transparent"
            placeholder="Try: 'summer dresses', 'red shoes', or 'men's watches'..."
            type="text"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSmartSearch();
            }}
          />
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isVisionLoading}
            className="p-3 text-slate-400 hover:text-primary transition-colors flex items-center justify-center"
            title="Search with Image"
          >
            {isVisionLoading ? <Loader2 className="w-6 h-6 animate-spin text-primary" /> : <Camera className="w-6 h-6" />}
          </button>
          <button 
            onClick={handleSmartSearch}
            className="bg-primary text-white px-8 py-4 font-semibold hover:bg-primary/90 transition-colors"
          >
            Search
          </button>
        </div>

        {/* AI Filters Indicator */}
        {aiFilters && (
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-emerald-600 bg-emerald-50 py-2 px-4 rounded-full w-fit mx-auto border border-emerald-100">
            <span className="font-bold">✨ AI Extracted Filters:</span> {aiFilters}
          </div>
        )}

        {/* Trending Searches */}
        {!keyword && searchResults.length === 0 && (
          <div className="mt-10 text-center">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Trending Searches</h3>
            <div className="flex flex-wrap justify-center gap-3">
              {['Nike Sneakers', 'Summer Florals', 'Men\'s Denim', 'Gold Watches', 'Kids Winter Wear'].map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setKeyword(term);
                    dispatch(getSearchResults(term));
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-sm font-medium transition-colors border border-slate-200"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {searchResults.length > 0 ? (
          searchResults.map((product) => (
            <ShoppingProductTile
              key={product._id}
              product={product}
              handleGetProductDetails={handleGetProductDetails}
              handleAddtoCart={handleAddtoCart}
            />
          ))
        ) : keyword ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center space-y-4">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-4xl mb-2 opacity-50">
              🤷
            </div>
            <h3 className="text-2xl font-bold text-slate-800">No results found</h3>
            <p className="text-slate-500 max-w-md">We couldn't find any products matching "{keyword}". Try adjusting your search or explore our trending items.</p>
          </div>
        ) : null}
      </div>

      {/* Product Details Dialog */}
      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
}
