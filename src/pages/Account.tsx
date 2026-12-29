import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Eye, Heart, Settings, LogOut, User, Lock, Mail, ArrowRight, Upload, Sparkles, LogIn, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { formatINR } from '@/lib/currency';
import { EditProfileModal } from '@/components/modals/EditProfileModal';
import { useNavigate } from 'react-router-dom';

const Account = () => {
  const { user, profile, isLoading: isAuthLoading, signOut, signIn, signUp, openAuthModal } = useAuth();
  const navigate = useNavigate();
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Inline auth state for unauthenticated view
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [inlineAuthError, setInlineAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchUserData(user.id);
    } else {
      setOrders([]);
      setPrescriptions([]);
      setWishlist([]);
    }
  }, [user]);

  const fetchUserData = async (userId: string) => {
    setLoadingData(true);
    try {
      // 1. Fetch orders
      const { data: orderData } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (name, price)
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (orderData) {
        setOrders(orderData);
      }

      // 2. Fetch prescriptions
      const { data: prescData } = await supabase
        .from('prescriptions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (prescData) {
        setPrescriptions(prescData);
      }

      // 3. Fetch wishlist
      const { data: wishData } = await supabase
        .from('wishlist_items')
        .select(`
          *,
          products (
            id,
            name,
            price,
            product_images (path)
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (wishData) {
        setWishlist(wishData);
      }
    } catch (err) {
      console.error('Error fetching account details:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleInlineAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineAuthError(null);
    if (!authEmail.trim() || !authPassword) {
      setInlineAuthError('Please enter both email and password.');
      return;
    }

    setAuthSubmitting(true);
    let res;
    if (authMode === 'signup') {
      if (!authName.trim()) {
        setInlineAuthError('Please enter your full name.');
        setAuthSubmitting(false);
        return;
      }
      res = await signUp(authEmail, authPassword, authName);
    } else {
      res = await signIn(authEmail, authPassword);
    }
    setAuthSubmitting(false);
    if (res?.error) {
      setInlineAuthError(res.errorMessage || res.error.message || 'Authentication failed.');
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-brand-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // If user is NOT authenticated, show Sign In / Register interface
  if (!user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-background px-4 sm:px-6 py-10 flex items-center justify-center"
      >
        <div className="max-w-md w-full">
          {/* Header Card */}
          <div className="bg-card border border-border rounded-lg p-6 sm:p-8 shadow-sm relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-secondary text-primary mb-3.5 border border-primary/30">
                <User className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-foreground">
                Lensshine Account
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
                Sign in to manage your orders, access your prescriptions, and view your wishlist.
              </p>
            </div>

            {/* Mode Switch Tabs */}
            <div className="flex bg-muted/60 p-1 rounded-xl mb-5 border border-border/40">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  authMode === 'signin' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  authMode === 'signup' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Create Account</span>
              </button>
            </div>

            {/* Auth Form */}
            <form onSubmit={handleInlineAuthSubmit} className="space-y-3.5">
              {authMode === 'signup' && (
                <div>
                  <Label className="text-xs text-muted-foreground mb-1 block">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="e.g. John Smith"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="name@example.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                    required
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground mb-1 block">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                    required
                  />
                </div>
              </div>

              {inlineAuthError && (
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs leading-relaxed">
                  {inlineAuthError}
                </div>
              )}

              <Button
                type="submit"
                disabled={authSubmitting}
                className="w-full btn-neon h-11 text-xs uppercase tracking-[0.16em] rounded-sm mt-2"
              >
                {authSubmitting ? 'Processing...' : authMode === 'signup' ? 'Create Account' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-border/40 text-center">
              <Button
                variant="link"
                onClick={() => navigate('/shop')}
                className="text-xs text-muted-foreground hover:text-brand-primary p-0 h-auto inline-flex items-center gap-1"
              >
                Browse Eyewear Catalog as Guest <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // If user IS authenticated, show their real profile and data
  const displayName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Member';
  const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url || '';
  const memberSince = new Date(profile?.created_at || user.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-background px-3 sm:px-6 py-6"
    >
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-card rounded-lg p-4 sm:p-6 border border-border mb-6 sm:mb-8 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <Avatar className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 ring-2 ring-brand-primary/20">
                <AvatarImage src={avatarUrl} alt={displayName} />
                <AvatarFallback className="bg-brand-primary text-brand-dark font-bold text-base sm:text-lg">
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-serif text-xl sm:text-2xl font-medium text-foreground truncate">
                    {displayName}
                  </h1>
                  {profile?.is_admin && (
                    <span className="bg-brand-primary/15 text-brand-primary text-[10px] font-semibold px-2 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{user.email}</p>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                  Member since {memberSince}
                </p>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              onClick={() => setIsEditModalOpen(true)}
              className="btn-ghost-neon w-full sm:w-auto self-stretch sm:self-center h-10 px-4 shrink-0 justify-center"
            >
              <Settings className="h-4 w-4 mr-2 shrink-0" />
              <span>Edit Profile</span>
            </Button>
          </div>
        </motion.div>

        {/* Account Tabs */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="flex w-full overflow-x-auto sm:grid sm:grid-cols-3 h-auto p-1.5 gap-1.5 bg-muted/60 rounded-xl scrollbar-hide">
            <TabsTrigger 
              value="orders" 
              className="flex-1 min-w-[95px] sm:min-w-0 py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg shrink-0 data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark transition-all"
            >
              <ShoppingBag className="h-4 w-4 mr-1.5 sm:mr-2 shrink-0" />
              <span>Orders ({orders.length})</span>
            </TabsTrigger>
            <TabsTrigger 
              value="prescriptions" 
              className="flex-1 min-w-[115px] sm:min-w-0 py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg shrink-0 data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark transition-all"
            >
              <Eye className="h-4 w-4 mr-1.5 sm:mr-2 shrink-0" />
              <span>Prescriptions ({prescriptions.length})</span>
            </TabsTrigger>
            <TabsTrigger 
              value="wishlist" 
              className="flex-1 min-w-[95px] sm:min-w-0 py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg shrink-0 data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark transition-all"
            >
              <Heart className="h-4 w-4 mr-1.5 sm:mr-2 shrink-0" />
              <span>Wishlist ({wishlist.length})</span>
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4 outline-none">
            {orders.length > 0 ? (
              orders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card rounded-2xl p-4 sm:p-6 border border-border shadow-sm"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-foreground text-sm sm:text-base">
                        Order #{order.id.slice(0, 8)}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs sm:text-sm font-medium text-foreground">
                        {order.status || 'Pending'}
                      </p>
                      <p className="text-[11px] text-amber-700 dark:text-amber-400">
                        Payment: {order.payment_status === 'paid' || order.shipping_address?.payment_status === 'Paid' ? 'Paid' : 'Pending / Unpaid'}
                      </p>
                      <p className="text-base sm:text-lg font-bold text-foreground tabular-nums mt-0.5">
                        {formatINR(order.total_amount || 0)}
                      </p>
                    </div>
                  </div>
                  
                  {order.order_items && order.order_items.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-border/40">
                      {order.order_items.map((item: any, iIndex: number) => (
                        <div key={iIndex} className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-foreground">{item.products?.name || 'Eyewear Frame'} (x{item.quantity})</span>
                          <span className="font-medium tabular-nums">{formatINR(item.price)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))
            ) : (
              <div className="bg-card rounded-2xl p-8 sm:p-12 text-center border border-border/60">
                <div className="w-14 h-14 rounded-2xl bg-muted/80 text-muted-foreground flex items-center justify-center mx-auto mb-3">
                  <ShoppingBag className="h-7 w-7" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">
                  No orders yet
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto mb-5">
                  You haven't placed any orders yet. Discover our trending frames and smart eyewear collections.
                </p>
                <Button onClick={() => navigate('/shop')} className="btn-neon text-xs sm:text-sm h-10 px-5 rounded-xl">
                  Start Shopping
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions" className="space-y-4 outline-none">
            {prescriptions.length > 0 ? (
              prescriptions.map((prescription, index) => (
                <motion.div
                  key={prescription.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card rounded-2xl p-4 sm:p-6 border border-border shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 shrink-0 bg-brand-primary/10 rounded-xl flex items-center justify-center">
                        <Eye className="h-6 w-6 text-brand-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-foreground text-sm sm:text-base truncate">
                          {prescription.file_path ? prescription.file_path.split('/').pop() : 'Vision Prescription'}
                        </h3>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Uploaded on {new Date(prescription.created_at).toLocaleDateString()}
                        </p>
                        <p className="text-[11px] sm:text-xs text-muted-foreground">
                          Status: {prescription.status || 'Verified'}
                        </p>
                      </div>
                    </div>
                    {prescription.file_path && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => window.open(prescription.file_path, '_blank')}
                        className="btn-ghost-neon h-8 text-xs px-3 self-end sm:self-auto"
                      >
                        View File
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-card rounded-2xl p-8 sm:p-12 text-center border border-border/60">
                <div className="w-14 h-14 rounded-2xl bg-muted/80 text-muted-foreground flex items-center justify-center mx-auto mb-3">
                  <Eye className="h-7 w-7" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">
                  No prescriptions on file
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto mb-5">
                  Upload your prescription to easily attach it when customizing your lenses.
                </p>
                <Button onClick={() => navigate('/prescription-upload')} className="btn-neon text-xs sm:text-sm h-10 px-5 rounded-xl">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Prescription
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Wishlist Tab */}
          <TabsContent value="wishlist" className="space-y-4 outline-none">
            {wishlist.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {wishlist.map((item, index) => {
                  const product = item.products;
                  const image = product?.product_images?.[0]?.path || 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400';
                  
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="bg-card rounded-2xl overflow-hidden border border-border product-card shadow-sm"
                    >
                      <div className="aspect-[4/3] sm:aspect-square relative overflow-hidden bg-neutral-900">
                        <img src={image} alt={product?.name || 'Wishlist item'} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <h3 className="font-semibold text-sm sm:text-base mb-0.5">{product?.name || 'Eyewear Frame'}</h3>
                          <p className="text-xs sm:text-sm font-medium tabular-nums">{formatINR(product?.price || 0)}</p>
                        </div>
                      </div>
                      <div className="p-3.5 sm:p-4">
                        <Button 
                          onClick={() => navigate(`/product/${product?.id}`)} 
                          className="w-full btn-neon h-10 text-xs sm:text-sm"
                        >
                          View Product
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-card rounded-2xl p-8 sm:p-12 text-center border border-border/60">
                <div className="w-14 h-14 rounded-2xl bg-muted/80 text-muted-foreground flex items-center justify-center mx-auto mb-3">
                  <Heart className="h-7 w-7" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">
                  Your wishlist is empty
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto mb-5">
                  Save your favorite frames to your wishlist and revisit them anytime.
                </p>
                <Button onClick={() => navigate('/shop')} className="btn-neon text-xs sm:text-sm h-10 px-5 rounded-xl">
                  Explore Frames
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Logout Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center pt-8"
        >
          <Button 
            variant="outline" 
            onClick={signOut}
            className="text-red-500 border-red-500/50 hover:bg-red-500 hover:text-white px-6 rounded-xl"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </motion.div>
      </div>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />
    </motion.div>
  );
};

export default Account;