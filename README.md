This is my personal portfolio, where you can explore my work, projects, skills, and achievements. Feel free to review my portfolio to learn more about what I have accomplished and explore my work in detail.

## Admin dashboard

Open `/admin.html` and sign in with the admin email and password stored in MongoDB. Setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` does not create or update an account by itself. Point `MONGODB_URI` at the intended database, then run `npm run seed:admin` once to create the account. To reset an existing account's password, set `ADMIN_PASSWORD` and run `npm run seed:admin -- --reset-password`.

For Vercel, configure `MONGODB_URI` and a unique `JWT_SECRET` of at least 32 bytes in Project Settings, and make sure the one-time seed command connects to that same database. Redeploy after changing Vercel environment variables.

Use the dashboard to edit profile details, add/edit/delete projects, and upload a replacement CV (PDF, up to 4 MB). CV files are stored in MongoDB so uploads persist across Vercel function invocations. Saved project and CV changes are used by the public portfolio automatically. The homepage footer's **Owner sign in** link opens the admin page in a separate tab.
