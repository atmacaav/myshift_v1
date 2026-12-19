# GitHub Pages deployment

1. Extract the ZIP and open the extracted folder.
2. Upload the contents of that folder (not the enclosing folder or the ZIP) to the root of your GitHub repository. Keep the existing subfolder structure.
3. Commit the files to your publishing branch, normally `main`.
4. In repository Settings → Pages, select Deploy from a branch, select `main` and `/ (root)`, and save.
5. When deployment succeeds, open the URL displayed under Settings → Pages. The root `index.html` opens Startside, and `demo.html` opens the desktop/mobile chooser.

All navigation and asset paths are relative, so these files can be hosted on a GitHub project URL or a custom domain. No custom domain or CNAME has been configured in this package. The project is static and needs no build or package installation.

This is a demo, not a production employee system. Do not upload actual employee records, medical files, credentials, or confidential material to a publicly available Pages site.

---

# MyShift — unified employee prototype

Open `index.html` to go directly to the responsive Startside. Open `demo.html` instead to select the dedicated Desktop or Android/mobile demonstration.
All five pages use the same header and responsive navigation. Desktop also
adapts to a narrow browser window. The separate mobile files force the
mobile layout for demonstration.

For reliable storage and navigation across pages, run a local HTTP server
from the extracted website folder (if Python is installed):

    python3 -m http.server 8000

Then open http://localhost:8000 in your browser.

## Structure

- `startside/desktop.html`, `startside/mobile.html`, `startside/script.js`, `startside/style.css`
- `vagtplan/desktop.html`, `vagtplan/mobile.html`, `vagtplan/script.js`, `vagtplan/style.css`
- `vagtbytte/desktop.html`, `vagtbytte/mobile.html`, `vagtbytte/script.js`, `vagtbytte/style.css` (includes Vagtskift mode).
- `rapporter/desktop.html`, `rapporter/mobile.html`, `rapporter/script.js`, `rapporter/style.css`
- `fravaer/desktop.html`, `fravaer/mobile.html`, `fravaer/script.js`, `fravaer/style.css`
- `assets/theme.css`: original Startside stylesheet, shared by all pages.
- `assets/design-system.css`: shared final typography, colour tokens, buttons, card spacing, status semantics, dialogs, mobile navigation, and notification menu.
- `assets/swap.js` and `assets/swap.css`: shared shift summary, colleague picker, request transaction and styling for Startside, Vagtplan and request detail summaries.
- `assets/history.css`: shared history list, filters and detail styles (Vagtbytte and Mine rapporter).
- `assets/reports.js`: shared demonstration report history.
- `assets/shifts.js`: common sample shift records for Vagtplan and request details.
- `assets/navigation.css`: common navigation styling.
- `assets/shared.js`: existing SVG icon system, shared shell, demo storage.
- `index.html`: root entry that opens Startside.
- `demo.html`: layout selection.
- `.nojekyll`: publish as static HTML, CSS and JavaScript.

The agreed page layouts remain intact, using a unified design system. Page action groups use blue outlined secondary actions, filled blue primary actions, and the neutral outlined Filtrér button last on the right. Vagtbytte and Vagtskift rely on the main navigation rather than duplicating the Vagtplan link. Contextual calendar links remain available. Confirmed withdrawal/cancellation and rejection actions use red destructive styling. The Startside Vagtbytte popup shows only Byt vagt, then opens the same colleague picker as Vagtplan. Requests are shared with Vagtplan and Vagtbytte. The notification bell is data-derived and opens the relevant shift or request; unread state persists for the demonstration session. The standalone preview separates the nine-state demo selector from the employee interface and includes a demo reset. Vagtplan has distinct month, week and
list views: month cards show the status icon at top-right; week cards begin with a labelled status, show location, time, duration and labelled shift type, and use compact equipment icons without task or uniform descriptions. The mobile week view uses the same simplified agenda cards beneath its compact calendar strip. List dates use an aligned nonwrapping column, including overnight ranges. Vagtplan also has location/status filters, change details, overnight shift
blocks, shift details and a simulated colleague swap request. The
27 November demo shift matches Startside's existing dates and locations.
December examples are available using the next-month arrow.

The nine demo states are shared by the pages using browser session storage.
Vagtplan's eligibility rules use the simulated November date/time, not
the real date. Requests are demo-only and never sent to real colleagues.
Vagtbytte and Vagtskift share one list and detail layout. Each list initially shows three recent requests; expand each list independently. A shared filter covers status, shift date and text search. Request details show the shift, timeline, parties, reason and eligible cancellation action. New swap requests made in Vagtplan appear in Vagtbytte and cancellation clears the simulated pending calendar status. Vagtdetaljer shows the same coloured shift-status badge before the shift summary in both Vagtplan and the request history. Both entry points use the same expandable location cards: category icons are aligned with Opgave, Uniform and Udstyr; equipment has a briefcase category icon and item-specific icons such as the key for Nøgler og adgangskort. The existing demonstration equipment is unchanged. Optional structured equipment arrays on a shift or location support additional items, and the calendar legend and list/weekly cards use their actual item labels consistently. Vagtskift includes Anmod om vagtskift, a whole-shift selector (including all locations), optional reason, direct manager approval and pending/approved/rejected/cancelled states. The same 24-hour request deadline used by Vagtbytte applies to these new requests. A pending transfer blocks additional requests for that shift but leaves it in the calendar; a simulated approval removes the entire shift. Older sample request histories and Vagtskift examples are illustrative, not live calendar transfers. New transfer decisions can be simulated via explicitly labelled demo actions in the request detail. Mine rapporter shows three recent reports or the whole history, with status/date/location filters, a detailed report view, and started/submitted times. The missing-report warning opens Vagtplan with the relevant filter. Actual demo submissions from Startside and the missed-report action in Vagtplan appear in the report list. Approval statuses and timestamps are simulated. Mit fravær includes a recent/all history, filters, decision reasons, details, withdrawal, and a single request form for holiday, personal leave and short-/long-term illness. Long-term illness requires a test attachment; only filename and size are retained in the demo. The absence form checks for overlapping planned shifts (including overnight shifts) for Ferie and Personlig fri. It preserves a draft while the employee requests Vagtbytte for a single-location shift or Vagtskift for a multi-location shift. Only approved demo coverage clears the conflict and removes the covered shift from Vagtplan; pending requests do not count. In a Vagtbytte coverage request detail, the labelled demo actions simulate colleague acceptance and manager approval. Multi-location coverage now opens the whole-shift Vagtskift form directly, bypassing colleague selection, and returns to the preserved absence draft when requested. These demo controls do not represent actual employee authorization. Sick leave bypasses shift coverage, supports an unknown end date, and can be extended, supplemented with document metadata or marked as recovered in the same record. No real absence request or medical information is transmitted. The remaining payroll page is intentionally disabled. The original Startside's
demo workflow is not a production-ready employee timekeeping flow.

The prototype uses HTML, CSS and vanilla JavaScript, preserving the
uploaded SVG icons and design. The icon paths are prototype assets, not a verified production icon-library installation. It does not require Bootstrap or install
dependencies. A future production pass should choose official icon assets,
pin dependencies, and connect actual shift data, authentication and
server-validated workflow actions.

## Logic regression checks

Run `node tests/smoke.cjs` from the extracted website folder. These dependency-free
checks use a lightweight mocked DOM to exercise the shared workflows; they
are not a replacement for live browser or real-device visual testing.

## V1 consistency refinement

- Shift status and the progress of a swap/transfer request are separate. A
  pending request does not replace the scheduled shift status; monthly cards
  add a small request icon, weekly/list cards add a short note, and the
  detail view explains the responsibility and links to the request.
- Shared status symbols/colours, notification banners, empty-result messaging,
  date and time formatting, focus restoration on filter/list rerenders, and
  larger detail/close touch targets.
- Filtered empty results provide a reset action. Overdue swap/transfer
  deadlines explain the limitation without offering an unavailable action.
- Report text drafts (per shift), absence date/type drafts, and whole-shift
  transfer selection/reason are retained during the demo session. Explicit
  absence/transfer cancellation clears those drafts; a report draft is retained
  until submitted. Attachments must be reselected after page/layout navigation.
- The illustrative contact and route buttons show unavailable functionality
  explicitly rather than calling a real number or pretending to start live
  navigation. No real employee, medical, location, or manager data is sent.

The workflow checks exercise desktop and compact/mobile markup and data
transitions. Full live browser visual and keyboard testing, real-device
testing, authentication, server-side authorization and validation, real
timekeeping, and production integrations are still necessary before release.
