# retailer-releases — public install page

Contents of this repo are served as the installable app for iPhone, PC and
any browser. No business data lives here: no stock file, no sales history,
no party list. The app pulls stock from the Daily Board and everything else
from the admin dashboard.

## Turn on the install page
Settings → Pages → Source: **Deploy from a branch** → Branch `main`, folder `/ (root)` → Save.
The URL will be: https://mis2ibaadatenterprises.github.io/retailer-releases/

- **iPhone / iPad** — open in Safari → Share → Add to Home Screen
- **PC** — open in Chrome or Edge → Install app from the address bar
- **Android** — the APK from Releases, or the same URL → Install app

## Admin sign-in on this build
There is deliberately **no default admin password** here, because the page is
public. Admin access comes from the office Google Sheet: add a row with
Role = `admin`, plus a Party Code and Password of your choosing. Set the sheet
URL once under Admin → Settings on a build where you are already signed in.

## Releasing an update
Copy the new `index.html` here and bump `version.json`. Installed apps pick it
up on next launch.
