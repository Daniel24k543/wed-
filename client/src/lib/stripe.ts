import { loadStripe } from '@stripe/stripe-js';

// Carga la instancia de Stripe con tu clave publicable
export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
