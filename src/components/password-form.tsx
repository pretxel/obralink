"use client";

import { useActionState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import type { AuthState } from "@/app/actions";

interface Props {
  action: (prevState: AuthState, formData: FormData) => Promise<AuthState>;
  title: string;
  description: string;
  submitLabel: string;
  footer?: string;
}

export function PasswordForm({ action, title, description, submitLabel, footer }: Props) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary text-primary-foreground mb-4 shadow-lg shadow-primary/20">
            <Lock size={24} />
          </div>
          <h1 className="text-2xl font-bold mb-2 tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>

        <Card className="shadow-xl">
          <CardContent className="p-8">
            <form action={formAction} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña de acceso</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className={`text-lg tracking-widest ${state.error ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                  placeholder="••••••••"
                  required
                  autoFocus
                />
                {state.error && <span role="alert" className="text-destructive text-sm mt-1">{state.error}</span>}
              </div>
              <Button type="submit" size="lg" className="w-full shadow-lg shadow-primary/20" disabled={isPending}>
                {submitLabel} <ArrowRight size={18} className="ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>

        {footer && <p className="text-center text-xs text-muted-foreground mt-8">{footer}</p>}
      </div>
    </div>
  );
}
