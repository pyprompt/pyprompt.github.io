---
name: pyprompt-website
description: Maintaining the PyPrompt marketing site at pyprompt.github.io — the App Store support and privacy policy pages. Use this whenever editing anything under the pyprompt.github.io repo, writing or revising the privacy policy, changing the support page, answering App Store Connect's App Privacy / Data Collection questionnaire, or deciding whether a new app capability needs to be disclosed. Also use it when a PyPrompt feature ships that moves data off the device (iCloud, networking, sharing, peer-to-peer), because that is when these pages silently go stale.
---

# PyPrompt website

The site backing PyPrompt's App Store listing. Two pages carry real weight:
`support/` is the App Store support URL, `privacy/` is the privacy policy URL.
Both are things Apple checks and users read, so an inaccuracy here is a
compliance problem rather than a typo.

## The repo

```
index.html        landing page
home.css          the landing page's own stylesheet; it doesn't load style.css
assets/home/      the landing page's stills (and clips)
support/index.html    → https://pyprompt.github.io/support/
privacy/index.html    → https://pyprompt.github.io/privacy/
style.css         shared by support, privacy and open
```

Plain static HTML, no build step, no dependencies. Directory-style paths keep the
App Store URLs clean. Default branch is `main`; GitHub Pages serves it from the
root. Contact address throughout is `support.pyprompt@icloud.com`.

Preview a page before publishing — these are read by strangers, and a broken
layout is invisible from the source:

```sh
/opt/pw-browsers/chromium --headless --disable-gpu --no-sandbox \
  --window-size=800,1400 --screenshot=/tmp/preview.png \
  "file:///home/user/pyprompt.github.io/privacy/index.html"
```

## The landing page

`index.html` with `home.css`: a dark hero, six feature sections each with a
picture of the Mac app, four cards, the devices and the badges. Its copy comes
from the app repo's `AppStoreMetadata/macOS.md`, and it states the price only as
that file does.

- Pictures are raw captures from the app repo (`AppStoreScreenshots/design/*/captures`,
  never the composed store shots with headlines), re-encoded as JPEG under
  150 KB each. A capture is the whole window, so the page adds only corners, a
  rim and a shadow. Look at each one for names, accounts and repositories before
  adding it: this repo is public.
- A `figure.shot` holds a still. Give it `data-video="/assets/home/<clip>.mp4?v=…"`
  and the script at the end of the page turns the still into that clip's poster:
  silent, looping, playing only while in view, and behind a Play button under
  reduced motion. Clips are H.264 without audio, 1440 px wide, about 1 MB.
- Bump the `?v=` of `home.css` or a picture when it changes: both domains cache
  them for four hours.
- The devices under "Everywhere" are separate pictures placed in CSS, every size
  in `cqw`. The iPhone and iPad frames are the store screenshots' (the app
  repo's `AppStoreScreenshots/design/2.5.0/build.py`).
- No `/opt/pw-browsers` on a Mac: serve the repo root with
  `python3 -m http.server` (the page uses `/assets/…` paths) and render it with
  WebKit, as the app repo's `Scripts/render_screenshot.swift` does.

## The shared-notebook page

`shared/index.html` is where a shared link lands when the app isn't installed. Its
own files are `shared/shared.css` and `shared/qrcode.js` (the MIT `qrcode-generator`
package, unchanged), with images in `assets/`.

- The app's links are `/shared/<id>`, which is not a file: `404.html` answers them
  and redirects to `/shared/?id=<id>`. So `404.html` carries the same link-preview
  tags, and every edit to one page's `<head>` needs a look at the other.
- `app-clip-display=card` in the `apple-itunes-app` tag makes Safari open the App
  Clip card by itself on iPhone and iPad. A page cannot open the card from a
  button, and a visitor who dismisses it gets the banner from then on, so the page
  below must stand on its own.
- App Clips open only from Safari on iPhone and iPad. The page shows other
  browsers a copy-the-link step, and desktops a QR code, which the camera turns
  into the full card.
- The clip is handed the page's address, and `/shared/<id>` is the form released
  versions are known to open. The page restores that form in its first script after the
  redirect, above the `apple-itunes-app` tag; keep it there.
- The notebook picture is drawn in CSS and is not the shared notebook. Keep it
  that way: screenshots go stale with the app's design.
- None of the App Clip behaviour can be seen from a remote session. After a
  change, ask for a check on a phone without the app: the card appears, its
  button opens that notebook, Messages shows the preview image.

## The repository-link page

`open/index.html` answers repository links, `/open?repo=<owner/project>[&ref=<ref>]`
(Pages may add the slash: `/open/?repo=…`). Unlike `/shared/` it is a real page,
so no 404 redirect is involved. Its CSS is `/style.css` plus `open/open.css`, and
it borrows only `shared/qrcode.js`.

- Never rewrite its address. The App Clip is handed the page's URL and reads
  `repo` and `ref` from it.
- `/qr?repo=…` serves this same page, by a 200 rewrite in `_redirects` that only
  Cloudflare Pages (pyprompt.app) reads. QR codes use it: `/open` is a registered
  App Clip experience, so scanning it is a physical invocation, which the clip's
  size rules out; `/qr` isn't, so the Camera opens Safari, which shows the card.
  Never make `/qr` redirect, and never register an experience for it.
- `repo` and `ref` come from strangers: validate them the way the app does (the
  rules are in the page's head script), show anything invalid as the
  missing-project state, and insert them with `textContent` only.
- The header mirrors the app's project page. `open/project.js` shows a fallback
  at once (initial on the colour the app picks from the repo name), then, for
  GitHub `owner/project` links only, reads `pyproject.toml` from
  `raw.githubusercontent.com` at the link's `ref` (else `HEAD`): `[tool.pyprompt]`
  `name`, `color`, `icon`, `[project]` `name`, `description`, first author. Its
  TOML reader is small; a file it can't follow keeps the fallback. All of it is
  strangers' text: `textContent`, clamped lengths, colours only as a known name
  or `#RRGGBB`, image icons only png/jpg/jpeg at a relative path inside the
  repo. SF Symbols can't be used on the web: `open/icons/` holds the Lucide
  look-alikes (see its `SOURCE.txt`).
- Link previews stay generic: Messages runs no script. Per-project previews
  would need an edge function in front of `/open`.
- The page's shareable link, used by Copy Link and the QR code, is on
  `pyprompt.app`, whichever domain the page was opened on.
- The association file claims `/open` and `/open/` with any query or none; the
  app validates `repo` and `ref` itself.
- The site is served twice from this repo: `pyprompt.github.io` by GitHub Pages
  and `pyprompt.app` by Cloudflare Pages (no build step). The app claims only
  `pyprompt.app`: every page's first script sends `pyprompt.github.io` visitors
  to the same path, query and hash there, and skips the page's own address
  changes (`PyPromptMoved`). A new page needs that script too. `_headers` gives it a JSON content type on Cloudflare; GitHub
  Pages can't set headers, never publishes `_headers`, and serves the file as
  `application/octet-stream`, which Apple's CDN accepts. Neither domain nor
  Apple's CDN can be fetched from a remote session.
- After a change, ask for a check on devices: the card on a phone without the
  app, the app opening straight to its sheet with it, the Messages preview, and
  the Mac's Open in PyPrompt button. A new association file can take a day to
  reach devices through Apple's CDN.

## App Store links

Link to the App Store with Apple's badge, never a home-made button: the files in
`assets/badge-*.svg` are Apple's artwork, unedited (black, US-UK English). Show
them at least 40px tall (the site uses 48px) with a quarter of the height clear
around them, and don't stretch, recolour or restyle them. Replacements come from
developer.apple.com (the marketing guidelines page links the SVGs); the
`tools.applemarketingtools.com` badge host is blocked from remote sessions.

## Before publishing a privacy policy change

**Bump the `Last updated` line, and get the date from `date`.** A policy whose
date doesn't move when its content does is misleading about when terms changed.
Run `date "+%-d %B %Y"` rather than reasoning about what day it is — the answer
has been wrong before, and file timestamps in a fresh clone reflect the clone,
not today.

**Trace every factual claim to something you can point at.** The policy makes
falsifiable statements about where data goes. Each one needs a source:

| Claim | Verify against |
|---|---|
| What capabilities exist at all | `PyPrompt/CHANGELOG.md`, per version |
| iCloud containers, app groups, push | `PyPrompt/PyPrompt/PyPrompt.entitlements` |
| Local network / Bonjour services | `PyPrompt/PyPrompt/Info.plist` |
| What a Python module actually does | the module's source in its own repo |

**Reconcile the support page.** Its FAQ makes capability claims too — the
internet-connection answer especially. When the privacy policy gains a way for
data to leave the device, that FAQ usually contradicts it within the same commit.
Two pages disagreeing on a three-page site is conspicuous.

**Ask whether the App Store privacy label still holds.** Apple's definition of
*collect* is transmitting data off the device **in a way that lets the developer
access it**. The second half is what decides it:

- User's *private* iCloud database, iCloud Keychain — developer cannot read it,
  so not collection.
- Peer-to-peer over the local network — never reaches a server, not collection.
- The app's **public** iCloud database — sits in a container the developer
  operates and can read. This is collection, and "we choose not to look" is a
  policy promise, not a technical barrier. Apple asks what you *can* access.

So a feature that writes to the public database can flip the questionnaire from
"Data Not Collected" to declaring User Content, even though nothing about the
developer's intent changed.

## Where the truth lives, and where it doesn't

`PyPrompt/CHANGELOG.md` is the best single source for what shipped in which
version. Entitlements and `Info.plist` tell you what the app is *provisioned*
for, which is not the same as what it *uses* — a container can sit dormant for
releases before a feature lands on it.

**Read the release tag, not a branch tip.** Work lands on `develop`, and `main`
can trail it by several versions, so the newest changelog entry on `main` is not
the release. Each shipped version is tagged `pyprompt-X.Y.Z` in the app repo, and
`swiftpy-llm` carries matching tags. Feature flags in
`PyPrompt/FeatureFlags.swift` decide what a build actually exposes and can differ
between branches: reading them off `main` once removed a shipping feature from
the policy. Fetch the tag (`git fetch --depth=1 origin tag pyprompt-X.Y.Z`) and
read flags, entitlements, and the changelog from it. If the user names a version
with no tag, say so instead of picking the nearest branch.

The dependency repos (`SwiftPy`, `swiftpy-console`, `SwiftPyICloud`, and friends)
are usually **not on disk** in a fresh session; they're fetched as siblings by
`Scripts/bootstrap-dependencies.sh`. Nearly every interesting data path lives in
them, not in the app target, whose four Swift files are mostly wiring.

When a claim depends on code you cannot read, **ask or fetch it — don't infer
from a changelog line.** A privacy policy that guesses is worse than one with a
gap in it, because the gap is visible and the guess isn't. This is the single
most common way to get these pages wrong.

## Traps that have actually bitten

**Blanket "does not collect any data" headlines.** They read well and age badly:
one module that writes to a shared store makes the whole document false at its
most prominent sentence. Prefer describing the paths data can take — the reader
learns more, and it survives the next feature.

**Absolute reassurances that were only true of one subsystem.** "The developer
has no access and cannot read what it contains" is true of private iCloud sync
and false of the public database. When a section covers several mechanisms, split
it rather than averaging them.

**Describing capabilities in the wrong tense.** Wording that names a specific
library implies it exists today. Phrasing that describes what code can do —
"connections it opens" — stays accurate across releases and saves an edit.

**A stale clone.** Sessions get re-provisioned and the local checkout can silently
be behind, or on an old branch. `git fetch origin main && git status -sb` before
editing; committing onto a stale base quietly reverts work that was already
published.

## What can't be done from a remote session

The agent proxy blocks repository settings writes and ref deletions (`HTTP 403`),
so enabling GitHub Pages, changing the default branch, and deleting branches are
all things to hand to the user with exact steps. Normal pushes to `main` work
fine. The proxy also blocks fetching `pyprompt.github.io` itself, so a live URL
can't be verified from here — say so instead of implying it was checked.
