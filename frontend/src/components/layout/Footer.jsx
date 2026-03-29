import { Link } from 'react-router-dom';
import { HiOutlineMail, HiOutlinePhone } from 'react-icons/hi';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">F</span>
              </div>
              <span className="text-xl font-bold text-white">
                Fresh<span className="text-primary-400">Cart</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Your one-stop shop for fresh groceries. Quality products delivered right to your doorstep.
            </p>
            <div className="flex flex-col gap-2 text-sm">
              <a href="mailto:support@freshcart.com" className="flex items-center gap-2 hover:text-primary-400">
                <HiOutlineMail className="w-4 h-4" /> support@freshcart.com
              </a>
              <a href="tel:+911800123456" className="flex items-center gap-2 hover:text-primary-400">
                <HiOutlinePhone className="w-4 h-4" /> 1800-123-456
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-primary-400 transition-colors">All Products</Link></li>
              <li><Link to="/products?isFeatured=true" className="hover:text-primary-400 transition-colors">Featured</Link></li>
              <li><Link to="/orders" className="hover:text-primary-400 transition-colors">Track Order</Link></li>
              <li><Link to="/profile" className="hover:text-primary-400 transition-colors">My Account</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4">Categories</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products?category=fruits-vegetables" className="hover:text-primary-400 transition-colors">Fruits & Vegetables</Link></li>
              <li><Link to="/products?category=dairy" className="hover:text-primary-400 transition-colors">Dairy & Bakery</Link></li>
              <li><Link to="/products?category=beverages" className="hover:text-primary-400 transition-colors">Beverages</Link></li>
              <li><Link to="/products?category=staples" className="hover:text-primary-400 transition-colors">Staples</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-primary-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary-400 transition-colors">Return Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} FreshCart. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
