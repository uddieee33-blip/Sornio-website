# Legal readiness — W12.7

## What this document is

An inventory of what the website says about legal matters, what is true, what is
missing, and what a founder or counsel must supply before the site could be
described as launch-ready. **No legal advice is given or implied.** The
engineering position is: *say only what is true, and list the rest instead of
inventing it.*

## 1. The site's legal surfaces

| Route | Purpose | Current state |
| --- | --- | --- |
| `/privacy` | Privacy status | States that no Privacy Policy is published, and what the preview does and does not do |
| `/terms` | Terms status | States that no Terms of Use or licence is published, and what the site is not |
| `/downloads` | Release status | "No installer is published yet. Windows comes first." Preview form that sends nothing |
| Footer, every route | Standing disclosures | Pre-release status, synthetic-data note, provisional-mark note |

## 2. What the pages claim, and whether it is true

| Claim | Where | True? | Basis |
| --- | --- | --- | --- |
| Sets no advertising cookies | `/privacy` | **Yes** | No cookie is written anywhere in `src/`. Grep-verifiable |
| Loads no third-party analytics or tracking scripts | `/privacy` | **Yes** | No third-party origin in the built bundle. Self-hosted fonts only |
| Uses self-hosted fonts bundled with the site | `/privacy` | **Yes** | Fonts are woff2 packaged from `@fontsource*` npm dependencies and bundled into `dist/assets` at build time. No Google Fonts request, no external font origin |
| The early-access form sends and stores nothing | `/privacy`, `/downloads` | **Yes** | `handleSubmit` calls `preventDefault` and sets local state. There is no endpoint |
| The desktop app stores records locally in a SQLCipher-encrypted database | `/privacy` | **Product-side claim, inherited** | Stated as "engineering design", sourced from the product repository's own documentation. Not independently verified on this website |
| Works offline without sending invoices to a remote server | `/privacy` | **Product-side claim, inherited** | Same basis, same caveat: site copy describes the product, it does not test it |
| Nothing on the site is a commercial offer, price, warranty or certification | `/terms` | **Yes** | No price, no offer, no warranty text |
| Sample figures and shop names are illustrative | `/terms` | **Yes** | Every capture is captioned as synthetic data |
| No Terms are in force because nothing is released | `/terms` | **Yes** | No installer exists publicly |

The word "inherited" matters: the website is describing software it does not
ship. If the product's storage design changes, this page becomes false and
nothing in the website's CI would notice. That is a standing risk, recorded here
rather than solved.

## 3. What is missing and must be supplied — not invented

| # | Missing item | Why it blocks launch | Who supplies |
| --- | --- | --- | --- |
| 1 | Legal entity name and registered Indian business address | Required on a privacy notice and in seller identity | Founder |
| 2 | Grievance officer / data-protection contact | Required under Indian IT Rules and the DPDP Act | Founder + counsel |
| 3 | Reviewed Privacy Policy, incl. DPDP Act (India) compliance | The page currently says none exists. Collecting even an email without one is a problem | Counsel |
| 4 | Reviewed Terms of Use, incl. governing law and jurisdiction | Same | Counsel |
| 5 | Desktop software licence agreement | Ships with any installer | Counsel |
| 6 | Support terms, refund/billing terms if pricing is introduced | Depends on the commercial model, undecided | Founder + counsel |
| 7 | Statutory GST invoice liability and accounting-responsibility wording | Only if the site ever claims compliance | Counsel + product |
| 8 | Policy covering any optional cloud backup / multi-device sync | Only if those features are built | Product + counsel |
| 9 | Contact address for support / early access | Currently stated as "awaiting founder publication" | Founder |
| 10 | Trademark clearance for the identity | The mark is provisional pending approval | Founder |

Nothing in this list has been filled in with a plausible placeholder anywhere on
the site. That is deliberate and is the point of the exercise.

## 4. What was changed this pass, and what was not

**Changed:** `/privacy` and `/terms` moved into the site's visual system — a
numbered clause register instead of a bare column of prose. Two tests now pin
the structure and the substance.

**Not changed:** not one clause's meaning. The commitments, the DPDP line, the
illustrative-figures note and the "required before commercial launch" lists are
the same sentences, reflowed. The only new sentences are:

- *"NO POLICY IS IN FORCE"* — a labelling tag on the closing band, restating
  that the page is a status statement, not a policy.
- *"NO TERMS ARE IN FORCE"* — the equivalent on `/terms`.
- *"This page is a statement of current status, not a privacy policy. Nothing
  above should be read as a commitment we have not yet been able to have
  reviewed by counsel."*

Each of those makes the site *more* conservative, not less. No new claim about
data handling was added, and a test asserts that the private page does not
contain a sentence claiming the site collects, stores or shares user data.

## 5. Data practices, as actually implemented

For the record, from the code rather than from the copy:

| Practice | Implementation |
| --- | --- |
| Cookies | none |
| localStorage / sessionStorage for the visitor's data | none used for personal data. A focus-frame choice is held in memory/state, not persisted |
| Third-party requests | none. No analytics, no CDN, no fonts from an external origin |
| Server-side collection | none — the site is a static build behind Vercel's own edge |
| Same-origin reads | one: `/releases.json`, a static file describing platform status. It carries no visitor data and sends none |
| The preview form | client state only; `preventDefault()`, `setSubmitted(true)`. No fetch, no endpoint |
| Vercel preview protection | means visitors in this phase are authenticated testers, which is itself the strongest privacy posture available to a pre-launch preview |

If the founder adds an endpoint to that form, this table becomes false **the same
day**, and `/privacy` becomes a false statement in production. That is the single
highest-risk change anyone could make to this repository.

## 6. Verdict

**Legally: not ready for public launch. Correctly labelled as not ready.**

The website does the thing that is in its control — it refuses to print legal
clauses it cannot stand behind, and it names exactly what is missing. The gap is
upstream of the website: entity details, counsel review, and a licence agreement.
No amount of further website work closes it.
