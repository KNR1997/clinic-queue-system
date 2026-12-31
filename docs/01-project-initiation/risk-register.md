# Clinic Queue System — Risk Register

The ratings are initial estimates. During sprint planning, assign a team member to each role and review the risks against the [project plan](project-plan.md).

| ID | Risk | Likelihood | Impact | Mitigation | Owner | Review |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | Queue rules conflict with clinic practice. | Medium | High | Review walk-ins, late arrivals and urgent cases with staff before finalizing the design. | Coordinator | Week 2 |
| R2 | Hosting or a display exceeds the budget. | Medium | Medium | Check costs early and arrange a local demo using an existing monitor. | Coordinator | Week 2 |
| R3 | Queue screens show outdated information. | Medium | High | Test update speed with 50 users and check recovery after reconnecting. | Interface developer | Weeks 4 and 10 |
| R4 | Simultaneous requests book a slot or call a ticket twice. | Medium | High | Allow only one request to succeed and run tests AT-5 and AT-7. | Backend developer | Weeks 4 and 8 |
| R5 | A screen exposes another patient’s details. | Low | High | Test access with fictional accounts. Show only ticket and room numbers on the public screen. | Tester | Weeks 6 and 10 |
| R6 | First-time users struggle to book. | Medium | Medium | Observe five users booking without help and simplify confusing steps. | Interface developer | Weeks 6 and 12 |
| R7 | Wait estimates mislead patients. | Medium | Medium | Compare predicted and actual waits in simulations with late arrivals and urgent cases. | Tester | Week 10 |
| R8 | Optional features delay the week 14 demo. | Medium | High | Reserve time for testing and documentation. Defer QR check-in and notifications. | Coordinator | Every sprint |

See the [SRS](../03-requirements/srs.md) for acceptance tests, the [project proposal](project-proposal.md) for success criteria and the [feasibility study](feasibility-study.md) for resource assumptions.
