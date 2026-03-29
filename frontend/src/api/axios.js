import axios from "axios";
import toast from "react-hot-toast";

// ================= AXIOS INSTANCE =================
const API = axios.create({
  baseURL: "http://localhost:5001/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// ================= REQUEST INTERCEPTOR =================
API.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ================= RESPONSE INTERCEPTOR =================
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    if (error.response?.status === 401) {
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    if (error.response?.status >= 500) {
      toast.error("Server error. Please try again later.");
    } else {
      toast.error(message);
    }

    return Promise.reject(error);
  }
);

// ================= AUTH API =================
export const authAPI = {
  register: (data) => API.post("/auth/register", data),
  login: (data) => API.post("/auth/login", data),
  sendOTP: (data) => API.post("/auth/send-otp", data),
  verifyOTP: (data) => API.post("/auth/verify-otp", data),
  getProfile: () => API.get("/auth/profile"),
  updateProfile: (data) => API.put("/auth/profile", data),
  addAddress: (data) => API.post("/auth/address", data),
  updateAddress: (id, data) => API.put(`/auth/address/${id}`, data),
  deleteAddress: (id) => API.delete(`/auth/address/${id}`),
};

// ================= PRODUCT API =================
export const productAPI = {
  getProducts: (params) => API.get("/products", { params }),
  getProduct: (id) => API.get(`/products/${id}`),
  getFeatured: () => API.get("/products/featured"),
  createProduct: (data) =>
    API.post("/products", data, { headers: { "Content-Type": "multipart/form-data" } }),
  updateProduct: (id, data) =>
    API.put(`/products/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  deleteProduct: (id) => API.delete(`/products/${id}`),
  addReview: (id, data) => API.post(`/products/${id}/reviews`, data),
};

// ================= CATEGORY API =================
export const categoryAPI = {
  getCategories: () => API.get("/categories"),
  getCategory: (id) => API.get(`/categories/${id}`),
  createCategory: (data) =>
    API.post("/categories", data, { headers: { "Content-Type": "multipart/form-data" } }),
  updateCategory: (id, data) =>
    API.put(`/categories/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  deleteCategory: (id) => API.delete(`/categories/${id}`),
};

// ================= CART API =================
export const cartAPI = {
  getCart: () => API.get("/cart"),
  addToCart: (data) => API.post("/cart", data),
  updateItem: (productId, data) => API.put(`/cart/${productId}`, data),
  removeItem: (productId) => API.delete(`/cart/${productId}`),
  clearCart: () => API.delete("/cart"),
};

// ================= WISHLIST API =================
export const wishlistAPI = {
  getWishlist: () => API.get("/wishlist"),
  addToWishlist: (data) => API.post("/wishlist", data),
  removeItem: (productId) => API.delete(`/wishlist/${productId}`),
  clearWishlist: () => API.delete("/wishlist"),
};

// ================= ORDER API =================
export const orderAPI = {
  createOrder: (data) => API.post("/orders", data),
  getOrders: (params) => API.get("/orders", { params }),
  getOrder: (id) => API.get(`/orders/${id}`),
  cancelOrder: (id, data) => API.put(`/orders/${id}/cancel`, data),
  updateStatus: (id, data) => API.put(`/orders/${id}/status`, data),
  getAllOrders: (params) => API.get("/orders/admin/all", { params }),
};

// ================= WAREHOUSE API =================
export const warehouseAPI = {
  checkAvailability: (pincode) => API.get(`/warehouses/check-availability/${pincode}`),
  getWarehouses: () => API.get("/warehouses"),
  createWarehouse: (data) => API.post("/warehouses", data),
  updateWarehouse: (id, data) => API.put(`/warehouses/${id}`, data),
  updateInventory: (id, data) => API.put(`/warehouses/${id}/inventory`, data),
};

// ================= COUPON API =================
export const couponAPI = {
  getCoupons: () => API.get("/coupons"),
  getCouponById: (id) => API.get(`/coupons/${id}`),
  createCoupon: (data) => API.post("/coupons", data),
  generateBulk: (data) => API.post("/coupons/generate-bulk", data),
  updateCoupon: (id, data) => API.put(`/coupons/${id}`, data),
  deleteCoupon: (id) => API.delete(`/coupons/${id}`),

  // ✅ USER
  getActiveCoupons: () => API.get("/coupons/active"),
  getAllCouponsForUser: () => API.get("/coupons/available"),
  validateCoupon: (data) => API.post("/coupons/validate", data),
  autoApply: (data) => API.post("/coupons/auto-apply", data),

  // ✅ ADMIN
  getAnalytics: () => API.get("/coupons/analytics"),
};

// ================= PAYMENT API =================
export const paymentAPI = {
  createCheckoutSession: (data) => API.post("/payment/create-checkout-session", data),
  verifyPayment: (data) => API.post("/payment/verify", data),
};

// ================= BLOG API =================
export const blogAPI = {
  getBlogs: () => API.get("/blogs"),
  getBlog: (id) => API.get(`/blogs/${id}`),
  createBlog: (data) => API.post("/blogs", data, { headers: { "Content-Type": "multipart/form-data" } }),
  updateBlog: (id, data) => API.put(`/blogs/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } }),
  deleteBlog: (id) => API.delete(`/blogs/${id}`),
};

export default API;