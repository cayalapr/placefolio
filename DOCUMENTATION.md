# My Places - Documentation

> A personal travel and places blog built with Next.js 16, Supabase, and Vercel Blob storage.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Database Schema](#database-schema)
5. [Authentication](#authentication)
6. [Features](#features)
7. [File Structure](#file-structure)
8. [Design System](#design-system)
9. [API Reference](#api-reference)
10. [Deployment](#deployment)
11. [Environment Variables](#environment-variables)

---

## Overview

**My Places** is a personal blog application for sharing favorite places, restaurants, and bars. It features a public-facing website for visitors and a password-protected admin panel for content management.

### Key Features

- **Customizable Homepage** with hero section and featured places
- **Three Content Categories**: Places, Food, Drinks
- **Rich Content Pages** with images, descriptions, Google Maps links, and CTAs
- **About Me Page** for personal branding
- **Admin Dashboard** for full content management
- **Image Uploads** via Vercel Blob storage

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | Supabase (PostgreSQL) |
| File Storage | Vercel Blob |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui |
| Fonts | Geist Sans, Geist Mono |
| Deployment | Vercel |
| Analytics | Vercel Analytics |

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Public Site │  │ Admin Panel  │  │  Auth State  │       │
│  │   (RSC)      │  │  (Client)    │  │ (localStorage)│      │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Next.js Server                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ Server       │  │   Server     │  │    API       │       │
│  │ Components   │  │   Actions    │  │   Routes     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ▼                           ▼
┌───────────────────────┐     ┌───────────────────────┐
│       Supabase        │     │     Vercel Blob       │
│    (PostgreSQL DB)    │     │   (Image Storage)     │
└───────────────────────┘     └───────────────────────┘
```

### Request Flow

1. **Public Pages**: Server Components fetch data directly from Supabase
2. **Admin Pages**: Client Components with localStorage-based auth
3. **Content Updates**: Server Actions handle form submissions
4. **Image Uploads**: Server Actions upload to Vercel Blob, store URLs in Supabase

---

## Database Schema

### Tables

#### `places`
Stores all content items (places, restaurants, bars).

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `title` | TEXT | Place name (required) |
| `subtitle` | TEXT | Short description |
| `body` | TEXT | Full description/content |
| `category` | TEXT | One of: 'places', 'food', 'drinks' |
| `slug` | TEXT | URL-friendly identifier (unique) |
| `header_image_url` | TEXT | Main image URL |
| `google_maps_url` | TEXT | Google Maps link |
| `ctas` | JSONB | Array of `{label, url}` objects |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

#### `about_me`
Stores the About page content (single row).

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `title` | TEXT | Page title |
| `subtitle` | TEXT | Subtitle/tagline |
| `body` | TEXT | Bio content |
| `profile_image_url` | TEXT | Profile photo URL |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

#### `homepage_settings`
Stores homepage customization (single row).

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `hero_title` | TEXT | Hero section title |
| `hero_subtitle` | TEXT | Hero section subtitle |
| `hero_image_url` | TEXT | Hero background image |
| `featured_place_ids` | UUID[] | Array of featured place IDs |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

### Row Level Security (RLS)

All tables have RLS enabled with the following policies:
- **Public Read Access**: Anyone can read all content
- **Full Write Access**: Admin operations use anon key (protected by app-level auth)

---

## Authentication

### Admin Authentication Flow

The admin panel uses a simple password-based authentication stored in localStorage:

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Login Page │────▶│  API Route  │────▶│ localStorage│
│             │     │  /api/admin │     │   'token'   │
│             │     │   /login    │     │             │
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Verify    │
                    │   against   │
                    │ ADMIN_PASS  │
                    └─────────────┘
```

**Components:**
- `AdminAuthProvider`: Context provider managing auth state
- `RequireAdminAuth`: Wrapper component protecting routes
- `useAdminAuth`: Hook for login/logout/status

**Why localStorage?** Cookie-based auth doesn't work reliably in the Vercel preview environment due to cross-origin restrictions.

---

## Features

### Public Site

| Route | Description |
|-------|-------------|
| `/` | Homepage with hero, featured places, new places |
| `/places` | All places listing |
| `/places/[slug]` | Individual place detail |
| `/food` | All restaurants listing |
| `/food/[slug]` | Individual restaurant detail |
| `/drinks` | All bars listing |
| `/drinks/[slug]` | Individual bar detail |
| `/about` | About me page |

### Admin Panel

| Route | Description |
|-------|-------------|
| `/admin` | Dashboard with stats and quick actions |
| `/admin/login` | Password login page |
| `/admin/homepage` | Customize hero and featured places |
| `/admin/places` | List and manage all content |
| `/admin/places/new` | Create new place/restaurant/bar |
| `/admin/places/[id]/edit` | Edit existing content |
| `/admin/about` | Edit about page |

### Content Features

- **Header Images**: Upload hero images for places
- **Call-to-Actions**: Add multiple CTA buttons with custom labels and URLs
- **Google Maps Integration**: Embed Google Maps links
- **Categories**: Organize content into Places, Food, or Drinks
- **Auto-generated Slugs**: URL-friendly slugs from titles

---

## File Structure

```
/
├── app/
│   ├── layout.tsx              # Root layout with header/footer
│   ├── page.tsx                # Homepage
│   ├── globals.css             # Global styles and CSS variables
│   ├── about/
│   │   └── page.tsx            # About page
│   ├── places/
│   │   ├── page.tsx            # Places listing
│   │   └── [slug]/page.tsx     # Place detail
│   ├── food/
│   │   ├── page.tsx            # Food listing
│   │   └── [slug]/page.tsx     # Restaurant detail
│   ├── drinks/
│   │   ├── page.tsx            # Drinks listing
│   │   └── [slug]/page.tsx     # Bar detail
│   ├── admin/
│   │   ├── layout.tsx          # Admin layout wrapper
│   │   ├── page.tsx            # Admin dashboard
│   │   ├── actions.ts          # Server actions
│   │   ├── login/
│   │   │   ├── page.tsx        # Login page
│   │   │   └── actions.ts      # Login action
│   │   ├── homepage/
│   │   │   └── page.tsx        # Homepage settings
│   │   ├── places/
│   │   │   ├── page.tsx        # Places list
│   │   │   ├── new/page.tsx    # Create place
│   │   │   └── [id]/edit/page.tsx
│   │   └── about/
│   │       └── page.tsx        # About settings
│   └── api/
│       └── admin/
│           └── login/route.ts  # Login API
├── components/
│   ├── site-header.tsx         # Public header nav
│   ├── site-footer.tsx         # Public footer
│   ├── place-card.tsx          # Place card component
│   ├── place-detail.tsx        # Place detail view
│   ├── places-grid.tsx         # Grid of place cards
│   ├── category-page.tsx       # Category listing template
│   ├── admin/
│   │   ├── admin-layout.tsx    # Admin sidebar layout
│   │   ├── place-form.tsx      # Place create/edit form
│   │   ├── places-table.tsx    # Places data table
│   │   ├── about-form.tsx      # About page form
│   │   └── homepage-form.tsx   # Homepage settings form
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── types.ts                # TypeScript interfaces
│   ├── data.ts                 # Data fetching functions
│   ├── admin-data.ts           # Admin data functions
│   ├── admin-auth.tsx          # Auth context/hooks
│   ├── utils.ts                # Utility functions
│   └── supabase/
│       ├── client.ts           # Browser Supabase client
│       ├── server.ts           # Server Supabase client
│       └── proxy.ts            # Middleware helpers
├── scripts/
│   ├── 001_create_places_table.sql
│   └── 002_create_homepage_settings.sql
└── middleware.ts               # Request middleware
```

---

## Design System

### Color Palette

The app uses a neutral, minimal color scheme with CSS custom properties:

| Token | Light Mode | Usage |
|-------|------------|-------|
| `--background` | White | Page background |
| `--foreground` | Near black | Primary text |
| `--muted` | Light gray | Secondary backgrounds |
| `--muted-foreground` | Medium gray | Secondary text |
| `--primary` | Dark | Buttons, links |
| `--border` | Light gray | Borders, dividers |

### Typography

| Font | Usage |
|------|-------|
| Geist Sans | Body text, headings |
| Geist Mono | Code, technical text |

**Type Scale:**
- Hero titles: `text-4xl` to `text-6xl`
- Section headings: `text-2xl` to `text-3xl`
- Body text: `text-base` to `text-lg`

### Spacing

Uses Tailwind's default spacing scale:
- Section padding: `py-16` (64px)
- Content max-width: `max-w-5xl` (1024px)
- Component gaps: `gap-4` to `gap-8`

### Components

Built on shadcn/ui with customizations:
- **Cards**: Used for place listings
- **Buttons**: Primary and ghost variants
- **Forms**: Input, textarea, select components
- **Tables**: For admin data management

### Layout Patterns

- **Flexbox**: Primary layout method
- **CSS Grid**: Place card grids (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`)
- **Container**: Centered with `mx-auto max-w-5xl px-6`

---

## API Reference

### Server Actions

Located in `/app/admin/actions.ts`:

#### `createPlace(formData: FormData)`
Creates a new place entry.

**FormData fields:**
- `title` (required)
- `subtitle`
- `body`
- `category` (required): 'places' | 'food' | 'drinks'
- `google_maps_url`
- `header_image`: File
- `ctas`: JSON string of CallToAction[]

#### `updatePlace(id: string, formData: FormData)`
Updates an existing place.

#### `deletePlace(id: string)`
Deletes a place by ID.

#### `upsertAboutMe(formData: FormData)`
Creates or updates the About page content.

#### `upsertHomepageSettings(formData: FormData)`
Creates or updates homepage settings (hero, featured places).

### API Routes

#### `POST /api/admin/login`
Validates admin password.

**Request:**
```json
{ "password": "string" }
```

**Response:**
```json
{ "success": true }
// or
{ "error": "Invalid password" }
```

---

## Deployment

### Prerequisites

1. Vercel account
2. Supabase project
3. Vercel Blob storage enabled

### Environment Setup

1. Connect Supabase integration in Vercel
2. Connect Blob storage integration
3. Set `ADMIN_PASSWORD` environment variable

### Database Migration

Run SQL scripts in order:
1. `scripts/001_create_places_table.sql`
2. `scripts/002_create_homepage_settings.sql`

### Deploy

```bash
# Via Vercel CLI
vercel

# Or connect GitHub repo to Vercel for automatic deploys
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `BLOB_READ_WRITE_TOKEN` | Yes | Vercel Blob token |
| `ADMIN_PASSWORD` | Yes | Admin panel password |

---

## Development

### Local Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### Adding New Features

1. **New Content Type**: Add to `PlaceCategory` type, update category checks
2. **New Admin Page**: Create route in `/app/admin/`, add to nav in `admin-layout.tsx`
3. **New Component**: Add to `/components/`, follow existing patterns

---

## Troubleshooting

### Common Issues

**Image upload fails with "Invalid URL"**
- Cause: Filename contains special characters
- Solution: `sanitizeFilename()` function handles this

**Admin login redirects back to login**
- Cause: Preview environment cookie issues
- Solution: Uses localStorage-based auth instead

**Build fails with "cookies outside request scope"**
- Cause: `generateStaticParams` calling Supabase
- Solution: Use `export const dynamic = 'force-dynamic'`

---

## License

Private project - All rights reserved.
