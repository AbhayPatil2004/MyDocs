# MyDocs

MyDocs is a Next.js document vault using MongoDB, JWT authentication, and Cloudinary storage.

Document previews and downloads are streamed through authenticated application routes using signed Cloudinary asset-download API requests. Cloudinary URLs and credentials are not sent to the browser.

The workspace renders image previews from that authenticated file route and uses React-PDF/PDF.js to render the first page of PDFs in document cards. Full PDF previews support page navigation and zoom. Uploads accept PDF, JPG/JPEG, PNG, and WEBP files up to 10 MB.

The dashboard storage meter shows actual stored bytes against a clearly labeled 5 GB visual reference. This is a UI scale only; the backend does not enforce an account storage quota.

## Local setup

1. Copy `.env.local.example` to `.env.local` (or use the existing `.env` file).
2. Set the required server-side values:

   | Preferred name | Also accepts | Purpose |
   | --- | --- | --- |
   | `MONGODB_URI` | `MONGO_URL` | MongoDB connection string |
   | `JWT_SECRET` | `TOKEN_SECRET` | Signing key for authentication cookies |
   | `CLOUDINARY_CLOUD_NAME` | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | — | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | — | Cloudinary API secret |

   Keep credentials out of source control and do not prefix secrets with `NEXT_PUBLIC_`.
3. Install dependencies with `npm install`.
4. Start the development server with `npm run dev`, then open `http://localhost:3000`.

The app reads the preferred environment variable when both its preferred and legacy names are set.
