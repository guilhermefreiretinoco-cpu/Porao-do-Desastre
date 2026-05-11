const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Diz ao servidor para liberar o acesso aos arquivos da pasta 'public'
app.use(express.static('public'));

// Ouve quando um jogador se conecta no túnel do WebSocket
io.on('connection', (socket) => {
    console.log('Um jogador desceu para o Porão:', socket.id);

    // Quando o servidor recebe uma mensagem de chat de alguém...
    socket.on('mensagemDeChat', (texto) => {
        console.log('Mensagem recebida no servidor:', texto);
        
        // Ele pega essa mensagem e espalha para TODOS que estão na mesa
        io.emit('mensagemDeChat', texto);
    });

    // Quando o jogador fecha a aba do navegador
    socket.on('disconnect', () => {
        console.log('Um jogador desconectou.');
    });
});

// Liga o servidor na porta 3000
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🔥 O Porão do Desastre está aberto em: http://localhost:${PORT}`);
});