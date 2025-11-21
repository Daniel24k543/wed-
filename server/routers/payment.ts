import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { stripe } from '../stripe';

export const paymentRouter = router({
  // Crear intención de pago para comprar monedas
  createCoinPayment: publicProcedure
    .input(z.object({
      amount: z.number().min(99), // Mínimo $0.99 en centavos
      coins: z.number().min(1),
      currency: z.enum(['USD', 'PEN']).default('USD'),
    }))
    .mutation(async ({ input }) => {
      try {
        // Crear PaymentIntent en Stripe
        const paymentIntent = await stripe.paymentIntents.create({
          amount: input.amount, // Monto en centavos
          currency: input.currency.toLowerCase(),
          metadata: {
            coins: input.coins.toString(),
            product: 'coin_package',
          },
          automatic_payment_methods: {
            enabled: true,
          },
        });

        return {
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id,
        };
      } catch (error) {
        console.error('Error creating payment intent:', error);
        throw new Error('Error al procesar el pago');
      }
    }),

  // Crear pago para Battle Pass
  createBattlePassPayment: publicProcedure
    .input(z.object({
      amount: z.number(), // Precio del Battle Pass en centavos
      currency: z.enum(['USD', 'PEN']).default('USD'),
    }))
    .mutation(async ({ input }) => {
      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount: input.amount,
          currency: input.currency.toLowerCase(),
          metadata: {
            product: 'battle_pass_premium',
          },
          automatic_payment_methods: {
            enabled: true,
          },
        });

        return {
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id,
        };
      } catch (error) {
        console.error('Error creating battle pass payment:', error);
        throw new Error('Error al procesar el pago del Battle Pass');
      }
    }),

  // Verificar estado del pago
  verifyPayment: publicProcedure
    .input(z.object({
      paymentIntentId: z.string(),
    }))
    .query(async ({ input }) => {
      try {
        const paymentIntent = await stripe.paymentIntents.retrieve(input.paymentIntentId);
        
        return {
          status: paymentIntent.status,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          metadata: paymentIntent.metadata,
        };
      } catch (error) {
        console.error('Error verifying payment:', error);
        throw new Error('Error al verificar el pago');
      }
    }),
});
