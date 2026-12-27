/** wa.me needs the country code. A plain 10-digit number is taken as Indian. */
export const whatsappLink = (phone: string) => {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
};
export const callLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
