# Progress index — WCAG Encyclopedia

Graph: `scripts2/prd.json` · Repo: https://github.com/twistedtree83/wcag-encyclopedia · Branch: `main`

One line per task. Flip `[ ]` to `[x]` when the task ships, and write its ledger to
`scripts2/progress/<ID>.md`. Ordered by importance; dependencies in parentheses.

- [x] **T-02** #2 — Walking skeleton: build, token palettes, one criterion card, contrast audit, CI (no deps)
- [x] **T-03** #3 — App shell: header, rail, scroll-spy, principle opener, guideline section, deep links (needs T-02)
- [x] **T-07** #7 — Markup-diff card variant, proven on 1.4.11 (needs T-02)
- [x] **T-09** #9 — Demo timeline runtime, player, and the reflow demo (1.4.10) (needs T-02)
- [x] **T-04** #4 — Theme: OS default, explicit override, persistence (needs T-02)
- [x] **T-05** #5 — Filter and search: level filter, text search, result count (needs T-03)
- [x] **T-06** #6 — Responsive shell: container queries, 320px, mobile drawer, viewport preview (needs T-03)
- [x] **T-08** #8 — Computed contrast badges on examples (needs T-02)
- [x] **T-13** #13 — Content: guideline 1.1 Text Alternatives (1 criterion) (needs T-03, T-07)
- [x] **T-14** #14 — Content: guideline 1.2 Time-based Media (5 criteria) (needs T-03, T-07)
- [x] **T-15** #15 — Content: guideline 1.3 Adaptable (5 criteria) (needs T-03, T-07)
- [x] **T-16** #16 — Content: guideline 1.4 Distinguishable (6 criteria) (needs T-03, T-07)
- [x] **T-17** #17 — Content: guideline 2.1 Keyboard Accessible (3 criteria) (needs T-03, T-07)
- [x] **T-18** #18 — Content: guideline 2.2 Enough Time (2 criteria) (needs T-03, T-07)
- [x] **T-19** #19 — Content: guideline 2.3 Seizures and Physical Reactions (1 criterion) (needs T-03, T-07)
- [x] **T-20** #20 — Content: guideline 2.4 Navigable (8 criteria) (needs T-03, T-07)
- [x] **T-21** #21 — Content: guideline 2.5 Input Modalities (6 criteria) (needs T-03, T-07)
- [x] **T-22** #22 — Content: guideline 3.1 Readable (2 criteria) (needs T-03, T-07)
- [x] **T-23** #23 — Content: guideline 3.2 Predictable (5 criteria) (needs T-03, T-07)
- [x] **T-24** #24 — Content: guideline 3.3 Input Assistance (6 criteria) (needs T-03, T-07)
- [x] **T-25** #25 — Content: guideline 4.1 Compatible (2 criteria) (needs T-03, T-07)
- [x] **T-10** #10 — Demo library index section (needs T-09)
- [x] **T-11** #11 — Demos: focus and keyboard (2.4.7 x2, 2.4.11) (needs T-09, T-20)
- [x] **T-12** #12 — Demos: announcements, errors, targets, motion (4.1.2, 3.3.1, 4.1.3, 2.5.8, 2.2.2) (needs T-09, T-18, T-21, T-24, T-25)

**24 tasks · 24 shipped · all `afk:true` · no human gates**

---

# Progress index — Swatch redesign

Graph: `scripts2/prd-redesign.json` · Parent: #27 · Branch: `redesign`

- [x] **R-01** #28 — Redesign walking skeleton: Swatch tokens, page shell and one pre-rendered criterion page (no deps)
- [x] **R-02** #29 — Criterion records gain `since` and `lab?` (needs R-01)
- [x] **R-03** #30 — All 55 criterion pages with the full anatomy (needs R-02)
- [x] **R-04** #31 — Filter engine: principle, level, new in 2.2, and wider search (needs R-02)
- [x] **R-06** #33 — Colour check lab and the Colour check page (needs R-03)
- [x] **R-07** #34 — Fade-the-text lab on 1.4.3 (needs R-03)
- [x] **R-09** #36 — About page with the accessibility statement (needs R-01)
- [x] **R-05** #32 — All criteria page (needs R-03, R-04)
- [x] **R-08** #35 — Home page (needs R-05, R-06, R-07)
- [x] **R-10** #37 — Delete the retired single-page modules (needs R-08)
- [ ] **R-11** #38 — Cutover: owner's visual sign-off, then merge the redesign and deploy (needs R-10)

## Labs

Graph: `scripts2/prd-labs.json` · Parent: #40 · Integration branch: `labs`

- [x] **L-01** #41 — Lab shell, verdict and motion tokens (no deps)
- [x] **L-02** #42 — Announcement log and the 4.1.2 flagship lab (L-01)
- [x] **L-03** #43 — Live examples and simulated input, piloted on 4.1.2 (L-02)
- [x] **L-10** #50 — Titles, link purpose and headings: 2.4.2, 2.4.4 and 2.4.6 (L-03)
- [x] **L-04** #44 — Focus tracker and 2.4.7: flagship lab and live examples (L-03)
- [x] **L-09** #49 — Sequence, input purpose and label in name: 1.3.2, 1.3.5 and 2.5.3 (L-03)
- [x] **L-08** #48 — Semantics flagships: 1.1.1 and 1.3.1 (L-03)
- [x] **L-05** #45 — Keyboard: 2.1.1, 2.1.2 and 2.1.4 (L-04)
- [x] **L-06** #46 — Focus order and bypass: 2.4.1, 2.4.3 (flagship) and 2.4.11 (L-04)
- [x] **L-11** #51 — Language and status messages: 3.1.1, 3.1.2 and 4.1.3 (L-03)
- [x] **L-13** #53 — Zoom frame and the 1.4.10 flagship (L-03)
- [x] **L-12** #52 — Form errors and labels: 3.3.1 and 3.3.2 (L-03)
- [x] **L-14** #54 — Text sizing and spacing: 1.4.12 (flagship) and 1.4.4 (L-13)
- [x] **L-17** #57 — Gesture pad and the 2.5.8 flagship (L-03)
- [x] **L-16** #56 — Vision filter, with 1.4.1, 1.4.11, 1.3.3 and the 1.4.3 live examples (L-03)
- [x] **L-07** #47 — Focus and hover behaviour: 3.2.1 and 1.4.13 (L-04)
- [x] **L-15** #55 — Orientation and images of text: 1.3.4 and 1.4.5 (L-13)
- [x] **L-19** #59 — Forms: 3.2.2, 3.3.3 and 3.3.4 (L-03)
- [x] **L-23** #63 — Mock site, with 2.4.5 and 3.2.3 (L-03)
- [x] **L-21** #61 — Clock and the 2.2.1 flagship (L-03)
- [x] **L-18** #58 — Pointer: 2.5.1, 2.5.2, 2.5.4 and 2.5.7 (L-17)
- [x] **L-20** #60 — Forms: 3.3.7 and 3.3.8 (L-03)
- [x] **L-25** #65 — Mock player, with 1.2.2 and 1.2.4 (L-03)
- [x] **L-24** #64 — Consistency: 3.2.4 and 3.2.6 (L-23)
- [x] **L-22** #62 — Timing, audio and flashing: 2.2.2, 1.4.2 and 2.3.1 (L-21)
- [x] **L-26** #66 — Media alternatives: 1.2.1, 1.2.3 and 1.2.5 (L-25)
- [x] **L-27** #67 — Close out coverage: every criterion has a lab (L-04..L-26)

## Search (SEO)

- [x] **S-01** #69 — Site origin, canonical URLs, robots.txt and sitemap.xml
- [x] **S-02** #70 — Unique titles and descriptions, and a head-metadata test
- [x] **S-03** #71 — Open Graph, Twitter cards and generated share images (S-01)
- [x] **S-04** #72 — Structured data (S-01)
- [x] **S-05** #73 — A real 404 page (S-01)
- [x] **S-06** #74 — Cloudflare Web Analytics
- [x] **S-07** #75 — Blog: posts, the blog index and the post page (S-01, S-02, S-04)
- [x] **S-08** #76 — Showing criterion examples and labs inside a post (S-07)
- [x] **S-09** #77 — Blog feed and Further reading on criterion pages (S-07)
- [x] **S-10** #78 — The writing standard and the writing test (S-07)
- [x] **S-11** #79 — Post: What's new in WCAG 2.2 (S-08, S-09, S-10, S-03)
- [x] **S-12** #80 — Post: The European Accessibility Act and WCAG (S-08, S-09, S-10, S-03)
- [x] **S-13** #81 — Post: Accessible forms: every criterion a form touches (S-08, S-09, S-10, S-03)
- [x] **S-14** #82 — Post: Colour contrast beyond text (S-08, S-09, S-10, S-03)
- [x] **S-15** #83 — Post: Keyboard accessibility (S-08, S-09, S-10, S-03)
- [x] **S-16** #84 — Post: How to test a page in 15 minutes (S-08, S-09, S-10, S-03)
- [x] **S-17** #85 — Test procedures and common questions: record shape and sections (S-10)
- [x] **S-18** #86 — Test procedures and common questions: Perceivable (S-17)
- [x] **S-19** #87 — Test procedures and common questions: Operable (S-17)
- [x] **S-20** #88 — Test procedures and common questions: Understandable (S-17)
- [x] **S-21** #89 — Make test procedures and common questions required (S-18, S-19, S-20)

## Posts for the newcomer

Graph: `scripts2/prd-posts.json` · Parent: #124 · One branch and pull request per task

- [ ] **P-00** #99 — Glossary page (spec 98's ticket, built there, not here)
- [ ] **P-01** #127 — Glossary link rule in the writing test (P-00)
- [ ] **P-02** #129 — Revise for the newcomer: How to test a page in 15 minutes (P-01)
- [ ] **P-03** #130 — Revise for the newcomer: What's new in WCAG 2.2 (P-02)
- [ ] **P-04** #131 — Revise for the newcomer: The European Accessibility Act and WCAG (P-02)
- [ ] **P-05** #132 — Revise for the newcomer: Accessible forms (P-02)
- [ ] **P-06** #133 — Revise for the newcomer: Colour contrast beyond text (P-02)
- [ ] **P-07** #134 — Revise for the newcomer: Keyboard accessibility (P-02)
- [ ] **P-08** #135 — Post: Accessible modal dialogs (P-02, P-03, P-04, P-05, P-06, P-07)
- [ ] **P-09** #136 — Post: Accessibility checks before design handoff (P-02, P-03, P-04, P-05, P-06, P-07)
- [ ] **P-10** #138 — Post: Your first screen reader test (P-02, P-03, P-04, P-05, P-06, P-07)
- [ ] **P-11** #140 — Post: Video and audio: captions, transcripts and description (P-02, P-03, P-04, P-05, P-06, P-07)
- [ ] **P-12** #141 — Post: Zoom, reflow and small screens (P-02, P-03, P-04, P-05, P-06, P-07)
- [ ] **P-13** #143 — Post: ADA Title II and WCAG (P-08, P-09, P-10, P-11, P-12)
