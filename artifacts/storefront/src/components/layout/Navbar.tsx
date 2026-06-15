import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { ShoppingBag, Menu, User, Search, Package, LayoutDashboard, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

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
      <Link href="/products" className="text-xs font-semibold tracking-widest uppercase text-white hover:text-accent transition-colors hover:border-b hover:border-accent pb-1 border-b border-transparent">
        COLLECTION
      </Link>
      <Link href="/categories" className="text-xs font-semibold tracking-widest uppercase text-white hover:text-accent transition-colors hover:border-b hover:border-accent pb-1 border-b border-transparent">
        CATEGORIES
      </Link>
      <Link href="/products?featured=true" className="text-xs font-semibold tracking-widest uppercase text-white hover:text-accent transition-colors hover:border-b hover:border-accent pb-1 border-b border-transparent">
        PERFORMANCE
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0A0A0A] border-b border-white/10">
      <div className="container mx-auto flex h-20 items-center justify-between px-6 md:px-12">
        <div className="flex items-center gap-8">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-white hover:bg-white/10">
                <Menu className="h-5 w-5" strokeWidth={2} />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-full sm:w-[400px] border-r border-white/10 bg-[#0A0A0A] p-0">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <nav className="flex flex-col gap-8 mt-24 px-12">
                <Link href="/" className="text-4xl font-bold font-serif uppercase text-white hover:text-accent transition-colors">
                  LUXE
                </Link>
                <Link href="/products" className="text-2xl font-bold uppercase text-white hover:text-accent transition-colors">Collection</Link>
                <Link href="/categories" className="text-2xl font-bold uppercase text-white hover:text-accent transition-colors">Categories</Link>
                <Link href="/products?featured=true" className="text-2xl font-bold uppercase text-white hover:text-accent transition-colors">Performance</Link>
              </nav>
            </SheetContent>
          </Sheet>
          
          <nav className="hidden md:flex gap-8">
            <NavLinks />
          </nav>
        </div>

        <Link href="/" className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <span className="text-4xl font-bold font-serif uppercase text-white">LUXE</span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <Button variant="ghost" size="icon" className="hidden sm:flex text-white hover:bg-white/10 hover:text-accent transition-colors" asChild>
            <Link href="/products">
              <Search className="h-5 w-5" strokeWidth={2} />
              <span className="sr-only">Search</span>
            </Link>
          </Button>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-accent transition-colors">
                  <User className="h-5 w-5" strokeWidth={2} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2 rounded-sm bg-[#1A1A1A] border-white/10 text-white">
                <DropdownMenuLabel className="font-normal px-2 py-3">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-bold uppercase">{user?.name}</p>
                    <p className="text-xs text-white/50">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                {isAdmin && (
                  <>
                    <DropdownMenuItem onClick={() => setLocation("/admin")} className="cursor-pointer py-2 focus:bg-accent focus:text-white rounded-sm">
                      <LayoutDashboard className="mr-3 h-4 w-4" strokeWidth={2} />
                      <span className="font-bold uppercase text-xs tracking-wider">Admin Dashboard</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/10" />
                  </>
                )}
                <DropdownMenuItem onClick={() => setLocation("/profile")} className="cursor-pointer py-2 focus:bg-accent focus:text-white rounded-sm">
                  <User className="mr-3 h-4 w-4" strokeWidth={2} />
                  <span className="font-bold uppercase text-xs tracking-wider">Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/orders")} className="cursor-pointer py-2 focus:bg-accent focus:text-white rounded-sm">
                  <Package className="mr-3 h-4 w-4" strokeWidth={2} />
                  <span className="font-bold uppercase text-xs tracking-wider">Orders</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer py-2 text-accent focus:bg-accent focus:text-white rounded-sm">
                  <LogOut className="mr-3 h-4 w-4" strokeWidth={2} />
                  <span className="font-bold uppercase text-xs tracking-wider">Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-4 text-xs font-bold tracking-widest uppercase">
              <Link href="/login" className="text-white hover:text-accent transition-colors">Sign In</Link>
            </div>
          )}

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative text-white hover:bg-white/10 hover:text-accent transition-colors">
              <ShoppingBag className="h-5 w-5" strokeWidth={2} />
              {itemCount > 0 && (
                <div className="absolute top-1 right-1 h-4 w-4 flex items-center justify-center p-0 rounded-full text-[10px] font-bold bg-accent text-white border-none">
                  {itemCount}
                </div>
              )}
              <span className="sr-only">Cart</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
