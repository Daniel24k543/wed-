import { z } from "zod";
import { router, protectedProcedure } from "../_core/trpc";
import { getDb } from "../db";
import { couples, chatMessages, sanctions } from "../../drizzle/schema";
import { eq, and, or, desc, gt } from "drizzle-orm";

// Palabras prohibidas (censura)
const BANNED_WORDS = [
  "puta", "puto", "mierda", "pendejo", "idiota", "estúpido", "tonto",
  "imbécil", "cabrón", "culero", "chingada", "verga", "coño", "carajo"
];

// Función para generar código de invitación único
function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Función para verificar malas palabras
function containsBadWords(text: string): { hasBadWords: boolean; words: string[] } {
  const lowerText = text.toLowerCase();
  const foundWords = BANNED_WORDS.filter(word => lowerText.includes(word));
  return {
    hasBadWords: foundWords.length > 0,
    words: foundWords
  };
}

// Función para verificar si el usuario tiene sanciones activas
async function hasActiveSanction(userId: number, coupleId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  const activeSanctions = await db.select()
    .from(sanctions)
    .where(
      and(
        eq(sanctions.userId, userId),
        eq(sanctions.coupleId, coupleId),
        or(
          eq(sanctions.severity, "permanent"),
          and(
            eq(sanctions.severity, "temporary"),
            gt(sanctions.expiresAt, new Date())
          )
        )
      )
    )
    .limit(1);
  
  return activeSanctions.length > 0;
}

export const coupleRouter = router({
  // Crear código de invitación para pareja
  createInviteCode: protectedProcedure
    .mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const userId = ctx.user.id;

      // Verificar si ya tiene una pareja activa
      const existingCouple = await db.select()
        .from(couples)
        .where(
          and(
            or(
              eq(couples.user1Id, userId),
              eq(couples.user2Id, userId)
            ),
            eq(couples.status, "active")
          )
        )
        .limit(1);

      if (existingCouple.length > 0) {
        throw new Error("Ya tienes una pareja activa");
      }

      // Verificar si tiene un código pendiente
      const pendingCouple = await db.select()
        .from(couples)
        .where(
          and(
            eq(couples.user1Id, userId),
            eq(couples.status, "pending")
          )
        )
        .limit(1);

      if (pendingCouple.length > 0) {
        return {
          inviteCode: pendingCouple[0].inviteCode,
          coupleId: pendingCouple[0].id
        };
      }

      // Crear nuevo código
      const inviteCode = generateInviteCode();
      const [newCouple] = await db.insert(couples).values({
        user1Id: userId,
        user2Id: null,
        inviteCode,
        status: "pending"
      });

      return {
        inviteCode,
        coupleId: newCouple.insertId
      };
    }),

  // Unirse con código de invitación
  joinWithCode: protectedProcedure
    .input(z.object({
      inviteCode: z.string().min(8).max(10)
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const userId = ctx.user.id;

      // Verificar si ya tiene una pareja activa
      const existingCouple = await db.select()
        .from(couples)
        .where(
          and(
            or(
              eq(couples.user1Id, userId),
              eq(couples.user2Id, userId)
            ),
            eq(couples.status, "active")
          )
        )
        .limit(1);

      if (existingCouple.length > 0) {
        throw new Error("Ya tienes una pareja activa");
      }

      // Buscar el código de invitación
      const [couple] = await db.select()
        .from(couples)
        .where(
          and(
            eq(couples.inviteCode, input.inviteCode.toUpperCase()),
            eq(couples.status, "pending")
          )
        )
        .limit(1);

      if (!couple) {
        throw new Error("Código de invitación no válido o ya utilizado");
      }

      if (couple.user1Id === userId) {
        throw new Error("No puedes usar tu propio código");
      }

      // Activar la pareja
      await db.update(couples)
        .set({
          user2Id: userId,
          status: "active",
          connectedAt: new Date()
        })
        .where(eq(couples.id, couple.id));

      return {
        success: true,
        coupleId: couple.id
      };
    }),

  // Obtener información de la pareja
  getMyCouple: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return null;
      
      const userId = ctx.user.id;

      const [couple] = await db.select()
        .from(couples)
        .where(
          and(
            or(
              eq(couples.user1Id, userId),
              eq(couples.user2Id, userId)
            ),
            eq(couples.status, "active")
          )
        )
        .limit(1);

      return couple || null;
    }),

  // Enviar mensaje
  sendMessage: protectedProcedure
    .input(z.object({
      content: z.string().min(1).max(5000)
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const userId = ctx.user.id;

      // Obtener pareja activa
      const [couple] = await db.select()
        .from(couples)
        .where(
          and(
            or(
              eq(couples.user1Id, userId),
              eq(couples.user2Id, userId)
            ),
            eq(couples.status, "active")
          )
        )
        .limit(1);

      if (!couple) {
        throw new Error("No tienes una pareja activa");
      }

      // Verificar sanciones activas
      const hasSanction = await hasActiveSanction(userId, couple.id);
      if (hasSanction) {
        throw new Error("Tienes una sanción activa y no puedes enviar mensajes");
      }

      // Verificar malas palabras
      const { hasBadWords, words } = containsBadWords(input.content);
      
      if (hasBadWords) {
        // Contar sanciones previas
        const previousSanctions = await db.select()
          .from(sanctions)
          .where(
            and(
              eq(sanctions.userId, userId),
              eq(sanctions.coupleId, couple.id)
            )
          );

        let severity: "warning" | "temporary" | "permanent" = "warning";
        let expiresAt: Date | null = null;

        if (previousSanctions.length === 0) {
          severity = "warning";
        } else if (previousSanctions.length === 1) {
          severity = "temporary";
          expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora
        } else if (previousSanctions.length === 2) {
          severity = "temporary";
          expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas
        } else {
          severity = "permanent";
        }

        // Crear sanción
        await db.insert(sanctions).values({
          userId,
          coupleId: couple.id,
          reason: `Uso de palabras prohibidas: ${words.join(", ")}`,
          severity,
          expiresAt,
        });

        throw new Error(`Mensaje bloqueado por uso de lenguaje inapropiado. Sanción: ${severity === "warning" ? "Advertencia" : severity === "temporary" ? `Temporal (${previousSanctions.length === 1 ? "1 hora" : "24 horas"})` : "Permanente"}`);
      }

      // Guardar mensaje
      const [message] = await db.insert(chatMessages).values({
        coupleId: couple.id,
        senderId: userId,
        content: input.content,
        isModerated: 0,
      });

      return {
        success: true,
        messageId: message.insertId
      };
    }),

  // Obtener mensajes
  getMessages: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0)
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];
      
      const userId = ctx.user.id;

      // Obtener pareja activa
      const [couple] = await db.select()
        .from(couples)
        .where(
          and(
            or(
              eq(couples.user1Id, userId),
              eq(couples.user2Id, userId)
            ),
            eq(couples.status, "active")
          )
        )
        .limit(1);

      if (!couple) {
        return [];
      }

      // Obtener mensajes
      const messages = await db.select()
        .from(chatMessages)
        .where(eq(chatMessages.coupleId, couple.id))
        .orderBy(desc(chatMessages.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return messages.reverse();
    }),

  // Obtener sanciones del usuario
  getMySanctions: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      
      const userId = ctx.user.id;

      const userSanctions = await db.select()
        .from(sanctions)
        .where(eq(sanctions.userId, userId))
        .orderBy(desc(sanctions.createdAt));

      return userSanctions;
    }),

  // Terminar relación
  endRelationship: protectedProcedure
    .mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      
      const userId = ctx.user.id;

      const [couple] = await db.select()
        .from(couples)
        .where(
          and(
            or(
              eq(couples.user1Id, userId),
              eq(couples.user2Id, userId)
            ),
            eq(couples.status, "active")
          )
        )
        .limit(1);

      if (!couple) {
        throw new Error("No tienes una pareja activa");
      }

      await db.update(couples)
        .set({ status: "blocked" })
        .where(eq(couples.id, couple.id));

      return { success: true };
    })
});
