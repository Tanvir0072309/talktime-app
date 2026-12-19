# Set up TalkTime

1. Install Git, Node.js 24 (includes npm) and Bun 1.3.6. Check versions in a new terminal. Use a short path such as C:/dev on Windows. Use PowerShell, Git Bash or a POSIX shell.
2. Clone your fork using the [workflow](development-workflow.md). Run the installation commands below from the root. Keep the committed lockfiles. Install dev dependencies so the root prepare script can set up Husky.

```sh
npm ci
bun install --cwd backend --frozen-lockfile
npm ci --prefix frontend
bun run --cwd backend prisma:generate
```

3. Copy each of `backend/.env.example` and `frontend/.env.example` to a file named `.env` in the same folder using your editor without overwriting existing values. Run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` separately for each local signing secret. Never paste results into issues.
4. Set DATABASE_URL to a local PostgreSQL talktime_dev database. Use PORT 8080 and EXPO_PUBLIC_API_URL http://localhost:8080/api/v1/ on the same host. For Android Emulator replace localhost with 10.0.2.2. For a phone use the development machine’s trusted LAN address. Generate separate access and refresh secrets. Ask for sandbox email, billing and Supabase configuration matching backend/src/configs/env.ts. Keep service role credentials server-side. Run bun run --cwd backend prisma:migrate:deploy on the local database. The seed scaffold does not create accounts.
5. Start the API with `bun run --cwd backend dev`. In another terminal run `npm --prefix frontend run start` and open a compatible Expo development build on an emulator. Check the sign-in page and confirm network requests go to your sandbox. Use synthetic accounts only.
6. Run `npm run check:push`. Verify `git config --get core.hooksPath` shows .husky/_. See [troubleshooting](troubleshooting.md) before reporting an error.
