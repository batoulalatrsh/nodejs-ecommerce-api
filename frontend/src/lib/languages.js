export const languages = ["en", "ar"];

export const directionOf = (language) => (language === "ar" ? "rtl" : "ltr");

// @desc The saved choice first, then the language of the browser
export function pickLanguage(saved, browserLanguages) {
  if (languages.includes(saved)) return saved;

  const wanted = (browserLanguages || "")
    .split(",")
    .map((part) => part.trim().slice(0, 2).toLowerCase());
  return wanted.find((language) => languages.includes(language)) || "en";
}
