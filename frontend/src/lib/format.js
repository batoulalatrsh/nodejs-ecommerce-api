// Arabic text, with the digits 0-9 as in the design
const regions = { en: "en-GB", ar: "ar-EG-u-nu-latn" };

// @desc 1250.5 => "EGP 1,250.50" or "1,250.50 ج.م"
export function formatPrice(amount, language) {
  const number = Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  // The hidden marks keep the number in order inside Arabic text
  return language === "ar" ? `\u2066${number}\u2069 ج.م` : `EGP ${number}`;
}

// @desc "2026-12-31T10:00:00Z" => "31 Dec 2026"
export function formatDate(date, language) {
  return new Date(date).toLocaleDateString(regions[language], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  });
}
