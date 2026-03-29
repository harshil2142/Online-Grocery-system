import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Layout from './components/layout/Layout';
import Loader from './components/common/Loader';
import ProtectedRoute from './components/common/ProtectedRoute';
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import { fetchCart } from './store/slices/cartSlice';
import { fetchWishlist } from './store/slices/wishlistSlice';
import Coupons from './pages/admin/Coupons';
import CouponAnalytics from "./pages/admin/CouponAnalytics";


// Lazy loaded pagess
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ProductListing = lazy(() => import('./pages/ProductListing'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Orders = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Profile = lazy(() => import('./pages/Profile'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'));
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const AddBlog = lazy(() => import('./pages/admin/AddBlog'));
const EditBlog = lazy(() => import('./pages/admin/EditBlog'));
const ManageBlogs = lazy(() => import('./pages/admin/ManageBlogs'));
const AddEditCoupon = lazy(() => import('./pages/admin/AddEditCoupon'));



const App = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
  if (user) {
    dispatch(fetchCart());
    dispatch(fetchWishlist());
  }
}, [dispatch, user]);

  return (
    <Layout>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/products" element={<ProductListing />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Protected routes */}
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>}/>
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<BlogDetail />} />
   

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/products" element={<ProtectedRoute roles={['admin']}><ManageProducts /></ProtectedRoute>} />
          <Route path="/admin/orders" element={<ProtectedRoute roles={['admin']}><ManageOrders /></ProtectedRoute>} />
          <Route path="/admin/add-blog"element={<ProtectedRoute roles={['admin']}><AddBlog /></ProtectedRoute>}/>
          <Route path="/admin/blogs/edit/:id" element={<ProtectedRoute roles={['admin']}><EditBlog /></ProtectedRoute>}/>
          <Route path="/admin/blogs"element={<ProtectedRoute roles={['admin']}> <ManageBlogs /></ProtectedRoute>}/>
          <Route path="/admin/coupons"element={<ProtectedRoute roles={['admin']}><Coupons /></ProtectedRoute>}/>
          <Route path="/admin/coupon"element={<ProtectedRoute roles={['admin']}><Coupons /></ProtectedRoute>}/>
          <Route path="/admin/add-coupon"element={<ProtectedRoute roles={['admin']}><AddEditCoupon /></ProtectedRoute>}/>
          <Route path="/admin/edit-coupon/:id"element={<ProtectedRoute roles={['admin']}><AddEditCoupon /></ProtectedRoute>}/>
          <Route path="/admin/coupon-analytics" element={<ProtectedRoute roles={['admin']}><CouponAnalytics /></ProtectedRoute>}/>
</Routes>
        
          
      </Suspense>
    </Layout>
  );
};

export default App;
