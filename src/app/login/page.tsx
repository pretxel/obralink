import { login } from "@/app/actions";
import { PasswordForm } from "@/components/password-form";

export default function LoginPage() {
  return (
    <PasswordForm
      action={login}
      title="Iniciar Sesión"
      description="Introduce la contraseña de administrador para acceder al panel."
      submitLabel="Entrar"
    />
  );
}
