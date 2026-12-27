/**
 * Trello Webhook Oluşturma Aracı
 * 
 * Trello API üzerinden tek tıkla webhook açmanızı sağlar.
 * .env dosyasından TRELLO_API_KEY, TRELLO_API_TOKEN, TRELLO_BOARD_ID ve PUBLIC_CALLBACK_URL alır.
 */

require('dotenv').config();

const {
  TRELLO_API_KEY,
  TRELLO_API_TOKEN,
  TRELLO_BOARD_ID,
  PUBLIC_CALLBACK_URL
} = process.env;

async function createTrelloWebhook() {
  console.log('====================================================');
  console.log('🔧 Trello Webhook Kurulum Aracı');
  console.log('====================================================\n');

  if (!TRELLO_API_KEY || !TRELLO_API_TOKEN) {
    console.error('❌ HATA: TRELLO_API_KEY veya TRELLO_API_TOKEN .env içinde tanımlanmamış!');
    return;
  }

  if (!TRELLO_BOARD_ID) {
    console.error('❌ HATA: TRELLO_BOARD_ID .env içinde tanımlanmamış!');
    return;
  }

  if (!PUBLIC_CALLBACK_URL) {
    console.error('❌ HATA: PUBLIC_CALLBACK_URL .env içinde tanımlanmamış!');
    return;
  }

  let callback;
  try {
    callback = new URL(PUBLIC_CALLBACK_URL);
  } catch {
    console.error('❌ HATA: PUBLIC_CALLBACK_URL geçerli bir URL olmalı.');
    process.exitCode = 1;
    return;
  }
  const path = callback.pathname.replace(/\/+$/, '');
  callback.pathname = path.endsWith('/webhook') ? path : `${path}/webhook`;
  const callbackUrl = callback.toString();

  console.log(`📡 Hedef Webhook URL: ${callbackUrl}`);

  try {
    // 1. Kısa link veya URL girilmişse Trello'dan gerçek 24 haneli Board ID'yi çek
    let boardQuery = TRELLO_BOARD_ID.trim();
    if (boardQuery.includes('/b/')) {
      const match = boardQuery.match(/\/b\/([^/]+)/);
      if (match) boardQuery = match[1];
    }

    console.log(`🔍 Pano sorgulanıyor: ${boardQuery}...`);
    const boardRes = await fetch(
      `https://api.trello.com/1/boards/${boardQuery}?key=${TRELLO_API_KEY}&token=${TRELLO_API_TOKEN}`
    );

    if (!boardRes.ok) {
      const bErr = await boardRes.text();
      console.error(`❌ Pano bulunamadı veya yetki hatası [${boardRes.status}]: ${bErr}`);
      return;
    }

    const boardData = await boardRes.json();
    const realBoardId = boardData.id;
    console.log(`✅ Pano Bulundu: "${boardData.name}" (ID: ${realBoardId})\n`);

    // 2. Trello'ya Webhook Kaydı Yap
    console.log('⏳ Trello\'ya webhook kaydı gönderiliyor...');
    const url = `https://api.trello.com/1/webhooks/?key=${TRELLO_API_KEY}&token=${TRELLO_API_TOKEN}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: `Discord Webhook Köprüsü - ${boardData.name}`,
        callbackURL: callbackUrl,
        idModel: realBoardId,
        active: true
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`❌ Trello API Hatası [${response.status}]: ${errText}`);
      console.log('\nİpucu: Callback URL\'inizin (Pinggy) internetten erişilebilir olduğundan ve');
      console.log('sunucunuzun (`npm start`) ayakta olduğundan emin olun.');
      return;
    }

    const data = await response.json();
    console.log('\n🎉 TEBRİKLER! Trello Webhook başarıyla oluşturuldu!');
    console.log(`📌 Webhook ID: ${data.id}`);
    console.log(`🎯 Pano: ${boardData.name}`);
    console.log(`🔗 Hedef: ${data.callbackURL}`);
    console.log('\nArtık kart taşıdığınızda veya yorum eklediğinizde Discord\'a bildirim gelecektir! 🚀');
  } catch (error) {
    console.error('❌ İstek atılırken bir hata oluştu:', error.message);
  }
}

createTrelloWebhook();
