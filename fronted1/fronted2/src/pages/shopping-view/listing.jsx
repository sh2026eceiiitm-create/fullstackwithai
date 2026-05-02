import ProducrFilter from '@/components/shopping-view/filter';
import ProductDetailsDialog from '@/components/shopping-view/product-details';
import ShoppingProductTile from '@/components/shopping-view/product-tile';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { sortOptions } from '@/config/pt';
import { addToCart, fetchCartItems } from '@/store/shop/cart-slice';
import { fetchAllFilterProducts, fetchProductDetails } from '@/store/shop/product-slice';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@radix-ui/react-dropdown-menu';
import { ArrowUpDown } from 'lucide-react';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

function createSearchParamsHelper(filterParams) {
  const queryParams = [];
  for (const [key, value] of Object.entries(filterParams)) {
    if (Array.isArray(value) && value.length > 0) {
      const paramValue = value.join(',');
      queryParams.push(`${key}=${encodeURIComponent(paramValue)}`);
    }
  }
  return queryParams.join('&');
}

export default function ShoppingListin() {
  const dispatch = useDispatch();
  const { productList, productDetails, isLoading } = useSelector((state) => state.shoppingProduct);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  
  // Infinite Scroll State
  const [visibleCount, setVisibleCount] = useState(6);
  const observer = useRef();

  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shoppingCart);

  function handleSort(value) {
    setSort(value);
  }

  function handleFilter(getSectionId, getCurrentOption) {
    let cpyFilters = { ...filters };
    const indexOfCurrentSection = Object.keys(cpyFilters).indexOf(getSectionId);

    if (indexOfCurrentSection === -1) {
      cpyFilters = {
        ...cpyFilters,
        [getSectionId]: [getCurrentOption],
      };
    } else {
      const indexOfCurrentOption = cpyFilters[getSectionId].indexOf(getCurrentOption);

      if (indexOfCurrentOption === -1) {
        cpyFilters[getSectionId].push(getCurrentOption);
      } else {
        cpyFilters[getSectionId].splice(indexOfCurrentOption, 1);
      }
    }

    setFilters(cpyFilters);
    sessionStorage.setItem('filters', JSON.stringify(cpyFilters));
  }

  function handleGetProductDetails(getCurrentProductionId) {
    dispatch(fetchProductDetails({ id: getCurrentProductionId }));
  }

  function handleAddtoCart(getCurrentProductionId) {
    dispatch(addToCart({ userId: user?.id, productId: getCurrentProductionId, quantity: 1 })).then((data) => {
      if (data.payload && data.payload.success) {
        dispatch(fetchCartItems(user.id));
        toast.success('Successfully added to cart');
      } else {
        toast.error(data.payload?.message || 'Product is out of stock or something went wrong');
      }
    }).catch((error) => {
      toast.error(error.message || 'Failed to add to cart');
    });
  }

  useEffect(() => {
    if (productDetails !== null) {
      setOpenDetailsDialog(true);
    }
  }, [productDetails]);

  console.log(productList,'shekhar')

  // Apply filters to searchParams (for URL display)
  useEffect(() => {
    if (filters && Object.keys(filters).length > 0) {
      const createQueryString = createSearchParamsHelper(filters);
      setSearchParams(new URLSearchParams(createQueryString));
    }
  }, [filters]);

  // 🟡 MAIN INIT FILTER LOAD: handles category=men etc.
  useEffect(() => {
    setSort('price-lowtohigh');

    const urlFilters = {};
    for (const [key, value] of searchParams.entries()) {
      urlFilters[key] = value.split(',');
    }

    setFilters(urlFilters);
    sessionStorage.setItem('filters', JSON.stringify(urlFilters));
  }, [searchParams]);

  useEffect(() => {
    if (filters !== null && sort !== null) {
      setVisibleCount(6); // Reset pagination on new filter/sort
      dispatch(fetchAllFilterProducts({ filterParams: filters, sortParams: sort }));
    }
  }, [dispatch, sort, filters]);

  // Intersection Observer for Infinite Scroll
  const lastElementRef = useCallback(node => {
    if (isLoading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && productList && visibleCount < productList.length) {
        setVisibleCount(prev => prev + 6);
      }
    });
    if (node) observer.current.observe(node);
  }, [isLoading, productList, visibleCount]);

  return (
    <div className='grid grid-cols-1 md:grid-cols-[300px_1fr] gap-6 p-4 md:p-6'>
      <ProducrFilter filters={filters} handleFilter={handleFilter} />

      <div className="bg-background w-full rounded-lg shadow-sm">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-lg font-extrabold">All Products</h2>
          <div className='flex items-center gap-3'>
            <span className=' text-muted-foreground'>{productList.length}</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='outline' size='sm' className='flex items-center gap-1'>
                  <ArrowUpDown className='h-4 w-4' />
                  <span>Sort by</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-[200px]'>
                <DropdownMenuRadioGroup value={sort} onValueChange={handleSort}>
                  {sortOptions.map((sortItem) => (
                    <DropdownMenuRadioItem value={sortItem.id} key={sortItem.id}>
                      {sortItem.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4'>
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={`skeleton-${i}`} className="flex flex-col space-y-3 mb-4">
                <Skeleton className="h-[300px] w-full rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                </div>
              </div>
            ))
          ) : productList && productList.length > 0
            ? productList.slice(0, visibleCount).map((productItem, index) => {
                const isLastElement = index === visibleCount - 1;
                return (
                  <div key={productItem._id || productItem.id} ref={isLastElement ? lastElementRef : null}>
                    <ShoppingProductTile
                      handleGetProductDetails={handleGetProductDetails}
                      product={productItem}
                      handleAddtoCart={handleAddtoCart}
                    />
                  </div>
                );
              })
            : <div className="col-span-full py-10 text-center text-muted-foreground">No products found.</div>}
        </div>
        
        {/* Loading Indicator for Infinite Scroll */}
        {visibleCount < (productList?.length || 0) && !isLoading && (
          <div className="flex justify-center p-6 pb-10">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      <ProductDetailsDialog open={openDetailsDialog} setOpen={setOpenDetailsDialog} productDetails={productDetails} />
    </div>
  );
}
