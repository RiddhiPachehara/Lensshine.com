import React, { useState, useEffect } from 'react';
import { RefreshCw, Package, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { formatINR } from '@/lib/currency';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const OrdersManager: React.FC = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            id,
            product_id,
            quantity,
            price,
            products (name)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      console.error('Error loading orders:', error);
      toast({
        title: 'Error loading orders',
        description: error?.message || 'Could not load orders from Supabase.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, nextStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId);

      if (error) throw error;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      toast({
        title: 'Order status updated',
        description: `Order #${orderId.slice(0, 8)} marked as ${nextStatus}.`,
      });
    } catch (error: any) {
      toast({
        title: 'Update failed',
        description: error?.message || 'Failed to update order status.',
        variant: 'destructive',
      });
    }
  };

  const getPaymentStatusLabel = (order: any): string => {
    if (order.payment_status) {
      return String(order.payment_status).toLowerCase() === 'paid'
        ? 'Paid'
        : 'Pending / Unpaid';
    }
    const fromAddr = order.shipping_address?.payment_status;
    if (fromAddr && String(fromAddr).toLowerCase() === 'paid') {
      return 'Paid';
    }
    return 'Pending / Unpaid';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-xl font-medium text-foreground">
            Order Management
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Payment status is tracked separately from order fulfillment status.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void fetchOrders()}
          className="btn-ghost-neon rounded-sm"
        >
          <RefreshCw className="h-3.5 w-3.5 mr-2" />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground text-sm">
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-card border border-border rounded-md p-10 text-center">
          <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3" strokeWidth={1.4} />
          <p className="text-foreground font-medium">No orders yet</p>
          <p className="text-xs text-muted-foreground mt-1">
            Orders placed from checkout will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const addr = order.shipping_address || {};
            const customerName = `${addr.firstName || ''} ${addr.lastName || ''}`.trim() || 'Guest Customer';
            const paymentLabel = getPaymentStatusLabel(order);

            return (
              <div
                key={order.id}
                className="bg-card border border-border rounded-md p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
                  <div>
                    <h4 className="font-serif text-lg font-medium text-foreground">
                      Order #{String(order.id).slice(0, 8)}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {order.created_at ? new Date(order.created_at).toLocaleString('en-IN') : '—'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge
                      variant="outline"
                      className={`rounded-sm text-[11px] inline-flex items-center gap-1 ${
                        paymentLabel === 'Paid'
                          ? 'border-emerald-500/40 text-emerald-700 dark:text-emerald-400'
                          : 'border-amber-500/40 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      Payment: {paymentLabel}
                    </Badge>

                    <div className="w-36">
                      <Select
                        value={order.status || 'Pending'}
                        onValueChange={(value) => void updateOrderStatus(order.id, value)}
                      >
                        <SelectTrigger className="h-8 text-xs bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map((st) => (
                            <SelectItem key={st} value={st} className="text-xs">
                              {st}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <span className="font-serif text-lg font-semibold text-foreground tabular-nums">
                      {formatINR(order.total_amount)}
                    </span>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="grid sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-1">
                      Customer
                    </p>
                    <p className="font-medium text-foreground">{customerName}</p>
                    {addr.email && <p className="text-muted-foreground">{addr.email}</p>}
                    {addr.phone && <p className="text-muted-foreground">{addr.phone}</p>}
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-1">
                      Shipping Address
                    </p>
                    <p className="text-muted-foreground">
                      {[addr.address, addr.city, addr.postalCode].filter(Boolean).join(', ') || 'Not provided'}
                    </p>
                  </div>
                </div>

                {/* Order Items */}
                {order.order_items && order.order_items.length > 0 && (
                  <div className="border-t border-border/70 pt-3 space-y-1.5 text-sm">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
                      Items
                    </p>
                    {order.order_items.map((item: any) => (
                      <div key={item.id} className="flex justify-between gap-2">
                        <span className="text-foreground">
                          {item.products?.name || 'Eyewear Item'} × {item.quantity}
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          {formatINR(Number(item.price) * Number(item.quantity))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersManager;
