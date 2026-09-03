# 🎯 Trello -> Discord Webhook Entegrasyonu

Trello panonuzdaki kart hareketlerini (yorum yapma, liste taşıma, kart açma/kapatma, isim veya açıklama değiştirme vb.) yakalayıp Discord kanalınıza şık ve okunaklı zengin mesajlar (Discord Embed) olarak gönderen Node.js köprü servisi.

---

## 📌 Özellikler

- 💬 **Yorum Bildirimi:** Karta kimin hangi yorumu yazdığını anında Discord'a iletir.
- 🚚 **Kart Taşıma:** Kartın hangi listeden hangi listeye taşındığını gösterir (`Yapılacaklar ➔ Sürüyor`).
- ✨ **Yeni Kart:** Panoya yeni bir kart eklendiğinde haber verir.
- 📦 **Arşivleme:** Kart arşivlendiğinde veya panoya geri alındığında bildirir.
- ✏️ **İsim ve Açıklama Güncellemesi:** Kartta yapılan metin değişikliklerini özetler.
- 🛡️ **Trello Doğrulama Uyumluluğu:** Trello'nun ilk kurulumda gönderdiği `HEAD` / `GET` kontrol isteklerini eksiksiz yanıtlar.

---

## 🛠️ 1. Adım: Discord Webhook URL'sini Alma

1. Discord'da bildirimlerin düşmesini istediğiniz kanala **sağ tıklayın** ve **Kanalı Düzenle** (Edit Channel) deyin.
2. Sol menüden **Entegrasyonlar** (Integrations) sekmesine tıklayın.
3. **Webhook'lar** (Webhooks) seçeneğinden **Webhook Oluştur** butonuna basın.
4. Botun adını belirleyin (örn: `Trello Bot`) ve **Webhook URL'sini Kopyala** butonuna tıklayın.
5. Proje klasöründeki `.env` dosyasını açıp URL'yi yapıştırın:
   ```env
   DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/123456789/abcdefgh...
   ```

---

## 🚀 2. Adım: Servisi Başlatma

Projeyi yerel makinenizde başlatmak için:

```bash
# Bağımlılıkları yükleyin (ilk seferde)
npm install

# Servisi başlatın
npm start
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışmaya başlar.

---

## 🌐 3. Adım: Trello Webhook'unu Bağlama

Trello'nun bildirim gönderebilmesi için sunucunuzun internetten erişilebilir bir genel URL'ye sahip olması gerekir.

### Seçenek A: Ücretsiz Tünel (Ngrok veya Cloudflare) ile Yerel Test
Bilgisayarınızda test ediyorsanız:
```bash
# Ngrok ile 3000 portunu dışarı açın:
npx ngrok http 3000
```
Size verilen `https://xxxx.ngrok-free.app` adresini kopyalayın. Webhook adresiniz: `https://xxxx.ngrok-free.app/webhook` olacaktır.

### Seçenek B: Ücretsiz Bulut Dağıtımı (Render, Railway, Fly.io, VPS)
Projeyi GitHub'a atıp Render veya Railway'e bağlayarak 7/24 çalışacak bir adrese kavuşabilirsiniz.

---

## 🔗 Trello Webhook Kaydı Açma

### Kolay Yöntem (Hazır Script İle):
1. [Trello Power-Ups Admin](https://trello.com/power-ups/admin) adresine gidin.
2. Yeni bir Power-Up oluşturun, **API Key** ve **Token** alın.
3. Trello panonuzun URL'sindeki Board ID'yi alın (`https://trello.com/b/BURASI/pano-adi`).
4. `.env` dosyasına bu bilgileri girin:
   ```env
   TRELLO_API_KEY=senin_api_keyin
   TRELLO_API_TOKEN=senin_tokenin
   TRELLO_BOARD_ID=senin_board_idin
   PUBLIC_CALLBACK_URL=https://xxxx.ngrok-free.app/webhook
   ```
5. Tek komutla kaydı oluşturun:
   ```bash
   npm run trello:setup
   ```

### Manuel Yöntem (cURL ile):
Dilerseniz terminalden tek satırda da oluşturabilirsiniz:
```bash
curl -X POST -H "Content-Type: application/json" \
https://api.trello.com/1/webhooks/ \
-d '{
  "key": "TRELLO_API_KEY",
  "token": "TRELLO_API_TOKEN",
  "callbackURL": "https://senin-url.ngrok-free.app/webhook",
  "idModel": "TRELLO_BOARD_ID",
  "description": "Discord Entegrasyonu"
}'
```

Trello, anında adresinize bir doğrulama isteği gönderecek ve sunucumuz `200 OK` cevabı vererek kaydı tamamlayacaktır!
