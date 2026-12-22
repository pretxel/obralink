// Shared by the upload form and /api/upload. HTML and SVG are left out on
// purpose: browsers can run scripts inside them.
const CONTENT_TYPES: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    bmp: "image/bmp",
    heic: "image/heic",
    heif: "image/heif",
    mp4: "video/mp4",
    mov: "video/quicktime",
    webm: "video/webm",
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    txt: "text/plain",
    csv: "text/csv",
    zip: "application/zip",
    dwg: "image/vnd.dwg",
    dxf: "image/vnd.dxf",
};

export const MAX_UPLOAD_MB = 500;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
export const ALLOWED_CONTENT_TYPES = [...new Set(Object.values(CONTENT_TYPES))];
export const ACCEPTED_EXTENSIONS = Object.keys(CONTENT_TYPES).map((ext) => `.${ext}`).join(",");

/** Content type for an accepted file name, or undefined if the extension is not accepted. */
export function contentTypeFor(filename: string): string | undefined {
    const ext = filename.split(".").pop()?.toLowerCase() ?? "";
    return Object.hasOwn(CONTENT_TYPES, ext) ? CONTENT_TYPES[ext] : undefined;
}
