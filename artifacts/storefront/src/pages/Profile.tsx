import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useUpdateUser, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";

const profileSchema = z.object({
  name: z.string().min(2, { message: "Name is required" }),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateUser = useUpdateUser();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, isAuthLoading, setLocation]);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
      address: user?.address || "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user, form]);

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    updateUser.mutate(
      { id: user!.id, data: values },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          toast({
            title: "Profile Updated",
            description: "Your information has been securely updated.",
          });
        },
        onError: (error) => {
          toast({
            title: "Update Failed",
            description: "Unable to update profile. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isAuthLoading || !user) {
    return (
      <div className="container mx-auto px-6 md:px-12 py-16 max-w-4xl">
        <Skeleton className="h-12 w-64 mb-16 rounded-sm" />
        <Skeleton className="h-96 w-full rounded-sm" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-4xl animate-fade-up">
      <h1 className="text-4xl md:text-5xl font-serif font-light tracking-tight mb-16">Profile</h1>

      <div className="bg-card border border-border/50 rounded-sm p-8 md:p-12">
        <div className="mb-10 pb-10 border-b border-border/50 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center text-3xl font-serif text-muted-foreground shrink-0 border border-border/50">
            {user.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-serif mb-2">{user.name}</h2>
            <p className="text-muted-foreground font-light">{user.email}</p>
            <div className="mt-4 inline-flex items-center px-3 py-1 border border-border bg-[#faf9f5] rounded-sm text-xs font-semibold tracking-widest uppercase">
              {user.role} Member
            </div>
          </div>
        </div>

        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground mb-8">Personal Information</h3>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Full Name</FormLabel>
                    <FormControl>
                      <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="space-y-2">
                <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Email</FormLabel>
                <Input className="h-12 rounded-sm border-border bg-muted/50 text-muted-foreground" disabled value={user.email} />
              </div>
            </div>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Contact Number</FormLabel>
                  <FormControl>
                    <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Primary Residence</FormLabel>
                  <FormControl>
                    <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="pt-6">
              <Button type="submit" className="h-12 px-10 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90" disabled={updateUser.isPending}>
                {updateUser.isPending ? "Updating..." : "Update Details"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
