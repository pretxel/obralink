"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
// import { Stage } from "@prisma/client"; // Removed to avoid lint error until restart
type Stage = "Demolicion" | "Cimentacion" | "Estructura" | "Instalaciones" | "Acabados" | "Entrega";

import { endAdminSession, requireAdmin, startAdminSession, startShareSession } from "@/lib/auth";
import { passwordMatches } from "@/lib/session-token";

export type AuthState = { error?: string };

export async function login(_prevState: AuthState, formData: FormData): Promise<AuthState> {
    if (!passwordMatches(formData.get("password"), process.env.ADMIN_PASSWORD)) {
        return { error: "Contraseña incorrecta" };
    }
    if (!(await startAdminSession())) {
        return { error: "El acceso no está configurado" };
    }
    redirect("/dashboard");
}

export async function logout() {
    await endAdminSession();
    redirect("/login");
}

export async function authenticateShareAccess(token: string, _prevState: AuthState, formData: FormData): Promise<AuthState> {
    if (!passwordMatches(formData.get("password"), process.env.SHARE_PASSWORD)) {
        return { error: "Contraseña incorrecta" };
    }
    if (!(await startShareSession(token))) {
        return { error: "El acceso no está configurado" };
    }
    redirect(`/public/share/${encodeURIComponent(token)}`);
}

// Tip: In a real app, validate with Zod
export async function createProjectUpdate(projectId: string, prevState: any, formData: FormData) {
    await requireAdmin();

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const dateStr = formData.get("date") as string;
    const stage = formData.get("stage") as Stage;

    // Extract already uploaded URLs (from client-side upload)
    const imageUrls = formData.getAll("imageUrls") as string[];

    // Basic validation
    if (!title || !dateStr || !stage) {
        return { message: "Faltan campos obligatorios" };
    }

    // Ensure project exists (or handle error gracefully)
    // For this demo, if using a mock ID "1", this might fail if DB is empty.
    // We'll try-catch it.

    try {
        // Note: This relies on the project 'projectId' actually existing in the DB.
        // If you are using the ID "1" from the URL and it's not in Postgres, this throws.

        await prisma.progressUpdate.create({
            data: {
                projectId,
                title,
                description,
                date: new Date(dateStr),
                stage: stage,
                images: imageUrls,
                responsableId: "demo-user", // Hardcoded for prototype
            },
        });

        revalidatePath(`/dashboard/projects/${projectId}`);
    } catch (e) {
        console.error("Database Error:", e);
        return { message: "Error al guardar en base de datos. Asegúrate de tener el proyecto creado." };
    }

    redirect(`/dashboard/projects/${projectId}`);
}

export async function deleteEvidence(projectId: string, updateId: string, imageUrl: string) {
    await requireAdmin();

    try {
        const update = await prisma.progressUpdate.findUnique({ where: { id: updateId, projectId } });
        if (!update) throw new Error("Update not found");

        const newImages = update.images.filter(img => img !== imageUrl);

        await prisma.progressUpdate.update({
            where: { id: updateId, projectId },
            data: { images: newImages }
        });

        revalidatePath(`/dashboard/projects/${projectId}`);
        revalidatePath(`/dashboard/projects/${projectId}/updates/${updateId}`);
        return { success: true };
    } catch (error) {
        console.error("Delete error:", error);
        return { success: false, error: "Failed to delete" };
    }
}

export async function deleteProjectUpdate(projectId: string, updateId: string) {
    await requireAdmin();

    try {
        await prisma.progressUpdate.delete({ where: { id: updateId, projectId } });
        revalidatePath(`/dashboard/projects/${projectId}`);
        return { success: true };
    } catch (error) {
        console.error("Delete update error:", error);
        return { success: false, error: "Failed to delete update" };
    }
}
