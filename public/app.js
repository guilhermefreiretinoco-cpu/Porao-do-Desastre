const socket = io();

// NAVEGAÇÃO
const authScreen = document.getElementById('auth-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginBox = document.getElementById('login-box');
const registerBox = document.getElementById('register-box');

document.getElementById('abrir-registro').onclick = () => { loginBox.classList.add('hidden'); registerBox.classList.remove('hidden'); };
document.getElementById('abrir-login').onclick = () => { registerBox.classList.add('hidden'); loginBox.classList.remove('hidden'); };
const entrar = () => { authScreen.classList.add('hidden'); dashboardScreen.classList.remove('hidden'); };
document.getElementById('btn-entrar').onclick = entrar;
document.getElementById('btn-registrar').onclick = entrar;

// CHAT
const chatInput = document.getElementById('chat-input');
const chatMensagens = document.getElementById('chat-mensagens');
const enviar = () => { if (chatInput.value.trim()) { socket.emit('mensagemDeChat', chatInput.value); chatInput.value = ''; } };
document.getElementById('btn-enviar').onclick = enviar;
chatInput.onkeypress = (e) => { if (e.key === 'Enter') enviar(); };

socket.on('mensagemDeChat', (msg) => {
    const div = document.createElement('div'); div.style.marginBottom = "5px";
    div.innerHTML = `<strong style="color:#7e57c2">Aventureiro:</strong> ${msg}`;
    chatMensagens.appendChild(div); chatMensagens.scrollTop = chatMensagens.scrollHeight;
});
socket.on('mensagemSistema', (msg) => {
    const div = document.createElement('div'); div.style.marginBottom = "5px"; div.style.color = "#ffb300";
    div.innerHTML = msg; chatMensagens.appendChild(div); chatMensagens.scrollTop = chatMensagens.scrollHeight;
});

// FICHA - MODAL
const modalFicha = document.getElementById('modal-ficha');
document.getElementById('btn-abrir-ficha').onclick = () => modalFicha.classList.remove('hidden');
document.getElementById('btn-fechar-ficha').onclick = () => modalFicha.classList.add('hidden');

// MOTOR DE ATRIBUTOS (COM DADO 🎲)
document.getElementById('btn-add-atributo').onclick = () => {
    const div = document.createElement('div'); div.style.display = 'flex'; div.style.gap = '5px'; div.style.marginBottom = '5px';
    div.innerHTML = `
        <input type="text" placeholder="FOR" class="attr-nome" style="flex:2;margin:0;">
        <input type="number" value="10" title="Valor Base" style="flex:1;margin:0;text-align:center;">
        <input type="number" value="0" class="attr-mod" title="Modificador (+X)" style="flex:1;margin:0;text-align:center;background:#1a1a1a;">
        <button class="btn-roll" style="background:#1976d2;width:auto;padding:0 10px;" title="Rolar Atributo">🎲</button>
        <button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>`;
    document.getElementById('atributos-container').appendChild(div);
    
    // Mágica do Dado de Atributo
    div.querySelector('.btn-roll').onclick = () => {
        const nome = div.querySelector('.attr-nome').value || 'Atributo';
        const mod = parseInt(div.querySelector('.attr-mod').value) || 0;
        const sinal = mod >= 0 ? '+' : '';
        socket.emit('mensagemDeChat', `Testou <strong>${nome}</strong>:`);
        socket.emit('mensagemDeChat', `/roll 1d20${sinal}${mod}`);
    };
    div.querySelector('.rem').onclick = () => div.remove();
};

// MOTOR DE PERÍCIAS (COM DADO 🎲)
document.getElementById('btn-add-pericia').onclick = () => {
    const div = document.createElement('div'); div.style.display = 'flex'; div.style.gap = '5px'; div.style.marginBottom = '5px';
    div.innerHTML = `
        <input type="text" placeholder="Perícia" class="per-nome" style="flex:2;margin:0;">
        <input type="number" value="0" class="per-mod" title="Mod do Atributo base" style="flex:1;margin:0;text-align:center;background:#1a1a1a;">
        <select class="per-treino" style="flex:2;margin:0;font-size:11px;">
            <option value="0">Destreinado</option><option value="5">Treinado (+5)</option>
            <option value="10">Veterano (+10)</option><option value="15">Mestre (+15)</option>
        </select>
        <button class="btn-roll" style="background:#1976d2;width:auto;padding:0 10px;" title="Rolar Perícia">🎲</button>
        <button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>`;
    document.getElementById('pericias-container').appendChild(div);
    
    // Mágica do Dado de Perícia (Soma Modificador + Treinamento)
    div.querySelector('.btn-roll').onclick = () => {
        const nome = div.querySelector('.per-nome').value || 'Perícia';
        const modAttr = parseInt(div.querySelector('.per-mod').value) || 0;
        const treino = parseInt(div.querySelector('.per-treino').value) || 0;
        const total = modAttr + treino;
        const sinal = total >= 0 ? '+' : '';
        socket.emit('mensagemDeChat', `Usou <strong>${nome}</strong>:`);
        socket.emit('mensagemDeChat', `/roll 1d20${sinal}${total}`);
    };
    div.querySelector('.rem').onclick = () => div.remove();
};

// MOTOR DE HABILIDADES
document.getElementById('btn-add-habilidade').onclick = () => {
    const div = document.createElement('div'); div.style.marginBottom = '15px'; div.style.padding = '10px'; div.style.background = '#1a1a1a'; div.style.borderRadius = '5px';
    div.innerHTML = `
        <div style="display:flex;gap:5px;margin-bottom:5px;">
            <input type="text" placeholder="Nome da Magia" style="flex:3;margin:0;">
            <select style="flex:2;margin:0;font-size:11px;"><option>Ação Comum</option><option>Ação Bônus</option><option>Reação</option><option>Passiva</option></select>
            <button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>
        </div>
        <div style="display:flex;gap:5px;margin-bottom:5px;">
            <input type="text" placeholder="Alcance" style="flex:1;margin:0;font-size:11px;">
            <input type="text" placeholder="Alvo" style="flex:1;margin:0;font-size:11px;">
            <input type="text" placeholder="Duração" style="flex:1;margin:0;font-size:11px;">
        </div>
        <textarea rows="2" placeholder="Descrição dos efeitos..." style="margin:0;font-size:11px;"></textarea>
    `;
    document.getElementById('habilidades-container').appendChild(div);
    div.querySelector('.rem').onclick = () => div.remove();
};

// MOTOR DE ATAQUES (COM ACERTO 🎯 E DANO ⚔️)
document.getElementById('btn-add-ataque').onclick = () => {
    const div = document.createElement('div'); div.style.marginBottom = '10px'; div.style.padding = '5px'; div.style.borderBottom = '1px solid #333';
    div.innerHTML = `
        <div style="display:flex;gap:5px;margin-bottom:5px;">
            <input type="text" placeholder="Arma" class="atk-nome" style="flex:2;margin:0;">
            <input type="number" placeholder="Bônus (+X)" value="0" class="atk-bonus" style="flex:1;margin:0;text-align:center;">
            <button class="btn-roll-atk" style="background:#1976d2;width:auto;padding:0 10px;" title="Rolar Acerto">🎯</button>
            <button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>
        </div>
        <div style="display:flex;gap:5px;">
            <input type="text" placeholder="Dano (Ex: 1d8+2)" class="atk-dano" style="flex:1.5;margin:0;font-size:11px;text-align:center;">
            <button class="btn-roll-dmg" style="background:#ffb300;color:#000;width:auto;padding:0 10px;" title="Rolar Dano">⚔️</button>
            <input type="text" placeholder="Crít" style="flex:1;margin:0;font-size:11px;text-align:center;">
            <input type="text" placeholder="Alc" style="flex:1;margin:0;font-size:11px;text-align:center;">
        </div>
    `;
    document.getElementById('ataques-container').appendChild(div);
    
    // Rola o Acerto
    div.querySelector('.btn-roll-atk').onclick = () => {
        const nome = div.querySelector('.atk-nome').value || 'Ataque';
        const bonus = parseInt(div.querySelector('.atk-bonus').value) || 0;
        const sinal = bonus >= 0 ? '+' : '';
        socket.emit('mensagemDeChat', `Atacou com <strong>${nome}</strong>:`);
        socket.emit('mensagemDeChat', `/roll 1d20${sinal}${bonus}`);
    };
    // Rola o Dano
    div.querySelector('.btn-roll-dmg').onclick = () => {
        const nome = div.querySelector('.atk-nome').value || 'Arma';
        const dano = div.querySelector('.atk-dano').value || '1d4';
        socket.emit('mensagemDeChat', `Dano de <strong>${nome}</strong>:`);
        socket.emit('mensagemDeChat', `/roll ${dano}`);
    };
    div.querySelector('.rem').onclick = () => div.remove();
};

// MOTOR DE INVENTÁRIO
document.getElementById('btn-add-item').onclick = () => {
    const div = document.createElement('div'); div.style.display = 'flex'; div.style.gap = '5px'; div.style.marginBottom = '5px';
    div.innerHTML = `<input type="text" placeholder="Item" style="flex:2;margin:0;"><input type="text" placeholder="Qtd" style="flex:1;margin:0;"><button class="rem" style="background:#d32f2f;width:auto;padding:0 10px;">X</button>`;
    document.getElementById('inventario-container').appendChild(div);
    div.querySelector('.rem').onclick = () => div.remove();
};