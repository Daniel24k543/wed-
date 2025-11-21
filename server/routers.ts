import { systemRouter } from "./_core/systemRouter";
import { router } from "./_core/trpc";
import { newsletterRouter } from "./routers/newsletter";
import { authRouter } from "./routers/auth";
import { chatRouter } from "./routers/chat";
import { paymentRouter } from "./routers/payment";
import { coupleRouter } from "./routers/couple";

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  newsletter: newsletterRouter,
  chat: chatRouter,
  payment: paymentRouter,
  couple: coupleRouter,
});

export type AppRouter = typeof appRouter;
