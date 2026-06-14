import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { ShoppingBag, Menu, User, Search, Package, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const [location, setLocation] = useLocation();

  const { data: cart } = useGetCart({
    query: {
      enabled: isAuthenticated,
      queryKey: getGetCartQueryKey(),
    }
  });

  const itemCount = cart?.itemCount || 0;

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const NavLinks = () => (
    <>
      <Link href="/products" className="text-sm font-medium tracking-wide uppercase text-muted-foreground hover:text-foreground transition-colors">
        Collection
      </Link>
      <Link href="/categories" className="text-sm font-medium tracking-wide uppercase text-muted-foreground hover:text-foreground transition-colors">
        Categories
      </Link>
      <Link href="/contact" className="text-sm font-medium tracking-wide uppercase text-muted-foreground hover:text-foreground transition-colors">
        Atelier
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-20 items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-8">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" strokeWidth={1.5} />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] border-r-0 bg-background/95 backdrop-blur-xl">
              <nav className="flex flex-col gap-6 mt-12">
                <Link href="/" className="text-2xl font-bold font-serif mb-8 tracking-widest uppercase">
                  LUXE
                </Link>
                <Link href="/products" className="text-lg font-serif">Collection</Link>
                <Link href="/categories" className="text-lg font-serif">Categories</Link>
                <Link href="/contact" className="text-lg font-serif">Atelier</Link>
              </nav>
            </SheetContent>
          </Sheet>
          
          <nav className="hidden md:flex gap-8">
            <NavLinks />
          </nav>
        </div>

        <Link href="/" className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <span className="text-3xl font-bold font-serif tracking-widest uppercase">LUXE</span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <Button variant="ghost" size="icon" className="hidden sm:flex hover:bg-transparent hover:opacity-70 transition-opacity">
            <Search className="h-5 w-5" strokeWidth={1.5} />
            <span className="sr-only">Search</span>
          </Button>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-transparent hover:opacity-70 transition-opacity">
                  <User className="h-5 w-5" strokeWidth={1.5} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl">
                <DropdownMenuLabel className="font-normal px-2 py-3">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAdmin && (
                  <>
                    <DropdownMenuItem onClick={() => setLocation("/admin")} className="cursor-pointer py-2 rounded-md">
                      <LayoutDashboard className="mr-3 h-4 w-4" strokeWidth={1.5} />
                      <span>Admin Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onClick={() => setLocation("/profile")} className="cursor-pointer py-2 rounded-md">
                  <User className="mr-3 h-4 w-4" strokeWidth={1.5} />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/orders")} className="cursor-pointer py-2 rounded-md">
                  <Package className="mr-3 h-4 w-4" strokeWidth={1.5} />
                  <span>Orders</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer py-2 rounded-md text-destructive focus:text-destructive">
                  <LogOut className="mr-3 h-4 w-4" strokeWidth={1.5} />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-4 text-sm font-medium tracking-wide uppercase">
              <Link href="/login" className="text-muted-foreground hover:text-foreground transition-colors">Sign In</Link>
            </div>
          )}

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative hover:bg-transparent hover:opacity-70 transition-opacity">
              <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
              {itemCount > 0 && (
                <Badge className="absolute top-1 right-1 h-4 w-4 flex items-center justify-center p-0 rounded-full text-[10px] bg-primary text-primary-foreground border-none">
                  {itemCount}
                </Badge>
              )}
              <span className="sr-only">Cart</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
