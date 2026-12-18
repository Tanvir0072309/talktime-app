# How a request moves through TalkTime

The Expo client calls the API through shared service modules. The Bun TypeScript API validates requests, authorizes access and uses Prisma with PostgreSQL. Workers handle notifications, exports and messaging outside request processing. Keep retries idempotent, preserve correlation IDs and avoid direct screen-to-network calls.

## Trace your first change

Start with a visible user action. Find its handler, follow the call to the server, and record the input schema, allowed role, record filter and persistence operation. Locate a nearby test. Check both the successful response and what an unauthorized user sees.

Use project-documentation/ for product context. Treat the running code and its tests as the source for current contracts. Clarify discrepancies with the mentor before expanding scope.

Document any changed API with request, response, error status, sample synthetic data and compatibility notes. For a database change include migration order, backup assumptions and rollback strategy.
