# MoveWell Physiotherapy — Clinic Website & Appointment Booking

A responsive physiotherapy clinic website with a searchable treatment catalogue, therapist directory, online appointment booking with time-slot selection, and a session package price estimator. Built with HTML, CSS and vanilla JavaScript — no frameworks, no build step, no external dependencies.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
[![Live Demo](https://img.shields.io/badge/GitHub%20Pages-Live%20Demo-0e7c6b?style=flat&logo=github)](https://bgp0.github.io/physiotherapy-clinic-website/)

![MoveWell Physiotherapy homepage](screenshot.png)

## Overview

MoveWell Physiotherapy is a fictional clinic in Nasr City, Cairo. The site is designed around the questions a real patient asks before booking: *Do you treat my condition? What does a session cost? Who will treat me? When can I come in? What will a full course of treatment cost?*

Each question maps to a working section: a conditions grid that deep-links into a filtered treatment catalogue, a therapist directory filterable by specialty, a booking form with real date/time-slot logic, and a package estimator that applies tiered discounts. Bookings persist in the browser via `localStorage`, so patients can review and cancel their appointments on return visits — all without a backend.

The project was built to demonstrate a complete, production-style front-end for a healthcare business using only the web platform: semantic HTML, modern CSS (custom properties, grid, flexbox), and modular vanilla JavaScript.

## Features

- **Hero & clinic stats** — headline, trust points, inline-SVG illustration (no image files), and a stats bar (years, sessions, therapists, rating) that renders correct final values with or without JavaScript.
- **Conditions treated** — 8 condition cards (back pain, neck & shoulder, sports injuries, post-surgery rehab, knee pain, stroke rehabilitation, balance & dizziness, pregnancy & postnatal). Clicking a card filters the treatment catalogue to the relevant category and scrolls to it.
- **Treatment catalogue** — 14 treatments across 6 categories (assessment, manual therapy, sports rehab, neuro rehab, pain relief, specialist care), each with description, duration and session price in EGP.
  - Live keyword search across names, descriptions and categories
  - Category filter chips with `aria-pressed` state
  - Sorting by price (low→high, high→low), duration, or name
  - Live result count and an empty state when nothing matches
  - "Book this treatment" on every card pre-fills the booking form
- **Therapist directory** — 8 fictional therapists with specialty, years of experience, languages spoken, and star rating with review count; filterable by specialty (orthopaedic & spine, sports, neurological, paediatric, women's health). "Book with …" pre-selects that therapist in the booking form, switching the treatment if needed so the pairing is always valid.
- **Appointment booking**
  - Treatment select (price + duration shown); therapist list automatically restricted to therapists qualified for the chosen treatment category, plus an "Any available therapist" option
  - Date picker with `min` = today; past dates are rejected
  - Generated hourly time slots (9:00 AM–8:00 PM; Fridays from 2:00 PM to match opening hours), with a deterministic subset marked as already booked, past times disabled on the current day, and your own existing bookings blocked out
  - Validation for name, Egyptian mobile number (`01` + 9 digits), date and slot, with inline error messages and `aria-invalid` states
  - Live booking summary (treatment, therapist, date/time, price) before confirming
  - Confirmation modal with a generated booking reference (e.g. `MW-7K2QX9`), focus trap, `Esc`/backdrop close, and focus restoration
  - Bookings saved to `localStorage`; **My bookings** list with one-click cancellation that frees the slot again
- **Session package estimator** — pick a treatment and drag the session slider (1–20); tiered package discounts apply automatically (10% off 5–9 sessions, 15% off 10–14, 20% off 15+), showing subtotal, discount, total and effective price per session. One click carries the chosen treatment into the booking form.
- **FAQ accordion** — 6 questions, single-open behaviour, full `aria-expanded`/`aria-controls` wiring.
- **Opening hours, contact & footer** — including a clear demo disclaimer (fictional clinic, not medical advice).
- **Feedback & polish** — toast notifications for booking/cancellation/validation events, sticky header with mobile hamburger menu, smooth scrolling, and hover states throughout.
- **Accessibility** — skip link, semantic landmarks, labelled controls, visible focus rings, keyboard-operable slots (radio group), modal focus management, and `prefers-reduced-motion` support.
- **Fully responsive** — layouts collapse gracefully at 1020px, 760px and 540px breakpoints down to small phones.
- **Zero external dependencies** — no CDNs, web fonts, icon libraries or hotlinked images; all visuals are inline SVG/CSS and the font stack is system fonts, so the page works fully offline from `file://`.

## Live Demo

👉 **https://bgp0.github.io/physiotherapy-clinic-website/**

## Tech Stack & How It Was Built

| Layer | Choice |
|---|---|
| Markup | Semantic HTML5 (`header`, `main`, `section`, `address`, `fieldset`, ARIA where needed) |
| Styling | Hand-written CSS3 — custom properties, CSS grid/flexbox, media queries, no preprocessor |
| Logic | Vanilla JavaScript (ES2020), single file, `'use strict'`, no modules/bundler |
| Persistence | `localStorage` (bookings only) |
| Assets | Inline SVG icons/illustration, data-URI favicon, system font stack |
| Hosting | GitHub Pages (static, main branch root) |

### Architecture

The page is a single HTML document whose static sections (hero, hours, contact, footer) are written directly in markup, while data-driven sections (conditions, treatments, therapists, FAQs, slots, bookings) are rendered by JavaScript from plain data arrays at the top of `js/main.js`. This keeps content editable in one place: adding a treatment or therapist is a one-object change, and every UI that consumes it (catalogue, estimator select, booking select, compatibility logic) updates automatically.

State is deliberately small:

- **Catalogue state** — `activeCategory`, search query and sort order, re-rendered on each change by `renderTreatments()`.
- **Directory state** — `activeSpecialty`, rendered by `renderTherapists()`.
- **Booking state** — the form itself plus `selectedSlot`; the therapist options and slot grid are derived from the chosen treatment/date/therapist.
- **Persistent state** — the bookings array in `localStorage`.

All user-supplied strings are HTML-escaped (`esc()`) before being injected into the DOM, so a booking name containing markup cannot break the page.

### localStorage schema

Key: `movewell_bookings_v1` — a JSON array of booking objects.

| Field | Type | Example | Notes |
|---|---|---|---|
| `id` | string | `"m3k9x2ab"` | Timestamp-based unique id, used for cancellation |
| `reference` | string | `"MW-7K2QX9"` | Human-friendly booking reference shown to the patient |
| `treatmentId` / `treatmentName` | string | `"sports-rehab"` | Snapshot of the booked treatment |
| `therapistId` / `therapistName` | string | `"omar-farouk"` or `"any"` | `"any"` = any available therapist |
| `date` | string | `"2026-12-28"` | ISO date from the date input |
| `time` | string | `"11:00 AM"` | Selected slot label |
| `duration` | number | `60` | Minutes |
| `price` | number | `700` | Session price in EGP at booking time |
| `name` / `phone` / `notes` | string | — | Patient details from the form |
| `createdAt` | string | ISO timestamp | When the booking was made |

Prices and names are snapshotted into the booking so that future catalogue edits never rewrite a patient's existing appointment.

### Key functions

| Function | Responsibility |
|---|---|
| `renderTreatments()` / `setTreatmentCategory(id)` | Filter (category + search), sort and render the catalogue; update result count/empty state |
| `renderTherapists()` | Filter and render the directory by specialty |
| `discountRate(sessions)` / `renderEstimate()` | Package discount tiers and estimator maths |
| `compatibleTherapists(treatment)` / `populateTherapistOptions(id?)` | Restrict therapist options to those qualified for the treatment category |
| `isSlotBooked(date, therapistId, hour)` | Deterministic pseudo-availability (string hash) + real local bookings |
| `renderSlots()` | Build the slot grid for a date (Friday hours, past times, booked state) |
| `handleBookingSubmit(e)` | Validation, booking creation, persistence, confirmation modal |
| `renderMyBookings()` | List saved bookings with cancel actions |
| `openModal()` / `closeModal()` | Accessible confirmation dialog with focus trap and restore |
| `goToBooking({treatmentId, therapistId})` | Cross-linking from cards/estimator/CTA into a pre-filled booking form |
| `toast(message, type)` | Non-blocking feedback notifications |

### Design decisions

- **Deterministic slot availability** — instead of randomising booked slots (which would change on every render and confuse patients), availability is derived from a hash of `date + therapist + hour`. The same day always shows the same booked times, and real bookings made on the device are layered on top.
- **Compatibility by category** — each therapist declares the treatment categories they can deliver; the booking form only ever offers valid pairings, and "Book with …" buttons auto-correct the treatment when necessary.
- **No fake backend** — everything the UI claims to do, it actually does locally. The confirmation modal and footer state plainly that bookings live only in the browser.
- **Stats without count-up tricks** — headline numbers render at their final values immediately, so they are correct with JavaScript disabled, in screenshots, and for screen readers.
- **Calm clinical palette** — deep teal with warm amber accents, generous spacing and large touch targets, chosen to feel trustworthy rather than salesy.

### Responsive & accessibility approach

Grid layouts step down from 4/3 columns to 2, then 1; the header collapses to a hamburger menu under 760px; form rows and the slot grid reflow for narrow screens. Interactive elements are real `<button>`/`<input>`/`<select>` elements with labels, chips expose `aria-pressed`, the FAQ uses `aria-expanded`, slots form a `radiogroup`, and the modal traps focus and closes on `Esc`. Motion (smooth scroll, transitions, modal/toast animation) is disabled under `prefers-reduced-motion: reduce`.

## Project Structure

```
physiotherapy-clinic-website/
├── index.html        # Page structure and static sections
├── css/
│   └── style.css     # All styling (custom properties, responsive breakpoints)
├── js/
│   └── main.js       # Data, rendering, booking logic, estimator, modal, toasts
├── screenshot.png    # Homepage screenshot (1400×900)
└── README.md         # This file
```

## Getting Started

No build step or dependencies. Clone and open:

```bash
git clone https://github.com/bgp0/physiotherapy-clinic-website.git
cd physiotherapy-clinic-website
# then either open index.html directly, or serve it:
python3 -m http.server 8000
# → http://localhost:8000
```

## Usage Guide

1. **Find a treatment** — browse the catalogue, search by keyword (try "dry needling"), filter by category chip, or sort by price. Or start from a condition card to jump straight to relevant treatments.
2. **Choose a therapist** — filter the directory by specialty and compare experience, languages and ratings, or leave the booking form on "Any available therapist".
3. **Estimate a package** — in the Packages section, select a treatment and drag the session slider to see tiered discounts applied live.
4. **Book** — pick a treatment, therapist, date (today or later) and an available time slot; enter your name and an Egyptian mobile number (e.g. `01012345678`); confirm to receive a booking reference.
5. **Manage bookings** — your appointments appear under **My bookings** next to the form and survive page reloads; cancel any of them to free the slot.

## Roadmap

- [ ] Arabic (RTL) version of the full interface
- [ ] Real backend with therapist calendars, SMS reminders and online payment
- [ ] Patient accounts with treatment history and home-exercise tracking
- [ ] Insurance provider checker and direct-billing eligibility
- [ ] Blog / exercise library with guided rehab programmes
- [ ] Admin dashboard for managing treatments, therapists and appointments

## License & Disclaimer

Released under the [MIT License](https://opensource.org/licenses/MIT) — free to use, modify and distribute.

> **Demo disclaimer:** MoveWell Physiotherapy is a fictional clinic created as a web-development portfolio project. All names, prices, ratings and statistics are invented, appointments are stored only in your browser's `localStorage`, and nothing on this site constitutes medical advice. Always consult a qualified healthcare professional about your own condition.
