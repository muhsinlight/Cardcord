require('dotenv').config();
const express = require('express');
const { formatTrelloAction } = require('./formatter');
const { sendToDiscord } = require('./discord');

const app = express();
const PORT = process.env.PORT || 3000;
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

// JSON gövdesini ayrıştır
app.use(express.json());

// Ana sayfa & Durum Kontrolü
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'Trello -> Discord Webhook Relay',
    webhookEndpoint: '/webhook',
    discordWebhookConfigured: !!(DISCORD_WEBHOOK_URL && !DISCORD_WEBHOOK_URL.includes('YOUR_WEBHOOK'))
  });
});

// 1. Trello Webhook Doğrulama İstekleri (HEAD ve GET)
// Trello webhook oluştururken URL'in ayakta olduğunu teyit etmek için HEAD/GET 200 OK bekler.
app.head('/webhook', (req, res) => {
  console.log('[Trello] Webhook doğrulama isteği alındı (HEAD). 200 OK dönülüyor.');
  res.status(200).end();
});

app.get('/webhook', (req, res) => {
  console.log('[Trello] Webhook doğrulama isteği alındı (GET). 200 OK dönülüyor.');
  res.status(200).send('Trello Webhook Dinleyici Hazır!');
});

// 2. Trello Olay Bildirimleri (POST)
app.post('/webhook', async (req, res) => {
  const payload = req.body;

  try {
    if (!payload || !payload.action) {
      console.log('[Trello] Boş veya geçersiz payload alındı.');
      return res.status(200).json({ received: true });
    }

    const actionType = payload.action.type;
    const cardName = payload.action.data?.card?.name || 'Kart';
    const creator = payload.action.memberCreator?.fullName || 'Biri';

    console.log(`[Trello Olayı] ${actionType} - Kart: "${cardName}" (Yapan: ${creator})`);

    // Discord embed formatına dönüştür
    const discordMessage = formatTrelloAction(payload);
    if (!discordMessage) {
      return res.status(200).json({ received: true });
    }

    // Discord Webhook URL'si kontrolü
    if (!DISCORD_WEBHOOK_URL || DISCORD_WEBHOOK_URL.includes('YOUR_WEBHOOK')) {
      console.warn('[Uyarı] DISCORD_WEBHOOK_URL ayarlanmadığı için Discord\'a mesaj iletilmedi. Lütfen .env dosyasını güncelleyin.');
      return res.status(200).json({ received: true });
    }

    // Discord'a gönder
    await sendToDiscord(DISCORD_WEBHOOK_URL, discordMessage);
    console.log('[Discord] Bildirim başarıyla iletildi ✅');
  } catch (err) {
    console.error('[Hata] Webhook işlenirken bir sorun oluştu:', err.message);
  }

  res.status(200).json({ received: true });
});

// 3. Test Bildirimi Gönderme Endpoint'i
app.post('/test', async (req, res) => {
  try {
    const testMessage = {
      username: 'Trello',
      avatar_url: 'https://img.icons8.com/color/144/trello.png',
      embeds: [
        {
          title: '🚀 Test Bildirimi Başarılı!',
          description: 'Trello -> Discord Webhook servisi başarıyla çalışıyor. Sistem hazır!',
          color: 0x10b981,
          timestamp: new Date().toISOString(),
          thumbnail: {
            url: 'https://img.icons8.com/color/144/trello.png'
          },
          footer: {
            text: 'Trello Webhook Relay',
            icon_url: 'https://img.icons8.com/color/144/trello.png'
          }
        }
      ]
    };

    if (!DISCORD_WEBHOOK_URL || DISCORD_WEBHOOK_URL.includes('YOUR_WEBHOOK')) {
      return res.status(400).json({
        error: '.env dosyasında geçerli bir DISCORD_WEBHOOK_URL bulunamadı.'
      });
    }

    await sendToDiscord(DISCORD_WEBHOOK_URL, testMessage);
    res.json({ success: true, message: 'Discord kanalınıza test mesajı gönderildi!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sunucuyu Başlat
const server = app.listen(PORT, () => {
  console.log('====================================================');
  console.log(`🚀 Trello-Discord Webhook Servisi Çalışıyor!`);
  console.log(`📡 Dinleme Adresi: http://localhost:${PORT}`);
  console.log(`🔗 Webhook Endpoint: http://localhost:${PORT}/webhook`);
  console.log(`⚙️  Discord Webhook: ${DISCORD_WEBHOOK_URL ? 'Tanımlandı ✅' : 'Tanımlanmadı ⚠️'}`);
  console.log('====================================================');
});

module.exports = { app, server };
