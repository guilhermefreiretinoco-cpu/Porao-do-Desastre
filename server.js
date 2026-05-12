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

        // MOTOR DE DADOS AVANÇADO (/roll 1d20+5 adv)
        if (texto.toLowerCase().startsWith('/roll')) {
            let partes = texto.split(' ');
            let tipoDado = partes[1]; 
            let modo = partes.length > 2 ? partes[2].toLowerCase() : 'normal'; 

            if (tipoDado && tipoDado.includes('d')) {
                let modificador = 0;
                let modString = "";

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
                let quantidade = parseInt(pedacosDado[0]) || 1;
                const lados = parseInt(pedacosDado[1]);
                
                if (!isNaN(lados) && lados > 0) {
                    let resultados = [];
                    let somaDados = 0;
                    let textoRolagem = "";
                    let isD20 = (lados === 20 && quantidade === 1);
                    let nat20 = false;
                    let nat1 = false;

                    // VANTAGEM OU DESVANTAGEM (Aplicado ao d20)
                    if (isD20 && (modo === 'adv' || modo === 'dis')) {
                        let d1 = Math.floor(Math.random() * 20) + 1;
                        let d2 = Math.floor(Math.random() * 20) + 1;
                        let dadoFinal;
                        
                        if (modo === 'adv') {
                            dadoFinal = Math.max(d1, d2);
                            textoRolagem = `[ <s>${Math.min(d1, d2)}</s>, <strong>${dadoFinal}</strong> ] <span style="color:#43a047">(Vantagem)</span>`;
                        } else {
                            dadoFinal = Math.min(d1, d2);
                            textoRolagem = `[ <s>${Math.max(d1, d2)}</s>, <strong>${dadoFinal}</strong> ] <span style="color:#d32f2f">(Desvantagem)</span>`;
                        }
                        somaDados = dadoFinal;
                        if (dadoFinal === 20) nat20 = true;
                        if (dadoFinal === 1) nat1 = true;
                    } 
                    // ROLAGEM NORMAL
                    else {
                        if (quantidade > 100) quantidade = 100; // Trava de segurança
                        for (let i = 0; i < quantidade; i++) {
                            let rolagem = Math.floor(Math.random() * lados) + 1;
                            resultados.push(rolagem);
                            somaDados += rolagem;
                            if (isD20 && rolagem === 20) nat20 = true;
                            if (isD20 && rolagem === 1) nat1 = true;
                        }
                        textoRolagem = `[ ${resultados.join(', ')} ]`;
                    }
                    
                    let somaTotal = somaDados + modificador;
                    let msgSistema = `🎲 Rolagem de <strong>${quantidade}d${lados}${modString}</strong>: ${textoRolagem}`;
                    
                    if (quantidade > 1 || modificador !== 0 || modo === 'adv' || modo === 'dis') {
                        msgSistema += ` ➔ <strong style="font-size: 1.1em;">Total: ${somaTotal}</strong>`;
                    }
                    
                    io.emit('mensagemSistema', msgSistema);

                    // ATIVA OS EFEITOS EXTREMOS
                    if (nat20) {
                        io.emit('efeitoVisual', 'sucesso');
                        socket.emit('verificarCritico'); // Avisa só quem rolou para checar o dano
                    } else if (nat1) {
                        io.emit('efeitoVisual', 'desastre');
                    }
                }
            }
        }
    });

    socket.on('disconnect', () => console.log('Jogador desconectou.'));
});

const PORT = 3000;
server.listen(PORT, () => console.log(`🔥 Porão aberto em: http://localhost:${PORT}`));