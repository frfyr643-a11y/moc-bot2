// moc-bot2 - bot.js - الاستعمال الشخصي
// خدام بالـ WhatsApp Cloud API الرسمي باش ما يتحظرش الحساب

const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

// ===== 1 - قائمة العشرة ديالك - النمر ديالك الحقيقيين =====
const ALLOWED_10 = [
  "212786738121",
  "212612225300",
  "212702398705",
  "212617633540",
  "212669564075",
  "212720067976",
  "213658951307",
  "213773551115",
  // باقي ليك 2 بلايص خاويين - زيد هنا إلا بغيتي تكمل 10
  // "212600000009",
  // "212600000010",
];

// ===== 3 - طريقة الهضرة ديالك مع كل واحد =====
const STYLES = {
  "212786738121": "هضر معاه بحال صاحبك القريب، بالدارجة، ضحك معاه",
  "212612225300": "هضر معاه باحترام، مختصر",
  "212702398705": "هضر معاه بالدارجة، زوين و خفيف",
  "212617633540": "هضر معاه بحال خوك",
  "212669564075": "هضر معاه باحترام",
  "212720067976": "هضر معاه بالدارجة",
  "213658951307": "هضر معاه بالدارجة الجزائرية",
  "213773551115": "هضر معاه بالدارجة الجزائرية",
};

// ===== 7 - واش انت اونلاين دابا؟ إلا كنت انت، البوت يسكت =====
let iamOnline = false;
// ملي تحل واتساب، صيفط "انا هنا" للبوت باش يسكت
// ملي تسالي، صيفط "مشيت" باش يرجع يخدم

// ===== 10 + 11 - الحماية من الحظر =====
let lastMessageTime = 0;
let messagesInLastMinute = 0;
let botPaused = false;

function isSafeToReply() {
  if (botPaused) return false;
  const now = Date.now();
  if (now - lastMessageTime < 60000) {
    if (messagesInLastMinute >= 5) {
      console.log("⚠️ خطر: بزاف ديال الميساجات، البوت حبس راسو");
      botPaused = true;
      setTimeout(() => { botPaused = false; messagesInLastMinute = 0; }, 60000);
      return false;
    }
  } else {
    messagesInLastMinute = 0;
  }
  return true;
}

// ===== 42 - لعبة أسئلة =====
const GAME_QUESTIONS = [
  { q: "شنو هي عاصمة المغرب؟", a: "الرباط" },
  { q: "شحال 5 + 5 ؟", a: "10" },
  { q: "شنو اللون ديال السماء؟", a: "ازرق" },
];
let gameState = {};

function playGame(from, text) {
  if (text.toLowerCase().includes("لعب") || text.toLowerCase().includes("لعبة")) {
    gameState[from] = { index: 0, score: 0 };
    return "يالاه نلعبو 👑\nالسؤال 1: " + GAME_QUESTIONS[0].q;
  }
  if (gameState[from]) {
    let g = gameState[from];
    let correct = GAME_QUESTIONS[g.index].a;
    let reply = "";
    if (text.trim().toLowerCase().includes(correct.toLowerCase())) {
      g.score++;
      reply = "صحيح 🔥 ";
    } else {
      reply = "لا، الجواب هو: " + correct + " ";
    }
    g.index++;
    if (g.index >= GAME_QUESTIONS.length) {
      reply += `\nساليتي! النقطة ديالك: ${g.score}/${GAME_QUESTIONS.length}`;
      delete gameState[from];
      return reply;
    } else {
      return reply + `\nالسؤال ${g.index + 1}: ` + GAME_QUESTIONS[g.index].q;
    }
  }
  return null;
}

// ===== 8 - الارسال بالـ API الرسمي =====
async function sendMessage(to, text) {
  if (!isSafeToReply()) return;
  const delay = 2000 + Math.random() * 3000;
  await new Promise(r => setTimeout(r, delay));

  await axios.post(`https://graph.facebook.com/v18.0/${process.env.PHONE_ID}/messages`, {
    messaging_product: "whatsapp",
    to: to,
    text: { body: text }
  }, {
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` }
  });

  lastMessageTime = Date.now();
  messagesInLastMinute++;
}

// ===== Webhook الرئيسي =====
app.post('/webhook', async (req, res) => {
  const msg = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!msg) return res.sendStatus(200);

  const from = msg.from;
  const text = msg.text?.body || "";

  if (from === process.env.MY_NUMBER) {
    if (text === "انا هنا") { iamOnline = true; return res.sendStatus(200); }
    if (text === "مشيت") { iamOnline = false; return res.sendStatus(200); }
  }

  // 7 - إلا انت اونلاين، البوت ما يدخلش
  if (iamOnline) return res.sendStatus(200);

  // 4 - إلا ماشي من العشرة، ما يجاوبوش
  if (!ALLOWED_10.includes(from)) {
    console.log(`ميساج من برا العشرة: ${from} : ${text}`);
    return res.sendStatus(200);
  }

  // 42 - اللعبة
  const gameReply = playGame(from, text);
  if (gameReply) {
    await sendMessage(from, gameReply);
    return res.sendStatus(200);
  }

  // 2 - يجاوب بلاصتك
  const style = STYLES[from] || "هضر بالدارجة المغربية، بحال محمد";
  const reply = `سمعتك، محمد مشغول دابا، انا غادي نجاوبك بلاصتو 👑\nقلتي: ${text}\n[هنا البوت غادي يجاوب بالذكاء على حساب الستايل: ${style}]`;

  await sendMessage(from, reply);
  res.sendStatus(200);
});

app.get('/webhook', (req, res) => {
  res.send(req.query['hub.challenge']);
});

app.listen(process.env.PORT || 3000, () => console.log("Bot خدام"));
