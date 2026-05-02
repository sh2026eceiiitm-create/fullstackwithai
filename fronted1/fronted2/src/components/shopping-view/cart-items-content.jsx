import React from 'react'
import { Button } from '../ui/button'
import { Minus, Plus, Trash } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux';
import { deleteCartItem, updateCartItemQuantity } from '@/store/shop/cart-slice';
import { toast } from "sonner";

export default function UserCartItemContent({cartItem}) {
const dispatch=useDispatch();
const { user } = useSelector(state => state.auth);
//console.log(user,"shekhar")
  function handleCartItemDelete(getCartItem) {
    console.log(user,"shekhar")
    dispatch(
      deleteCartItem({
        userId: user?.id,
        productId: getCartItem?.productId,
      })
    );
  }
  function handleUpdateQuantity(getCartItem, typeOfAction) {
    dispatch(
      updateCartItemQuantity({
        userId: user?.id,
        productId: getCartItem?.productId,
        quantity:
          typeOfAction === "add"
            ? getCartItem?.quantity + 1
            : getCartItem?.quantity - 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        toast.success(`Quantity ${typeOfAction === "add" ? "increased" : "decreased"} successfully!`);
      } else {
        toast.error(data?.payload?.message || "Failed to update cart.");
      }
    });
  }
   
  return (
    <div className="flex items-center space-x-4 p-3 bg-gray-50/50 rounded-xl border border-gray-100 hover:bg-white hover:shadow-md transition-all">
      <img
        src={cartItem?.image}
        alt={cartItem?.title}
        className="w-20 h-20 rounded-lg object-cover bg-gray-100 border border-gray-200"
      />
      <div className="flex-1">
        <h3 className="font-bold text-gray-900 line-clamp-1">{cartItem?.title}</h3>
        <div className="flex items-center mt-2 gap-3">
          <Button 
            variant="outline" 
            size="icon" 
            className='h-8 w-8 rounded-full border-gray-300 hover:bg-gray-100 transition-colors'
            disabled={cartItem.quantity === 1}
            onClick={() => handleUpdateQuantity(cartItem,'remove')}
          >
            <Minus className='w-3 h-3 text-gray-700'/>
            <span className='sr-only'>Decrease</span>
          </Button>
          <span className="font-semibold text-sm w-4 text-center">{cartItem.quantity}</span>
          <Button 
            variant="outline" 
            size="icon" 
            className='h-8 w-8 rounded-full border-gray-300 hover:bg-gray-100 transition-colors' 
            onClick={() => handleUpdateQuantity(cartItem,'add')}
          >
            <Plus className='w-3 h-3 text-gray-700'/>
            <span className='sr-only'>Increase</span>
          </Button>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2 justify-between h-full">
        <p className="font-bold text-primary">
          ${((cartItem?.salePrice > 0 ? cartItem?.salePrice : cartItem?.price) * cartItem?.quantity).toFixed(2)}
        </p>
        <button 
          onClick={() => handleCartItemDelete(cartItem)}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          title="Remove from cart"
        >
          <Trash size={18} />
        </button>
      </div>
    </div>
  )
}

//7:36
