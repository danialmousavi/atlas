#!/bin/sh
# One-time setup after clone:  sh scripts/repo/setup.sh
set -e
cd "$(git rev-parse --show-toplevel)"

command -v python3 >/dev/null || { echo "✗ python3 (3.10+) is required"; exit 1; }
python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' \
  || { echo "✗ python3 is $(python3 -V); 3.10+ is required"; exit 1; }

if ! command -v pre-commit >/dev/null; then
  echo "… installing pre-commit"
  if command -v pipx >/dev/null; then pipx install -q pre-commit
  elif command -v uv >/dev/null; then uv tool install pre-commit
  else python3 -m pip install --user -q pre-commit; fi
  command -v pre-commit >/dev/null || { echo "✗ pre-commit installed but not on PATH (add ~/.local/bin to PATH)"; exit 1; }
fi

git config --unset core.hooksPath 2>/dev/null || true  # pre-commit owns .git/hooks
if [ -n "$(git config --global core.hooksPath)" ]; then
  echo "✗ you have a global core.hooksPath; remove it: git config --global --unset core.hooksPath"; exit 1
fi
git config pull.rebase true
git config fetch.prune true
git config push.autoSetupRemote true

pre-commit install --install-hooks
echo "✓ pre-commit hooks on: pre-commit, commit-msg, pre-push"

if [ -n "$INSURANCE_GITLAB_TOKEN" ]; then
  echo "✓ INSURANCE_GITLAB_TOKEN is set"
else
  cat <<'MSG'
! No INSURANCE_GITLAB_TOKEN. Make one so the hook can open an issue for every commit:
    GitLab → your avatar → Edit profile → Access tokens → Add new token
    name: git-hooks   scope: api
  then add to ~/.bashrc or ~/.zshrc:
    export INSURANCE_GITLAB_TOKEN=glpat-xxxxxxxx
  (If you clone over HTTP with that token as the password, the hook finds it alone.)
MSG
fi
