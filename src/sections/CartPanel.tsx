import { X, Minus, Plus, ShoppingBag, Trash2, CreditCard } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCheckout } from '@/hooks/useCheckout';

export default function CartPanel() {
  const {
    items,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
    clearCart,
  } = useCart();
  const { checkout, isLoading: isCheckingOut } = useCheckout();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;
    await checkout(items);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-espresso/20 backdrop-blur-sm z-50 transition-opacity duration-500 ${
          isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsCartOpen(false)}
      />

      {/* Panel */}
      <div
        className={`fixed top-0 right-0 bottom-0 w-full max-w-md bg-blush-100 shadow-2xl z-50 transition-transform duration-500 ease-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-espresso/10">
            <div className="flex items-center gap-3">
              <ShoppingBag className="w-5 h-5 text-coral" />
              <h2 className="font-serif text-xl text-espresso">
                Your Cart ({totalItems})
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-espresso/60 hover:text-coral transition-colors"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <ShoppingBag className="w-16 h-16 text-espresso/20 mb-4" />
                <p className="font-serif text-xl text-espresso mb-2">
                  Your cart is empty
                </p>
                <p className="font-sans text-sm text-taupe mb-6">
                  Add some beautiful blooms to get started.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="btn-primary"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 bg-white rounded-2xl border border-espresso/5"
                  >
                    {/* Image */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-base text-espresso truncate">
                        {item.name}
                      </h3>
                      <p className="font-sans text-sm text-taupe mb-2">
                        {formatPrice(item.price)}
                      </p>

                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="w-7 h-7 rounded-full bg-blush-100 flex items-center justify-center text-espresso hover:bg-coral hover:text-white transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-sans text-sm text-espresso w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="w-7 h-7 rounded-full bg-blush-100 flex items-center justify-center text-espresso hover:bg-coral hover:text-white transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 text-taupe hover:text-coral transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="p-6 border-t border-espresso/10 bg-blush-100">
              <div className="flex items-center justify-between mb-4">
                <span className="font-sans text-taupe">Subtotal</span>
                <span className="font-serif text-xl text-espresso">
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <p className="font-sans text-xs text-taupe mb-4">
                Shipping calculated at checkout
              </p>
              <button 
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCheckingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Proceed to Checkout
                  </>
                )}
              </button>
              <button
                onClick={clearCart}
                className="w-full mt-3 font-sans text-sm text-taupe hover:text-coral transition-colors"
              >
                Clear Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
