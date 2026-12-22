import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import PublicProjectView from "@/components/public-project-view";
import { PasswordForm } from "@/components/password-form";
import { authenticateShareAccess } from "@/app/actions";
import { hasShareAccess } from "@/lib/auth";

export const dynamic = 'force-dynamic'; // Prevent static generation issues with params if needed, though dynamic params usually auto-opt out.

export default async function PublicSharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  // 1. Check that the link exists, without loading any project data
  const project = await prisma.project.findUnique({
    where: { shareToken: token },
    select: { id: true },
  });

  if (!project) {
    return notFound();
  }

  // 2. Without a valid session for this link, send only the password form
  if (!(await hasShareAccess(token))) {
    return (
      <PasswordForm
        action={authenticateShareAccess.bind(null, token)}
        title="Acceso a Proyecto"
        description="Por favor introduce el código de acceso para visualizar el proyecto."
        submitLabel="Ver Avances"
        footer="Protegido por ObraLink Secure Share"
      />
    );
  }

  // 3. Load only the fields the client view shows
  const { updates, ...details } = await prisma.project.findUniqueOrThrow({
    where: { id: project.id },
    select: {
      name: true,
      address: true,
      clientName: true,
      status: true,
      startDate: true,
      updates: {
        select: { id: true, title: true, description: true, date: true, stage: true, images: true },
        orderBy: { date: 'desc' },
      },
    },
  });

  return <PublicProjectView project={details} updates={updates} />;
}
