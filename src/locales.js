// Locale packs: message templates and urgency words.
// English lives in index.js as TEMPLATES. Add a language by copying the
// same five keys and translating the values. Keep {placeholders} unchanged.

export const LOCALE_TEMPLATES = {
  ur: {
    acknowledgement:
      "Assalam o alaikum {firstName}, {businessName} se rabta karne ka shukriya. Aap ki {service} ke baray mein darkhwast mil gayi hai, hum {replyBy} tak jawab dein ge. Agar jaldi hai to {businessPhone} par call kar lein.",
    missedCall:
      "Assalam o alaikum, yeh {businessName} hai. Maazrat, aap ki call miss ho gayi. Yahan bata dein aap ko kya chahiye, hum {replyBy} tak jawab dein ge.",
    followUp:
      "Assalam o alaikum {firstName}, {service} ke baray mein sirf check kar raha tha. Kya aap waqt book karna chahen ge, ya pehle quote bhej dein?",
    quoteReminder:
      "Assalam o alaikum {firstName}, {businessName} ki taraf se aap ka quote tayyar hai. Faisla karne se pehle koi sawal hai to pooch lein.",
    reviewRequest:
      "Assalam o alaikum {firstName}, {businessName} ko chunne ka shukriya. Agar kaam acha laga to aik chhota sa review bohat madad kare ga: {reviewUrl}",
  },
  tr: {
    acknowledgement:
      "Merhaba {firstName}, {businessName} ile iletişime geçtiğiniz için teşekkürler. {service} talebiniz bize ulaştı, {replyBy} saatine kadar dönüş yapacağız. Acilse {businessPhone} numarasını arayabilirsiniz.",
    missedCall:
      "Merhaba, ben {businessName}. Aramanızı kaçırdığımız için kusura bakmayın. Neye ihtiyacınız olduğunu buradan yazın, {replyBy} saatine kadar dönüş yapalım.",
    followUp:
      "Merhaba {firstName}, {service} konusunda kısaca kontrol etmek istedim. Randevu mu oluşturalım, yoksa önce fiyat teklifi mi gönderelim?",
    quoteReminder:
      "Merhaba {firstName}, {businessName} fiyat teklifiniz hazır. Karar vermeden önce sorunuz olursa yazabilirsiniz.",
    reviewRequest:
      "Merhaba {firstName}, {businessName} tercih ettiğiniz için teşekkürler. Hizmetten memnun kaldıysanız kısa bir yorum çok yardımcı olur: {reviewUrl}",
  },
};

export const URGENCY_WORDS_BY_LOCALE = {
  en: [
    "urgent", "asap", "today", "tomorrow", "emergency", "leaking", "broken",
    "no heating", "no hot water", "this week", "ready to book", "quote please",
  ],
  ur: [
    "jaldi", "fori", "aaj", "kal", "hangami", "leak", "kharab", "band hai",
    "is haftay", "book karna hai", "quote chahiye",
    "جلدی", "فوری", "آج", "ہنگامی", "خراب",
  ],
  tr: [
    "acil", "hemen", "bugün", "yarın", "arıza", "sızıntı", "bozuk",
    "bu hafta", "randevu almak istiyorum", "fiyat alabilir miyim",
  ],
};

export function urgencyWordsFor(locales = ["en", "ur", "tr"]) {
  const words = new Set();
  for (const locale of locales) {
    for (const word of URGENCY_WORDS_BY_LOCALE[locale] ?? []) words.add(word);
  }
  return [...words];
}
