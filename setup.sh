#!/usr/bin/env bash
# One-time install of the TCA portal on a fresh Ubuntu 24.04 server, as root.
# Run in the droplet console: bash <(curl -sL topcola.co/setup.sh)
set -euo pipefail
APP=/opt/tca-portal DATA=/srv/tca-portal/data REPO=git@github.com:mihir8602/tca-portal.git
echo "== 1/6 Updates, Docker, Caddy, firewall"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq && apt-get install -y -qq git caddy ufw unattended-upgrades >/dev/null
command -v docker >/dev/null || { curl -fsSL https://get.docker.com | sh >/dev/null; }
ufw allow OpenSSH >/dev/null; ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; ufw --force enable >/dev/null
[ -f /swapfile ] || { fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab; }

echo "== 2/6 Read-only GitHub key for this server"
[ -f /root/.ssh/tca_deploy ] || ssh-keygen -q -t ed25519 -N "" -C "tca-portal-server" -f /root/.ssh/tca_deploy
ssh-keyscan -q github.com >> /root/.ssh/known_hosts 2>/dev/null
export GIT_SSH_COMMAND="ssh -i /root/.ssh/tca_deploy -o IdentitiesOnly=yes"
until git ls-remote "$REPO" >/dev/null 2>&1; do
  echo; echo "Add this key on GitHub: github.com/mihir8602/tca-portal/settings/keys > Add deploy key"
  echo "Title: tca-portal-server. Leave 'Allow write access' OFF."; echo
  cat /root/.ssh/tca_deploy.pub; echo
  read -rp "Press Enter once it's added... " _
done

echo "== 3/6 Code"
if [ -d "$APP/.git" ]; then git -C "$APP" pull -q; else git clone -q "$REPO" "$APP"; fi
git -C "$APP" config core.sshCommand "$GIT_SSH_COMMAND"

echo "== 4/6 Settings"
mkdir -p "$DATA" && chown 10001 "$DATA"
if [ ! -f "$APP/.env" ]; then
  echo "Email: type the Google app password for info@topcola.co (16 letters, it won't show)."
  read -rsp "Or just press Enter to skip email for now: " PW; echo
  PW=${PW// /}
  {
    echo "SECRET_KEY=$(openssl rand -base64 48 | tr -d '\n/+=')"
    echo "BASE_URL=https://portal.topcola.co"
    echo "TRUST_PROXY=1"
    echo "MAIL_FROM=TCA | Top Cola Advisors <info@topcola.co>"
    echo "MAIL_REPLY_TO=info@topcola.co"
    echo "NOTIFY_EMAILS=sean@topcola.co"
    if [ -n "$PW" ]; then
      echo "MAIL_BACKEND=smtp"; echo "MAIL_SMTP_HOST=smtp.gmail.com"
      echo "MAIL_SMTP_USER=info@topcola.co"; echo "MAIL_SMTP_PASSWORD=$PW"
    else
      echo "MAIL_BACKEND=none"
    fi
  } > "$APP/.env"
  chmod 600 "$APP/.env"; unset PW
fi

echo "== 5/6 Start the portal and HTTPS"
cd "$APP" && docker compose up -d --build
cat > /etc/caddy/Caddyfile <<'EOF'
portal.topcola.co {
    encode gzip
    reverse_proxy 127.0.0.1:8780 {
        header_up X-Real-IP {remote_host}
    }
}
EOF
systemctl reload caddy || systemctl restart caddy
cat > /etc/cron.daily/tca-backup <<'EOF'
#!/bin/sh
# Nightly copy of the database and uploads, 14 days kept.
mkdir -p /srv/tca-portal/backups
tar -czf /srv/tca-portal/backups/tca-$(date +%F).tgz -C /srv/tca-portal data
find /srv/tca-portal/backups -name 'tca-*.tgz' -mtime +14 -delete
EOF
chmod +x /etc/cron.daily/tca-backup

echo "== 6/6 Your login"
for i in $(seq 1 30); do curl -fs -o /dev/null http://127.0.0.1:8780/ && break; sleep 2; done
docker compose exec -T tca python -m tca add-staff sean@topcola.co --name "Sean Patel" --owner || \
docker compose exec -T tca python -m tca add-staff sean@topcola.co --reset
echo; echo "Done. Open the link above on your computer within 3 days: https://portal.topcola.co"
