import { useState, useEffect, useMemo } from "react";
import { Search, SlidersHorizontal, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { ref, get } from "firebase/database";
import { rtdb } from "../../api/firebase/config";
import type { Product } from "@/types"; // Adjust import path if needed

export default function Shop() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search and Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-low" | "price-high">("featured");

  const { addToCart } = useCart();

  // 1. Fetch all products from Firebase
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsRef = ref(rtdb, "products");
        const snapshot = await get(productsRef);

        if (snapshot.exists()) {
          const data = snapshot.val();
          const productsList = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          })) as Product[];

          setAllProducts(productsList);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // 2. Filter and Sort Logic (Runs instantly when search or sort changes)
  const displayedProducts = useMemo(() => {
    let filtered = allProducts.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    switch (sortBy) {
      case "price-low":
        return filtered.sort((a, b) => a.price - b.price);
      case "price-high":
        return filtered.sort((a, b) => b.price - a.price);
      case "featured":
      default:
        // You can add complex 'featured' logic later, for now we leave it as fetched
        return filtered;
    }
  }, [allProducts, searchQuery, sortBy]);

  // San Francisco USD Formatter
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-100 text-[#c42d43]/60 italic">
        Loading the floral collection...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f7] pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-4xl lg:text-5xl text-[#c42d43] mb-4">
            Shop the Collection
          </h1>
          <p className="font-sans text-taupe max-w-2xl mx-auto">
            Browse our complete selection of fresh, sustainably sourced stems and bespoke arrangements delivered across the Bay Area.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-12 bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
          
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              type="text"
              placeholder="Search arrangements (e.g., Peony)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-stone-50 border-none rounded-xl font-sans text-sm text-[#c42d43] focus:ring-2 focus:ring-coral/20 outline-none transition-all"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <SlidersHorizontal className="w-5 h-5 text-stone-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full md:w-48 py-3 px-4 bg-stone-50 border-none rounded-xl font-sans text-sm text-[#c42d43] focus:ring-2 focus:ring-coral/20 outline-none cursor-pointer appearance-none"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {displayedProducts.map((product) => (
              <div key={product.id} className="product-card group animate-fade-in-up">
                <div className="pill-outline aspect-[3/4] mb-6 relative overflow-hidden transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-lift group-hover:border-coral/30">
                  <img
                    src={product.imgUrl}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  
                  {/* Hover Modal Overlay */}
                  <div className="absolute inset-0 bg-[#c42d43]/70 backdrop-blur-md opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex flex-col items-center justify-center p-6 text-center">
                    <p className="text-white font-sans text-sm mb-4">{product.description}</p>
                    <p className="text-white font-serif text-2xl mb-6">{formatPrice(product.price)}</p>
                    <button
                      onClick={() => addToCart(product)}
                      className="w-full bg-white text-[#c42d43] py-3 rounded-full font-sans text-sm font-medium flex justify-center items-center gap-2 shadow-card hover:bg-coral hover:text-white transition-all duration-300"
                    >
                      <Plus className="w-4 h-4" />
                      Add to Cart
                    </button>
                  </div>
                </div>
                
                <div className="text-center">
                  <h3 className="font-serif text-lg text-[#c42d43] mb-1">
                    {product.name}
                  </h3>
                  <p className="font-sans text-sm text-taupe mb-2">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-20 bg-white rounded-3xl border border-stone-100">
            <h3 className="font-serif text-2xl text-[#c42d43] mb-2">No arrangements found</h3>
            <p className="font-sans text-taupe mb-6">
              We couldn't find any blooms matching "{searchQuery}".
            </p>
            <button 
              onClick={() => setSearchQuery("")}
              className="font-sans text-sm font-semibold tracking-widest uppercase text-coral hover:text-[#c42d43] transition-colors"
            >
              Clear Search
            </button>
          </div>
        )}

      </div>
    </div>
  );
}