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
  name: z.string().min(2, { message: "REQUIRED" }),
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
            title: "PROFILE UPDATED",
            description: "DATA SYNCED.",
          });
        },
        onError: (error) => {
          toast({
            title: "UPDATE FAILED",
            description: "UNABLE TO SYNC DATA.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isAuthLoading || !user) {
    return (
      <div className="container mx-auto px-6 md:px-12 py-16 max-w-4xl bg-[#0A0A0A] min-h-screen">
        <Skeleton className="h-16 w-64 mb-16 rounded-none bg-[#1A1A1A]" />
        <Skeleton className="h-96 w-full rounded-none bg-[#1A1A1A]" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 md:px-12 py-16 md:py-24 max-w-4xl animate-fade-up bg-[#0A0A0A] min-h-screen">
      <h1 className="text-5xl md:text-7xl font-serif font-bold uppercase tracking-tight text-white mb-16">PROFILE</h1>

      <div className="bg-[#1A1A1A] p-8 md:p-12">
        <div className="mb-12 pb-12 border-b border-white/10 flex flex-col md:flex-row items-center gap-10 text-center md:text-left">
          <div className="w-32 h-32 rounded-full bg-accent flex items-center justify-center text-5xl font-serif font-bold text-white shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-4xl font-serif font-bold uppercase text-white mb-3">{user.name}</h2>
            <p className="text-white/50 font-bold uppercase tracking-wider text-sm mb-6">{user.email}</p>
            <div className="inline-flex items-center px-4 py-2 border border-accent text-accent text-xs font-bold tracking-widest uppercase">
              {user.role} CLEARANCE
            </div>
          </div>
        </div>

        <h3 className="text-sm font-bold tracking-widest uppercase text-white/50 mb-10">CORE DATA</h3>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">FULL NAME</FormLabel>
                    <FormControl>
                      <Input className="h-14 rounded-none border-white/20 bg-[#0A0A0A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                    </FormControl>
                    <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                  </FormItem>
                )}
              />
              
              <div className="space-y-2">
                <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">EMAIL (LOCKED)</FormLabel>
                <Input className="h-14 rounded-none border-white/10 bg-[#0A0A0A]/50 text-white/50 font-bold uppercase" disabled value={user.email} />
              </div>
            </div>

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">CONTACT NUMBER</FormLabel>
                  <FormControl>
                    <Input className="h-14 rounded-none border-white/20 bg-[#0A0A0A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                  </FormControl>
                  <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase font-bold tracking-widest text-white/50 mb-2 block">PRIMARY HQ</FormLabel>
                  <FormControl>
                    <Input className="h-14 rounded-none border-white/20 bg-[#0A0A0A] text-white font-bold uppercase focus-visible:ring-1 focus-visible:ring-accent" {...field} />
                  </FormControl>
                  <FormMessage className="text-[#FF0000] font-bold text-xs uppercase tracking-wider" />
                </FormItem>
              )}
            />

            <div className="pt-8">
              <Button type="submit" className="h-16 px-12 text-sm tracking-widest uppercase font-bold rounded-none bg-accent text-white hover:bg-accent/90 w-full sm:w-auto" disabled={updateUser.isPending}>
                {updateUser.isPending ? "SYNCING..." : "SAVE CHANGES"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
