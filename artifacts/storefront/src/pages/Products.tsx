import { useState } from "react";
import { Link, useSearch } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, X } from "lucide-react";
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
    Number(searchParams.get("maxPrice")) || 1000
  ]);

  const { data: categories } = useListCategories();
  
  const { data: productsData, isLoading } = useListProducts({
    query: {
      queryKey: ["products", searchQuery, categoryId, priceRange[0], priceRange[1], sortBy, sortOrder],
      // We pass the exact params expected by the API
      // Since it's a query parameter object to orval, it translates to querystring automatically
    }
  }, {
    // These are the query parameters sent to the backend
    query: {
      search: searchQuery || undefined,
      categoryId: categoryId !== "all" ? Number(categoryId) : undefined,
      minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
      maxPrice: priceRange[1] < 1000 ? priceRange[1] : undefined,
      sortBy,
      sortOrder,
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app we'd update URL, here we just let state trigger re-fetch
  };

  const clearFilters = () => {
    setSearchQuery("");
    setCategoryId("all");
    setPriceRange([0, 1000]);
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const FiltersContent = () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-semibold">Category</Label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between">
          <Label className="text-base font-semibold">Price Range</Label>
          <span className="text-sm text-muted-foreground">${priceRange[0]} - ${priceRange[1]}{priceRange[1] === 1000 ? '+' : ''}</span>
        </div>
        <Slider
          value={priceRange}
          min={0}
          max={1000}
          step={10}
          onValueChange={setPriceRange}
          className="my-6"
        />
      </div>

      <Button variant="outline" className="w-full" onClick={clearFilters}>
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-4xl font-serif font-bold tracking-tight">The Collection</h1>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <form onSubmit={handleSearch} className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search products..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
          
          <Select value={`${sortBy}-${sortOrder}`} onValueChange={(val) => {
            const [s, o] = val.split('-');
            setSortBy(s);
            setSortOrder(o);
          }}>
            <SelectTrigger className="w-[180px] hidden md:flex">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt-desc">Newest Arrivals</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="name-asc">Name: A to Z</SelectItem>
            </SelectContent>
          </Select>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden shrink-0">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader className="mb-6">
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <FiltersContent />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-24 border rounded-xl p-6 bg-card">
            <FiltersContent />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 gap-y-10">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <Skeleton className="h-[350px] w-full rounded-md" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          ) : productsData?.products.length === 0 ? (
            <div className="text-center py-24 px-4 border rounded-xl bg-muted/20">
              <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-xl font-medium mb-2">No products found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your filters or search query to find what you're looking for.
              </p>
              <Button onClick={clearFilters}>Clear All Filters</Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 gap-y-10">
                {productsData?.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              
              {/* Simple Pagination */}
              {productsData && productsData.totalPages > 1 && (
                <div className="flex justify-center mt-16">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" disabled={productsData.page === 1}>Previous</Button>
                    <span className="text-sm font-medium px-4">
                      Page {productsData.page} of {productsData.totalPages}
                    </span>
                    <Button variant="outline" disabled={productsData.page === productsData.totalPages}>Next</Button>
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

import { Package } from "lucide-react";
