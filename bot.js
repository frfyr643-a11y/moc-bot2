const { Client, LocalAuth } = require('whatsapp-web.js');
const allowed = ["212786738121@c.us","212612225300@c.us","212702398705@c.us","212617633540@c.us","212669564075@c.us","213658951307@c.us","213773551115@c.us"];
const owner = "212786738121@c.us";
let lastOwnerMsg = 0;
function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
function random(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
const client = new Client({ authStrategy: new LocalAuth(), puppeteer: { headless:true, args:['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-accelerated-2d-canvas','--no-first-run','--no-zygote','--disable-gpu'] } });
client.on('ready', ()=>{ console.log('البوت خدام'); });
client.on('message', async msg=>{
if(msg.from.endsWith('@g.us')) return;
if(!allowed.includes(msg.from)) return;
if(msg.from===owner){ lastOwnerMsg=Date.now(); return; }
if(Date.now()-lastOwnerMsg < 60*1000) return;
let chat=await msg.getChat(); await chat.sendStateTyping(); await sleep(2000+Math.random()*2000);
let contact=await msg.getContact(); let name=contact.pushname||"صاحبي"; let text=msg.body.toLowerCase();
if(text.includes('سلام')||text.includes('salam')){ msg.reply(random([`سلام ${name}، كيداير؟ توحشتك والله`,`أهلا ${name}، سلام سلام، فينك غابر؟`])); return; }
if(text.includes('لباس')||text.includes('كيداير')){ msg.reply(random([`لباس الحمد لله ${name}، و انت؟`,`كلشي مزيان ${name}، و انت كيداير؟`])); return; }
if(text.includes('فينك')){ msg.reply(`ها أنا هنا ${name}، غير كنت مشغول شوية`); return; }
if(text.includes('نكتة')){ msg.reply(`سمع ${name}، واحد مشا للطبيب قالو عندي النسيان، قالو من امتى؟ قالو من امتى شنو؟ 😂`); return; }
if(text.includes('شكون')){ msg.reply(`أنا صاحب محمد ${name}، كنعاونو فالواتساب`); return; }
if(text.includes('باي')||text.includes('نعس')){ msg.reply(`واخا ${name}، تهلا فراسك`); return; }
msg.reply(random([`اه فهمتك ${name}، و من بعد؟`,`واييه ${name}، عندك الحق`,`بصح؟ حكي ليا كتر ${name}`]));
});
client.initialize();
