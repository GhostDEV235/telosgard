# The landing page owns `/`, the app moves to `/app/`, same origin

*Decided 2026-11-30.*

`telosgard.com/` becomes a static, pre-rendered landing page (plain HTML, CSS and a little vanilla JavaScript), and the Leptos app moves to `telosgard.com/app/`, beside the dashboard at `/admin/`. One Worker and one deploy serve all three. Links already sent out (`/#join-…`, `/#lesson-12`, `/#reset-…`) are forwarded from the landing page to `/app/#…`, so nothing breaks.

## Considered Options

- **The landing page inside the Leptos app.** Rejected: search engines and phones would wait for a ~2 MB WASM bundle before seeing any text, and a marketing change could break the app.
- **The app on its own subdomain (`app.telosgard.com`).** Rejected for now: another custom domain and separate sign-in cookies, for little gain. A separate origin would wall the app off from a compromised landing-page script; we get most of that protection more cheaply with the rule below.

## Consequences

- **No third-party scripts on the landing page**, enforced by a Content Security Policy sent for the whole site (`_headers`; the app had none before this decision, so it's added with the landing page). Marketing tools that need a script (ad pixels, chat widgets, A/B tools) would first require moving the landing page to its own origin.
- The sign-in cookie stays `HttpOnly` and is shared by `/` and `/app/`, so a signed-in Learner sees "Resume lesson" on the landing page.
- If any part deserves its own subdomain later, it's the dashboard (`admin.telosgard.com`), not the app.
