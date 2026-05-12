const express = require('express');
const fs = require('fs');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, { maxHttpBufferSize: 1e8 });

app.use(express.static(__dirname));

const DATA_FILE = './database.json';
let mensagens = [];
let onlineUsers = 0;

if (fs.existsSync(DATA_FILE)) {
    mensagens = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

let chatTravado = false;
const SENHA_DONO = "vsonecav";
const SENHA_ADM = "bearadm";

io.on('connection', (socket) => {
    onlineUsers++;
    io.emit('user count', onlineUsers);

    socket.emit('load history', mensagens);

    socket.on('chat message', (data) => {
        const temPoder = data.code === SENHA_DONO || data.code === SENHA_ADM;
        if (chatTravado && !temPoder) return;

        if (temPoder) {
            if (data.msg === "!cita1") { enviarBot("⚠️ O SITE SERÁ FECHADO!", "alert"); return; }
            if (data.msg === "!cita2") { chatTravado = true; enviarBot("🔒 CHAT TRAVADO.", "alert"); return; }
            if (data.msg === "!cita3") { chatTravado = false; enviarBot("🔓 CHAT LIBERADO.", "bot"); return; }
            if (data.msg === "!lixo") { 
                mensagens = []; 
                salvarDados();
                io.emit('clear chat'); 
                return; 
            }
        }
        mensagens.push(data);
        if (mensagens.length > 100) mensagens.shift();
        salvarDados();
        io.emit('chat message', data);
    });

    socket.on('disconnect', () => {
        onlineUsers--;
        io.emit('user count', onlineUsers);
    });

    function enviarBot(texto, classe) {
        const botMsg = { user: "Urso 🐻‍❄️", msg: texto, type: classe };
        mensagens.push(botMsg);
        salvarDados();
        io.emit('chat message', botMsg);
    }
});

function salvarDados() {
    fs.writeFileSync(DATA_FILE, JSON.stringify(mensagens, null, 2));
}

// LINHA MÁGICA PARA A NUVEM 24H:
const PORT = process.env.PORT || 5000;
http.listen(PORT, () => { 
    console.log('BEAR E-SPORT RODANDO NA PORTA: ' + PORT); 
});
