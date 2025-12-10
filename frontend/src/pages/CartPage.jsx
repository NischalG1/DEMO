import React, { useEffect } from "react";
import { useCart } from "../component/CartContext.jsx";
import { Link } from "react-router-dom";

function CartPage() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalAmount,
    cartError,
    setCartError,
  } = useCart();

  // Auto-hide error after 3s
  useEffect(() => {
    if (cartError) {
      const timer = setTimeout(() => setCartError(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [cartError, setCartError]);

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen pt-24 bg-gray-50 flex flex-col items-center justify-center">
        {cartError && (
          <div className="bg-red-500 text-white px-6 py-3 rounded mb-4">
            {cartError}
          </div>
        )}
        <div className="text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Your cart is empty
          </h2>
          <p className="text-gray-600 mb-8">
            Start shopping to add items to your cart
          </p>
          <Link
            to="/"
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold px-8 py-3 rounded-full hover:shadow-lg transform transition-all duration-300 hover:scale-105"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 bg-gray-50">
      <div className="container mx-auto px-6 py-12">
        {cartError && (
          <div className="bg-red-500 text-white px-6 py-3 rounded mb-6">
            {cartError}
          </div>
        )}
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Shopping Cart</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {cartItems.map((item) => {
              const imageUrl = item.productId?.image?.startsWith("http")
                ? item.productId.image
                : `http://localhost:5000${item.productId?.image}`;
              return (
                <div
                  key={item._id || item.productId?._id}
                  className="bg-white rounded-2xl p-6 shadow-lg"
                >
                  <div className="flex items-center space-x-6">
                    <img
                      src={imageUrl}
                      alt={item.productId?.name || "Product"}
                      className="w-20 h-20 object-cover rounded-xl"
                    />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {item.productId?.name || "Unknown Product"}
                      </h3>
                      <p className="text-purple-600 font-bold text-lg">
                        ${item.productId?.price || 0}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() =>
                          updateQuantity(item.productId?._id, item.quantity - 1)
                        }
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.productId?._id, item.quantity + 1)
                        }
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-800">
                        $
                        {((item.productId?.price || 0) * item.quantity).toFixed(
                          2
                        )}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId?._id)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg h-fit">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              Order Summary
            </h3>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold">${totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-semibold text-green-600">Free</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax</span>
                <span className="font-semibold">
                  ${(totalAmount * 0.1).toFixed(2)}
                </span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    ${(totalAmount * 1.1).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <Link
              to="/checkout"
              className="w-full block text-center bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-4 rounded-xl hover:shadow-lg transform transition-all duration-300 hover:scale-105 mb-4"
            >
              Proceed to Checkout
            </Link>

            <button
              onClick={clearCart}
              className="w-full text-gray-600 font-medium py-2 hover:text-gray-800 transition-colors"
            >
              Clear Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
