# 001 — One web application for the clinic

**Proposed** · 28 December 2026

The [14-week plan](../../01-project-initiation/project-plan.md) calls for live updates and a complete visit demo. We considered separate services and a single application with modules for accounts, bookings and queues.

We propose [one application](../../05-system-design/architecture.md) and one relational database. This keeps deployment simple and lets the server save each ticket change and its audit entry together. A database constraint allows only one active booking per doctor and slot.

Browsers can send actions through HTTPS requests and receive updates through Server-Sent Events. The server must keep those connections open.

In the prototype, check update speed and reconnection, then test simultaneous calls and bookings against [NFR-1 to NFR-3, AT-5 and AT-7](../../03-requirements/srs.md).
