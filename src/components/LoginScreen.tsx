"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/context/AuthContext";
import { EcoSphereLogo } from "./layout/Sidebar";
import { motion } from "framer-motion";
import { Lock, Mail, Loader2, User } from "lucide-react";

const loginSchema = z.object({
  firstName: z.string().optional().or(z.literal("")),
  lastName: z.string().optional().or(z.literal("")),
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(4, "Password must be at least 4 characters"),
  rememberMe: z.boolean().optional(),
});

type LoginSchema = z.infer<typeof loginSchema>;

interface LoginInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LoginInput = React.forwardRef<HTMLInputElement, LoginInputProps>(
  ({ label, error, icon: Icon, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <div className="relative mb-6">
        <label className="block text-[15px] font-medium text-slate-300 mb-2 pl-1 select-none">
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            {...props}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              props.onBlur?.(e);
            }}
            placeholder={props.placeholder || label}
            className={`w-full h-[62px] pl-6 pr-14 rounded-[18px] text-[18px] text-white placeholder-slate-400/90 bg-white/[0.07] backdrop-blur-md border outline-none transition-all duration-250 ease-in-out ${
              focused
                ? "border-emerald-500 bg-white/[0.12] shadow-[0_0_20px_rgba(16,185,129,0.18)]"
                : error
                ? "border-red-500/40 bg-red-500/[0.02]"
                : "border-white/10 hover:border-white/20"
            }`}
          />
          <div className="absolute right-[22px] top-1/2 -translate-y-1/2 pointer-events-none transition-all duration-250 ease-in-out">
            <Icon
              className={`w-6 h-6 stroke-[2] transition-all duration-250 ${
                focused ? "text-emerald-400 scale-110" : "text-slate-400"
              }`}
            />
          </div>
        </div>
        {error && (
          <span className="flex items-center gap-1.5 mt-2 pl-2 text-sm text-red-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            {error}
          </span>
        )}
      </div>
    );
  }
);
LoginInput.displayName = "LoginInput";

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
      await login(data.email, data.password, data.firstName, data.lastName);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Invalid credentials. Please try again.";
      setErrorMsg(message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative z-10 font-sans bg-black/60">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[540px] p-12 pb-14 rounded-[28px] border border-white/10 shadow-[0_32px_80px_rgba(0,0,0,0.65)] bg-slate-950/70 backdrop-blur-2xl animated-glow-card relative overflow-hidden"
      >
        {/* Glow accents */}
        <div className="absolute -top-32 -left-32 w-64 h-64 rounded-full bg-emerald-500/[0.08] blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-64 h-64 rounded-full bg-emerald-500/[0.08] blur-[80px] pointer-events-none" />

        {/* Logo and Wordmark */}
        <div className="flex flex-col items-center mb-10 relative select-none">
          <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mb-5 shadow-[0_0_40px_rgba(16,185,129,0.25)]">
            <EcoSphereLogo className="w-12 h-12 text-emerald-400" />
          </div>
          <h1 className="font-serif font-bold text-[58px] leading-none tracking-wide bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
            EcoSphere
          </h1>
          <p className="text-[20px] lg:text-[22px] font-medium text-slate-200/90 mt-3.5 tracking-wider text-center px-2">
            Intelligent ESG Management for Sustainable Enterprises
          </p>
        </div>

        {/* Error Callout */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-950/30 text-[15px] text-red-300 flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse flex-shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
            <LoginInput
              label="First Name"
              type="text"
              placeholder="Enter first name"
              error={errors.firstName?.message}
              icon={User}
              {...register("firstName")}
            />
            <LoginInput
              label="Last Name"
              type="text"
              placeholder="Enter last name"
              error={errors.lastName?.message}
              icon={User}
              {...register("lastName")}
            />
          </div>

          <LoginInput
            label="Email Address"
            type="email"
            placeholder="Enter your corporate email"
            error={errors.email?.message}
            icon={Mail}
            {...register("email")}
          />

          <LoginInput
            label="Password"
            type="password"
            placeholder="Enter your security password"
            error={errors.password?.message}
            icon={Lock}
            {...register("password")}
          />

          {/* Form Actions */}
          <div className="flex items-center justify-between text-[16px] text-slate-300 px-1 font-medium mt-4">
            <label className="flex items-center gap-3.5 cursor-pointer select-none">
              <input
                type="checkbox"
                className="rounded-[6px] bg-black/45 border-white/15 text-emerald-500 focus:ring-emerald-500/20 w-[21px] h-[21px] transition-all"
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
              className="hover:text-emerald-400 transition-colors duration-250"
            >
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-[60px] mt-8 rounded-[18px] bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-[19px] transition-all duration-250 flex items-center justify-center gap-2.5 disabled:opacity-50 border border-emerald-500/20 shadow-[0_10px_30px_rgba(16,185,129,0.2)] hover:-translate-y-0.5 hover:shadow-[0_12px_35px_rgba(16,185,129,0.3)] focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-black outline-none"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" /> Authenticating...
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
