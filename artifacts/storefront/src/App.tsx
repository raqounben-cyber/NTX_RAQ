import React from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";

// Layouts
import { RootLayout } from "@/components/layout/RootLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";

// Pages
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Categories from "@/pages/Categories";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Orders from "@/pages/Orders";
import OrderDetail from "@/pages/OrderDetail";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Profile from "@/pages/Profile";
import Contact from "@/pages/Contact";

// Admin Pages
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProducts from "@/pages/admin/AdminProducts";
import AdminCategories from "@/pages/admin/AdminCategories";
import AdminOrders from "@/pages/admin/AdminOrders";
import AdminUsers from "@/pages/admin/AdminUsers";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 1000 * 60 },
  },
});

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated || !isAdmin) return <Redirect to="/login" />;
  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}

function StorefrontRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <RootLayout>
      <Component />
    </RootLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <StorefrontRoute component={Home} />} />
      <Route path="/products" component={() => <StorefrontRoute component={Products} />} />
      <Route path="/products/:id" component={() => <StorefrontRoute component={ProductDetail} />} />
      <Route path="/categories" component={() => <StorefrontRoute component={Categories} />} />
      <Route path="/cart" component={() => <StorefrontRoute component={Cart} />} />
      <Route path="/checkout" component={() => <StorefrontRoute component={Checkout} />} />
      <Route path="/orders" component={() => <StorefrontRoute component={Orders} />} />
      <Route path="/orders/:id" component={() => <StorefrontRoute component={OrderDetail} />} />
      <Route path="/login" component={() => <StorefrontRoute component={Login} />} />
      <Route path="/register" component={() => <StorefrontRoute component={Register} />} />
      <Route path="/profile" component={() => <StorefrontRoute component={Profile} />} />
      <Route path="/contact" component={() => <StorefrontRoute component={Contact} />} />

      <Route path="/admin" component={() => <AdminRoute component={AdminDashboard} />} />
      <Route path="/admin/products" component={() => <AdminRoute component={AdminProducts} />} />
      <Route path="/admin/categories" component={() => <AdminRoute component={AdminCategories} />} />
      <Route path="/admin/orders" component={() => <AdminRoute component={AdminOrders} />} />
      <Route path="/admin/users" component={() => <AdminRoute component={AdminUsers} />} />

      <Route component={() => <StorefrontRoute component={NotFound} />} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
