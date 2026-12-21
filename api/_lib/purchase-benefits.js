// Server only: the public website never bundles private invite or bonus links.
const TELEGRAM_INVITE_URL = 'https://t.me/+oSKdAgudx545YTU9';
const BONUS_GUIDES_URL = 'https://drive.google.com/drive/folders/1iw1nyVAbcu2TRpw8a3AeylHXdo1Fkecw?usp=drive_link';
export function purchaseBenefits(purchase) {
  const eligible = purchase?.planId === 'pdf_mentor' && purchase?.hasTelegramAccess === true;
  return {
    planId: purchase?.planId || 'pdf',
    hasTelegramAccess: eligible,
    ...(eligible ? { telegramInviteUrl: TELEGRAM_INVITE_URL, bonusGuidesUrl: BONUS_GUIDES_URL } : {}),
  };
}
