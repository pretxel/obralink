import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { ALLOWED_CONTENT_TYPES, MAX_UPLOAD_BYTES, contentTypeFor } from '@/lib/upload-policy';

class UnauthorizedError extends Error {}

export async function POST(request: Request): Promise<NextResponse> {
    const body = (await request.json()) as HandleUploadBody;

    try {
        const jsonResponse = await handleUpload({
            body,
            request,
            onBeforeGenerateToken: async (pathname) => {
                if (!(await isAdmin())) throw new UnauthorizedError('No autorizado');
                if (!contentTypeFor(pathname)) throw new Error('Tipo de archivo no permitido');

                return {
                    allowedContentTypes: ALLOWED_CONTENT_TYPES,
                    maximumSizeInBytes: MAX_UPLOAD_BYTES,
                };
            },
        });

        return NextResponse.json(jsonResponse);
    } catch (error) {
        return NextResponse.json(
            { error: (error as Error).message },
            { status: error instanceof UnauthorizedError ? 401 : 400 },
        );
    }
}
