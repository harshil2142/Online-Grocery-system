import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, setFilters } from '../store/slices/productSlice';
import ProductCard from '../components/product/ProductCard';
import ProductFilter from '../components/product/ProductFilter';
import Loader from '../components/common/Loader';
import ErrorMessage from '../components/common/ErrorMessage';
import { HiOutlineAdjustments, HiOutlineX } from 'react-icons/hi';

const ProductListing = () => {
  const [showFilter, setShowFilter] = useState(false);
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { items, loading, error, pagination, filters } = useSelector((state) => state.products);

  // Sync URL params to filters
  useEffect(() => {
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const isFeatured = searchParams.get('isFeatured') || '';

    dispatch(setFilters({ search, category }));
    dispatch(
      fetchProducts({
        ...filters,
        search,
        category,
        isFeatured: isFeatured || undefined,
      })
    );
  }, [searchParams]); // eslint-disable-line

  // Fetch when filters change
  useEffect(() => {
    const params = { ...filters };
    Object.keys(params).forEach((key) => {
      if (!params[key]) delete params[key];
    });
    dispatch(fetchProducts(params));
  }, [filters.category, filters.minPrice, filters.maxPrice, filters.sort, filters.page]); // eslint-disable-line

  const handlePageChange = (page) => {
    dispatch(setFilters({ page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {filters.search ? `Results for "${filters.search}"` : 'All Products'}
          </h1>
          {pagination && (
            <p className="text-sm text-gray-500 mt-1">{pagination.total} products found</p>
          )}
        </div>
        <button
          onClick={() => setShowFilter(!showFilter)}
          className="lg:hidden btn-secondary text-sm py-2 px-3"
        >
          <HiOutlineAdjustments className="w-5 h-5" />
          Filters
        </button>
      </div>

      <div className="flex gap-6">
        {/* Desktop filter sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-28">
            <ProductFilter />
          </div>
        </aside>

        {/* Mobile filter overlay */}
        {showFilter && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowFilter(false)} />
            <div className="absolute right-0 top-0 h-full w-80 bg-gray-50 p-4 overflow-y-auto">
              <ProductFilter onClose={() => setShowFilter(false)} />
            </div>
          </div>
        )}

        {/* Products grid */}
        <div className="flex-1">
          {loading ? (
            <Loader />
          ) : error ? (
            <ErrorMessage message={error} onRetry={() => dispatch(fetchProducts(filters))} />
          ) : items.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-xl text-gray-500 mb-2">No products found</p>
              <p className="text-sm text-gray-400">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {items.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    className="btn-secondary text-sm py-2 px-3 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                          pagination.page === page
                            ? 'bg-primary-600 text-white'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.pages}
                    className="btn-secondary text-sm py-2 px-3 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductListing;
