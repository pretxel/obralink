import { requireAdmin } from "@/lib/auth";
import NewUpdateForm from "@/components/new-update-form";

export default async function CreateUpdatePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  return <NewUpdateForm projectId={id} />;
}
