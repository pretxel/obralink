# ObraLink

**ObraLink** is a construction progress management platform that enables contractors to share real-time project updates with clients through secure, password-protected links.

## Features

### Project Management Dashboard
- **Project Overview**: Track multiple construction projects with timelines and metadata
- **Progress Updates**: Create and manage construction milestones with rich descriptions
- **Construction Stages**: Structured pipeline — Demolición, Cimentación, Estructura, Instalaciones, Acabados, Entrega
- **File Attachments**: Upload images and documents as evidence for each update
- **Timeline Visualization**: Interactive timeline view of project progress
- **Statistics**: Real-time metrics including days in construction, total updates, and file counts

### Public Client Sharing
- **Secure Access**: Share project updates via unique, token-based URLs
- **Password Protection**: Client access protected with a server-side password
- **Session Management**: 1-hour signed-cookie sessions, valid only for the link they were opened with
- **Read-Only View**: Clients can view updates and download files without editing permissions
- **Responsive Design**: Optimized for desktop and mobile viewing

### File Management
- **Multi-Format Support**: Upload images, videos, PDFs, Office documents, text, ZIP and DWG/DXF drawings
- **Vercel Blob Storage**: Cloud storage with direct browser uploads, up to 500 MB per file
- **File Preview**: Automatic image previews and file type icons
- **Download Capability**: Direct download links for all attachments
- **Evidence Deletion**: Remove individual files or entire updates from the dashboard

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router) with React 19
- **Language**: TypeScript 5
- **Database**: PostgreSQL with [Prisma ORM](https://www.prisma.io/) v7 (`@prisma/adapter-pg`)
- **Storage**: [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) v2
- **Styling**: Tailwind CSS 3 with animations
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) + Radix UI primitives
- **Icons**: Lucide React
- **Deployment**: [Vercel](https://vercel.com)

## Prerequisites

- Node.js 20.9+
- PostgreSQL database
- Vercel account (for Blob storage)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd obralink
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy `.env.example` to `.env.local` and fill it in:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/obralink"

   # Vercel Blob Storage
   BLOB_READ_WRITE_TOKEN="your_vercel_blob_token"

   # Dashboard password, used at /login
   ADMIN_PASSWORD="a_long_random_password"

   # Password used to protect public share links
   SHARE_PASSWORD="a_different_long_password"

   # Signs session cookies, at least 32 characters: openssl rand -base64 32
   SESSION_SECRET=""
   ```

   There are no default passwords. Without `ADMIN_PASSWORD`, `SHARE_PASSWORD` or
   `SESSION_SECRET`, the matching access stays closed. In production, set them in the
   hosting provider before deploying. `NEXT_PUBLIC_DEMO_PASSWORD` is no longer used.

   Admin sessions last 8 hours. Changing a password does not end open sessions; changing
   `SESSION_SECRET` ends all of them.

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Create a project**

   There is no project form yet. Run `npx prisma studio`, add a `Project` and set
   `shareToken` to a random value such as the output of `uuidgen`.

6. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── actions.ts                # Server actions (create, delete, authenticate)
│   ├── layout.tsx                # Root layout
│   ├── api/
│   │   └── upload/               # Vercel Blob upload endpoint (admin only)
│   ├── login/                    # Admin login
│   ├── dashboard/
│   │   └── projects/
│   │       └── [id]/
│   │           ├── page.tsx      # Project details + timeline
│   │           ├── new-update/   # Create update form
│   │           └── updates/[updateId]/
│   └── public/share/[token]/     # Client-facing secure share view
├── components/
│   ├── ui/                       # Shadcn UI components
│   ├── public-project-view.tsx
│   ├── delete-update-button.tsx
│   └── delete-evidence-button.tsx
├── lib/
│   ├── auth.ts                   # requireAdmin and share access checks
│   ├── session-token.ts          # Signed session tokens
│   ├── upload-policy.ts          # Accepted file types and size limit
│   ├── prisma.ts                 # Prisma singleton
│   └── utils.ts
├── types/
│   └── index.ts
└── generated/                    # Prisma-generated client
```

## Database Schema

**Project**
- `id`, `name`, `address`, `clientName`
- `shareToken` (unique — enables public sharing)
- `startDate`, `endDate`
- `status`: `ACTIVE` | `ARCHIVED`

**ProgressUpdate**
- `id`, `title`, `description`, `date`
- `stage`: `Demolicion` | `Cimentacion` | `Estructura` | `Instalaciones` | `Acabados` | `Entrega`
- `images` (string array of Vercel Blob URLs)
- `projectId` (cascade delete from Project)

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/upload` | Issue an upload token for Vercel Blob (admin only) |

## Server Actions

| Action | Description |
|--------|-------------|
| `login` / `logout` | Start and end the admin session |
| `authenticateShareAccess` | Validates share password and sets session cookie |
| `createProjectUpdate` | Creates an update (admin only) |
| `deleteProjectUpdate` | Deletes an update and its evidence (admin only) |
| `deleteEvidence` | Removes a single image from an update (admin only) |

## License

This project is licensed under the MIT License.
