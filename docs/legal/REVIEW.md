# Legal documents: notes for review

*Drafted 2026-11-30 from the code as built and the landing-page decisions. Not legal advice. Nothing here is published until counsel has reviewed it and the Owner approves.*

## The documents

| Document | English | French | Published at (planned) |
|---|---|---|---|
| Privacy notice | `privacy.en.md` | `privacy.fr.md` | `/privacy`, `/fr/confidentialite` |
| Terms of use | `terms.en.md` | `terms.fr.md` | `/terms`, `/fr/conditions` |
| Risk disclosure | `risk.en.md` | `risk.fr.md` | `/risk`, `/fr/risques` |
| Partner agreement | `partner.en.md` | `partner.fr.md` | Not published: signed one-to-one with each Partner (docs/telosgard-communities.md) |

The short notice on every page stays the app's wording: *"Education, not financial advice. Trading CFDs carries a high risk of losing money."*

## Placeholders to fill

- Registered address, state of formation, governing law and venue for Telosgard Ventures LLC.
- Effective date.
- Liability cap (US$100 drafted) and whether to add arbitration / a class-action waiver.
- Partner agreement: the Partner's name and address, the code, the effective date, and the notice period for taking a banner down ([7] days drafted).
- Retention of invite requests (12 months drafted) and backup window ([30] days; Cloudflare D1 Time Travel is 30 days on paid plans and 7 on free).

## Facts to verify

1. **Anthropic API data retention and training**: drafted as "not used to train models; kept for a limited period for safety". Confirm against Anthropic's current commercial terms and any zero-retention option.
2. **Transfer mechanisms**: each provider's SCCs / Data Privacy Framework status (Cloudflare, Anthropic).
3. **Data processing agreements**: accept Cloudflare's and Anthropic's DPAs in their dashboards.

## Questions for counsel

1. **EU/UK representative (GDPR Art. 27):** we offer the course to people in the EU and UK (a French edition exists). Is a representative required, or does an exemption apply at this scale?
2. **Financial-promotion rules:** the course teaches CFD trading and the landing page will invite people in. Does anything on it count as a financial promotion (UK FCA) or as investment advice (EU MiFID, US)? It names no broker, gives no signals and is free.
3. **CFD risk figure:** we quote ESMA's 74–89% range. Is that the right figure to show, or should it be omitted because we're not a CFD provider?
4. **US residents:** retail forex/CFD trading is restricted in the US. Should the terms say the course isn't aimed at US residents, or is a general risk notice enough?
5. **Language:** "the English version prevails" is drafted; some countries (e.g. France for consumer contracts) may require the French text to be binding.
6. **Cookie banner:** only an essential session cookie and local-storage preferences are used. Confirm no banner is needed (ePrivacy).
7. **Age:** 18+ drafted. No age check exists beyond the statement; is that enough?
8. **Partners promoting Telosgard:** a trader sends their audience to a course about CFD trading. Do the Partner's posts count as a financial promotion or as advertising Telosgard is responsible for (UK FCA, EU, US FTC endorsement rules)? Is section 4 of the Partner agreement (no signals, no profit claims, no broker, the risk notice) enough, or must Partners also disclose the relationship ("Partner of Telosgard")?
9. **Telling Partners totals:** the privacy notice says Partners may get counts for their Community, never names, and small numbers may show as "fewer than 5". Is legitimate interest the right basis, and is that threshold enough?

## Changes recommended before launch

- ~~**Self-host the fonts**~~ Done (2026-11-30): the fonts are served from telosgard.com, and the privacy notice's Google paragraph is removed.
- **Accept the DPAs** with Cloudflare and Anthropic.
- **Set up contact@telosgard.com** (Cloudflare Email Routing) before the documents name it.
- **Show the documents in the app:** link them in Settings → About and on the sign-up screen ("By creating an account you agree to the Terms and Privacy notice").
- **Record acceptance version:** the disclaimer already stores the version accepted; do the same for the terms.
