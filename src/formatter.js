
const TRELLO_ICON_PNG = 'https://img.icons8.com/color/144/trello.png';

const COLORS = {
  BLUE: 0x0284c7,
  GREEN: 0x10b981,
  AMBER: 0xf59e0b,
  ORANGE: 0xea580c,
  PURPLE: 0x8b5cf6,
  CYAN: 0x06b6d4,
  ROSE: 0xf43f5e,
  GREY: 0x64748b
};

function formatTrelloAction(payload) {
  if (!payload || !payload.action) {
    return null;
  }

  const { action, model } = payload;
  const actionType = action.type;
  const data = action.data || {};
  const memberCreator = action.memberCreator || {};
  const board = data.board || (model && model.name ? model : { name: 'Trello Panosu' });
  const card = data.card || {};

  // Trello kart linki (varsa)
  const cardUrl = card.shortLink
    ? `https://trello.com/c/${card.shortLink}`
    : card.id
      ? `https://trello.com/c/${card.id}`
      : null;

  const cardLinkMarkdown = cardUrl ? `[${card.name || 'Kart'}](${cardUrl})` : `**${card.name || 'Kart'}**`;

  // Kullanıcı avatarı (PNG formatında)
  const authorAvatar = memberCreator.avatarUrl
    ? `${memberCreator.avatarUrl}/170.png`
    : TRELLO_ICON_PNG;

  const baseAuthor = {
    name: `${memberCreator.fullName || 'Trello Kullanıcısı'} (@${memberCreator.username || 'user'})`,
    icon_url: authorAvatar
  };

  const baseFooter = {
    text: `Pano: ${board.name || 'Trello'}`,
    icon_url: TRELLO_ICON_PNG
  };

  const timestamp = action.date || new Date().toISOString();

  let embed = {
    author: baseAuthor,
    footer: baseFooter,
    timestamp: timestamp,
    color: COLORS.BLUE,
    thumbnail: {
      url: TRELLO_ICON_PNG
    }
  };

  switch (actionType) {
    // 💬 Karta Yorum Yapıldı
    case 'commentCard': {
      const commentText = data.text || '(Boş yorum)';
      embed.title = '💬 Karta Yeni Yorum Yapıldı';
      embed.color = COLORS.AMBER;
      if (cardUrl) embed.url = cardUrl;

      embed.description = `📋 **Kart:** ${cardLinkMarkdown}\n\n>>> ${commentText.length > 1800 ? commentText.substring(0, 1797) + '...' : commentText
        }`;

      if (data.list && data.list.name) {
        embed.fields = [{ name: '📂 Bulunduğu Liste', value: `\`${data.list.name}\``, inline: true }];
      }
      break;
    }

    // 🚚 Kart Güncellendi (Taşıma, İsim, Açıklama, Arşiv vb.)
    case 'updateCard': {
      if (cardUrl) embed.url = cardUrl;

      // 1. Liste Değişikliği (Taşıma)
      if (data.listBefore && data.listAfter) {
        embed.title = '🚚 Kart Başka Listeye Taşındı';
        embed.description = `Kart: ${cardLinkMarkdown}`;
        embed.color = COLORS.BLUE;
        embed.fields = [
          { name: '📍 Eski Liste', value: `\`${data.listBefore.name}\``, inline: true },
          { name: '➡️ Yeni Liste', value: `\`${data.listAfter.name}\``, inline: true }
        ];
      }
      // 2. Arşivleme veya Geri Alma
      else if (data.old && typeof data.old.closed !== 'undefined') {
        if (card.closed) {
          embed.title = '📦 Kart Panodan Arşivlendi';
          embed.description = `Kart: ${cardLinkMarkdown}\n\nBu kart panodan arşiv kutusuna kaldırıldı.`;
          embed.color = COLORS.ORANGE;
        } else {
          embed.title = '♻️ Kart Panoya Geri Alındı';
          embed.description = `Kart: ${cardLinkMarkdown}\n\nArşivlenen bu kart yeniden panoda aktif edildi.`;
          embed.color = COLORS.GREEN;
        }
      }
      // 3. İsim Değişikliği
      else if (data.old && data.old.name) {
        embed.title = '✏️ Kart Başlığı Değiştirildi';
        embed.color = COLORS.PURPLE;
        embed.fields = [
          { name: 'Eski Başlık', value: data.old.name, inline: false },
          { name: 'Yeni Başlık', value: cardLinkMarkdown, inline: false }
        ];
      }
      // 4. Açıklama Değişikliği
      else if (data.old && typeof data.old.desc !== 'undefined') {
        embed.title = '📝 Açıklama Güncellendi';
        embed.color = COLORS.CYAN;
        const newDesc = card.desc || '(Açıklama temizlendi)';
        embed.description = `Kart: ${cardLinkMarkdown}\n\n**Yeni Açıklama:**\n>>> ${newDesc.length > 1500 ? newDesc.substring(0, 1497) + '...' : newDesc
          }`;
      }
      // 5. Teslim Tarihi (Due Date) Değişikliği
      else if (data.old && typeof data.old.due !== 'undefined') {
        embed.title = '⏰ Teslim Tarihi Güncellendi';
        embed.color = COLORS.ROSE;
        const dueFormatted = card.due ? new Date(card.due).toLocaleString('tr-TR') : 'Kaldırıldı';
        embed.description = `Kart: ${cardLinkMarkdown}\n\n📅 **Yeni Teslim Tarihi:** \`${dueFormatted}\``;
      }
      // 6. Diğer Güncellemeler
      else {
        embed.title = '🔄 Kart Bilgileri Güncellendi';
        embed.description = `Kart: ${cardLinkMarkdown}`;
        embed.color = COLORS.BLUE;
      }
      break;
    }

    // ✨ Yeni Kart Oluşturuldu
    case 'createCard': {
      embed.title = '✨ Panoda Yeni Kart Açıldı!';
      if (cardUrl) embed.url = cardUrl;
      embed.color = COLORS.GREEN;
      embed.description = `Kart: ${cardLinkMarkdown}`;
      if (data.list && data.list.name) {
        embed.fields = [{ name: '📂 Eklenen Liste', value: `\`${data.list.name}\``, inline: true }];
      }
      break;
    }

    // 🗑️ Kart Silindi
    case 'deleteCard': {
      embed.title = '🗑️ Kart Panodan Silindi';
      embed.description = `Bir kart kalıcı olarak panodan silindi.`;
      embed.color = COLORS.ROSE;
      break;
    }

    // 👤 Karta Üye Eklendi
    case 'addMemberToCard': {
      const addedMember = action.member || {};
      embed.title = '👤 Karta Yeni Üye Atandı';
      if (cardUrl) embed.url = cardUrl;
      embed.color = COLORS.GREEN;
      embed.description = `Kart: ${cardLinkMarkdown}\n\n👤 **Eklenen Kişi:** ${addedMember.fullName || 'Üye'} (@${addedMember.username || 'user'})`;
      break;
    }

    // 👤 Karttan Üye Çıkarıldı
    case 'removeMemberFromCard': {
      const removedMember = action.member || {};
      embed.title = '👤 Karttan Üye Çıkarıldı';
      if (cardUrl) embed.url = cardUrl;
      embed.color = COLORS.GREY;
      embed.description = `Kart: ${cardLinkMarkdown}\n\n👤 **Çıkarılan Kişi:** ${removedMember.fullName || 'Üye'}`;
      break;
    }

    // 📎 Dosya / Ek Eklendi
    case 'addAttachmentToCard': {
      const attachment = data.attachment || {};
      embed.title = '📎 Karta Yeni Dosya / Ek Eklendi';
      if (cardUrl) embed.url = cardUrl;
      embed.color = COLORS.CYAN;
      const attachLink = attachment.url ? `[${attachment.name || 'Dosya'}](${attachment.url})` : attachment.name || 'Ek';
      embed.description = `Kart: ${cardLinkMarkdown}\n\n📎 **Ek:** ${attachLink}`;
      break;
    }

    // Bilinmeyen / Diğer Trello Olayları
    default: {
      embed.title = `📌 Trello Hareketi: ${actionType}`;
      embed.description = card.name ? `Kart: ${cardLinkMarkdown}` : 'Pano üzerinde bir hareket gerçekleşti.';
      embed.color = COLORS.GREY;
      break;
    }
  }

  return {
    username: 'Trello',
    avatar_url: TRELLO_ICON_PNG,
    embeds: [embed]
  };
}

module.exports = {
  formatTrelloAction,
  COLORS
};
