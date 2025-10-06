import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, ShoppingBag, Eye, Heart, Settings, LogOut } from 'lucide-react';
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
      className="min-h-screen bg-background p-4"
    >
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-card rounded-2xl p-6 border border-border mb-8"
        >
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback className="bg-brand-primary text-brand-dark text-lg">
                {user.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-foreground">
                {user.name}
              </h1>
              <p className="text-muted-foreground">{user.email}</p>
              <p className="text-xs text-muted-foreground">
                Member since {new Date(user.joinDate).toLocaleDateString()}
              </p>
            </div>
            
            <Button variant="outline" className="btn-ghost-neon">
              <Settings className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </motion.div>

        {/* Account Tabs */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50">
            <TabsTrigger value="orders" className="data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="prescriptions" className="data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark">
              <Eye className="h-4 w-4 mr-2" />
              Prescriptions
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="data-[state=active]:bg-brand-primary data-[state=active]:text-brand-dark">
              <Heart className="h-4 w-4 mr-2" />
              Wishlist
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            {orders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card rounded-2xl p-6 border border-border"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      Order {order.id}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${
                      order.status === 'Delivered' ? 'text-green-500' : 'text-blue-500'
                    }`}>
                      {order.status}
                    </p>
                    <p className="text-lg font-bold text-foreground">
                      ${order.total}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  {order.items.map((item, itemIndex) => (
                    <div
                      key={itemIndex}
                      className={`w-16 h-16 rounded-lg ${item.image} flex-shrink-0`}
                    />
                  ))}
                  <div className="flex-1">
                    <p className="text-sm text-foreground">
                      {order.items.map(item => item.name).join(', ')}
                    </p>
                    {order.items.length > 1 && (
                      <p className="text-xs text-muted-foreground">
                        +{order.items.length - 1} more item{order.items.length > 2 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions" className="space-y-4">
            {prescriptions.map((prescription, index) => (
              <motion.div
                key={prescription.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card rounded-2xl p-6 border border-border"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-brand-primary/10 rounded-lg flex items-center justify-center">
                      <Eye className="h-6 w-6 text-brand-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {prescription.fileName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Uploaded on {new Date(prescription.date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        For order {prescription.forOrder}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-500 mb-2">
                      {prescription.status}
                    </p>
                    <Button variant="outline" size="sm" className="btn-ghost-neon">
                      Download
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </TabsContent>

          {/* Wishlist Tab */}
          <TabsContent value="wishlist" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wishlist.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card rounded-2xl overflow-hidden border border-border product-card"
                >
                  <div className={`aspect-square ${item.image} relative`}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h3 className="font-semibold mb-1">{item.name}</h3>
                      <p className="text-sm">${item.price}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-4 right-4 text-red-500 hover:text-red-600"
                    >
                      <Heart className="h-5 w-5 fill-current" />
                    </Button>
                  </div>
                  <div className="p-4">
                    <Button className="w-full btn-neon">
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
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center pt-8"
        >
          <Button variant="outline" className="text-red-500 border-red-500 hover:bg-red-500 hover:text-white">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Account;