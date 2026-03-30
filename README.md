# WhatsApp Business + Claude Integration Server

Servidor webhook que recibe mensajes de WhatsApp, los procesa con Claude (Anthropic) y responde al usuario. Mantiene historial de conversación por número de teléfono.

---

## 1. Instalación

```bash
npm install
```

---

## 2. Variables de entorno

Copia `.env.example` a `.env` y completa los valores:

```bash
cp .env.example .env
```

| Variable | Descripción | Dónde encontrarla |
|---|---|---|
| `ANTHROPIC_API_KEY` | Clave de API de Anthropic | [console.anthropic.com](https://console.anthropic.com) → API Keys |
| `WHATSAPP_TOKEN` | Token de acceso de WhatsApp Business | Meta App Dashboard → WhatsApp → API Setup → Temporary or Permanent Token |
| `PHONE_NUMBER_ID` | ID del número de teléfono de WhatsApp | Meta App Dashboard → WhatsApp → API Setup → Phone Number ID |
| `VERIFY_TOKEN` | Token personalizado para verificar el webhook | Cualquier string seguro que elijas (ej: `mi_token_secreto_123`) |
| `PORT` | Puerto del servidor | `3000` (por defecto) |

---

## 3. Correr localmente

```bash
# Producción
npm start

# Desarrollo (recarga automática al guardar)
npm run dev
```

El servidor inicia en `http://localhost:3000`.

---

## 4. Exponer con ngrok

Meta requiere una URL HTTPS pública para el webhook. Usa ngrok para exponer el servidor local:

```bash
ngrok http 3000
```

Copia la URL HTTPS que genera ngrok (ej: `https://abc123.ngrok.io`).

Luego en el **Meta App Dashboard**:
1. Ve a **WhatsApp → Configuration**
2. En **Webhook**, haz clic en **Edit**
3. **Callback URL**: `https://abc123.ngrok.io/webhook`
4. **Verify Token**: el mismo valor que pusiste en `VERIFY_TOKEN` en tu `.env`
5. Haz clic en **Verify and Save**
6. Suscríbete al campo `messages`

---

## 5. Referencia del payload de WhatsApp

Estructura del cuerpo que Meta envía al webhook cuando llega un mensaje de texto:

```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "WHATSAPP_BUSINESS_ACCOUNT_ID",
      "changes": [
        {
          "value": {
            "messaging_product": "whatsapp",
            "metadata": {
              "display_phone_number": "15550000000",
              "phone_number_id": "PHONE_NUMBER_ID"
            },
            "contacts": [
              {
                "profile": { "name": "Nombre Usuario" },
                "wa_id": "5491112345678"
              }
            ],
            "messages": [
              {
                "from": "5491112345678",
                "id": "wamid.XXXXXXXX",
                "timestamp": "1700000000",
                "type": "text",
                "text": { "body": "Hola, ¿cómo estás?" }
              }
            ]
          },
          "field": "messages"
        }
      ]
    }
  ]
}
```
