import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeaturedProducts, fetchCategories } from '../store/slices/productSlice';
import ProductCard from '../components/product/ProductCard';
import Loader from '../components/common/Loader';
import { HiOutlineTruck, HiOutlineShieldCheck, HiOutlineClock, HiOutlineCurrencyRupee } from 'react-icons/hi';

const Home = () => {
  const dispatch = useDispatch();
  const { featured, categories, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  const features = [
    { icon: HiOutlineTruck, title: 'Free Delivery', desc: 'On orders above ₹500' },
    { icon: HiOutlineClock, title: 'Express Delivery', desc: '2-hour delivery slots' },
    { icon: HiOutlineShieldCheck, title: 'Quality Assured', desc: '100% quality products' },
    { icon: HiOutlineCurrencyRupee, title: 'Best Prices', desc: 'Lowest prices guaranteed' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-700 via-primary-600 to-emerald-500 text-white">
  <div className="max-w-7xl mx-auto px-4 py-16 md:py-24">
    
    <div className="grid md:grid-cols-2 items-center gap-10">

      {/* Left Content */}
      <div>
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
          Fresh Groceries<br />Delivered to Your Door
        </h1>

        <p className="text-lg text-primary-100 mb-8">
          Shop from a wide range of fresh fruits, vegetables, dairy products, and everyday essentials.
          Get them delivered in as fast as 2 hours.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link to="/products" className="bg-white text-primary-700 font-semibold px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors">
            Shop Now
          </Link>

          <Link to="/products?isFeatured=true" className="border-2 border-white text-white font-semibold px-8 py-3 rounded-lg hover:bg-white/10 transition-colors">
            View Offers
          </Link>
        </div>
      </div>

      {/* Right Image */}
      <div className="hidden md:flex justify-end">
        <img
          src="/images/grocery-hero.png"
          alt="Fresh groceries"
      
           className="w-[420px] object-contain drop-shadow-2xl hero-float"
        />
      </div>

    </div>

  </div>
</section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 -mt-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((feature) => (
            <div key={feature.title} className="card p-4 flex items-center gap-3">
              <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center shrink-0">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-gray-900">{feature.title}</h3>
                <p className="text-xs text-gray-500">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
            <Link to="/products" className="text-sm text-primary-600 hover:underline font-medium">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="text-center group"
              >
                <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden mb-2 group-hover:shadow-md transition-shadow">
                  <img
                    src={cat.image?.url || 'https://via.placeholder.com/200x200?text=' + cat.name}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <p className="text-sm font-medium text-gray-700 group-hover:text-primary-600 transition-colors">
                  {cat.name}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
          <Link to="/products?isFeatured=true" className="text-sm text-primary-600 hover:underline font-medium">
            View All
          </Link>
        </div>
        {loading ? (
          <Loader />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {featured.slice(0, 12).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
        {!loading && featured.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>No featured products yet. Check back soon!</p>
          </div>
        )}
      </section>

      {/* Banner */}
      <section className="bg-emerald-50 py-12">
  <div className="max-w-7xl mx-auto px-4 text-center">

    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
      Why Choose Our Grocery Store?
    </h2>

    <p className="text-gray-600 mb-10 max-w-lg mx-auto">
      We provide the freshest groceries, best prices, and fast delivery to make your shopping experience simple and enjoyable.
    </p>

    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">

      {/* Feature 1 */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="text-3xl mb-3">🥦</div>
        <h3 className="font-semibold text-gray-900">Fresh Products</h3>
        <p className="text-sm text-gray-600">
          High-quality fruits, vegetables, and groceries sourced daily.
        </p>
      </div>

      {/* Feature 2 */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="text-3xl mb-3">🚚</div>
        <h3 className="font-semibold text-gray-900">Fast Delivery</h3>
        <p className="text-sm text-gray-600">
          Quick and reliable delivery directly to your doorstep.
        </p>
      </div>

      {/* Feature 3 */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="text-3xl mb-3">💰</div>
        <h3 className="font-semibold text-gray-900">Best Prices</h3>
        <p className="text-sm text-gray-600">
          Affordable prices and daily deals on essential groceries.
        </p>
      </div>

      {/* Feature 4 */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="text-3xl mb-3">🔒</div>
        <h3 className="font-semibold text-gray-900">Secure Payment</h3>
        <p className="text-sm text-gray-600">
          Safe and trusted payment options for worry-free shopping.
        </p>
      </div>

    </div>

  </div>
</section>
    </div>
  );
};

export default Home;
