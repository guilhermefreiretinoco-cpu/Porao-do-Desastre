const socket = io();

// 1. NAVEGAÇÃO E LOBBY
const switchScreen = (screenId) => {
    document.querySelectorAll('.screen, .app-layout').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
    document.getElementById(screenId).style.display = document.getElementById(screenId).classList.contains('app-layout') ? 'flex' : '';
};

document.getElementById('btn-entrar').onclick = () => switchScreen('role-screen');
document.getElementById('btn-role-mestre').onclick = () => switchScreen('master-dashboard');
document.getElementById('btn-role-jogador').onclick = () => switchScreen('player-dashboard');
document.getElementById('btn-voltar-mestre').onclick = () => switchScreen('role-screen');
document.getElementById('btn-voltar-jogador').onclick = () => switchScreen('role-screen');

document.querySelectorAll('.btn-entrar-mesa').forEach(btn => btn.onclick = () => switchScreen('vtt-screen'));
document.getElementById('btn-sair-mesa').onclick = () => switchScreen('role-screen');

document.querySelectorAll('.menu-lateral li').forEach(item => {
    item.addEventListener('click', () => {
        const parentMenu = item.closest('.menu-lateral');
        parentMenu.querySelectorAll('li').forEach(li => li.classList.remove('active'));
        item.classList.add('active');
        
        const parentDashboard = item.closest('.main-content') || document.querySelector(`#${item.closest('.app-layout').id} .main-content`);
        parentDashboard.querySelectorAll('.aba-painel').forEach(aba => aba.classList.add('hidden'));
        document.getElementById(item.dataset.target).classList.remove('hidden');
    });
});

// 2. SISTEMA DE CHAT E DADOS
const chatInput = document.getElementById('chat-input');
const chatMensagens = document.getElementById('chat-mensagens');
const rollMode = document.getElementById('roll-mode');

const enviarMsg = (msg) => { socket.emit('mensagemDeChat', msg); };

document.getElementById('btn-enviar').onclick = () => {
    if (chatInput.value.trim()) {
        let txt = chatInput.value;
        if (txt.startsWith('/roll') && rollMode.value !== '') {
            txt += rollMode.value; // Adiciona a vantagem ao comando manual
        }
        enviarMsg(txt);
        chatInput.value = '';
    }
};
chatInput.onkeypress = (e) => { if (e.key === 'Enter') document.getElementById('btn-enviar').click(); };

socket.on('mensagemDeChat', (msg) => {
    const div = document.createElement('div'); div.style.marginBottom = "5px";
    div.innerHTML = `<strong style="color:#7e57c2">Herói:</strong> ${msg}`;
    chatMensagens.appendChild(div); chatMensagens.scrollTop = chatMensagens.scrollHeight;
});

socket.on('mensagemSistema', (msg) => {
    const div = document.createElement('div'); div.style.marginBottom = "5px"; div.style.color = "#ffb300";
    div.innerHTML = msg; chatMensagens.appendChild(div); chatMensagens.scrollTop = chatMensagens.scrollHeight;
});

// 3. EFEITOS EXTREMOS E DANO CRÍTICO
let ultimaArmaDano = "1d8"; // Salva a arma para dano dobrado

socket.on('efeitoVisual', (tipo) => {
    const efeito = document.getElementById(`efeito-${tipo}`);
    efeito.classList.remove('hidden');
    setTimeout(() => { efeito.classList.add('hidden'); }, 2000);
});

socket.on('verificarCritico', () => {
    setTimeout(() => {
        if (confirm("🌟 ACERTO CRÍTICO! Deseja rolar o dano massivo agora?")) {
            socket.emit('mensagemDeChat', `🔥 DANO CRÍTICO (Massivo)!`);
            socket.emit('mensagemDeChat', `/roll ${ultimaArmaDano}`);
            socket.emit('mensagemDeChat', `/roll ${ultimaArmaDano}`); // Rola 2x o dano
        }
    }, 500); 
});

// 4. FICHA DE PERSONAGEM (ABAS E DRAG & DROP)
const modalFicha = document.getElementById('modal-ficha');
const abrirFicha = () => { modalFicha.classList.remove('hidden'); fichaBox.style.top = '30px'; fichaBox.style.left = '50px'; };
document.getElementById('btn-abrir-ficha-lobby')?.addEventListener('click', abrirFicha);
document.getElementById('btn-abrir-ficha-mesa').onclick = abrirFicha;
document.getElementById('btn-fechar-ficha').onclick = () => modalFicha.classList.add('hidden');

const tabBtns = document.querySelectorAll('.tab-btn');
const abasFicha = document.querySelectorAll('.aba-conteudo');
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        abasFicha.forEach(aba => aba.classList.add('hidden'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.target).classList.remove('hidden');
    });
});

const fichaBox = document.querySelector('.ficha-box');
const fichaHeader = document.querySelector('.ficha-header');
let isDragging = false, offsetX, offsetY;
fichaHeader.addEventListener('mousedown', (e) => { isDragging = true; offsetX = e.clientX - fichaBox.getBoundingClientRect().left; offsetY = e.clientY - fichaBox.getBoundingClientRect().top; fichaHeader.style.cursor = 'grabbing'; });
document.addEventListener('mousemove', (e) => { if (!isDragging) return; fichaBox.style.left = `${e.clientX - offsetX}px`; fichaBox.style.top = `${e.clientY - offsetY}px`; });
document.addEventListener('mouseup', () => { isDragging = false; fichaHeader.style.cursor = 'grab'; });

// 5. MOTORES DINÂMICOS DA FICHA (Aplicando Vantagem)
document.getElementById('btn-add-atributo').onclick = () => {
    const div = document.createElement('div'); div.style.display = 'flex'; div.style.gap = '5px'; div.style.marginBottom = '5px';
    div.innerHTML = `<input type="text" placeholder="FOR" class="attr-nome" style="flex:2;margin:0;"><input type="number" value="10" style="flex:1;margin:0;text-align:center;"><input type="number" value="0" class="attr-mod" title="Modificador" style="flex:1;margin:0;text-align:center;background:#1a1a1a;"><button class="btn-roll" style="background:#1976d2;width:auto;padding:0 10px;">🎲</button><button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>`;
    document.getElementById('atributos-container').appendChild(div);
    div.querySelector('.btn-roll').onclick = () => {
        const mod = parseInt(div.querySelector('.attr-mod').value) || 0;
        socket.emit('mensagemDeChat', `Testou <strong>${div.querySelector('.attr-nome').value || 'Atributo'}</strong>:`);
        socket.emit('mensagemDeChat', `/roll 1d20${mod >= 0 ? '+' : ''}${mod}${rollMode.value}`);
    };
    div.querySelector('.rem').onclick = () => div.remove();
};

document.getElementById('btn-add-pericia').onclick = () => {
    const div = document.createElement('div'); div.style.display = 'flex'; div.style.gap = '5px'; div.style.marginBottom = '5px';
    div.innerHTML = `<input type="text" placeholder="Perícia" class="per-nome" style="flex:2;margin:0;"><input type="number" value="0" class="per-mod" style="flex:1;margin:0;text-align:center;background:#1a1a1a;"><select class="per-treino" style="flex:2;margin:0;font-size:11px;"><option value="0">Destreinado</option><option value="5">Treinado (+5)</option><option value="10">Veterano (+10)</option><option value="15">Mestre (+15)</option></select><button class="btn-roll" style="background:#1976d2;width:auto;padding:0 10px;">🎲</button><button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>`;
    document.getElementById('pericias-container').appendChild(div);
    div.querySelector('.btn-roll').onclick = () => {
        const total = (parseInt(div.querySelector('.per-mod').value) || 0) + parseInt(div.querySelector('.per-treino').value);
        socket.emit('mensagemDeChat', `Usou <strong>${div.querySelector('.per-nome').value || 'Perícia'}</strong>:`);
        socket.emit('mensagemDeChat', `/roll 1d20${total >= 0 ? '+' : ''}${total}${rollMode.value}`);
    };
    div.querySelector('.rem').onclick = () => div.remove();
};

document.getElementById('btn-add-ataque').onclick = () => {
    const div = document.createElement('div'); div.style.marginBottom = '10px'; div.style.padding = '5px'; div.style.borderBottom = '1px solid #333';
    div.innerHTML = `<div style="display:flex;gap:5px;margin-bottom:5px;"><input type="text" placeholder="Arma" class="atk-nome" style="flex:2;margin:0;"><input type="number" placeholder="Bônus" value="0" class="atk-bonus" style="flex:1;margin:0;text-align:center;"><button class="btn-roll-atk" style="background:#1976d2;width:auto;padding:0 10px;">🎯</button><button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button></div><div style="display:flex;gap:5px;"><input type="text" placeholder="Dano (1d8+2)" class="atk-dano" style="flex:1.5;margin:0;font-size:11px;text-align:center;"><button class="btn-roll-dmg" style="background:#ffb300;color:#000;width:auto;padding:0 10px;">⚔️</button><input type="text" placeholder="Crít" style="flex:1;margin:0;font-size:11px;text-align:center;"><input type="text" placeholder="Alc" style="flex:1;margin:0;font-size:11px;text-align:center;"></div>`;
    document.getElementById('ataques-container').appendChild(div);
    div.querySelector('.btn-roll-atk').onclick = () => {
        const b = parseInt(div.querySelector('.atk-bonus').value) || 0;
        ultimaArmaDano = div.querySelector('.atk-dano').value || '1d4'; // Atualiza a arma para o crítico
        socket.emit('mensagemDeChat', `Atacou com <strong>${div.querySelector('.atk-nome').value || 'Arma'}</strong>:`);
        socket.emit('mensagemDeChat', `/roll 1d20${b >= 0 ? '+' : ''}${b}${rollMode.value}`);
    };
    div.querySelector('.btn-roll-dmg').onclick = () => {
        socket.emit('mensagemDeChat', `Dano de <strong>${div.querySelector('.atk-nome').value || 'Arma'}</strong>:`);
        socket.emit('mensagemDeChat', `/roll ${div.querySelector('.atk-dano').value || '1d4'}`);
    };
    div.querySelector('.rem').onclick = () => div.remove();
};

document.getElementById('btn-add-habilidade').onclick = () => {
    const div = document.createElement('div'); div.style.marginBottom = '15px'; div.style.padding = '10px'; div.style.background = '#1a1a1a'; div.style.borderRadius = '5px';
    div.innerHTML = `<div style="display:flex;gap:5px;margin-bottom:5px;"><input type="text" placeholder="Nome" style="flex:3;margin:0;"><select style="flex:2;margin:0;font-size:11px;"><option>Ação Comum</option><option>Ação Bônus</option><option>Reação</option><option>Passiva</option></select><button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button></div><div style="display:flex;gap:5px;margin-bottom:5px;"><input type="text" placeholder="Alcance" style="flex:1;margin:0;font-size:11px;"><input type="text" placeholder="Alvo" style="flex:1;margin:0;font-size:11px;"><input type="text" placeholder="Duração" style="flex:1;margin:0;font-size:11px;"></div><textarea rows="2" placeholder="Descrição..." style="margin:0;font-size:11px;"></textarea>`;
    document.getElementById('habilidades-container').appendChild(div); div.querySelector('.rem').onclick = () => div.remove();
};

document.getElementById('btn-add-item').onclick = () => {
    const div = document.createElement('div'); div.style.display = 'flex'; div.style.gap = '5px'; div.style.marginBottom = '5px';
    div.innerHTML = `<input type="text" placeholder="Item" style="flex:2;margin:0;"><input type="text" placeholder="Qtd" style="flex:1;margin:0;"><button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>`;
    document.getElementById('inventario-container').appendChild(div); div.querySelector('.rem').onclick = () => div.remove();
};