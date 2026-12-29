import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { getProductStock } from '@/lib/product';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  maxStock: number;
  prescription?: boolean;
  lensDetails?: Record<string, any> | null;
}

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isLoaded: boolean;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => Promise<boolean>;
  updateQuantity: (productId: string, newQuantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshStock: () => Promise<CartItem[]>;
}

const STORAGE_KEY = 'lensshine-cart-v1';

const CartContext = createContext<CartContextType | undefined>(undefined);

function readLocalCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (it) => it && typeof it.productId === 'string' && Number(it.quantity) > 0
    );
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<CartItem[]>(() => readLocalCart());
  const [isLoaded, setIsLoaded] = useState(false);

  // Persist to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  // Sync from Supabase cart_items when a user logs in (without losing local guest items)
  useEffect(() => {
    let active = true;

    const loadUserCart = async () => {
      if (!user) {
        setIsLoaded(true);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('cart_items')
          .select(`
            id,
            product_id,
            quantity,
            products (
              id,
              name,
              price,
              stock,
              product_images (path, position)
            )
          `)
          .eq('user_id', user.id);

        if (!active) return;

        if (!error && data && data.length > 0) {
          const remoteItems: CartItem[] = data
            .filter((row: any) => row.products && row.product_id)
            .map((row: any) => {
              const prod = row.products;
              const sortedImgs = (prod.product_images || []).slice().sort(
                (a: any, b: any) => (a.position ?? 0) - (b.position ?? 0)
              );
              const stock = getProductStock(prod);
              return {
                productId: prod.id,
                name: prod.name,
                price: Number(prod.price) || 0,
                image: sortedImgs[0]?.path || '/placeholder.svg',
                quantity: Math.min(Math.max(1, Number(row.quantity) || 1), Math.max(1, stock || 1)),
                maxStock: stock,
              };
            });

          // Merge remote items with any local items not yet in remote
          setItems((prev) => {
            const merged = new Map<string, CartItem>();
            remoteItems.forEach((it) => merged.set(it.productId, it));
            prev.forEach((localIt) => {
              if (!merged.has(localIt.productId)) {
                merged.set(localIt.productId, localIt);
              }
            });
            return Array.from(merged.values());
          });
        }
      } catch (err) {
        console.warn('Cart sync notice:', err);
      } finally {
        if (active) setIsLoaded(true);
      }
    };

    loadUserCart();
    return () => {
      active = false;
    };
  }, [user]);

  const refreshStock = useCallback(async (): Promise<CartItem[]> => {
    const productIds = items.map((it) => it.productId).filter((id) =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    );
    if (productIds.length === 0) return items;

    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, stock')
        .in('id', productIds);

      if (error || !data) return items;

      const stockMap = new Map<string, { stock: number; price: number; name: string }>();
      data.forEach((row: any) => {
        stockMap.set(row.id, {
          stock: getProductStock(row),
          price: Number(row.price) || 0,
          name: row.name,
        });
      });

      const updated = items.map((it) => {
        const live = stockMap.get(it.productId);
        if (!live) return it;
        return {
          ...it,
          name: live.name,
          price: live.price,
          maxStock: live.stock,
        };
      });
      setItems(updated);
      return updated;
    } catch {
      return items;
    }
  }, [items]);

  const syncRemoteQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!user) return;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId);
      if (!isUuid) return;

      try {
        if (quantity <= 0) {
          await supabase
            .from('cart_items')
            .delete()
            .eq('user_id', user.id)
            .eq('product_id', productId);
          return;
        }

        const { data: existing } = await supabase
          .from('cart_items')
          .select('id')
          .eq('user_id', user.id)
          .eq('product_id', productId)
          .maybeSingle();

        if (existing?.id) {
          await supabase
            .from('cart_items')
            .update({ quantity })
            .eq('id', existing.id);
        } else {
          await supabase.from('cart_items').insert({
            user_id: user.id,
            product_id: productId,
            quantity,
          });
        }
      } catch (err) {
        console.warn('Cart DB sync notice:', err);
      }
    },
    [user]
  );

  const addItem = useCallback(
    async (newItem: Omit<CartItem, 'quantity'>, quantity = 1): Promise<boolean> => {
      const safeQty = Math.max(1, Math.floor(quantity));
      let liveStock = newItem.maxStock;

      // Validate live stock from Supabase if it's a real DB product
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(newItem.productId);
      if (isUuid) {
        try {
          const { data } = await supabase
            .from('products')
            .select('stock')
            .eq('id', newItem.productId)
            .maybeSingle();
          if (data) {
            liveStock = getProductStock(data);
          }
        } catch {
          // keep passed maxStock if network check fails
        }
      }

      if (liveStock <= 0) {
        toast({
          title: 'Out of Stock',
          description: `${newItem.name} is currently out of stock.`,
          variant: 'destructive',
        });
        return false;
      }

      let nextQtyForSync = safeQty;
      let exceeded = false;

      setItems((prev) => {
        const existingIndex = prev.findIndex((it) => it.productId === newItem.productId);
        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          const desired = existing.quantity + safeQty;
          if (desired > liveStock) {
            exceeded = true;
            nextQtyForSync = liveStock;
          } else {
            nextQtyForSync = desired;
          }
          const next = [...prev];
          next[existingIndex] = {
            ...existing,
            ...newItem,
            quantity: nextQtyForSync,
            maxStock: liveStock,
            prescription: newItem.prescription ?? existing.prescription,
            lensDetails: newItem.lensDetails ?? existing.lensDetails,
          };
          return next;
        }

        if (safeQty > liveStock) {
          exceeded = true;
          nextQtyForSync = liveStock;
        }
        return [
          ...prev,
          {
            ...newItem,
            quantity: nextQtyForSync,
            maxStock: liveStock,
          },
        ];
      });

      if (exceeded) {
        toast({
          title: 'Stock limit reached',
          description: `Only ${liveStock} unit${liveStock === 1 ? '' : 's'} of ${newItem.name} available.`,
        });
      } else {
        toast({
          title: 'Added to cart',
          description: `${newItem.name} has been added to your shopping cart.`,
        });
      }

      void syncRemoteQuantity(newItem.productId, nextQtyForSync);
      return true;
    },
    [syncRemoteQuantity, toast]
  );

  const updateQuantity = useCallback(
    async (productId: string, newQuantity: number) => {
      if (newQuantity <= 0) {
        setItems((prev) => prev.filter((it) => it.productId !== productId));
        void syncRemoteQuantity(productId, 0);
        toast({
          title: 'Item removed',
          description: 'Product removed from cart.',
        });
        return;
      }

      const target = items.find((it) => it.productId === productId);
      if (!target) return;

      let cappedQty = Math.floor(newQuantity);
      if (target.maxStock > 0 && cappedQty > target.maxStock) {
        cappedQty = target.maxStock;
        toast({
          title: 'Stock limit reached',
          description: `Only ${target.maxStock} unit${target.maxStock === 1 ? '' : 's'} available.`,
          variant: 'destructive',
        });
      }

      setItems((prev) =>
        prev.map((it) => (it.productId === productId ? { ...it, quantity: cappedQty } : it))
      );
      void syncRemoteQuantity(productId, cappedQty);
    },
    [items, syncRemoteQuantity, toast]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      setItems((prev) => prev.filter((it) => it.productId !== productId));
      void syncRemoteQuantity(productId, 0);
      toast({
        title: 'Item removed',
        description: 'Product removed from cart.',
      });
    },
    [syncRemoteQuantity, toast]
  );

  const clearCart = useCallback(async () => {
    setItems([]);
    if (user) {
      try {
        await supabase.from('cart_items').delete().eq('user_id', user.id);
      } catch (err) {
        console.warn('Clear cart DB sync notice:', err);
      }
    }
  }, [user]);

  const totalItems = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        isLoaded,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshStock,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
};
