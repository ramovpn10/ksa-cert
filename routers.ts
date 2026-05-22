import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
// import { generateQRCode } from "./qrCode";
// import { storagePut } from "./storage";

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

  // ============ Amanaat (Trusts) Procedures ============
  amanaat: router({
    list: protectedProcedure.query(async () => {
      return db.getAllAmanaat();
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const amanah = await db.getAmanahById(input.id);
        if (!amanah) {
          throw new TRPCError({ code: "NOT_FOUND", message: "الأمانة غير موجودة" });
        }
        return amanah;
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1, "اسم الأمانة مطلوب"),
          code: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
        }
        return db.createAmanah({
          name: input.name,
          code: input.code || null,
          description: input.description || null,
        } as any);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          code: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
        }
        const { id, ...data } = input;
        return db.updateAmanah(id, data as any);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
        }
        return db.deleteAmanah(input.id);
      }),
  }),

  // ============ Municipalities Procedures ============
  municipalities: router({
    list: protectedProcedure.query(async () => {
      return db.getAllMunicipalities();
    }),

    getByAmanah: protectedProcedure
      .input(z.object({ amanahId: z.number() }))
      .query(async ({ input }) => {
        return db.getMunicipalitiesByAmanah(input.amanahId);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const municipality = await db.getMunicipalityById(input.id);
        if (!municipality) {
          throw new TRPCError({ code: "NOT_FOUND", message: "البلدية غير موجودة" });
        }
        return municipality;
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1, "اسم البلدية مطلوب"),
          amanahId: z.number(),
          code: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
        }
        return db.createMunicipality({
          name: input.name,
          amanahId: input.amanahId,
          code: input.code || null,
          description: input.description || null,
        } as any);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          amanahId: z.number().optional(),
          code: z.string().optional(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
        }
        const { id, ...data } = input;
        return db.updateMunicipality(id, data as any);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
        }
        return db.deleteMunicipality(input.id);
      }),
  }),

  // ============ Certificates Procedures ============
  certificates: router({
    search: protectedProcedure
      .input(
        z.object({
          search: z.string().optional(),
          amanahId: z.number().optional(),
          municipalityId: z.number().optional(),
          gender: z.string().optional(),
          profession: z.string().optional(),
          nationality: z.string().optional(),
          status: z.string().optional(),
          startDate: z.date().optional(),
          endDate: z.date().optional(),
          certificateType: z.string().optional(),
          sortBy: z.enum(["name", "issueDate", "idNumber", "certificateNumber"]).optional(),
          sortOrder: z.enum(["asc", "desc"]).optional(),
          limit: z.number().optional(),
          offset: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return db.searchCertificates(input);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const certificate = await db.getCertificateById(input.id);
        if (!certificate) {
          throw new TRPCError({ code: "NOT_FOUND", message: "الشهادة غير موجودة" });
        }
        return certificate;
      }),

    getByNumber: publicProcedure
      .input(z.object({ certificateNumber: z.string() }))
      .query(async ({ input }) => {
        const certificate = await db.getCertificateByNumber(input.certificateNumber);
        if (!certificate) {
          throw new TRPCError({ code: "NOT_FOUND", message: "الشهادة غير موجودة" });
        }
        return certificate;
      }),

    create: protectedProcedure
      .input(
        z.object({
          certificateNumber: z.string().min(1),
          annualCertificateNumber: z.string().min(1),
          certificateType: z.enum(["health_inspection", "food_safety", "occupational_health", "disease_control"]),
          fullName: z.string().min(1),
          idNumber: z.string().min(1),
          nationality: z.string().optional(),
          gender: z.enum(["male", "female"]),
          profession: z.string().min(1),
          licenseNumber: z.string().min(1),
          facilityName: z.string().min(1),
          facilityNumber: z.string().min(1),
          amanahId: z.number(),
          municipalityId: z.number(),
          issueDate: z.date(),
          expiryDate: z.date(),
          issueDateHijri: z.string().optional(),
          expiryDateHijri: z.string().optional(),
          educationalProgramType: z.string().optional(),
          educationalProgramDate: z.date().optional(),
          photoUrl: z.string().optional(),
          photoKey: z.string().optional(),
          qrCode: z.string().optional(),
          qrCodeUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { photoUrl, photoKey, qrCode, qrCodeUrl, ...certData } = input;
        return db.createCertificate({
          ...certData,
          photoUrl: photoUrl || null,
          photoKey: photoKey || null,
          qrCode: qrCode || null,
          qrCodeUrl: qrCodeUrl || null,
          createdBy: ctx.user.id,
        } as any);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          certificateNumber: z.string().optional(),
          annualCertificateNumber: z.string().optional(),
          certificateType: z.enum(["health_inspection", "food_safety", "occupational_health", "disease_control"]).optional(),
          fullName: z.string().optional(),
          idNumber: z.string().optional(),
          nationality: z.string().optional(),
          gender: z.enum(["male", "female"]).optional(),
          profession: z.string().optional(),
          licenseNumber: z.string().optional(),
          facilityName: z.string().optional(),
          facilityNumber: z.string().optional(),
          amanahId: z.number().optional(),
          municipalityId: z.number().optional(),
          issueDate: z.date().optional(),
          expiryDate: z.date().optional(),
          issueDateHijri: z.string().optional(),
          expiryDateHijri: z.string().optional(),
          educationalProgramType: z.string().optional(),
          educationalProgramDate: z.date().optional(),
          photoUrl: z.string().optional(),
          photoKey: z.string().optional(),
          qrCode: z.string().optional(),
          qrCodeUrl: z.string().optional(),
          status: z.enum(["active", "expired", "inactive"]).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        return db.updateCertificate(id, {
          ...data,
          updatedBy: ctx.user.id,
        } as any);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "غير مصرح لك بهذا الإجراء" });
        }
        return db.deleteCertificate(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
