import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useLogin } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: z.infer<typeof loginSchema>) => {
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          login(data.token, data.user);
          setLocation("/");
        },
        onError: (error) => {
          toast({
            title: "Authentication Failed",
            description: "Incorrect credentials. Please verify your details.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex animate-fade-up">
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 lg:p-24 bg-background">
        <div className="w-full max-w-md">
          <div className="mb-12">
            <h1 className="text-4xl font-serif font-light tracking-tight mb-4">Welcome Back</h1>
            <p className="text-muted-foreground font-light">Access your curated selection and order history.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Email</FormLabel>
                    <FormControl>
                      <Input className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center mb-2">
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Password</FormLabel>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="h-12 rounded-sm border-border bg-transparent focus-visible:ring-1 focus-visible:ring-foreground" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button type="submit" className="w-full h-14 text-xs tracking-widest uppercase font-semibold rounded-sm bg-foreground text-background hover:bg-foreground/90 mt-8" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? "Authenticating..." : "Sign In"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-12 pt-8 border-t border-border/50 text-center">
            <p className="text-sm text-muted-foreground font-light mb-4">Not part of the Atelier yet?</p>
            <Link href="/register" className="text-xs font-semibold tracking-widest uppercase border-b border-foreground pb-1 hover:text-muted-foreground hover:border-muted-foreground transition-colors">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
      
      <div className="hidden lg:block w-1/2 relative bg-[#e6e2da]">
        <div className="absolute inset-0 bg-black/10 z-10 mix-blend-multiply" />
        <img 
          src="https://images.unsplash.com/photo-1600607688969-a5bfcd646156?q=80&w=1200&auto=format&fit=crop" 
          alt="Luxe Atelier" 
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute bottom-12 left-12 z-20 text-white">
          <h2 className="font-serif text-3xl mb-2">The Definition of Craft</h2>
          <p className="font-light opacity-80 tracking-wide text-sm">Discover the collection.</p>
        </div>
      </div>
    </div>
  );
}
