import 'dotenv/config'
import express from 'express'
import Anthropic from '@anthropic-ai/sdk'

const app = express()
app.use(express.json())

const client = new Anthropic()
const conversations = new Map()

function getHistory(phone) {
  if (!conversations.has(phone)) {
    conversations.set(phone, [])
  }
  return conversations.get(phone)
}

function addMessage(phone, role, content) {
  const history = getHistory(phone)
  history.push({ role, content })
  if (history.length > 20) {
    history.splice(0, history.length - 20)
  }
}

// GET /webhook — Meta verification
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode']
  const token = req.query['hub.verify_token']
  const challenge = req.query['hub.challenge']

  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
    res.status(200).send(challenge)
  } else {
    res.sendStatus(403)
  }
})

// POST /webhook — Incoming messages
app.post('/webhook', async (req, res) => {
  try {
    const value = req.body?.entry?.[0]?.changes?.[0]?.value
    const message = value?.messages?.[0]

    if (!message) {
      return res.sendStatus(200)
    }

    if (message.type !== 'text') {
      return res.sendStatus(200)
    }

    const phone = message.from
    const text = message.text.body

    addMessage(phone, 'user', text)

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: 'Eres un asistente útil respondiendo por WhatsApp. Sé conciso y claro.',
      messages: getHistory(phone)
    })

    const reply = response.content[0].text
    addMessage(phone, 'assistant', reply)

    await fetch(
      `https://graph.facebook.com/v19.0/${process.env.PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: { body: reply }
        })
      }
    )
  } catch (err) {
    console.error('Error handling message:', err)
  }

  res.sendStatus(200)
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
