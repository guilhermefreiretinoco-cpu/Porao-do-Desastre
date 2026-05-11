const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', (socket) => {
    console.log('Jogador conectado:', socket.id);

    socket.on('mensagemDeChat', (texto) => {
        io.emit('mensagemDeChat', texto);

        // MOTOR DE DADOS COM MATEMÁTICA (/roll 1d20+5)
        if (texto.toLowerCase().startsWith('/roll')) {
            const partes = texto.split(' ');
            let tipoDado = partes[1]; // Ex: 1d20+5

            if (tipoDado && tipoDado.includes('d')) {
                let modificador = 0;
                let modString = "";

                // Verifica se o jogador colocou um bônus (+) ou penalidade (-)
                if (tipoDado.includes('+')) {
                    let pedacos = tipoDado.split('+');
                    tipoDado = pedacos[0];
                    modificador = parseInt(pedacos[1]) || 0;
                    modString = ` + ${modificador}`;
                } else if (tipoDado.includes('-')) {
                    let pedacos = tipoDado.split('-');
                    tipoDado = pedacos[0];
                    modificador = -(parseInt(pedacos[1]) || 0);
                    modString = ` - ${Math.abs(modificador)}`;
                }

                const pedacosDado = tipoDado.split('d');
                let quantidade = parseInt(pedacosDado[0]);
                if (isNaN(quantidade) || quantidade <= 0) quantidade = 1;
                const lados = parseInt(pedacosDado[1]);
                
                if (!isNaN(lados) && lados > 0) {
                    if (quantidade > 100) quantidade = 100;
                    let resultados = [];
                    let somaDados = 0;

                    for (let i = 0; i < quantidade; i++) {
                        let rolagem = Math.floor(Math.random() * lados) + 1;
                        resultados.push(rolagem);
                        somaDados += rolagem;
                    }
                    
                    // Soma os dados com o Modificador (+5, -2, etc)
                    let somaTotal = somaDados + modificador;
                    
                    let msgSistema = `🎲 Rolagem de <strong>${quantidade}d${lados}${modString}</strong>: [ ${resultados.join(', ')} ]`;
                    
                    // Se tiver mais de um dado ou tiver modificador, mostra o Totalzão!
                    if (quantidade > 1 || modificador !== 0) {
                        msgSistema += ` ➔ <strong>Total: ${somaTotal}</strong>`;
                    }
                    
                    io.emit('mensagemSistema', msgSistema);
                }
            }
        }
    });

    socket.on('disconnect', () => console.log('Jogador desconectou.'));
});

const PORT = 3000;
server.listen(PORT, () => console.log(`🔥 Porão aberto em: http://localhost:${PORT}`));