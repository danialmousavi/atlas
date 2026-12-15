# vista

Frontend (customer web app) of the Insurance platform.

| | |
|---|---|
| Group | [insurance](http://172.24.16.71/insurance) |
| Default branch | `develop` |
| Related | [atlas](http://172.24.16.71/insurance/atlas) (backend API), [quant](http://172.24.16.71/insurance/quant) (admin panel) |

## Clone

You need the company VPN (Apply).

```sh
# HTTP (works now). Username: your GitLab user, password: a personal token (scope api)
git clone http://172.24.16.71/insurance/vista.git

# SSH (after the GitLab SSH port 2323 is open; add your key in GitLab → Edit profile → SSH keys)
git clone ssh://git@172.24.16.71:2323/insurance/vista.git
```

## Setup (one time)

```sh
cd vista
sh scripts/repo/setup.sh        # installs pre-commit + the git hooks (needs python3 3.10+)
export INSURANCE_GITLAB_TOKEN=glpat-...   # your token (scope api), put it in ~/.zshrc or ~/.bashrc
```

## Use

```sh
git switch develop && git pull
git switch -c feature/<area>/<short-desc>      # e.g. feature/auth/otp-login
# ... code ...
git commit -m "feat: vista-<area>-<what-you-did>"   # e.g. feat: vista-auth-add-otp-login
#   → the hook asks: how much did an AI tool write? (0/25/50/75/100)
#   → the hook opens a GitLab issue and adds its #N to the message
git push                                        # then open a Merge Request into develop
```

How to run the app: Node 24, then:

```sh
npm ci              # once, and after package.json changes
npm run dev         # http://localhost:3000
npm run check       # eslint + prettier + tsc (the pre-push hook runs it too)
npm run format      # fix formatting
```

CI (repo-kit `stacks/node.yml`) runs `npm ci`, lint, format check, types, tests
and `next build`.

Rules (branches, commits, AI use, releases): [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md)
