import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { questionnairesRouter } from "./routers/questionnaires";
import { compatibilityRouter } from "./routers/compatibility";
import { profileRouter } from "./routers/profile";
import { socialRouter } from "./routers/social";
import { exclusivityRouter } from "./routers/exclusivity";
import { connectionsRouter } from "./routers/connections";
import { recommendationsRouter } from "./routers/recommendations";
import { questionnairesSubmitRouter } from "./routers/questionnaires-submit";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  questionnaires: questionnairesRouter,
  compatibility: compatibilityRouter,
  profile: profileRouter,
  social: socialRouter,
  exclusivity: exclusivityRouter,
  connections: connectionsRouter,
  recommendations: recommendationsRouter,
  questionnairesSubmit: questionnairesSubmitRouter,
});

export type AppRouter = typeof appRouter;
