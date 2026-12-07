"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Receipt, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";
import { motion, AnimatePresence } from "framer-motion";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const [justRegistered, setJustRegistered] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const { t } = useLocale();

  const reset = () => {
    setError("");
    setMessage("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    reset();

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(t.auth.toastInvalidCredentials);
      setLoading(false);
    } else {
      router.push("/overview");
      router.refresh();
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    reset();

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t.auth.toastRegisterError);
      } else {
        setMessage(t.auth.toastAccountCreated);
        // Track registration conversion for Meta Pixel
        if (typeof window !== "undefined" && (window as any).fbq) {
          (window as any).fbq("track", "CompleteRegistration");
        }
        // Auto-switch to login tab after a short delay
        setTimeout(() => {
          setActiveTab("login");
          setJustRegistered(true);
          // Clear the glow after 4 seconds
          setTimeout(() => setJustRegistered(false), 4000);
        }, 1500);
      }
    } catch {
      setError(t.auth.toastServerError);
    }

    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError(t.auth.toastEnterEmail);
      return;
    }
    setLoading(true);
    reset();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(t.auth.toastResetSent);
    }
    setLoading(false);
  };

  return (
    <div className="ti-warm grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ti-teal-deep p-12 text-ti-paper lg:flex">
        <div aria-hidden className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-ti-clay/25 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-2.5" aria-label="TravelInvoices">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-ti-paper">
            <Receipt className="h-5 w-5 text-ti-teal" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">TravelInvoices</span>
        </Link>
        <div className="relative max-w-md">
          <p className="font-display text-4xl font-semibold leading-[1.12] tracking-[-0.02em]">
            Протоколите за марж се пишат <span className="text-ti-sun">сами</span>.
          </p>
          <p className="mt-5 text-lg leading-relaxed text-ti-paper/80">
            Качвате PDF фактура, а ние извличаме данните и сметките по маржовия
            метод. Вие само проверявате и изтегляте.
          </p>
        </div>
        <p className="relative text-sm text-ti-paper/70">14 дни безплатно · 30 дни гаранция за парите</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-12">
      <Card className="w-full max-w-md border-ti-line shadow-[0_24px_48px_-24px_oklch(0.4_0.05_60/0.3)]">
        <CardHeader className="text-center">
          <Link href="/" className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-ti-teal lg:hidden" aria-label="TravelInvoices">
            <Receipt className="h-6 w-6 text-ti-paper" />
          </Link>
          <CardTitle className="font-display text-2xl">TravelInvoices</CardTitle>
          <CardDescription>{t.auth.title}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); reset(); setJustRegistered(false); }}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger
                value="login"
                className={justRegistered ? "animate-glow-pulse ring-2 ring-emerald-500/60 bg-emerald-500/10 text-ti-sage" : ""}
              >
                {t.auth.loginTab}
              </TabsTrigger>
              <TabsTrigger value="register">{t.auth.registerTab}</TabsTrigger>
            </TabsList>

            {/* ── Вход ── */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">{t.auth.emailLabel}</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password">{t.auth.passwordLabel}</Label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  </div>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                {message && <p className="text-sm text-ti-sage">{message}</p>}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? t.common.loading : t.auth.loginButton}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <AnimatePresence mode="wait">
                {message ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-4 py-8"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
                    >
                      <CheckCircle2 className="h-16 w-16 text-ti-sage" />
                    </motion.div>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-lg font-medium text-ti-sage text-center"
                    >
                      {message}
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                      className="text-sm text-muted-foreground text-center"
                    >
                      {t.auth.toastNowLogin}
                    </motion.p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -10 }}
                    onSubmit={handleSignUp}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">{t.auth.emailLabel}</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="email@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-password">{t.auth.passwordLabel}</Label>
                      <Input
                        id="reg-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? t.common.loading : t.auth.registerButton}
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      </main>
    </div>
  );
}
