# A Learner's Community comes from their Invite Request, fixed at account creation

*Decided 2026-12-04 ([communities_decisions.md](../communities_decisions.md), question 4).*

A **Learner** belongs to at most one **Community**. It is the Community whose link the **Visitor**
arrived through in the visit when they sent their **Invite Request** (the landing page keeps `?ref=`
for the browser session only). When the account is created from that request's **Invite Link**, the
Community is copied to the Learner and never changes on its own. Only the **Owner** can change it, in
the dashboard, and every change is audited. The Learner sees which Community they joined through.

## Considered Options

- **First click wins**, tracked across visits. Rejected: it needs a lasting cookie set on a Visitor's
  first visit, which brings a cookie notice (Telosgard has none, by design), and it would let a link
  clicked months earlier claim a Learner a later Partner actually convinced.
- **Last click before sign-up.** Rejected: it lets a second Partner's link override the first after
  the request is sent, and the request is the moment the Visitor chose to join.
- **Recomputed on each visit.** Rejected: commission will be paid on attribution, so it must be
  stable once an account exists.

## Consequences

- Future commission (deferred with pricing) can rest on one stored fact per Learner, written once.
- A Visitor who requests without a Partner's link has no Community, even if they found Telosgard
  through one; the Owner can correct it by hand.
- A **Paused** Community stops tagging new requests but keeps its Learners.
