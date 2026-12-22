import Link from "next/link";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";

export default async function DashboardPage() {
  await requireAdmin();

  const projects = await prisma.project.findMany({
    select: { id: true, name: true, address: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-5xl mx-auto container py-8">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Proyectos</h1>
      {projects.length === 0 ? (
        <p className="text-muted-foreground">Todavía no hay proyectos.</p>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => (
            <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
              <Card className="hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h2 className="font-bold">{project.name}</h2>
                  <p className="text-sm text-muted-foreground">{project.address}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
