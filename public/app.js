// Conecta com o servidor (O Túnel do WebSocket)
const socket = io();

// ==========================================
// 1. SISTEMA DE TELAS (LOGIN/REGISTRO/LOBBY)
// ==========================================
const authScreen = document.getElementById('auth-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginBox = document.getElementById('login-box');
const registerBox = document.getElementById('register-box');
const btnEntrar = document.getElementById('btn-entrar');
const btnRegistrar = document.getElementById('btn-registrar');
const linkAbrirRegistro = document.getElementById('abrir-registro');
const linkAbrirLogin = document.getElementById('abrir-login');

linkAbrirRegistro.addEventListener('click', () => {
    loginBox.classList.add('hidden');
    registerBox.classList.remove('hidden');
});

linkAbrirLogin.addEventListener('click', () => {
    registerBox.classList.add('hidden');
    loginBox.classList.remove('hidden');
});

function entrarNoPorao() {
    authScreen.classList.add('hidden');
    authScreen.classList.remove('active');
    
    dashboardScreen.classList.remove('hidden');
    dashboardScreen.classList.add('active');

    console.log("Acesso liberado. Bem-vindo ao Lobby.");
}

btnEntrar.addEventListener('click', entrarNoPorao);
btnRegistrar.addEventListener('click', entrarNoPorao);

// ==========================================
// 2. SISTEMA DE TERMINAL (CHAT MULTIPLAYER)
// ==========================================
const chatInput = document.getElementById('chat-input');
const btnEnviar = document.getElementById('btn-enviar');
const chatMensagens = document.getElementById('chat-mensagens');

// Função que pega o texto e manda para o servidor
function enviarMensagem() {
    const texto = chatInput.value;
    
    // Só envia se o jogador não deixou o campo vazio
    if (texto.trim() !== '') {
        // Envia para o túnel do WebSocket
        socket.emit('mensagemDeChat', texto);
        // Limpa o campo para a próxima mensagem
        chatInput.value = ''; 
    }
}

// Ouve o clique no botão "Enviar"
btnEnviar.addEventListener('click', enviarMensagem);

// Ouve a tecla "Enter" no campo de texto
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        enviarMensagem();
    }
});

// Quando o servidor DEVOLVER uma mensagem para espalhar
socket.on('mensagemDeChat', (textoRecebido) => {
    // Cria uma caixinha virtual de texto na memória
    const novaMensagem = document.createElement('div');
    novaMensagem.style.marginBottom = "8px";
    
    // Pinta o nome de roxo e coloca a mensagem do lado
    novaMensagem.innerHTML = `<strong style="color: #7e57c2;">Aventureiro:</strong> ${textoRecebido}`;
    
    // Joga essa caixinha na tela, no final da lista
    chatMensagens.appendChild(novaMensagem);
    
    // Rola o chat para baixo automaticamente para não perdermos a leitura
    chatMensagens.scrollTop = chatMensagens.scrollHeight;
});