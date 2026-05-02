import React, { useState } from 'react'
import { Card, CardContent, CardFooter } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import RatingDisplay from './rating-display'
import PriceTrendIndicator from './price-trend-indicator'
import { Eye, Check } from 'lucide-react'

export default function ShoppingProductTile({product,handleGetProductDetails,handleAddtoCart}) {
  const [isAdding, setIsAdding] = useState(false);
  const stock = Number(product.totalStock || 0);

  const onAddToCart = (id) => {
    setIsAdding(true);
    handleAddtoCart(id);
    setTimeout(() => setIsAdding(false), 800);
  };

  return (
   <Card className='w-full max-w-sm mx-auto overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-border/50'>
<div onClick={()=>handleGetProductDetails(product._id)} className="cursor-pointer">
        <div className='relative overflow-hidden group/image'>
          <img src={product.image} alt={product.title} className='w-full h-[300px] object-cover transition-transform duration-500 group-hover:scale-105' />
          
          {/* Quick View Overlay */}
          <div className='absolute inset-0 bg-black/40 opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]'>
            <Button variant="secondary" className="rounded-full flex gap-2 items-center shadow-xl transform translate-y-4 group-hover/image:translate-y-0 transition-all duration-300">
              <Eye className="w-4 h-4" /> Quick View
            </Button>
          </div>

{
  product.salePrice > 0 ? <Badge className='absolute top-3 left-3 bg-red-500/90 text-white backdrop-blur-sm hover:bg-red-600 border-none px-3 py-1 font-medium z-10'>Sale</Badge> : null
}
{stock === 0 && (
  <Badge className="absolute top-3 right-3 bg-black/70 text-white backdrop-blur-sm border-none px-3 py-1 font-medium z-10">Out of Stock</Badge>
)}
        </div>

        <CardContent className='p-5'>
          <h2 className='text-lg font-semibold tracking-tight text-foreground line-clamp-1 mb-1'>{product.title}</h2>
          
          {/* Rating Display */}
          <div className='mb-2'>
            <RatingDisplay 
              rating={product.averageRating || 0} 
              totalReviews={product.totalReviews || 0} 
              size="sm"
            />
          </div>
          
          <div className='flex justify-between items-center mb-3 mt-1'>
            <span className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>{product.category}</span>
            <span className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>{product.brand}</span>
          </div>

          {/* Price Trend Indicator */}
          <div className='mb-2'>
            <PriceTrendIndicator productId={product._id} />
          </div>

          <div className='flex justify-between items-center mb-2'>
  <span
    className={`text-lg font-semibold ${
      product?.salePrice > 0 ? 'line-through text-muted-foreground' : 'text-green-600'
    }`}
  >
    ${product.price}
  </span>

  {product.salePrice > 0 && (
    <span className='text-lg font-semibold text-red-600'>
      ${product.salePrice}
    </span>
  )}
</div>




        </CardContent>

        {/* <CardFooter>
          <Button onClick={()=>handleAddtoCart(product._id)} className='w-full'>Add to cart</Button>
        </CardFooter> */}
</div>
<CardFooter className="p-5 pt-0">
          <Button 
            onClick={() => onAddToCart(product._id)} 
            className={`w-full font-semibold rounded-full shadow-sm transition-all duration-300 ${
              isAdding ? 'bg-green-600 hover:bg-green-700 text-white scale-[1.02]' : 'hover:shadow-md'
            }`} 
            disabled={stock === 0 || isAdding}
          >
            {isAdding ? (
              <span className="flex items-center gap-2"><Check className="w-5 h-5"/> Added to Cart!</span>
            ) : stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>
        </CardFooter>

   </Card>
  )
}
