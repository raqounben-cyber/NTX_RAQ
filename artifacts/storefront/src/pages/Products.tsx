import { useState } from "react";
import { useSearch } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, Package } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function Products() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [categoryId, setCategoryId] = useState<string>(searchParams.get("categoryId") || "all");
  const [sortBy, setSortBy] = useState<string>(searchParams.get("sortBy") || "createdAt");
  const [sortOrder, setSortOrder] = useState<string>(searchParams.get("sortOrder") || "desc");
  const [priceRange, setPriceRange] = useState<number[]>([
    Number(searchParams.get("minPrice")) || 0,
    Number(searchParams.get("maxPrice")) || 50000
  ]);

  const { data: categories } = useListCategories();
  
  const queryParams = {
    search: searchQuery || undefined,
    categoryId: categoryId !== "all" ? Number(categoryId) : undefined,
    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPrice: priceRange[1] < 50000 ? priceRange[1] : undefined,
    sortBy,
    sortOrder,
  };

  const { data: productsData, isLoading } = useListProducts(queryParams);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const clearFilters = () => {
    setSearchQuery("");
    setCategoryId("all");
    setPriceRange([0, 50000]);
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const FiltersContent = () => (
    <div className="space-y-12">
      <div className="space-y-6">
        <Label className="text-xs tracking-widest uppercase font-bold text-white/50">Category</Label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-full rounded-none h-12 bg-[#1A1A1A] border-white/10 text-white font-bold uppercase tracking-wider">
            <SelectValue placeholder="ALL CATEGORIES" />
          </SelectTrigger>
          <SelectContent className="rounded-none bg-[#1A1A1A] border-white/10 text-white">
            <SelectItem value="all" className="font-bold uppercase tracking-wider focus:bg-accent focus:text-white cursor-pointer">ALL CATEGORIES</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={cat.id.toString()} className="font-bold uppercase tracking-wider focus:bg-accent focus:text-white cursor-pointer">{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-end">
          <Label className="text-xs tracking-widest uppercase font-bold text-white/50">Price Range</Label>
          <span className="text-sm font-bold text-accent tracking-wider">{priceRange[0]} - {priceRange[1]}{priceRange[1] === 50000 ? '+' : ''}</span>
        </div>
        <Slider
          value={priceRange}
          min={0}
          max={50000}
          step={100}
          onValueChange={setPriceRange}
          className="my-6"
        />
      </div>

      <Button variant="outline" className="w-full h-12 rounded-none text-xs tracking-widest uppercase font-bold border-white/10 text-white hover:bg-white/10" onClick={clearFilters}>
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 bg-[#0A0A0A] min-h-screen">
      <div className="mb-16 md:mb-24 animate-fade-up">
        <div className="w-12 h-1 bg-accent mb-6" />
        <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase text-white tracking-tight">THE COLLECTION</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 xl:gap-20">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-64 xl:w-72 shrink-0">
          <div className="sticky top-32">
            <FiltersContent />
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-6 border-b border-white/10 pb-6">
            <form onSubmit={handleSearch} className="relative w-full sm:max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" strokeWidth={2} />
              <Input 
                placeholder="SEARCH GEAR..." 
                className="pl-11 h-12 rounded-none bg-[#1A1A1A] border-white/10 text-white font-bold uppercase tracking-wider focus-visible:ring-1 focus-visible:ring-accent placeholder:text-white/30"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <Select value={`${sortBy}-${sortOrder}`} onValueChange={(val) => {
                const [s, o] = val.split('-');
                setSortBy(s);
                setSortOrder(o);
              }}>
                <SelectTrigger className="w-full sm:w-[220px] h-12 rounded-none bg-[#1A1A1A] border-white/10 text-white font-bold uppercase tracking-wider">
                  <SelectValue placeholder="SORT BY" />
                </SelectTrigger>
                <SelectContent className="rounded-none bg-[#1A1A1A] border-white/10 text-white">
                  <SelectItem value="createdAt-desc" className="font-bold uppercase tracking-wider focus:bg-accent focus:text-white cursor-pointer">New Arrivals</SelectItem>
                  <SelectItem value="price-asc" className="font-bold uppercase tracking-wider focus:bg-accent focus:text-white cursor-pointer">Price: Ascending</SelectItem>
                  <SelectItem value="price-desc" className="font-bold uppercase tracking-wider focus:bg-accent focus:text-white cursor-pointer">Price: Descending</SelectItem>
                  <SelectItem value="name-asc" className="font-bold uppercase tracking-wider focus:bg-accent focus:text-white cursor-pointer">Alphabetical</SelectItem>
                </SelectContent>
              </Select>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="lg:hidden h-12 w-12 shrink-0 rounded-none border-white/10 text-white bg-[#1A1A1A]">
                    <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-[#0A0A0A] border-l border-white/10 p-6">
                  <SheetHeader className="mb-10">
                    <SheetTitle className="font-serif font-bold uppercase text-2xl text-white">FILTERS</SheetTitle>
                  </SheetHeader>
                  <FiltersContent />
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 gap-y-12 xl:gap-8 xl:gap-y-16">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex flex-col space-y-4">
                  <Skeleton className="aspect-[3/4] w-full rounded-none bg-[#1A1A1A]" />
                  <Skeleton className="h-5 w-2/3 rounded-none bg-[#1A1A1A]" />
                  <Skeleton className="h-4 w-1/3 rounded-none bg-[#1A1A1A]" />
                </div>
              ))}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 px-6 text-center bg-[#1A1A1A]">
              <Package className="h-16 w-16 text-white/20 mb-6" />
              <h3 className="text-3xl font-serif font-bold uppercase text-white mb-4">No Gear Found</h3>
              <p className="text-white/50 mb-10 font-bold uppercase tracking-wider">
                We couldn't find any items matching your criteria.
              </p>
              <Button onClick={clearFilters} className="h-14 px-10 rounded-none bg-accent text-white font-bold tracking-widest uppercase hover:bg-accent/90">
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 gap-y-12 xl:gap-8 xl:gap-y-16">
                {productsData?.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              
              {productsData && productsData.totalPages > 1 && (
                <div className="flex justify-center mt-24 border-t border-white/10 pt-12">
                  <div className="flex items-center gap-6">
                    <Button variant="outline" disabled={productsData.page === 1} className="h-12 px-6 rounded-none text-xs tracking-widest uppercase font-bold border-white/10 text-white bg-[#1A1A1A] hover:bg-white/10 hover:text-white">
                      PREV
                    </Button>
                    <span className="text-sm font-bold tracking-wider text-white">
                      {productsData.page} / {productsData.totalPages}
                    </span>
                    <Button variant="outline" disabled={productsData.page === productsData.totalPages} className="h-12 px-6 rounded-none text-xs tracking-widest uppercase font-bold border-white/10 text-white bg-[#1A1A1A] hover:bg-white/10 hover:text-white">
                      NEXT
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
