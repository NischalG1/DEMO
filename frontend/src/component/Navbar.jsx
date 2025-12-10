import { Link, useNavigate,useLocation  } from "react-router-dom";
import { useCart } from "./CartContext.jsx";
import { useState, useEffect } from "react";



function Navbar({ user, onLogout }) {
  const { totalItems } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
const isHome = location.pathname === "/";


  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  // Dynamic colors
 const linkColor = isHome
  ? (isScrolled ? "text-gray-800 hover:text-purple-600" : "text-white hover:text-purple-400")
  : "text-black hover:text-purple-600";

 // Greeting text color
const greetingColor = isHome
  ? (isScrolled ? "text-gray-800" : "text-white")
  : "text-black";
  const buttonStyle = isScrolled
    ? "px-4 py-2 rounded-full font-medium text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg transition-all duration-300"
    : "px-4 py-2 rounded-full font-medium text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg transition-all duration-300";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white/90 backdrop-blur-md shadow-md" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        {/* Brand */}
        <Link
          to="/"
          className={`text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent`}
        >
          LUXE
        </Link>

        {/* Nav Links */}
        <ul className="flex items-center space-x-6">
          <li>
            <Link to="/" className={`font-medium transition-colors duration-300 ${linkColor}`}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/about" className={`font-medium transition-colors duration-300 ${linkColor}`}>
              About
            </Link>
          </li>
          <li>
            <Link to="/contact" className={`font-medium transition-colors duration-300 ${linkColor}`}>
              Contact
            </Link>
          </li>

          {/* Cart */}
          <li>
            <Link to="/cart" className="relative">
              <div className={`${buttonStyle} flex items-center space-x-2`}>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 1.5M7 13l-1.5-1.5m11.5 1.5a2 2 0 11-4 0 2 0 014 0z"
                  />
                </svg>
                <span className="font-medium">Cart</span>
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
                    {totalItems}
                  </span>
                )}
              </div>
            </Link>
          </li>

          {/* Auth Buttons */}
          {user ? (
            <>
              {user.role === "admin" && (
                <li>
                  <Link to="/admin" className={buttonStyle}>
                    Dashboard
                  </Link>
                </li>
              )}
              <li className={`font-medium ${greetingColor}`}>
                Hi,{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 font-semibold">
                  {user.username}
                </span>
              </li>
              <li>
                <button onClick={handleLogout} className={buttonStyle}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className={buttonStyle}>
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className={buttonStyle}>
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
