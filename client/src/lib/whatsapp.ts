const WHATSAPP_NUMBER = '994702877797';

export function openWhatsApp(message?: string) {
  const defaultMessage = 'Здравствуйте! Хочу оформить заказ на сборку ПК.';
  const finalMessage = message || defaultMessage;
  
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(finalMessage)}`;
  window.open(whatsappUrl, '_blank');
}
