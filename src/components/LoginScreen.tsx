"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/context/AuthContext";
import { FloatingInput } from "./FormComponents";
import { EcoSphereLogo } from "./layout/Sidebar";
import { motion } from "framer-motion";
import { Lock, Mail, Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(4, "Password must be at least 4 characters"),
  rememberMe: z.boolean().optional(),
});

type LoginSchema = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { login } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginSchema) => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      await login(data.email, data.password);
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid credentials. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative z-10 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md p-8 rounded-2xl border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.5)] bg-[#050806]/40 backdrop-blur-xl relative overflow-hidden"
      >
        {/* Glow accent */}
        <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-emerald-500/10 blur-[60px]" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-emerald-500/10 blur-[60px]" />

        {/* Logo and Wordmark */}
        <div className="flex flex-col items-center mb-8 relative select-none">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3">
            <EcoSphereLogo className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="font-serif font-bold text-3xl tracking-wide bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
            EcoSphere
          </h1>
          <p className="text-xs text-slate-400 mt-1">Enterprise ESG & Sustainability Management</p>
        </div>

        {/* Error Callout */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-5 p-3 rounded-lg border border-red-500/20 bg-red-950/20 text-xs text-accent-red/90 flex items-center gap-2"
          >
            <span>{errorMsg}</span>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 relative">
          <div className="relative">
            <Mail size={16} className="absolute right-4 top-4.5 text-slate-500 z-10" />
            <FloatingInput
              label="Email Address"
              type="email"
              error={errors.email?.message}
              {...register("email")}
            />
          </div>

          <div className="relative">
            <Lock size={16} className="absolute right-4 top-4.5 text-slate-500 z-10" />
            <FloatingInput
              label="Password"
              type="password"
              error={errors.password?.message}
              {...register("password")}
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="rounded bg-black/45 border-white/10 text-emerald-500 focus:ring-emerald-500/20 w-4 h-4"
                {...register("rememberMe")}
              />
              Remember Me
            </label>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert("Demo Forgot Password trigger. Use 'test@example.com' with pass 'admin' to login.");
              }}
              className="hover:text-emerald-300 transition-colors duration-200"
            >
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-6 py-3 px-4 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 border border-emerald-500/20 shadow-[0_4px_20px_rgba(16,185,129,0.15)] focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-black"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Authenticating...
              </>
            ) : (
              "Access EcoSphere"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
