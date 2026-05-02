import React from 'react'
import { SheetContent, SheetHeader, SheetTitle } from '../ui/sheet'
import { Button } from '../ui/button'
import UserCartItemContent from './cart-items-content'
import { Navigate, useNavigate } from 'react-router-dom';

export default function UserCartWrapper({cartItems,setOpenCartSheet}) {
  const navigate=useNavigate();

  const totalCartAmount =
  cartItems && cartItems.length > 0
    ? cartItems.reduce(
        (sum, currentItem) =>
          sum +
          (currentItem?.salePrice > 0
            ? currentItem?.salePrice
            : currentItem?.price) * currentItem?.quantity,
        0 // ✅ important: initial sum value
      )
    : 0;

  const FREE_SHIPPING_THRESHOLD = 1000;
  const progressPercentage = Math.min((totalCartAmount / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const isFreeShipping = totalCartAmount >= FREE_SHIPPING_THRESHOLD;
  const amountNeeded = FREE_SHIPPING_THRESHOLD - totalCartAmount;

  return <SheetContent className='sm:max-w-md w-full flex flex-col h-full bg-white'>
    <SheetHeader className="border-b pb-4 mb-2">
      <SheetTitle className="text-2xl font-black text-gray-900 tracking-tight">🛍️ Your Cart</SheetTitle>
    </SheetHeader>
    
    {/* Free Shipping Progress Bar */}
    <div className="mt-4 bg-muted/30 p-4 rounded-xl border border-border/50">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">
          {isFreeShipping ? (
            <span className="text-green-600 flex items-center gap-1">🎉 You unlocked Free Shipping!</span>
          ) : (
            <span>Add <span className="font-bold text-primary">${amountNeeded.toFixed(2)}</span> more to get FREE Shipping! 🚚</span>
          )}
        </span>
      </div>
      <div className="w-full bg-secondary h-2.5 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ease-out ${isFreeShipping ? 'bg-green-500' : 'bg-primary'}`} 
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
    </div>

    <div className='flex-1 overflow-y-auto pr-2 mt-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-200'>
      {
        cartItems && cartItems.length > 0 ?
        cartItems.map(item => <UserCartItemContent key={item.productId} cartItem={item}/>) : 
        <div className="flex flex-col items-center justify-center h-40 text-gray-400">
          <p>Your cart is empty.</p>
        </div>
      }
    </div>
    <div className="pt-6 border-t mt-auto space-y-4">
      <div className="flex justify-between items-center px-2">
        <span className="text-lg font-medium text-gray-600">Total Amount</span>
        <span className="text-2xl font-bold text-gray-900">${totalCartAmount.toFixed(2)}</span>
      </div>
      <Button 
        onClick={() => { navigate('/shop/checkout'); setOpenCartSheet(false) }} 
        className='w-full py-6 text-lg font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-transform'
        disabled={cartItems?.length === 0}
      >
        Proceed to Checkout
      </Button>
    </div>
  </SheetContent>
  
    
  
}
