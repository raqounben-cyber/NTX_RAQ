import { useParams, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Package, MapPin, CreditCard, Mail } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  confirmed: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  processing: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  shipped: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  delivered: "bg-green-500/10 text-green-600 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
};

export default function OrderDetail() {
  const { id } = useParams();
  const orderId = Number(id);
  const { isAuthenticated } = useAuth();

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: {
      enabled: !!orderId && isAuthenticated,
      queryKey: getGetOrderQueryKey(orderId)
    }
  });

  if (!isAuthenticated) return null;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold mb-4">Order Not Found</h1>
        <p className="text-muted-foreground mb-8">The order you're looking for doesn't exist.</p>
        <Link href="/orders" className="text-primary hover:underline">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/orders" className="hover:text-foreground">My Orders</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="text-foreground font-medium">Order #{order.id}</span>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl md:text-4xl font-serif font-bold tracking-tight flex items-center gap-4">
          Order #{order.id.toString().padStart(6, '0')}
          <Badge className={`text-base px-3 py-1 ${statusColors[order.status] || "bg-secondary"}`}>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </Badge>
        </h1>
        <p className="text-muted-foreground font-medium">
          Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { 
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader className="bg-muted/20 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5" /> Items
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {order.items.map((item) => (
                  <div key={item.id} className="p-6 flex flex-col sm:flex-row gap-6">
                    <div className="w-24 h-24 rounded-md overflow-hidden bg-muted border shrink-0">
                      {item.productImage ? (
                        <img 
                          src={item.productImage} 
                          alt={item.productName} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-full h-full p-4 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="flex justify-between items-start mb-2">
                        <Link 
                          href={item.productId ? `/products/${item.productId}` : "#"} 
                          className={`font-semibold text-lg ${item.productId ? 'hover:underline decoration-primary underline-offset-4' : ''}`}
                        >
                          {item.productName}
                        </Link>
                        <span className="font-semibold text-lg">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                      <div className="text-muted-foreground text-sm">
                        {formatCurrency(item.price)} × {item.quantity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader className="bg-muted/20 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CreditCard className="h-5 w-5" /> Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(order.totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">Included</span>
                </div>
              </div>
              <Separator className="mb-4" />
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Total</span>
                <span className="font-bold text-xl">{formatCurrency(order.totalAmount)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="bg-muted/20 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5" /> Delivery Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6 text-sm">
              <div>
                <h4 className="font-medium text-muted-foreground uppercase tracking-wider text-xs mb-2">Shipping Address</h4>
                <p className="font-medium">{order.shippingName}</p>
                <p className="text-muted-foreground mt-1">{order.shippingAddress}</p>
                <p className="text-muted-foreground">{order.shippingCity}</p>
              </div>
              <Separator />
              <div>
                <h4 className="font-medium text-muted-foreground uppercase tracking-wider text-xs mb-2">Contact</h4>
                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                  <Mail className="h-4 w-4" /> {order.shippingEmail}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground mt-2">
                  <span className="h-4 w-4 text-center font-bold">#</span> {order.shippingPhone}
                </div>
              </div>
              
              {order.notes && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium text-muted-foreground uppercase tracking-wider text-xs mb-2">Order Notes</h4>
                    <p className="text-muted-foreground italic">"{order.notes}"</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
