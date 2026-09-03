/**
 * Discord Webhook İstemcisi
 */

async function sendToDiscord(webhookUrl, discordPayload) {
  if (!webhookUrl || webhookUrl.trim() === '' || webhookUrl.includes('YOUR_WEBHOOK')) {
    throw new Error('DISCORD_WEBHOOK_URL .env dosyasında tanımlı değil veya geçersiz!');
  }

  if (!discordPayload) {
    return;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(discordPayload)
    });

    if (response.status === 204) {
      return { success: true };
    }

    if (response.status === 429) {
      // Rate limit
      const data = await response.json().catch(() => ({}));
      const retryAfter = (data.retry_after || 1) * 1000;
      console.warn(`[Discord] Rate limit aşıldı. ${retryAfter}ms sonra tekrar deneniyor...`);
      await new Promise((resolve) => setTimeout(resolve, retryAfter));
      return sendToDiscord(webhookUrl, discordPayload);
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Discord Webhook Hatası [${response.status}]: ${errorText}`);
    }

    return { success: true };
  } catch (error) {
    console.error('[Discord] İstek gönderilirken hata oluştu:', error.message);
    throw error;
  }
}

module.exports = {
  sendToDiscord
};
