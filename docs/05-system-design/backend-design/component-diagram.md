# Clinic Queue System — Component Diagram

The proposed [architecture](../technology-stack.md) keeps all six feature modules in one FastAPI backend. Dashed arrows point to the component being used.

![UML component diagram showing the React frontend, FastAPI routers and feature modules, SQLAlchemy repositories and PostgreSQL.](component-diagram.svg)

| Action | How the components work together |
| --- | --- |
| Book a slot | The API checks permissions and validates the request. The booking module checks the schedule and asks the queue module to create a ticket. The repositories save the [appointment and ticket](../database-design.md) together. |
| Call next | The queue module locks the doctor’s queue, applies the [ordering rules](../algorithms.md) and saves the called ticket and its event in one transaction. |
| Update screens | After the transaction commits, the server recalculates waits and sends [Server-Sent Events (SSE)](../api-specification.md). Patients see their own tickets. The waiting room shows only called ticket numbers and rooms. |
