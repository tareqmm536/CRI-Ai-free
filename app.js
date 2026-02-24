// ====== إعدادات عامة ======

// حطيت المفتاح اللي عطيتني إياه هنا عشان توضيح فقط.
// في الحقيقة: لا ترفع هذا الملف للإنترنت بالمفتاح مكشوف.
const GEMINI_API_KEY = "AIzaSyCLhtjB9SILXnO5YJwBYSzB69DGqr4WuZs";

// اختر نموذج نصي مناسب (غيّره حسب ما هو متاح في حسابك)
// مثال شائع: "gemini-1.5-flash" أو "gemini-1.0-pro"
const GEMINI_MODEL = "gemini-1.5-flash";

// عناصر الـ DOM
const ideaInput = document.getElementById("idea");
const goalSelect = document.getElementById("goal");
const toneSelect = document.getElementById("tone");
const outputArea = document.getElementById("output");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const statusEl = document.getElementById("status");

// تحويل اختيار الهدف إلى وصف إنجليزي واضح للنموذج
function mapGoal(goal) {
  switch (goal) {
    case "content":
      return "writing high-quality Arabic content (articles, posts, scripts, etc.)";
    case "image":
      return "creating a detailed English prompt for an AI image generator";
    case "code":
      return "writing clean, well-commented code and explaining it";
    case "analyze":
      return "analyzing, summarizing, and extracting insights from text";
    default:
      return "solving the user request in the best possible way";
  }
}

// تحويل نبرة النص إلى وصف
function mapTone(tone) {
  switch (tone) {
    case "professional":
      return "professional, clear, and structured tone";
    case "friendly":
      return "friendly, simple, and conversational tone";
    case "creative":
      return "creative and storytelling tone";
    case "technical":
      return "highly technical and precise tone";
    default:
      return "neutral and clear tone";
  }
}

// بناء البرومبت الذي سيرسَل إلى Gemini
function buildSystemPrompt(idea, goalText, toneText) {
  return `
You are an expert prompt engineer for advanced AI models like Gemini or GPT.

TASK:
- The user will give you a short request in Arabic.
- Your job is to transform it into ONE powerful, optimized prompt.

GOAL:
- Focus on: ${goalText}.
- Use a ${toneText}.

REQUIREMENTS:
- The final prompt should be in English (unless the user explicitly wants another language).
- Be specific about: style, length, target audience, constraints, and steps.
- Use bullet points or numbered lists when needed.
- Do NOT explain what you are doing, just output the final prompt.

USER REQUEST (Arabic):
"""
${idea.trim()}
"""

Now output ONLY the final optimized prompt ready to paste into an AI model.
`;
}

// استدعاء Gemini API
async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const body = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ]
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = await res.json();
  // استخراج النص من الاستجابة (قد يختلف حسب الإصدار)
  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "لم أستطع قراءة استجابة Gemini، تأكد من النموذج والمفتاح.";
  return text;
}

// عند الضغط على زر التوليد
generateBtn.addEventListener("click", async () => {
  const idea = ideaInput.value.trim();
  if (!idea) {
    alert("اكتب فكرتك أولاً قبل التوليد.");
    return;
  }

  const goalText = mapGoal(goalSelect.value);
  const toneText = mapTone(toneSelect.value);
  const fullPrompt = buildSystemPrompt(idea, goalText, toneText);

  outputArea.value = "";
  statusEl.textContent = "جاري الاتصال بـ Gemini، انتظر قليلًا...";
  generateBtn.disabled = true;

  try {
    const result = await callGemini(fullPrompt);
    outputArea.value = result;
    statusEl.textContent = "تم التوليد بنجاح. انسخ البرومبت واستعمله في أي نموذج ذكاء اصطناعي.";
  } catch (err) {
    console.error(err);
    statusEl.textContent =
      "حدث خطأ أثناء الاتصال بـ Gemini. تأكد من صلاحية الـ API key، النمودج، وأصل الطلب (CORS).";
  } finally {
    generateBtn.disabled = false;
  }
});

// زر النسخ
copyBtn.addEventListener("click", async () => {
  const text = outputArea.value.trim();
  if (!text) {
    alert("لا يوجد نص لنسخه.");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    alert("تم نسخ البرومبت إلى الحافظة.");
  } catch (e) {
    alert("لم يتم النسخ تلقائيًا، انسخ يدويًا من المربع.");
  }
});