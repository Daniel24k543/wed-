import { z } from "zod";
import { router, publicProcedure } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { observable } from "@trpc/server/observable";
import { EventEmitter } from "events";

// Event emitter para mensajes en tiempo real
const messageEvents = new EventEmitter();

// Almacenamiento temporal de mensajes (en producción usar DB)
const chatRooms = new Map<string, Message[]>();

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: Date;
  type: 'text' | 'gift';
  gift?: {
    name: string;
    icon: string;
    rarity: string;
  };
}

export const chatRouter = router({
  // Obtener mensajes de una sala
  getMessages: publicProcedure
    .input(z.object({
      roomId: z.string(),
    }))
    .query(({ input }) => {
      const messages = chatRooms.get(input.roomId) || [];
      return messages;
    }),

  // Enviar mensaje
  sendMessage: publicProcedure
    .input(z.object({
      roomId: z.string(),
      text: z.string(),
      senderId: z.string(),
      senderName: z.string(),
      type: z.enum(['text', 'gift']),
      gift: z.object({
        name: z.string(),
        icon: z.string(),
        rarity: z.string(),
      }).optional(),
    }))
    .mutation(({ input }) => {
      const message: Message = {
        id: Date.now().toString(),
        text: input.text,
        senderId: input.senderId,
        senderName: input.senderName,
        timestamp: new Date(),
        type: input.type,
        gift: input.gift,
      };

      // Guardar mensaje en la sala
      const messages = chatRooms.get(input.roomId) || [];
      messages.push(message);
      chatRooms.set(input.roomId, messages);

      // Emitir evento para subscriptores
      messageEvents.emit(`message:${input.roomId}`, message);

      return message;
    }),

  // Subscripción a mensajes en tiempo real
  onNewMessage: publicProcedure
    .input(z.object({
      roomId: z.string(),
    }))
    .subscription(({ input }) => {
      return observable<Message>((emit) => {
        const onMessage = (message: Message) => {
          emit.next(message);
        };

        messageEvents.on(`message:${input.roomId}`, onMessage);

        return () => {
          messageEvents.off(`message:${input.roomId}`, onMessage);
        };
      });
    }),

  // Limpiar mensajes antiguos (ejecutar periódicamente)
  clearOldMessages: publicProcedure
    .mutation(() => {
      const now = new Date().getTime();
      const dayInMs = 24 * 60 * 60 * 1000;

      chatRooms.forEach((messages, roomId) => {
        const filtered = messages.filter(
          (msg) => now - msg.timestamp.getTime() < dayInMs
        );
        if (filtered.length === 0) {
          chatRooms.delete(roomId);
        } else {
          chatRooms.set(roomId, filtered);
        }
      });

      return { cleared: true };
    }),
});
