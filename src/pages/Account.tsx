import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Eye, Heart, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Account = () => {
  const [user] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatar: '/placeholder-avatar.jpg',
    joinDate: '2024-01-15'
  });

  const orders = [
    {
      id: 'ORD-001',
      date: '2024-01-20',
      status: 'Delivered',
      total: 349,
      items: [{ name: 'PILOT Golden & Black', image: 'bg-gradient-to-br from-yellow-600 to-orange-600' }]
    },
    {
      id: 'ORD-002',
      date: '2024-01-15',
      status: 'Shipped',
      total: 598,
      items: [
        { name: 'Classic Aviator', image: 'bg-gradient-to-br from-blue-500 to-teal-600' },
        { name: 'Smart Frame Pro', image: 'bg-gradient-to-br from-purple-500 to-pink-600' }
      ]
    }
  ];

  const prescriptions = [
    {
      id: 'PRESC-001',
      date: '2024-01-20',
      fileName: 'prescription-2024-01-20.pdf',
      status: 'Active',
      forOrder: 'ORD-001'
    },
    {
      id: 'PRESC-002',
      date: '2024-01-15',
      fileName: 'prescription-2024-01-15.pdf',
      status: 'Active',
      forOrder: 'ORD-002'
    }
  ];

  const wishlist = [
    {
      id: '1',
      name: 'Modern Cat Eye',
      price: 399,
      image: 'bg-gradient-to-br from-pink-500 to-purple-600'
    },
    {
      id: '2',
      name: 'Sport Performance',
      price: 299,
      image: 'bg-gradient-to-br from-orange-500 to-red-600'
    }
  ];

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
          className="bg-card rounded-2xl p-4 sm:p-6 border border-border mb-6 sm:mb-8 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <Avatar className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 ring-2 ring-brand-primary/20">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-brand-primary text-brand-dark font-bold text-base sm:text-lg">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-bold text-foreground truncate">
                  {user.name}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{user.email}</p>
                <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                  Member since {new Date(user.joinDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <Button 
              variant="outline" 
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
              <span>Orders</span>
            </TabsTrigger>
            <TabsTrigger 
              value="prescriptions" 
              className="flex-1 min-w-[115px] sm:min-w-0 py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg shrink-0 data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark transition-all"
            >
              <Eye className="h-4 w-4 mr-1.5 sm:mr-2 shrink-0" />
              <span>Prescriptions</span>
            </TabsTrigger>
            <TabsTrigger 
              value="wishlist" 
              className="flex-1 min-w-[95px] sm:min-w-0 py-2.5 px-3 text-xs sm:text-sm font-medium rounded-lg shrink-0 data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark transition-all"
            >
              <Heart className="h-4 w-4 mr-1.5 sm:mr-2 shrink-0" />
              <span>Wishlist</span>
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4 outline-none">
            {orders.map((order, index) => (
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
                      Order {order.id}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {new Date(order.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs sm:text-sm font-medium ${
                      order.status === 'Delivered' ? 'text-green-500' : 'text-blue-500'
                    }`}>
                      {order.status}
                    </p>
                    <p className="text-base sm:text-lg font-bold text-foreground">
                      ${order.total}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-3 items-center">
                  {order.items.map((item, itemIndex) => (
                    <div
                      key={itemIndex}
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl ${item.image} flex-shrink-0 shadow-inner`}
                    />
                  ))}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-foreground truncate">
                      {order.items.map(item => item.name).join(', ')}
                    </p>
                    {order.items.length > 1 && (
                      <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">
                        +{order.items.length - 1} more item{order.items.length > 2 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions" className="space-y-4 outline-none">
            {prescriptions.map((prescription, index) => (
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
                        {prescription.fileName}
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        Uploaded on {new Date(prescription.date).toLocaleDateString()}
                      </p>
                      <p className="text-[11px] sm:text-xs text-muted-foreground">
                        For order {prescription.forOrder}
                      </p>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40">
                    <p className="text-xs sm:text-sm font-medium text-green-500">
                      {prescription.status}
                    </p>
                    <Button variant="outline" size="sm" className="btn-ghost-neon h-8 text-xs px-3">
                      Download
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </TabsContent>

          {/* Wishlist Tab */}
          <TabsContent value="wishlist" className="space-y-4 outline-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {wishlist.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card rounded-2xl overflow-hidden border border-border product-card shadow-sm"
                >
                  <div className={`aspect-[4/3] sm:aspect-square ${item.image} relative`}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h3 className="font-semibold text-sm sm:text-base mb-0.5">{item.name}</h3>
                      <p className="text-xs sm:text-sm font-medium">${item.price}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-3 right-3 text-red-500 hover:text-red-600 bg-black/30 hover:bg-black/50 rounded-full h-8 w-8"
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </Button>
                  </div>
                  <div className="p-3.5 sm:p-4">
                    <Button className="w-full btn-neon h-10 text-xs sm:text-sm">
                      Move to Cart
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Logout Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center pt-8"
        >
          <Button variant="outline" className="text-red-500 border-red-500/50 hover:bg-red-500 hover:text-white px-6">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Account;