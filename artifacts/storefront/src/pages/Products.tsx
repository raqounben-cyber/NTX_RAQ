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
        <Label className="text-xs tracking-widest uppercase font-semibold text-muted-foreground">Category</Label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-full rounded-sm h-12">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent className="rounded-sm">
            <SelectItem value="all" className="rounded-sm cursor-pointer">All Categories</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={cat.id.toString()} className="rounded-sm cursor-pointer">{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-end">
          <Label className="text-xs tracking-widest uppercase font-semibold text-muted-foreground">Price Range</Label>
          <span className="text-sm font-mono text-foreground">{priceRange[0]} ر.س - {priceRange[1]}{priceRange[1] === 50000 ? '+' : ''} ر.س</span>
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

      <Button variant="outline" className="w-full h-12 rounded-sm text-xs tracking-widest uppercase" onClick={clearFilters}>
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24">
      <div className="flex flex-col items-center text-center mb-16 md:mb-24 animate-fade-up">
        <h1 className="text-4xl md:text-6xl font-serif tracking-tight mb-6">The Collection</h1>
        <p className="text-lg text-muted-foreground max-w-2xl font-light">
          A meticulously curated selection of exceptional pieces, designed to stand the test of time.
        </p>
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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-6">
            <form onSubmit={handleSearch} className="relative w-full sm:max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              <Input 
                placeholder="Search pieces..." 
                className="pl-11 h-12 rounded-sm bg-transparent border-border focus-visible:ring-1 focus-visible:ring-foreground"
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
                <SelectTrigger className="w-full sm:w-[200px] h-12 rounded-sm bg-transparent">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="rounded-sm">
                  <SelectItem value="createdAt-desc" className="rounded-sm cursor-pointer">New Arrivals</SelectItem>
                  <SelectItem value="price-asc" className="rounded-sm cursor-pointer">Price: Ascending</SelectItem>
                  <SelectItem value="price-desc" className="rounded-sm cursor-pointer">Price: Descending</SelectItem>
                  <SelectItem value="name-asc" className="rounded-sm cursor-pointer">Alphabetical</SelectItem>
                </SelectContent>
              </Select>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="lg:hidden h-12 w-12 shrink-0 rounded-sm">
                    <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                  <SheetHeader className="mb-10">
                    <SheetTitle className="font-serif text-2xl">Refine</SheetTitle>
                  </SheetHeader>
                  <FiltersContent />
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex flex-col space-y-4">
                  <Skeleton className="aspect-[3/4] w-full rounded-sm" />
                  <Skeleton className="h-5 w-2/3 rounded-sm" />
                  <Skeleton className="h-4 w-1/3 rounded-sm" />
                </div>
              ))}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 px-6 text-center">
              <Package className="h-16 w-16 text-border mb-6 stroke-[1]" />
              <h3 className="text-2xl font-serif mb-4">No pieces found</h3>
              <p className="text-muted-foreground mb-10 max-w-md font-light">
                We couldn't find any pieces matching your current refinement criteria. Please adjust your selections.
              </p>
              <Button onClick={clearFilters} className="h-12 px-8 rounded-sm text-xs tracking-widest uppercase">
                Clear All Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
                {productsData?.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              
              {productsData && productsData.totalPages > 1 && (
                <div className="flex justify-center mt-24 border-t border-border pt-12">
                  <div className="flex items-center gap-6">
                    <Button variant="ghost" disabled={productsData.page === 1} className="text-xs tracking-widest uppercase">
                      Previous
                    </Button>
                    <span className="text-sm font-medium px-4 font-mono">
                      {productsData.page} / {productsData.totalPages}
                    </span>
                    <Button variant="ghost" disabled={productsData.page === productsData.totalPages} className="text-xs tracking-widest uppercase">
                      Next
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
