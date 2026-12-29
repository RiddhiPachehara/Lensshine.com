import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { formatINR } from '@/lib/currency';
import { getProductStock, isMissingSchemaError } from '@/lib/product';

interface ConfirmedOrder {
  orderId: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

const Checkout = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { items, subtotal, clearCart, refreshStock } = useCart();

  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  });

  useEffect(() => {
    void refreshStock();
    // Pre-fill signed-in customer details when available
    if (user?.email) {
      setFormData((prev) => ({
        ...prev,
        email: prev.email || user.email || '',
        firstName: prev.firstName || (profile?.full_name || '').split(' ')[0] || '',
        lastName: prev.lastName || (profile?.full_name || '').split(' ').slice(1).join(' ') || '',
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profile]);

  const shipping = subtotal > 500 || subtotal === 0 ? 0 : 50;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = (): string | null => {
    if (!formData.email.trim() || !formData.email.includes('@')) {
      return 'Please enter a valid email address.';
    }
    if (!formData.firstName.trim()) {
      return 'Please enter your first name.';
    }
    if (!formData.address.trim()) {
      return 'Please enter your delivery address.';
    }
    if (!formData.city.trim()) {
      return 'Please enter your city.';
    }
    if (!formData.postalCode.trim()) {
      return 'Please enter your postal code.';
    }
    if (!formData.phone.trim()) {
      return 'Please enter your phone number.';
    }
    return null;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      toast({
        title: 'Cart is empty',
        description: 'Please add products before placing an order.',
        variant: 'destructive',
      });
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      toast({
        title: 'Incomplete delivery details',
        description: validationError,
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Validate live inventory from Supabase before creating order
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const liveRows = new Map<string, { id: string; name: string; price: number; stock: number }>();

      for (const item of items) {
        if (!uuidRegex.test(item.productId)) {
          throw new Error(`Product "${item.name}" is no longer available in the catalog.`);
        }
        const { data: prod, error: prodErr } = await supabase
          .from('products')
          .select('id, name, price, stock')
          .eq('id', item.productId)
          .single();

        if (prodErr || !prod) {
          throw new Error(`Could not verify availability for "${item.name}".`);
        }

        const availableStock = getProductStock(prod);
        if (availableStock <= 0) {
          throw new Error(`"${prod.name}" is currently out of stock.`);
        }
        if (availableStock < item.quantity) {
          throw new Error(
            `Only ${availableStock} unit${availableStock === 1 ? '' : 's'} of "${prod.name}" available in stock.`
          );
        }

        liveRows.set(item.productId, {
          id: prod.id,
          name: prod.name,
          price: Number(prod.price) || 0,
          stock: availableStock,
        });
      }

      // Compute authoritative subtotal/total from live DB prices
      const authoritativeSubtotal = items.reduce((sum, it) => {
        const live = liveRows.get(it.productId)!;
        return sum + live.price * it.quantity;
      }, 0);
      const authoritativeShipping = authoritativeSubtotal > 500 ? 0 : 50;
      const authoritativeTax = Math.round(authoritativeSubtotal * 0.08 * 100) / 100;
      const authoritativeTotal = authoritativeSubtotal + authoritativeShipping + authoritativeTax;

      // Payment status strictly separate from order status — NO fake payment transaction
      const shippingPayload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        postalCode: formData.postalCode.trim(),
        payment_status: 'Pending',
        payment_method: 'Pay Later / Pending Payment',
      };

      const orderItemsPayload = items.map((it) => {
        const live = liveRows.get(it.productId)!;
        return {
          product_id: live.id,
          quantity: it.quantity,
          price: live.price,
        };
      });

      let createdOrderId: string | null = null;

      // 2. Try atomic RPC first (if SQL migration has been applied)
      const { data: rpcOrderId, error: rpcError } = await (supabase as any).rpc(
        'place_order_and_decrement_stock',
        {
          p_shipping_address: shippingPayload,
          p_items: orderItemsPayload,
          p_currency: 'INR',
        }
      );

      if (!rpcError && rpcOrderId) {
        createdOrderId = String(rpcOrderId);
      } else if (!rpcError || isMissingSchemaError(rpcError, 'place_order_and_decrement_stock')) {
        // 3. Direct Supabase insert fallback (pre-migration compatible)
        const baseOrderInsert: Record<string, any> = {
          user_id: user?.id || null,
          status: 'Pending',
          total_amount: authoritativeTotal,
          currency: 'INR',
          shipping_address: shippingPayload,
          stripe_payment_intent_id: null,
        };

        // Include dedicated payment_status column when available
        let { data: insertedOrder, error: orderErr } = await supabase
          .from('orders')
          .insert({
            ...baseOrderInsert,
            payment_status: 'pending',
            payment_method: 'pay_later',
          } as any)
          .select('id')
          .single();

        if (orderErr && isMissingSchemaError(orderErr, 'payment_')) {
          const retry = await supabase
            .from('orders')
            .insert(baseOrderInsert as any)
            .select('id')
            .single();
          insertedOrder = retry.data;
          orderErr = retry.error;
        }

        if (orderErr || !insertedOrder) {
          throw new Error(
            orderErr?.message ||
              'Unable to save your order. Please sign in or ensure order permissions are enabled in Supabase.'
          );
        }

        createdOrderId = insertedOrder.id;

        const { error: itemsErr } = await supabase.from('order_items').insert(
          orderItemsPayload.map((row) => ({
            order_id: createdOrderId,
            ...row,
          }))
        );

        if (itemsErr) {
          throw new Error(itemsErr.message || 'Failed to save order items.');
        }

        // Safely decrement stock without allowing negative inventory
        for (const it of items) {
          const live = liveRows.get(it.productId)!;
          const nextStock = Math.max(0, live.stock - it.quantity);
          await supabase
            .from('products')
            .update({ stock: nextStock, updated_at: new Date().toISOString() })
            .eq('id', it.productId)
            .gte('stock', it.quantity);
        }
      } else {
        throw new Error(rpcError.message || 'Failed to place order.');
      }

      // Preserve confirmed details before clearing cart
      setConfirmedOrder({
        orderId: createdOrderId!,
        items: items.map((it) => ({
          name: liveRows.get(it.productId)?.name || it.name,
          quantity: it.quantity,
          price: liveRows.get(it.productId)?.price ?? it.price,
        })),
        subtotal: authoritativeSubtotal,
        shipping: authoritativeShipping,
        tax: authoritativeTax,
        total: authoritativeTotal,
        customerName: `${shippingPayload.firstName} ${shippingPayload.lastName}`.trim(),
        email: shippingPayload.email,
        phone: shippingPayload.phone,
        address: shippingPayload.address,
        city: shippingPayload.city,
        postalCode: shippingPayload.postalCode,
      });

      await clearCart();

      toast({
        title: 'Order placed successfully – Payment pending.',
        description: `Order #${createdOrderId!.slice(0, 8)} has been recorded with payment status Pending / Unpaid.`,
      });
    } catch (error: any) {
      console.error('Order placement error:', error);
      toast({
        title: 'Could not place order',
        description: error?.message || 'Please check your details and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Order confirmation screen
  if (confirmedOrder) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-screen bg-background px-4 sm:px-6 py-10 sm:py-14"
      >
        <div className="max-w-2xl mx-auto bg-card border border-border rounded-lg p-6 sm:p-10 shadow-sm">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-full bg-secondary border border-primary/40 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-7 w-7 text-primary" strokeWidth={1.7} />
            </div>
            <p className="section-eyebrow mb-2">Order Confirmed</p>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-2">
              Order placed successfully – Payment pending.
            </h1>
            <p className="text-sm text-muted-foreground">
              Reference: <span className="font-medium text-foreground">#{confirmedOrder.orderId.slice(0, 8)}</span>
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-6 p-4 rounded-md bg-secondary/50 border border-border text-sm">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">Order Status</p>
              <p className="font-medium text-foreground">Pending</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">Payment Status</p>
              <p className="font-medium text-amber-700 dark:text-amber-400 inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Pending / Unpaid
              </p>
            </div>
            <div className="sm:col-span-2 pt-2 border-t border-border/70">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mb-1">Delivery Details</p>
              <p className="text-foreground">{confirmedOrder.customerName} · {confirmedOrder.phone}</p>
              <p className="text-muted-foreground">{confirmedOrder.email}</p>
              <p className="text-muted-foreground">
                {confirmedOrder.address}, {confirmedOrder.city} – {confirmedOrder.postalCode}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-sm mb-6">
            {confirmedOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span className="text-muted-foreground">
                  {item.name} × {item.quantity}
                </span>
                <span className="text-foreground tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="border-t border-border pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="tabular-nums">
                  {confirmedOrder.shipping === 0 ? 'Free' : formatINR(confirmedOrder.shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (8%)</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.tax)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
                <span>Order Total</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => navigate('/shop')}
              className="btn-neon flex-1 h-10 rounded-sm text-xs uppercase tracking-[0.15em]"
            >
              Continue Shopping
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/account')}
              className="btn-ghost-neon flex-1 h-10 rounded-sm text-xs uppercase tracking-[0.15em]"
            >
              View Order History
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Empty cart guard
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md bg-card border border-border rounded-lg p-10">
          <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" strokeWidth={1.4} />
          <h1 className="font-serif text-2xl font-medium text-foreground mb-2">
            Your cart is empty
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Add eyewear to your cart before proceeding to checkout.
          </p>
          <Button
            onClick={() => navigate('/shop')}
            className="btn-neon rounded-sm px-7 h-10 text-xs uppercase tracking-[0.15em]"
          >
            Browse Eyewear
          </Button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-background px-4 sm:px-6 py-6 sm:py-10"
    >
      <div className="max-w-4xl mx-auto">
        <p className="section-eyebrow mb-1">Order Completion</p>
        <h1 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-8">
          Checkout
        </h1>

        <form onSubmit={handlePlaceOrder} className="grid md:grid-cols-2 gap-8">
          {/* Delivery Details */}
          <div className="space-y-6">
            <div className="bg-card rounded-md p-6 border border-border">
              <h3 className="font-serif text-lg font-medium text-foreground mb-4">
                Contact Information
              </h3>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="your@email.com"
                    className="bg-background mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      required
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className="bg-background mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className="bg-background mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-md p-6 border border-border">
              <h3 className="font-serif text-lg font-medium text-foreground mb-4">
                Shipping Address
              </h3>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    required
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="Street address"
                    className="bg-background mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      required
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      className="bg-background mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="postalCode">Postal Code *</Label>
                    <Input
                      id="postalCode"
                      required
                      value={formData.postalCode}
                      onChange={(e) => handleInputChange('postalCode', e.target.value)}
                      className="bg-background mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="bg-background mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Payment Handling Notice (no fake payment verification) */}
            <div className="bg-card rounded-md p-6 border border-border">
              <h3 className="font-serif text-lg font-medium text-foreground mb-3">
                Payment Status
              </h3>

              <div className="flex items-start gap-3 p-4 bg-secondary/50 rounded-sm border border-primary/25">
                <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sm text-foreground">
                    Pay Later / Pending Payment
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Your order will be placed immediately with payment status marked as{' '}
                    <span className="font-medium text-foreground">Pending / Unpaid</span>.
                    No online payment is charged right now.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-card rounded-md p-6 border border-border h-fit sticky top-24">
            <h3 className="font-serif text-lg font-medium text-foreground mb-4">
              Order Summary
            </h3>

            <div className="space-y-3 mb-6">
              {items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-2 text-sm">
                  <Link
                    to={`/product/${item.productId}`}
                    className="text-muted-foreground hover:text-primary truncate"
                  >
                    {item.name} × {item.quantity}
                  </Link>
                  <span className="text-foreground tabular-nums shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm border-t border-border pt-4">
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
              type="submit"
              disabled={isProcessing}
              className="w-full mt-6 btn-neon h-11 rounded-sm text-xs uppercase tracking-[0.16em]"
            >
              {isProcessing ? 'Placing Order...' : 'Place Order'}
            </Button>

            <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Payment status will be recorded as Pending / Unpaid.</span>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default Checkout;
