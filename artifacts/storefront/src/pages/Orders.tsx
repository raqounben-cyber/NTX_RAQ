import { Link } from "wouter";
import { useListOrders } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, ChevronRight, ShoppingBag } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20",
  confirmed: "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20",
  processing: "bg-indigo-500/10 text-indigo-600 hover:bg-indigo-500/20 border-indigo-500/20",
  shipped: "bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 border-purple-500/20",
  delivered: "bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-600 hover:bg-red-500/20 border-red-500/20",
};

export default function Orders() {
  const { isAuthenticated } = useAuth();
  
  const { data: ordersData, isLoading } = useListOrders(
    {}, 
    {
      query: {
        enabled: isAuthenticated,
        queryKey: ["orders", "list"]
      }
    }
  );

  if (!isAuthenticated) return null; // RootLayout handles redirect

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-4xl font-serif font-bold tracking-tight mb-8">My Orders</h1>

      {isLoading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-24" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-4 w-48" />
                  <div className="flex gap-4">
                    <Skeleton className="h-16 w-16 rounded-md" />
                    <Skeleton className="h-16 w-16 rounded-md" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !ordersData || ordersData.orders.length === 0 ? (
        <div className="text-center py-24 border rounded-xl bg-muted/20">
          <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <h3 className="text-xl font-medium mb-2">No orders yet</h3>
          <p className="text-muted-foreground mb-6">
            When you place orders, they will appear here.
          </p>
          <Button asChild><Link href="/products">Start Shopping</Link></Button>
        </div>
      ) : (
        <div className="space-y-6">
          {ordersData.orders.map((order) => (
            <Card key={order.id} className="overflow-hidden transition-all hover:border-primary/30">
              <CardHeader className="bg-muted/30 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Order Number</p>
                    <p className="font-semibold font-mono">#{order.id.toString().padStart(6, '0')}</p>
                  </div>
                  <div className="hidden sm:block w-px h-8 bg-border"></div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Date</p>
                    <p className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="hidden sm:block w-px h-8 bg-border"></div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total</p>
                    <p className="font-medium">{formatCurrency(order.totalAmount)}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                  <Badge className={statusColors[order.status] || "bg-secondary"}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/orders/${order.id}`}>
                      View Details <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {order.items.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex flex-col items-center gap-2 w-20 shrink-0">
                      <div className="w-20 h-20 bg-muted rounded-md border overflow-hidden">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="w-full h-full p-6 text-muted-foreground/30" />
                        )}
                      </div>
                    </div>
                  ))}
                  {order.items.length > 5 && (
                    <div className="flex items-center justify-center w-20 h-20 bg-muted rounded-md border shrink-0 text-sm font-medium text-muted-foreground">
                      +{order.items.length - 5}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
