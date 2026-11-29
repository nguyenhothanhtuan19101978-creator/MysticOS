# Mystic Number Lab — Phase 3 Design

Date: 2026-11-29  
Status: Founder-authorized design proposal; implementation not started  
Parent design: `docs/superpowers/specs/2026-11-26-mystic-number-lab-advanced-design.md`  
Predecessor: Phase 2 descriptive and probability-baseline services

## 1. Purpose

Phase 3 adds narrowly scoped, reproducible inferential and Bayesian methods to the existing TypeScript research layer. It answers questions about uncertainty under an explicitly declared statistical model. It does not predict winning numbers, establish a betting edge, or show that a lottery mechanism is fair or unfair merely because a sample departs from a baseline.

The implementation remains pure TypeScript, deterministic, transport-neutral and testable with the existing Vitest toolchain. No runtime dependency is added.

## 2. Confirmed repository foundation

The following P2 services are the starting point and must be reused rather than reimplemented:

- `DescriptiveStatistics.ts`: generic draw-presence/occurrence counts and regional result-row counts, with distinct denominators.
- `OccurrenceIntervals.ts` and `OccurrenceStreaks.ts`: draw-level occurrence semantics, chronology and station/tier isolation.
- `ProbabilityBaseline.ts`: explicit versioned probability assumptions; uniform 00–99 is never implicit.
- `ExpectedFrequency.ts`: expected count for a one-trial probability and a declared observation unit.
- `DeterministicSimulation.ts`: explicit seeded categorical simulation; simulation is not inferential evidence.
- `DatasetIdentity.ts`, `projectTwoDigitResults.ts`, and `DescriptiveResearchReport.ts`: dataset provenance, exact digit projections and domain-specific research envelopes.
- Existing generic and regional validators: structural validity and definition identity. They permit structurally valid pending/rejected records, so P3 must enforce inferential eligibility itself.

Generic `DrawRecord` and regional `RegionalLotteryDraw` remain separate domains. Regional prize values remain exact digit strings, including leading zeroes.

## 3. Scope and observation model

### 3.1 Supported first model: Bernoulli event per draw

P3 initially supports inference for one binary event over a declared sequence of eligible draw observations:

- One validated generic draw is one trial. The event is whether the selected number/event occurs in that draw.
- One validated regional draw for one explicitly selected station is one trial. The event is whether the exact selected value occurs in at least one result row among the explicitly selected tier IDs.
- Multiple matching prize rows or tiers within one regional draw still produce one success, not multiple independent trials.
- A multi-station definition requires an explicit station ID. No cross-station pooling is implicit.
- A missing calendar date is not a failed trial. Only supplied, validated draw observations enter the sample.
- Duplicate draw IDs, ambiguous same-instant generic observations, and ambiguous same-station same-date regional observations are rejected.

This draw-level Bernoulli model is intentionally narrower than the P2 raw regional result-row frequency metric. P3 must not treat prize rows from one draw as independent trials.

### 3.2 Eligibility and completeness

Every record supplied to an inferential calculation must:

1. pass the existing domain validator for the exact selected definition;
2. have `status === "validated"`;
3. match the selected lottery, region, definition version and (regional) issuer/issuance;
4. belong to the explicitly declared station/tier scope;
5. have a unique draw identity and an unambiguous sequence where ordering is needed.

Unlike descriptive P2 methods that can exclude pending/rejected records while describing the eligible count, P3 entry points fail closed if any supplied record is not validated. This prevents silent sample selection. A caller must construct and identify the exact validated analysis dataset before calling inference.

The service cannot prove that an external source has supplied every official draw. Dataset completeness, capture coverage and missing-record bias remain explicit caller/research limitations and must be reported.

### 3.3 Independence is an explicit assumption, not a discovered fact

The initial binomial methods require independent, identically distributed Bernoulli trials with a stable event definition and event probability under the null model. The caller must explicitly attest to this model assumption and provide its rationale. The service validates the declaration but cannot prove independence from the observations.

No inference is supported for within-draw prize-row independence, cross-station independence, clustered observations, changing event definitions, or unmodeled time-varying probabilities. Such requests are rejected or deferred.

## 4. Inferential methods

### 4.1 Predeclared one-sample exact binomial test

The caller supplies:

- a stable hypothesis ID and pre-registration/reference ID;
- exact event definition and scope;
- null event probability (p_0), explicitly selected from a supported model or externally reviewed model declaration;
- alternative: `two-sided`, `greater`, or `less`;
- significance level (alpha);
- validated success and failure counts derived from the draw-level event sequence.

For (n) independent Bernoulli trials and (x) successes, the observed rate is (hat p=x/n). P3 reports the exact binomial test p-value, raw (unadjusted) p-value, (hat p-p_0), and an exact Clopper–Pearson confidence interval for (p).

The two-sided p-value is defined as twice the smaller inclusive null tail, capped at one. The one-sided alternatives use the corresponding inclusive upper or lower tail. This definition is part of the method ID/version and must be covered by reference-value tests; it must not be silently changed to a different two-sided convention.

The confidence interval is a central equal-tailed Clopper–Pearson interval. For confidence level (1-alpha), its endpoints are the appropriate beta-distribution quantiles, with exact boundary handling for (x=0) and (x=n).

P3 does not automatically search for unusual values or generate a hypothesis family. The caller must provide one predeclared primary event/hypothesis for each test. P-values are unadjusted. Multiple-testing correction, discovery scans and selection-aware inference are P4 scope; P3 results must prominently state that no multiplicity correction has been applied.

A p-value is not the probability that the null hypothesis is true, not the probability of a future number, and not proof of a mechanism defect.

### 4.2 Effect size and uncertainty

The initial effect-size measure is the absolute difference (hat p-p_0), reported with its sign and scale. The confidence interval describes the underlying event probability (p), not a guarantee about future outcomes.

No odds ratio, relative-risk claim, practical-significance threshold or betting recommendation is included in the first release.

## 5. Bayesian method

### 5.1 Beta–Binomial conjugate model

P3 supports a single Bernoulli event with an explicit Beta prior:

- Prior: (p sim operatorname{Beta}(a,b)), where (a>0), (b>0).
- Observations: (x) successes and (n-x) failures from the same eligible draw-level Bernoulli sequence.
- Posterior: (p mid data sim operatorname{Beta}(a+x,b+n-x)).

The result reports the prior parameters, posterior parameters, posterior mean, posterior variance, and a central equal-tailed credible interval at an explicitly selected credibility level. If a posterior threshold probability is requested, the threshold must be supplied explicitly and the output must label it as (P(p>tmid data)), a probability about the model parameter—not a probability that a particular future lottery outcome will occur.

Prior assumptions and their source/rationale are mandatory metadata. P3 does not choose a prior based on the observed data.

### 5.2 Prior sensitivity

A sensitivity request may evaluate a caller-supplied finite list of explicit prior parameter pairs against the same fixed dataset and event. Every prior is reported independently with its identity and posterior summary. The service does not choose a winning prior or hide sensitivity differences.

No automatic empirical-Bayes prior fitting, hierarchical model, station pooling, Dirichlet-multinomial model, Bayesian model selection or future-outcome recommendation is included in the first P3 release.

## 6. Numerical implementation strategy

No numerical package is currently installed for this feature. P3 must not add a dependency merely to shorten implementation.

The proposed pure numerical kernel consists of:

- a tested log-gamma implementation over the supported finite positive domain;
- log-beta and stable log-probability helpers;
- a regularized incomplete beta implementation using a documented continued-fraction algorithm with explicit iteration/convergence limits;
- inverse regularized-beta quantiles using a bounded monotone solver with explicit absolute/relative tolerances;
- stable binomial tail calculations using log probabilities and log-sum-exp or incomplete-beta identities.

Every numerical primitive must have independent unit tests against published/reference values, symmetry identities, monotonicity, boundary cases and finite-range checks. Non-convergence, underflow that prevents a defensible result, or unsupported parameter ranges must return a clear error; never silently switch to a normal approximation or emit NaN/Infinity.

The implementation plan may narrow supported sample/parameter limits based on tests. If the kernel cannot meet the documented error tolerances reliably in TypeScript, defer the affected method rather than shipping a weak approximation.

## 7. Diagnostics and interpretation

P3 diagnostics are deliberately limited to model/input readiness:

- validated-record and scope checks;
- unique draw and chronology checks;
- one-trial-per-draw event construction;
- explicit independence/IID assumption acknowledgement;
- sample size and success/failure counts;
- prior sensitivity disclosure where requested;
- numerical convergence and boundary status;
- unadjusted p-value and no-multiplicity-correction warning.

These checks do not prove independence, source completeness, equiprobability, stationarity or fairness. P3 must not label a sample as predictive, hot, cold, due, exploitable or advantageous.

Serial-dependence testing, stationarity diagnostics, walk-forward validation, leakage detection, overfitting controls, multiple-testing correction and drift monitoring remain P4/P5 scope unless separately approved.

## 8. Result contracts and provenance

P3 adds a separate typed inferential report contract rather than changing the existing descriptive report semantics. The report must include:

- schema version and domain (`generic` or `regional`);
- exact dataset identity/version/hash and explicit generic or regional scope;
- event/hypothesis ID, pre-registration/reference ID and event definition;
- method ID/version, null model ID/version and alternative;
- observation unit (`validated-draw`), trial count, success count and failure count;
- validation policy version and eligibility declaration;
- alpha/confidence level, raw unadjusted p-value, effect size and interval for frequentist results;
- prior identity/rationale/parameters, posterior parameters and credibility level for Bayesian results;
- assumptions, numerical method/tolerance metadata, limitations and explicit multiplicity status.

Generic and regional identity/scope types remain distinct. Exact regional digit strings are preserved in event definitions and report metadata. Do not retrofit the P2 descriptive envelope or change the existing dataset identity format as an incidental part of P3.

The report must say that the inference is conditional on the declared model and supplied dataset. It must not use `evidence_found` to imply predictive edge. Appropriate conclusions are limited to neutral descriptions such as `inconclusive_under_declared_model`, `null_not_rejected`, or `null_rejected_unadjusted`; the exact enum and wording are finalized in the implementation plan.

## 9. Explicit exclusions

P3 does not include:

- UI, charts, dashboard wiring or user-facing workflows;
- Scheduler, daily pipeline, autonomous agents or orchestration;
- API routes, provider ingestion, live scraping, Python service or persistence;
- Excel Center or Founder Auth changes;
- multiple-testing correction, exploratory scan correction, walk-forward validation, data leakage or overfitting controls (P4);
- hierarchical/multilevel or clustered models, cross-station pooling, time-varying probability models;
- prediction, number ranking, betting or claims of improved odds.

## 10. Acceptance principles

P3 is acceptable only when every inferential result is mathematically defined, explicitly scoped, tied to a validated draw-level dataset, reproducible, numerically guarded, accompanied by assumptions and limitations, and independently tested against reference values. If a method's numerical accuracy or observation assumptions cannot be established, it is deferred.
