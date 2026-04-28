# Progress — SetCrate
> Last updated: 2026-04-28

## Completed
- [x] **Studio Panel landing site redesign** — full port of `site/` (Next.js 16) to hardware/console aesthetic from Claude Design handoff (direction A). 23 commits, PR #3 merged at `da64356`, synced to standalone `setcrate-site` repo at `6e09087` for Vercel auto-deploy. New: VideoDeck (tape-deck wrapping CDN demo), MiniLibrary (interactive search/filter/sort), 6 shared studio primitives, FeatureRow. Ported: Nav / Hero (console rack with knobs/VU meters/scanning display) / Pillars / PainSection / Features / Comparison / Pricing / Roadmap / FAQ / FinalCTA / Footer. Dropped 7 legacy components (HeroScreenshot, HeroVideo, SplitHeader, AccordionItem, Container, ScreenshotPlaceholder, SectionHeading). JetBrains Mono now default body font globally. — 2026-04-28b
- [x] **Studio Panel desktop polish** — 5 phases + bonus 2.5 (real WAV peaks pipeline). Library shell + cards + project detail header + Timeline tab + sidebar telemetry. Migration v14 for `bounces.peaks`. PR #2 merged at `4ddcfae`. — 2026-04-28
- [x] macOS universal binary (Phase 1) — CI workflows, Entitlements.plist, tauri.conf.json, v1.3.0-beta.1 — 2026-04-04
- [x] Hero video restored on landing site — 2026-03-28
- [x] MIDI piano roll scan loading screen, background thread scanning, global scan overlay — 2026-03-26
- [x] Version bump to v1.3.0 with LEMONSQUEEZY_URL CI fix — 2026-03-26
- [x] Full email/CRM infrastructure — Resend, email_contacts, 9 drip templates, drip-sender Edge Function, pg_cron — 2026-03-25
- [x] Buy Now CTAs on website + sidebar Upgrade button in desktop app — 2026-03-23
- [x] CI fix: wired LEMONSQUEEZY_URL into build/release workflows via GitHub secret — 2026-03-23
- [x] Landing site updated for macOS launch — dual-platform download modal — 2026-03-20
- [x] v1.2.0 update email + macOS availability email sent — 2026-03-19
- [x] iOS release prep — 7 phases, 140 mobile tests — 2026-03-08
- [x] Mac waitlist + email persistence to Supabase — 2026-03-07
- [x] v1.0.0 release — license/trial system, production build, GitHub Release, favicon — 2026-02-28
- [x] Repo cleanup, README rewrite, legal pages, Vercel deploy — 2026-02-26
- [x] Desktop UI brand alignment (~50 files), Tailwind v4 design tokens — 2026-02-21
- [x] Landing page — Next.js 16, all 10 sections, email capture — 2026-02-14
- [x] Expo mobile companion app — 2026-02-11
- [x] Supabase cloud sync — 2026-02-10
- [x] Phases 1–11 (Tauri scaffold through logging/installer) — 2026-02-07

## In Progress
- [ ] iOS App Store submission — all code prerequisites done, need Apple Developer enrollment + submission
- [ ] macOS support — Phase 1 (universal binary CI) done, Phase 2 (code signing) not started

## Blocked / Errors
- [ ] Windows SmartScreen flags installer as dangerous — no code signing cert yet; SmartScreen reputation builds organically (~500-2,000 downloads)
- [ ] `device_trials` Supabase migration not created — Rust code references it for trial anti-reset sync but migration doesn't exist

## Key Decisions
- Landing site primary body font Inter → JetBrains Mono globally (Inter retained only for `.legal-content`); accent gradient `#6366F1 → #7C3AED` → warmer `#8B5CF6 → #6D28D9`; numbered panel header pattern `[ NN — TITLE ]` via shared `<PanelHeader>` primitive — 2026-04-28b
- Inline styles preserved over Tailwind utilities for Studio Panel sections to maintain fidelity with `dir-a.jsx` Claude Design handoff (tradeoff: hover states queued as follow-up) — 2026-04-28b
- FAQ uses native `<details>` accordion (zero JS); `+ → ×` rotation via CSS — 2026-04-28b
- `Feature.screenshot` tightened from optional to required in `site/src/lib/types.ts` — 2026-04-28b
- LemonSqueezy 100% discount codes recommended over manual license key generation for free licenses — flows through full webhook pipeline automatically — 2026-04-12
- macOS universal binary via `--target universal-apple-darwin` — single DMG for Intel + Apple Silicon — 2026-04-04
- Resend for email, drip automation via pg_cron + Edge Function (not third-party) — 2026-03-25
- Compile-time LemonSqueezy config via `option_env!()` — desktop apps can't use .env safely — 2026-02-28

## Next Steps
- iOS App Store submission (requires Apple Developer enrollment)
- Windows SmartScreen — consider code signing cert when download volume justifies cost
- Add test infrastructure (desktop has none)
- Create `device_trials` Supabase migration
- Set up email drip sequence for trial users
- Landing-site deferred polish from PR #3: VideoDeck scrub-bar keyboard access, MiniLibrary filter `aria-pressed`+`:focus-visible`, FAQ inline-style scoping, ghost-button hover states, drop unused constants in `lib/constants.ts`, eyeball Hero h1 at tablet widths
