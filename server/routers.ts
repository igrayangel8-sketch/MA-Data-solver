import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { createBudgetRequest, getBudgetRequests, createNotification, getNotifications, logEmail, getBlogPosts, createBlogPost, getTestimonials, createTestimonial } from "./db";
import { z } from "zod";

const OWNER_EMAIL = "contato.madata@outlook.com";

export const appRouter = router({
  blog: router({
    list: publicProcedure
      .input(z.object({ onlyPublished: z.boolean().default(true) }))
      .query(async ({ input }) => {
        return getBlogPosts(input.onlyPublished);
      }),
    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        slug: z.string().min(1),
        content: z.string().min(1),
        excerpt: z.string().optional(),
        published: z.enum(["true", "false"]).default("false"),
      }))
      .mutation(async ({ input }) => {
        return createBlogPost({
          ...input,
          author: "Maria Alkimim",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }),
  }),

  testimonials: router({
    list: publicProcedure
      .input(z.object({ onlyActive: z.boolean().default(true) }))
      .query(async ({ input }) => {
        return getTestimonials(input.onlyActive);
      }),
    create: adminProcedure
      .input(z.object({
        clientName: z.string().min(1),
        company: z.string().optional(),
        content: z.string().min(1),
        rating: z.number().min(1).max(5).default(5),
      }))
      .mutation(async ({ input }) => {
        return createTestimonial({
          ...input,
          active: "true",
          createdAt: new Date(),
        });
      }),
  }),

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

  budget: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        service: z.string().min(1),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          // Criar orçamento no banco
          await createBudgetRequest({
            name: input.name,
            email: input.email,
            phone: input.phone,
            service: input.service,
            message: input.message,
            status: "pending",
            createdAt: new Date(),
            updatedAt: new Date(),
          });

          // Registrar notificação para o cliente
          await createNotification({
            type: "budget_request",
            title: "Orçamento recebido!",
            content: `Obrigado ${input.name}! Recebemos sua solicitação de orçamento para ${input.service}. Entraremos em contato em breve.`,
            sentAt: new Date(),
            createdAt: new Date(),
          });

          // Registrar log de email para o cliente
          await logEmail({
            to: input.email,
            subject: "Orçamento Recebido - MA Data Solver",
            type: "confirmation",
            status: "pending",
            createdAt: new Date(),
          });

          // Registrar log de email para o proprietário
          await logEmail({
            to: OWNER_EMAIL,
            subject: `Novo Orçamento: ${input.service} - ${input.name}`,
            type: "budget_response",
            status: "pending",
            createdAt: new Date(),
          });

          // Registrar notificação para o proprietário
          await createNotification({
            type: "budget_request",
            title: `Novo orçamento: ${input.service}`,
            content: `${input.name} (${input.email}) solicitou orçamento para ${input.service}. Telefone: ${input.phone || "Não informado"}. Mensagem: ${input.message || "Sem mensagem adicional"}`,
            sentAt: new Date(),
            createdAt: new Date(),
          });

          return { success: true, message: "Orçamento enviado com sucesso!" };
        } catch (error) {
          console.error("Erro ao submeter orçamento:", error);
          throw new Error("Erro ao processar orçamento");
        }
      }),
    list: adminProcedure.query(async () => {
      return getBudgetRequests();
    }),
  }),

  notifications: router({
    list: publicProcedure.query(async () => {
      return getNotifications();
    }),
    listForUser: protectedProcedure.query(async ({ ctx }) => {
      return getNotifications(ctx.user?.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
