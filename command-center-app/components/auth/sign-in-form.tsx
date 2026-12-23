"use client";

import * as React from "react";
import { useAuthLocale } from "@/components/marketing/auth-shell";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { withAppBasePath } from "@/lib/app-paths";
import type { SignInInput } from "@/lib/validations/auth";
import { signInSchema } from "@/lib/validations/auth";

type SignInFormProps = {
  callbackUrl?: string;
  errorMessage?: string;
  initialEmail?: string;
  noticeMessage?: string;
};

export function SignInForm({
  callbackUrl = withAppBasePath("/dashboard"),
  errorMessage,
  initialEmail,
  noticeMessage
}: SignInFormProps) {
  const spanish = useAuthLocale();
  const t = (en: string, es: string) => spanish ? es : en;
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState(errorMessage ?? "");

  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: initialEmail ?? "",
      password: ""
    }
  });

  async function onSubmit(values: SignInInput) {
    setIsSubmitting(true);
    setSubmitError("");

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
      callbackUrl
    });

    if (!result || result.error) {
      setSubmitError("Unable to sign in with those credentials.");
      setIsSubmitting(false);
      return;
    }

    router.push(result.url ?? callbackUrl);
    router.refresh();
  }

  return (
    <Card className="border-border/80 bg-card/90">
      <CardHeader className="space-y-3">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <CardTitle>{t("Sign in to Command Center", "Iniciar sesión en Command Center")}</CardTitle>
          <CardDescription>
            {t("Secure credential access with tenant-aware authorization and session controls.", "Acceso seguro con autorización y control de sesiones según su organización.")}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="email">{t("Email", "Correo electrónico")}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="admin@networkconnectit.com"
              {...form.register("email")}
            />
            {form.formState.errors.email ? (
              <p className="text-sm text-destructive">
                {spanish ? "Ingrese un correo electrónico válido." : form.formState.errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="password">{t("Password", "Contraseña")}</Label>
              <Link
                className="text-xs text-primary hover:underline"
                href={withAppBasePath("/forgot-password")}
              >
                {t("Forgot password?", "¿Olvidó su contraseña?")}
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder={t("Enter your password", "Ingrese su contraseña")}
              {...form.register("password")}
            />
            {form.formState.errors.password ? (
              <p className="text-sm text-destructive">
                {spanish ? "Ingrese una contraseña válida." : form.formState.errors.password.message}
              </p>
            ) : null}
          </div>

          {submitError ? (
            <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {spanish ? "No se pudo iniciar sesión. Verifique sus credenciales." : submitError}
            </div>
          ) : null}

          {!submitError && noticeMessage ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              {spanish ? "Operación de cuenta completada. Inicie sesión." : noticeMessage}
            </div>
          ) : null}

          <Button className="w-full" disabled={isSubmitting} type="submit">
            {isSubmitting ? t("Signing in...", "Iniciando sesión...") : t("Sign in", "Iniciar sesión")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
