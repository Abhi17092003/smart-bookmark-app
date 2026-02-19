# 🚀 Smart Bookmark Manager

A professional, full-stack bookmarking application built with the latest **Next.js 15**, **Supabase**, and **Tailwind CSS**. This app focuses on high performance, real-time data synchronization, and strict user privacy.

## 🌟 Key Features

- **OAuth Authentication:** Seamless "Continue with Google" flow powered by Supabase Auth.
- **Dynamic Dashboard:** A protected user interface that only allows authenticated access.
- **Real-time Engine:** Instant list updates using Postgres Change Data Capture (CDC). No manual refresh required.
- **Private Data Architecture:** Every bookmark is linked to a specific `user_id`, ensuring a private and secure experience.
- **Responsive CRUD:** Complete Create, Read, Update, and Delete capabilities with a mobile-first design.

## 🛠️ Technical Tech Stack

- **Framework:** Next.js 15 (App Router Architecture)
- **Database:** PostgreSQL (via Supabase)
- **Auth:** Supabase Googl OAuth & Middleware protection
- **Backend Communication:** `@supabase/ssr` for robust server-side cookie management
- **Styling:** Tailwind CSS for modern, utility-first UI design

## 🧠 Technical Challenges & Engineering Solutions

Constructing this project with the latest version of Next.js 15 presented several unique challenges:

### 1. The Async Cookie Bottleneck (Next.js 15 Breaking Change)
- **The Challenge:** In Next.js 15, the `cookies()` function from `next/headers` was changed to return a Promise. Traditional synchronous access to cookies caused the application to crash during the OAuth callback phase.
- **The Solution:** I refactored the `auth/callback/route.ts` to `await` the cookie store before initializing the Supabase client. This ensured that the session tokens were correctly retrieved and exchanged for a session.

### 2. Infinite Redirection Loop in Edge Middleware
- **The Challenge:** The initial middleware implementation was too aggressive, redirecting all unauthenticated requests—including the internal Supabase authentication "handshake" routes—back to the `/login` page. This created a loop where users could never successfully log in.
- **The Solution:** I implemented a path-based bypass in the middleware logic. By excluding the `/auth` path and static assets from the redirection guard, I allowed the authentication process to complete while keeping the dashboard strictly protected.

### 3. Cross-User Data Leakage (Row Level Security)
- **The Challenge:** Data from different users was initially being mixed in the UI. Even with RLS enabled on the database, the frontend was receiving updates for all changes in the `bookmarks` table.
- **The Solution:** I implemented a two-layered defense:
    - **Database Level:** Created strict PostgreSQL policies using `auth.uid() = user_id`.
    - **Application Level:** Refactored the Real-time subscription to use a server-side filter: `.on('postgres_changes', { filter: "user_id=eq." + user.id })`. This ensured that users only receive socket notifications for their own data.

## 🏃 Installation & Setup

1. **Clone & Install:**
   ```bash
   git clone [https://github.com/your-username/smart-bookmark-app.git](https://github.com/your-username/smart-bookmark-app.git)
   cd smart-bookmark-app
   npm install




   Environment Configuration:
Create a .env.local file:

Code snippet
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
Database Schema:
Run this in your Supabase SQL Editor:

SQL
create table bookmarks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  title text not null,
  url text not null,
  user_id uuid references auth.users not null default auth.uid()
);

alter table bookmarks enable row level security;

create policy "Users can manage their own bookmarks" 
on bookmarks for all using (auth.uid() = user_id);
Launch:

Bash
npm run dev
📈 Future Roadmap
[ ] Add Bookmark Categories/Folders

[ ] Implement Search and Filter functionality

[ ] Add Browser Extension for quick saving


---

### 🚀 Final Deployment Checklist:
1. **Push to GitHub:** Sabse pehle ye README update karke push karein.
2. **Vercel Setup:** Project import karein aur `.env` variables add karein.
3. **Supabase Callback:** Vercel se jo URL milega, use Supabase dashboard mein **Authentication > URL Configuration > Redirect URLs** mein add kar dena: `https://your-app.vercel.app/auth/callback`.

Bhai, aapka project ab kisi bhi recruiter ko impress karne ke liye taiyar hai! Best of luck with the submission! 🏆✨