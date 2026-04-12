# Consensus Plan Draft v5

## RALPLAN-DR Summary

### Principles
1. Keep V1 meditation-first, with the shortest path from value framing to first guided session.
2. Preserve measurement integrity by defining cohorts, events, and derived metrics unambiguously before feature work.
3. Bound retention scope to low-risk, deterministic behavior: canonical analytics, local-date unlocks, and optional reminders that do not block the core journey.
4. Use supportive, non-diagnostic language throughout; never imply treatment, diagnosis, or guaranteed outcomes.
5. Reconcile safety with the V1 spec by keeping all support language inline on existing product surfaces only: no dedicated help entry, no hidden help CTA, no separate route, no modal branch, and no alternate support flow.

### Decision Drivers
1. Exact spec alignment for the V1 success line: first 10 new users who complete their first meditation, with a 6/10 calm-response pass threshold.
2. Need to preserve the spec’s reminder requirement without making platform choice a blocker for the core meditation journey.
3. Need to operationalize “先安抚，再转介” in a way that is explicit, humane, and testably constrained to passive inline copy on existing surfaces rather than a new interaction surface.

### Viable Options
**Option A: Introduce a bounded self-disclosure affordance on existing screens**
- Pros: gives users an explicit way to indicate severe distress and receive tailored copy.
- Cons: too easily becomes a de facto help entry, hidden branch, or escalation surface; critic flagged this as too close to adding unsupported V1 scope.

**Option B: Use inline/passive support boundary copy on existing surfaces only**
- Pros: preserves the meditation-first journey, satisfies the safety boundary through wording, and cleanly aligns with the spec constraint that V1 has no dedicated help entry or alternate support path.
- Cons: less interactive and less personalized; requires stricter copy review so it does not imply escalation logic or hidden flows.

**Recommendation:** Option B. Implement the safety boundary strictly as inline/passive boundary and support copy on existing surfaces only, such as the home boundary area and post-session support note. Do not introduce any explicit help/disclosure CTA, separate support component that opens a new branch, route, modal-only support interaction, or dedicated help center pattern.

---

## Recommended Plan

Build a domain-first V1 centered on a single beginner journey: home/value framing plus light boundary/support copy, one-tap start, guided meditation session, completion with calm-response prompt, optional reminder setup, and deterministic content unlock progression. Organize implementation around stack-agnostic modules such as `app/domain`, `app/features/home`, `app/features/session`, `app/features/post-session`, `app/features/reminders`, `app/features/unlock`, `app/services/analytics`, and `app/content/copy`.

1. **Lock product contracts, safety boundary rules, and measurement definitions**
   - Define the canonical V1 journey, prohibited claims list, exact success metric, required support-copy surfaces, and the explicit prohibition on any dedicated help entry or alternate support flow.
   - Freeze the success cohort as: “the first 10 new users who complete their first guided meditation,” regardless of whether they submit a post-session calm response.
   - Define the numerator separately as users within that cohort who explicitly answer the calm prompt affirmatively.
   - Freeze the V1 safety boundary as copy-only behavior on existing surfaces. The only approved support treatment is inline/passive wording embedded in normal home and post-session content areas; there is no help button, no “learn more” escalation, no modal branch, no separate route, no support center, and no hidden CTA disguised as reassurance text.
   - Required copy intent: first calm and orient the user, then refer outward if immediate safety is a concern. Example intent: “Pause for a moment. If you feel like you might hurt yourself or cannot stay safe, please contact local emergency services or a trusted person near you now. This app can support meditation practice, but it is not emergency help.”
   - Acceptance: an approved product contract exists covering journey, copy boundaries, explicit no-help-entry constraint, cohort math, canonical events, and unlock rule.

2. **Build the core meditation journey with support copy embedded only in existing surfaces**
   - Deliver home/value framing and light boundary/support note, one-tap session start, guided meditation flow, completion state, and the mandatory post-session calm-response prompt.
   - Keep the experience companion-like but not chat-like, with no pre-session scoring, no auto-triggered safety logic, and no dedicated help branch.
   - Implement “先安抚，再转介” only through approved inline/passive copy already present on normal-use surfaces, specifically the home boundary area and post-session support note. The copy must remain static or contextually displayed within those existing sections, not introduced by a new user action that creates a distinct support path.
   - Acceptance: a new user can move from home to completed first meditation with minimal steps; the calm-response prompt always appears after completion; support language is visible only as embedded copy on approved existing surfaces and does not create any alternate interaction path.

3. **Implement canonical analytics and deterministic unlock semantics**
   - Create a canonical analytics/event model in `app/services/analytics` or equivalent as the sole source for cohorting, numerator calculation, reminder funnel tracking, and unlock evaluation.
   - Required distinctions: new user identified, first guided meditation completed, calm prompt shown, calm response submitted yes/no, reminder offered, reminder enabled/declined, unlock progress updated.
   - Track support-copy impressions only if they occur naturally from normal screen rendering on approved existing surfaces; do not add events for help-entry clicks, support disclosures, modal opens, escalation branches, or other interaction types that should not exist in V1.
   - Define “3 separate days” using the user’s device local calendar date at session completion time, persisted as a normalized `YYYY-MM-DD` local-date key alongside the completion event; duplicate completions on the same local date count once.
   - Acceptance: the 6-of-10 pass metric and unlock progression can be recomputed from raw canonical events; missing calm response remains distinct from negative and positive responses; same-day duplicate completions never inflate unlock progress; the analytics schema contains no event that implies a support/help branch exists.

4. **Run a narrow shell/platform gate for reminder-specific work**
   - Produce a shell decision memo covering only reminder capability, scheduling model, permissions UX, supported platform limits, delivery reliability assumptions, and reminder-specific analytics instrumentation.
   - This gate must not block implementation of home, session, post-session calm prompt, embedded support copy, or unlock semantics.
   - Reminder implementation may proceed only after the memo selects one viable approach capable of supporting V1 daily reminders, or the release is blocked if no reminder-capable approach is approved.
   - Acceptance: a signed-off reminder memo exists and explicitly confirms how daily reminders work in V1, what permissions are required, where reminder analytics begin/end, and what platforms are supported or excluded.

5. **Deliver retention features and verify the no-help-entry boundary**
   - Add daily reminder setup after session completion using the approved reminder-capable shell/platform approach.
   - Keep reminder enable/decline optional and isolated from meditation completion, calm-response capture, and unlock progression.
   - Add explicit verification that V1 contains no hidden help CTA, no support-only modal branch, no dedicated route, no separate support card that behaves like a destination, and no analytics events or copy labels that imply such a path exists.
   - Acceptance: reminder setup is available in V1 after the gate clears; reminder acceptance or decline never blocks session completion or cohort inclusion; unlock logic remains deterministic and independent of reminder state; boundary verification confirms support handling exists only as inline/passive copy on approved existing surfaces.

---

## Testable Acceptance Criteria

- New users see concise value framing about meditation for feeling calmer/reducing stress plus a light non-substitution boundary note on normal-use surfaces.
- A new user can begin a first guided meditation in one tap from the primary home CTA.
- Completing the first meditation always emits the event that qualifies a user for the initial 10-user success cohort.
- The cohort denominator is exactly the first 10 new users who complete their first guided meditation; users who skip or miss the calm-response prompt remain in the cohort.
- The numerator is exactly the count of users in that cohort who explicitly submit “I feel calmer now.”
- Supportive severe-state boundary handling exists only as inline/passive copy on approved existing surfaces, specifically the home boundary area and post-session support note.
- V1 contains no dedicated help entry, no hidden help CTA, no “get support” button, no separate support route, no support center, no modal-only support branch, and no alternate interaction path triggered by safety wording.
- Safety/support copy can operationalize “先安抚，再转介” only through wording; it cannot change routing, unlock a hidden state, open a distinct decision tree, or branch the user into a separate support flow.
- The safety/support copy explicitly tells the user to contact local emergency services or a trusted nearby person if they may hurt themselves or cannot stay safe, and also states that the app is not emergency help.
- Daily reminders remain a required V1 feature, but only reminder implementation, reminder-specific analytics finalization, and reminder permissions/delivery design are gated on the shell/platform decision.
- Unlock rule grants one new pack/theme after meditation completions on 3 separate device-local calendar days, computed from canonical completion events.
- Experience remains meditation-first, lightly guided, non-diagnostic, and non-chat-based.

---

## Verification Matrix

| Area | What to verify | Pass condition | Falsification check |
|---|---|---|---|
| Core path | Home to one-tap start to completion | First session is completable with minimal friction | Fail if any support-related step appears in the critical path before first session completion |
| Measurement integrity | Cohort denominator and numerator | Denominator = first 10 new users with first completion; numerator = explicit calm yes responses only | Fail if skipped/missing calm responses are excluded from denominator or conflated with “no” |
| Missing response handling | Skip/no-response cases | User remains in cohort; response state stored as missing, not excluded | Fail if analytics only support yes/no and cannot represent missing |
| Safety boundary placement | Support wording locations | Support copy appears only on approved existing surfaces | Fail if support text appears on a dedicated destination, new card flow, modal branch, or separate route |
| No help entry rule | Interaction inventory review | No dedicated help entry or alternate support path exists in V1 | Fail if any button/link/CTA label, icon, chip, or tappable text creates a support-specific branch, including hidden or conditional variants |
| No hidden escalation logic | UX and state review | Safety wording does not change navigation or reveal a distinct support interaction model | Fail if copy tap, state condition, or config flag opens a modal, route, sheet, chat, or decision subtree related to help/support |
| Safety wording compliance | Copy review | Copy is supportive, non-diagnostic, refers to emergency/local/trusted support appropriately, and does not present the app as crisis help | Fail if copy implies diagnosis, treatment, guaranteed outcomes, or that the app can provide urgent intervention |
| Analytics boundary | Event schema audit | Canonical events cover cohorting, calm metric, reminders, and unlocks without implying a help flow exists | Fail if schema includes support-entry, disclosure-click, escalation-open, help-route-view, or analogous events |
| Reminder gate scope | Platform decision boundaries | Core meditation journey proceeds without platform approval; reminder implementation and reminder-specific analytics do not | Fail if home/session/post-session/unlock work is blocked on shell choice |
| Reminder behavior | Daily reminder setup and isolation | Reminder enable/decline does not block session completion, calm prompt, or unlock progress | Fail if reminders become mandatory for first-session completion or cohort inclusion |
| Unlock determinism | Separate-day rule | Same-day repeats count once; 3 distinct local dates unlock exactly once | Fail if timezone ambiguity or repeated same-day completions increment progress more than once |
| Claims compliance | Full copy review | No diagnosis, treatment claims, guarantees, or crisis-product framing | Fail if any surface frames the app as emergency, therapeutic treatment, or clinical evaluation |

---

## Implementation Phases

1. **Contracts and boundary freeze**
   - Product contract for flow, copy, analytics, unlock semantics, and explicit no-help-entry/no-hidden-branch rule.
   - Approve the exact list of allowed surfaces for support wording: home boundary area and post-session support note only.

2. **Core journey**
   - `app/features/home`
   - `app/features/session`
   - `app/features/post-session`
   - `app/content/copy`
   - Embed support wording only within existing surface sections; do not introduce support-specific interaction elements.

3. **Measurement and deterministic progression**
   - `app/services/analytics`
   - `app/features/unlock`
   - Implement canonical events that support denominator/numerator accuracy and local-date unlock logic while explicitly excluding help-flow semantics.

4. **Reminder gate and reminder implementation**
   - Reminder shell/platform decision memo
   - `app/features/reminders`
   - Reminder-specific permissions, delivery behavior, and analytics hooks

5. **Verification and compliance**
   - Metric recomputation checks
   - No-help-entry and no-hidden-branch UX audit
   - Analytics schema falsification audit for accidental support-flow events
   - Reminder-path validation
   - Unlock determinism validation
   - Copy/safety review

---

## ADR

**Decision**  
Adopt a domain-first V1 with canonical analytics, deterministic local-date unlocks, a narrow shell/platform gate that applies only to reminder implementation and reminder-specific analytics finalization, and a strictly inline/passive safety boundary implemented only as support wording on existing surfaces. V1 will not include any dedicated help entry, hidden support CTA, modal branch, separate route, help center, or alternate support flow.

**Drivers**  
- Spec requires daily reminders in V1, but reminder architecture should not block the core meditation journey.  
- Spec success line depends on the exact first-10-user first-completion cohort.  
- The retained safety principle “先安抚，再转介” must be made concrete without turning V1 into a scored, auto-triggered, crisis-oriented, or help-entry-driven product.  
- Critic feedback requires explicit reconciliation with the no-dedicated-help-entry constraint and testable safeguards against accidental escalation in copy or interaction design.

**Alternatives considered**  
1. Gate all implementation on shell/platform selection. Rejected because it makes reminder architecture an unnecessary critical path for the core journey.  
2. Add a bounded self-disclosure affordance on existing screens. Rejected because even if visually small, it functions too much like a new help-entry surface and creates ambiguity around hidden branching.  
3. Add a dedicated help flow or crisis branch. Rejected because it expands V1 scope and directly conflicts with the spec constraint that V1 does not include a dedicated help entry.  
4. Use passive inline support copy on existing surfaces only. Chosen because it operationalizes the safety principle through wording while remaining fully compatible with the meditation-first V1 shape and the no-help-entry constraint.  
5. Make the success denominator only users who answer the calm prompt. Rejected because it contradicts the spec’s “first 10 new users who complete first meditation.”

**Why chosen**  
This approach preserves the strongest parts of v4 while resolving the final critic gap. It keeps denominator/numerator definitions exact, maintains the narrow reminder gate, preserves deterministic local-date unlocks and canonical analytics, and retains non-diagnostic copy. At the same time, it removes the ambiguous self-disclosure affordance and replaces it with a stricter, testable rule: support is conveyed only through inline/passive copy on existing surfaces, never through a new interaction surface or hidden support branch.

**Consequences**  
- Core meditation flow, post-session prompt, support copy, analytics model, and unlock semantics can move forward before reminder platform approval.  
- Reminder implementation, permissions UX, delivery details, and reminder analytics cannot finalize until the shell/platform memo is approved.  
- Safety support remains intentionally limited to wording embedded in existing surfaces; V1 does not provide detection, disclosure capture, triage, emergency intervention workflows, or support-specific navigation.  
- Verification must now include explicit falsification checks to ensure no accidental help CTA, support route, modal branch, or support analytics event is introduced during execution.

**Follow-ups**  
- Architect should review final surface inventory to confirm support wording appears only in the home boundary area and post-session support note.  
- Reviewer should perform an interaction audit specifically looking for hidden or conditional support affordances introduced by copy, icons, chips, links, or instrumentation.  
- Critic/reviewer should re-check cohort math, local-date unlock semantics, reminder gate isolation, safety wording, and the no-help-entry boundary before sign-off.