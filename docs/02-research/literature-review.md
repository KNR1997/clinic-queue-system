# Clinic Queue System — Literature Review

## Why show patients their place in the queue?

[Liao et al. (2022)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9682738/) conducted 43 interviews at an outpatient surgical clinic. Patients described the frustration of waiting without knowing when staff would call them. The [project proposal](../01-project-initiation/project-proposal.md) addresses this concern by showing each patient their queue position and estimated wait.

## Who should be seen next?

[Su and Shih (2003)](https://pubmed.ncbi.nlm.nih.gov/12706180/) simulated four scheduling policies in Taiwan. Walk-ins had the shortest average wait (14.7 minutes) when the two groups took turns. Booked patients did best (8 minutes) with flexible appointment intervals.

## How accurate are wait estimates?

[Li et al. (2023)](https://tp.amegroups.org/article/view/119333/html) measured **mean absolute error**, the average number of minutes a prediction was off in either direction. It ranged from 2.46 to 13.18 minutes across four department groups at a children’s hospital in Shanghai. A small clinic may see different results.

## Implications for the project

In [weeks 1–2](../01-project-initiation/project-plan.md), ask staff how they prioritize walk-ins and whether the 10-minute grace period proposed in the [SRS](../03-requirements/srs.md) fits their practice.

Use the [prototype](../01-project-initiation/feasibility-study.md) to simulate [late arrivals and urgent cases](../01-project-initiation/risk-register.md) with fictional data. Compare each check-in estimate with the actual time until consultation starts. Report average wait and prediction error separately for booked patients and walk-ins.
