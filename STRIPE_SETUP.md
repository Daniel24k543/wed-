# 🔐 Guía de Configuración de Stripe para Pagos Reales

## ¿Qué es Stripe?

Stripe es una plataforma de procesamiento de pagos que permite aceptar pagos con tarjetas de crédito/débito, transferencias bancarias y otros métodos de pago de forma segura.

## 📝 Pasos para Registrarte en Stripe

### 1. Crear Cuenta en Stripe

1. Ve a **https://stripe.com**
2. Haz clic en **"Start now"** o **"Comenzar ahora"**
3. Completa el formulario de registro con:
   - Email
   - Contraseña
   - País (Perú o donde estés ubicado)
   - Nombre del negocio

### 2. Verificar tu Cuenta

Para aceptar pagos reales, necesitarás proporcionar:

- ✅ Información de tu negocio
- ✅ Datos bancarios (para recibir los fondos)
- ✅ Identificación personal (DNI/RUC)
- ✅ Dirección del negocio

**Nota:** Puedes usar el modo de prueba SIN completar la verificación para probar la integración.

### 3. Obtener tus Claves API

Una vez registrado, ve al **Dashboard de Stripe**:

1. Click en **"Developers"** (Desarrolladores)
2. Click en **"API keys"** (Claves API)
3. Verás dos tipos de claves:

#### 🔑 Claves de Prueba (Test Mode)

- **Publishable key:** `pk_test_...` (se usa en el frontend)
- **Secret key:** `sk_test_...` (se usa en el backend - ¡MANTÉN ESTO SECRETO!)

#### 🔑 Claves de Producción (Live Mode)

- **Publishable key:** `pk_live_...` (para pagos reales)
- **Secret key:** `sk_live_...` (para pagos reales)

## 🚀 Integración en DuoLove

### Archivos a Crear/Modificar:

1. **Variables de Entorno** (`.env`):

```env
# Stripe Keys (Test Mode)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_TU_CLAVE_AQUI
STRIPE_SECRET_KEY=sk_test_TU_CLAVE_SECRETA_AQUI

# Para producción cambiar a:
# VITE_STRIPE_PUBLISHABLE_KEY=pk_live_TU_CLAVE_AQUI
# STRIPE_SECRET_KEY=sk_live_TU_CLAVE_SECRETA_AQUI
```

2. **Instalar Stripe SDK**:

```bash
pnpm add @stripe/stripe-js stripe
```

3. **Configurar Stripe en el Frontend** (`client/src/lib/stripe.ts`):

```typescript
import { loadStripe } from "@stripe/stripe-js";

export const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);
```

4. **Configurar Stripe en el Backend** (`server/stripe.ts`):

```typescript
import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});
```

## 💳 Tarjetas de Prueba

En modo de prueba, usa estas tarjetas para probar:

| Tarjeta                   | Número              | CVV | Fecha                  |
| ------------------------- | ------------------- | --- | ---------------------- |
| ✅ Pago exitoso           | 4242 4242 4242 4242 | 123 | Cualquier fecha futura |
| ❌ Pago rechazado         | 4000 0000 0000 0002 | 123 | Cualquier fecha futura |
| 🔐 Requiere autenticación | 4000 0025 0000 3155 | 123 | Cualquier fecha futura |

## 🌍 Soporte de Monedas

Stripe soporta múltiples monedas:

- 🇺🇸 **USD** - Dólar estadounidense
- 🇵🇪 **PEN** - Sol peruano
- 🇪🇺 **EUR** - Euro
- Y más de 135 monedas

## 📊 Monitoreo de Pagos

1. Ve al **Dashboard de Stripe**
2. Click en **"Payments"** (Pagos)
3. Aquí verás todas las transacciones:
   - ✅ Exitosas
   - ⏳ Pendientes
   - ❌ Fallidas

## 🔔 Webhooks (Opcional pero Recomendado)

Los webhooks permiten recibir notificaciones cuando:

- Se completa un pago
- Falla un pago
- Se reembolsa un pago

### Configurar Webhook:

1. Ve a **Developers > Webhooks**
2. Click en **"Add endpoint"**
3. URL: `https://tu-dominio.com/api/webhooks/stripe`
4. Selecciona eventos:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`

## 💰 Comisiones de Stripe

### Perú:

- **2.99% + S/. 1.00** por transacción exitosa

### Internacional:

- **2.9% + $0.30** por transacción exitosa

### Retiro de Fondos:

- Los fondos están disponibles en 7 días (configurable)
- Se transfieren a tu cuenta bancaria automáticamente

## 🔒 Seguridad

✅ Stripe maneja toda la información de tarjetas (PCI-DSS compliant)  
✅ No almacenas datos de tarjetas en tu servidor  
✅ Usa HTTPS siempre  
✅ NUNCA expongas tu `STRIPE_SECRET_KEY`

## 📱 Flujo de Pago Implementado

1. Usuario selecciona paquete de monedas
2. Click en "Comprar"
3. Se crea un `PaymentIntent` en el servidor
4. Se muestra el formulario de Stripe
5. Usuario ingresa datos de tarjeta
6. Stripe procesa el pago
7. Webhook confirma el pago
8. Se agregan las monedas al usuario

## 🆘 Soporte

- **Documentación:** https://stripe.com/docs
- **Dashboard:** https://dashboard.stripe.com
- **Soporte:** https://support.stripe.com

## 📋 Checklist de Implementación

- [ ] Crear cuenta en Stripe
- [ ] Obtener claves API (test mode)
- [ ] Instalar dependencias de Stripe
- [ ] Configurar variables de entorno
- [ ] Crear endpoint de pago en backend
- [ ] Integrar formulario de pago en frontend
- [ ] Configurar webhooks
- [ ] Probar con tarjetas de prueba
- [ ] Verificar cuenta de Stripe
- [ ] Cambiar a claves de producción
- [ ] ¡Lanzar! 🚀

---

**¿Necesitas ayuda?** Avísame cuando tengas tus claves API y te ayudo con la integración completa.
