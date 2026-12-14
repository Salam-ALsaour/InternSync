# InternSync – Self-Hosted Deployment (AWS Lightsail)

One server runs everything with Docker Compose, at `https://internsync.tech`:

| **Container** | **What it does** |
|:---|:---|
| `web` | Caddy: serves the built web app, forwards `/api/*` to the API, gets and renews the HTTPS certificates, redirects `www` to the bare domain |
| `api` | The image from `backend/Dockerfile` (with the embedding model). Runs the migrations at every start |
| `db` | PostgreSQL 16 with `pgvector` (no port open to the internet) |

Uploaded files are kept in the `file-data` volume and the database in `db-data`.

## First Setup

1. Run the root-only steps: `sudo bash ~/sudo_commands/01_install_docker.sh`. Then log out and back in.
2. In the Lightsail console:
   - **Networking:** attach a static IP to the instance.
   - **Firewall:** allow HTTPS (TCP 443). HTTP (TCP 80) and SSH are open by default.
3. At the domain registrar, add the A records `internsync.tech` and `www.internsync.tech`, both pointing at the static IP.
4. Create `deploy/.env` from `deploy/.env.example`, with new secrets.
5. Start the stack:

   ```bash
   docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env up -d --build
   ```

6. Create the first Platform Admin. The password is asked for on the terminal:

   ```bash
   docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env exec api \
     python -m app.cli create-platform-admin --email "<email>" --name-en "<name>" --name-ar "<name>"
   ```

7. Add the nightly backup and the automatic update (next section) to the ubuntu user's crontab (`crontab -e`):

   ```
   30 23 * * * /home/ubuntu/InternSync/deploy/backup.sh >> /home/ubuntu/InternSync/deploy/backups/backup.log 2>&1
   */5 * * * * /home/ubuntu/InternSync/deploy/auto_update.sh >> /home/ubuntu/InternSync/deploy/backups/update.log 2>&1
   ```

## Updates

**Automatic (CR-17).** `deploy/auto_update.sh` runs every 5 minutes from cron (First Setup, step 7). When `main` on GitHub has new commits, it:

1. pulls them (`git merge --ff-only`, so it never overwrites a file changed on the server);
2. rebuilds and restarts what changed (`up -d --build`), and restarts `web` when the `Caddyfile` changed;
3. waits until the API answers its health check (the API applies new database migrations when it starts);
4. loads any new showcase data (`python -m app.seed --showcase`, which adds only what is missing);
5. removes the images the rebuild replaced.

A change that does not touch the site, such as the documents (`docs/`, Markdown files) or the GitHub workflows, is only pulled. One run at a time: a run that finds the previous one still building stops at once. Each update writes a few lines to `deploy/backups/update.log`; a run with nothing new writes nothing.

- **On a server set up before the script existed,** run `git pull` once, then add the `auto_update.sh` line to `crontab -e`. Within 5 minutes the first run rebuilds the site and loads the showcase data.
- **Is the site on the latest commit?** `cat deploy/backups/deployed-commit` shows the commit that went live; compare it with the latest commit on GitHub. `tail deploy/backups/update.log` shows the last updates.
- **If a build fails,** the site keeps running the previous version, the log says why, and the commit is noted in `deploy/backups/failed-commit` and not tried again. The next commit on `main` is tried as usual. To try the same commit again, delete that file.
- **If a file was changed on the server,** the pull stops and the log says "cannot fast-forward". Undo the change (`git status`, then `git checkout -- <file>`), or commit it to GitHub instead.
- **To pause the updates,** put `#` before the `auto_update.sh` line in `crontab -e`.

**By hand,** the same as one run of the script:

```bash
git pull
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env up -d --build
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env exec api python -m app.seed --showcase
```

The last command loads the showcase data (CR-15): the companies, vacancies, and pictures that the landing page shows, and photos for the demo accounts. It adds only what is missing, so it can run again safely. Its Company Admins get no password, so nobody can sign in with them. The pictures are stored with the other uploaded files, so the nightly backup keeps them.

## Quick Demo Sign-In

The login page lists the demo accounts in four groups (students, companies, university, platform), each with its organization and role, so each role signs in with one click (CR-13, CR-18). It is on by default: the hosted passwords are in `frontend/src/lib/demo.ts` (`HOSTED_PASSWORDS`) and in the README, public by the owner's decision (a course project with synthetic data). An account without a known password, such as the Platform Admin, is not listed.

- **To list the manager of every company (once, CR-18):** the Company Admins of the showcase companies have no password at first. This command gives each of them a random one and prints them as one line:

  ```bash
  docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env exec api python -m app.seed --showcase-logins
  ```

  Put the printed line in `deploy/.env` as `DEMO_PASSWORDS='<the line>'` (keep any passwords already there in the same JSON object), then rebuild the web container (below). Run it once: a Company Admin that already has a password is left alone, so a second run prints nothing new. The passwords stay in `deploy/.env` on the server; add them to the README only if the owner wants them public like the others.
- **To hide it:** set `DEMO_LOGIN=0` in `deploy/.env`.
- **If a demo password changes, or to add the Platform Admin:** set `DEMO_PASSWORDS` in `deploy/.env`, as JSON on one line in single quotes, for example `DEMO_PASSWORDS='{"admin@internsync.example":"..."}'`, or change `HOSTED_PASSWORDS` and the README together.
- After any of these changes, rebuild the web container: `docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env up -d --build web`.

## Restore

```bash
dc="docker compose -f deploy/docker-compose.prod.yml --env-file deploy/.env"
$dc exec -T db pg_restore -U internsync -d internsync --clean --if-exists < deploy/backups/db-<stamp>.dump
$dc exec -T api tar -C /data/storage -xf - < deploy/backups/files-<stamp>.tar
```

The backups stay on this server. To protect against losing the whole instance, also turn on Lightsail's automatic snapshots.
