# PakkaKhata — Android-first starter

This is the first runnable foundation of PakkaKhata. It includes:
- React + TypeScript + Vite + Tailwind CSS v4
- Capacitor Android project configuration
- Responsive mobile-first dashboard
- Local-device income/expense entry storage
- Balance masking
- Supabase client wiring and starter SQL with Row Level Security

## 1. Requirements
- Node.js 20.19+ or 22.12+
- Android Studio (for APK builds)
- A Supabase project (for cloud login and sync)

## 2. Run the app locally
```bash
npm install
cp .env.example .env
npm run dev
```
The app works in local-device mode before Supabase is configured.

## 3. Configure Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Authentication > Providers, enable Google and configure the Google OAuth client.
4. Add your local and deployed app callback URLs in Supabase Authentication URL Configuration.
5. Copy the Supabase Project URL and publishable/anon key into `.env`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```
Never put a Supabase service-role key in this app.

## 4. Build Android APK
Install Android Studio and Android SDK first.
```bash
npm run android:add
npm run android:sync
npm run android:open
```
In Android Studio: Build > Build Bundle(s) / APK(s) > Build APK(s).
For Play Store later, use Build > Generate Signed Bundle / APK and generate an Android App Bundle (AAB).

## Important implementation status
This starter is not yet the complete feature set from the product brief. Income/expense entries currently save locally on the device. Cloud transaction sync, verified-email enforcement, PIN lock, account/bank wallets, transfers, Udhaar, attendance, salary, reports, backup/restore, deletion flow, and production QA still need implementation before real financial use or Play Store release.

## Security notes
- Supabase Row Level Security is enabled in the starter schema.
- Client-side storage is not a secure backup and can be lost if app data is cleared.
- Do not treat local-only records as cloud-synced.
- Before production, add server-side validation, cloud sync conflict handling, automated tests, audit logging, privacy policy, deletion verification, and Play Store compliance checks.
