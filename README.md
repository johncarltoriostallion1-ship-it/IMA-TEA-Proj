# IMA Tea & Co. — Website

Static multi-page site for IMA Tea & Co. (malunggay herbal teas & rice coffee).

- **Hosting:** Vercel (static, no build step)
- **Backend:** Supabase (products, orders, settings, visitors) — public anon key only, access controlled by RLS
- **Admin:** `/admin.html` (Supabase login, admins only)

## Edit locally
1. Run `START-LOCALHOST.bat` → http://localhost:3000
2. Page layouts live in `build.py`; run `python build.py` to regenerate the HTML pages.
3. Database setup scripts are in `supabase/` (run in order in the Supabase SQL editor).
