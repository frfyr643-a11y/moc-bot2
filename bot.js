const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const client = new Client({
authStrategy: new LocalAuth(),
puppeteer: { args: ['--no-sandbox'] }
});
client.on('qr', qr => { qrcode.generate(qr, {small:true}); });
client.on('ready', () => { console.log('MOC BOT READY'); });
client.on('message', async msg => {
if (msg.body === '!ping') msg.reply('pong 👑 MOC BOT');
});
client.initialize();
