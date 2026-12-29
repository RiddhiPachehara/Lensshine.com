import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { formatINR } from '@/lib/currency';

const Cart = () => {
  const navigate = useNavigate();
  const { items: cartItems, subtotal, updateQuantity, removeItem, refreshStock } = useCart();

  // Refresh live stock & prices from Supabase when opening the cart
  useEffect(() => {
    void refreshStock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shipping = subtotal > 500 || subtotal === 0 ? 0 : 50;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;
  const hasOutOfStock = cartItems.some((item) => item.maxStock <= 0 || item.quantity > item.maxStock);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-background px-4 sm:px-6 py-6 sm:py-10"
    >
      <div className="max-w-2xl mx-auto">
        <p className="section-eyebrow mb-1">Your Selection</p>
        <h1 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-6">
          Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 bg-card border border-border rounded-lg px-6"
          >
            <ShoppingBag className="h-14 w-14 text-muted-foreground mx-auto mb-4" strokeWidth={1.4} />
            <h2 className="font-serif text-xl font-medium text-foreground mb-2">
              Your cart is empty
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Add some eyewear to get started
            </p>
            <Button
              onClick={() => navigate('/shop')}
              className="btn-neon rounded-sm px-7 h-10 text-xs uppercase tracking-[0.15em]"
            >
              Continue Shopping
            </Button>
          </motion.div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="space-y-4 mb-8">
              {cartItems.map((item, index) => {
                const productHref = `/product/${item.productId}`;
                const itemOutOfStock = item.maxStock <= 0;
                const exceedsStock = item.maxStock > 0 && item.quantity > item.maxStock;

                return (
                  <motion.div
                    key={item.productId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.05 }}
                    className="bg-card rounded-md p-4 border border-border"
                  >
                    <div className="flex gap-4 items-center">
                      {/* Clickable Product Image */}
                      <Link
                        to={productHref}
                        className="w-20 h-20 rounded-sm overflow-hidden flex-shrink-0 bg-secondary border border-border/60 hover:opacity-90 transition-opacity"
                        aria-label={`View ${item.name}`}
                      >
                        <img
                          src={item.image || '/placeholder.svg'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      {/* Clickable Product Title & Details */}
                      <div className="flex-1 min-w-0">
                        <Link
                          to={productHref}
                          className="font-serif text-base sm:text-lg font-medium text-foreground hover:text-primary transition-colors block truncate"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-muted-foreground tabular-nums mt-0.5">
                          {formatINR(item.price)}
                        </p>
                        {item.prescription && (
                          <p className="text-xs text-primary mt-0.5">
                            ✓ Prescription added
                          </p>
                        )}
                        {itemOutOfStock ? (
                          <p className="text-xs text-destructive font-medium mt-0.5">
                            Out of stock — please remove to proceed
                          </p>
                        ) : exceedsStock ? (
                          <p className="text-xs text-destructive font-medium mt-0.5">
                            Only {item.maxStock} available in stock
                          </p>
                        ) : (
                          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                            In stock ({item.maxStock} available)
                          </p>
                        )}
                      </div>

                      {/* Quantity & Remove Controls (isolated from navigation) */}
                      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <div className="flex items-center gap-1 bg-secondary rounded-sm p-1 border border-border/60">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              void updateQuantity(item.productId, item.quantity - 1);
                            }}
                            className="h-7 w-7"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-7 text-center text-sm font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={item.maxStock > 0 && item.quantity >= item.maxStock}
                            onClick={(e) => {
                              e.stopPropagation();
                              void updateQuantity(item.productId, item.quantity + 1);
                            }}
                            className="h-7 w-7"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            void removeItem(item.productId);
                          }}
                          className="h-8 w-8 text-destructive hover:text-destructive/80"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Order Summary */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="bg-card rounded-md p-6 border border-border"
            >
              <h3 className="font-serif text-xl font-medium text-foreground mb-4">
                Order Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-foreground tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-foreground tabular-nums">
                    {shipping === 0 ? 'Free' : formatINR(shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (8%)</span>
                  <span className="text-foreground tabular-nums">{formatINR(tax)}</span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between font-semibold">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground text-lg tabular-nums">{formatINR(total)}</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => navigate('/checkout')}
                disabled={hasOutOfStock}
                className="w-full mt-6 btn-neon h-11 rounded-sm text-xs uppercase tracking-[0.16em]"
              >
                {hasOutOfStock ? 'Adjust Out-of-Stock Items' : 'Proceed to Checkout'}
              </Button>

              {shipping > 0 && (
                <p className="text-xs text-muted-foreground text-center mt-3 tabular-nums">
                  Add {formatINR(Math.max(0, 500 - subtotal))} more for free shipping
                </p>
              )}
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default Cart;
