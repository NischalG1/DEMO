import React, { useState } from "react";
import { useCart } from "../component/CartContext.jsx";
import axios from "axios";

function CheckoutPage({ user }) {
  const { cartItems, totalAmount, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const items = cartItems.map(item => ({
        productId: item.productId._id,
        quantity: item.quantity
      }));

      const res = await axios.post(`http://localhost:5000/api/orders/${user.username}`, { items });
      setMessage("Order placed successfully!");
      clearCart();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 bg-gray-50 flex flex-col items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-xl">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>
        {cartItems.map(item => (
          <div key={item.productId._id} className="flex justify-between mb-4">
            <span>{item.productId.name} x {item.quantity}</span>
            <span>${(item.productId.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <div className="flex justify-between font-bold text-xl mt-6 mb-6">
          <span>Total</span>
          <span>${totalAmount.toFixed(2)}</span>
        </div>
        <button 
          onClick={handlePlaceOrder}
          disabled={loading || cartItems.length === 0}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-4 rounded-xl hover:shadow-lg transform transition-all duration-300 hover:scale-105 disabled:opacity-50"
        >
          {loading ? "Placing Order..." : "Place Order"}
        </button>
        {message && <p className="mt-4 text-green-600">{message}</p>}
      </div>
    </div>
  );
}

export default CheckoutPage;
