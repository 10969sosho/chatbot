# Embeddable chat widget

The [sample host page](apps/web/public/test-embed.html) shows how the widget sits on a site. The [Next.js chat route](apps/web/src/app/api/chat/route.ts) checks the API key and domain, applies request limits, and checks token usage before calling OpenAI.

The response feeds back into the usage log. See the [Prisma schema](apps/web/prisma/schema.prisma) for the records involved and the [dashboard](apps/web/src/app/dashboard/) for key management.

Use a development database and separate credentials when exploring the integration.
