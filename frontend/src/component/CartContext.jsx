import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

// Decode JWT payload
function parseJwt(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch (e) {
    return null;
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [error, setError] = useState(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const payload = token ? parseJwt(token) : null;
  const userId = payload?.id;

  const normalizeCartItems = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data.items) return data.items;
    if (data.cart?.items) return data.cart.items;
    if (data._id && data.items) return data.items;
    return [];
  };

  // Fetch cart
  useEffect(() => {
    const fetchCart = async () => {
      setLoadingCart(true);
      setError(null);
      if (!userId || !token) {
        setCartItems([]);
        setLoadingCart(false);
        return;
      }
      try {
        const res = await axios.get(`http://localhost:5000/api/cart/${userId}`, {
          headers: { ...authHeaders, "Content-Type": "application/json" },
        });
        setCartItems(normalizeCartItems(res.data));
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to fetch cart");
      } finally {
        setLoadingCart(false);
      }
    };
    fetchCart();
  }, [token, userId]);

  const addToCart = async (product, qty = 1) => {
    if (!userId || !token) {
      setError("Please login to add items to cart.");
      return;
    }
    try {
      const res = await axios.post(
        `http://localhost:5000/api/cart/${userId}`,
        { productId: product._id, quantity: qty },
        { headers: { ...authHeaders, "Content-Type": "application/json" } }
      );
      setCartItems(normalizeCartItems(res.data));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to add to cart");
    }
  };

  const removeFromCart = async (productId) => {
    if (!userId || !token) {
      setError("Please login to modify cart.");
      return;
    }
    try {
      const res = await axios.delete(
        `http://localhost:5000/api/cart/${userId}/${productId}`,
        { headers: authHeaders }
      );
      setCartItems(normalizeCartItems(res.data));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to remove item");
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!userId || !token) {
      setError("Please login to modify cart.");
      return;
    }
    const q = Math.max(0, Number(quantity));
    try {
      const res = await axios.put(
        `http://localhost:5000/api/cart/${userId}/${productId}`,
        { quantity: q },
        { headers: { ...authHeaders, "Content-Type": "application/json" } }
      );
      setCartItems(normalizeCartItems(res.data));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update quantity");
    }
  };

  const clearCart = async () => {
    if (!userId || !token) {
      setError("Please login to modify cart.");
      return;
    }
    try {
      await axios.delete(`http://localhost:5000/api/cart/${userId}`, { headers: authHeaders });
      setCartItems([]);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to clear cart");
    }
  };

  const totalAmount = cartItems.reduce((sum, item) => {
    const price = item.productId?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalAmount,
        totalItems,
        loadingCart,
        cartError: error,
        setCartError: setError,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
