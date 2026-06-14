import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

interface CartItem {
  id: number;
  product: number;
  product_name: string;
  product_image: string | null;
  product_price: string;
  original_price: string;
  has_discount: boolean;
  quantity: number;
  product_stock: number;
  in_stock: boolean;
  subtotal: string;
}

interface Cart {
  id: number;
  items: CartItem[];
  total_items: number;
  total_price: string;
  item_count: number;
}

interface CartContextType {
  cart: Cart | null;
  cartCount: number;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<boolean>;
  updateQuantity: (itemId: number, quantity: number) => Promise<boolean>;
  removeFromCart: (itemId: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      setCartCount(0);
      return;
    }

    try {
      setIsLoading(true);
      const response = await cartAPI.getCart();
      const cartData = response.data.data;
      setCart(cartData);
      setCartCount(cartData.total_items || 0);
    } catch {
      setCart(null);
      setCartCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  // Fetch cart on mount and when auth state changes
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(async (productId: number, quantity: number = 1): Promise<boolean> => {
    try {
      setIsLoading(true);
      await cartAPI.addToCart(productId, quantity);
      await fetchCart();
      toast.success('Item added to cart!');
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to add item to cart.';
      toast.error(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCart]);

  const updateQuantity = useCallback(async (itemId: number, quantity: number): Promise<boolean> => {
    try {
      setIsLoading(true);
      await cartAPI.updateCartItem(itemId, quantity);
      await fetchCart();
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update quantity.';
      toast.error(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCart]);

  const removeFromCart = useCallback(async (itemId: number): Promise<boolean> => {
    try {
      setIsLoading(true);
      await cartAPI.removeFromCart(itemId);
      await fetchCart();
      toast.success('Item removed from cart!');
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to remove item.';
      toast.error(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCart]);

  const clearCart = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      await cartAPI.clearCart();
      await fetchCart();
      toast.success('Cart cleared!');
      return true;
    } catch (error: any) {
      toast.error('Failed to clear cart.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [fetchCart]);

  const value: CartContextType = {
    cart,
    cartCount,
    isLoading,
    fetchCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;
