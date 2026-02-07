const { WebcastPushConnection } = require('tiktok-live-connector');
const { WebSocketServer } = require('ws');

const tiktokUsername = process.env.TIKTOK_USERNAME || "equejafoste"; // LER DO AMBIENTE
const PORT = process.env.PORT || 8080; // Usar a porta do ambiente

const wss = new WebSocketServer({ port: PORT });
console.log(`Servidor WebSocket iniciado na porta ${PORT}. Aguardando conexões do jogo...`);

let tiktokLiveConnection = new WebcastPushConnection(tiktokUsername);

tiktokLiveConnection.connect().then(state => {
    console.log(`Conectado com sucesso à live de @${tiktokUsername}`);
}).catch(err => {
    console.error('Falha ao conectar à live:', err);
});

function broadcast(data) {
    wss.clients.forEach(client => {
        if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify(data));
        }
    });
}

tiktokLiveConnection.on('gift', data => {
    console.log(`${data.uniqueId} enviou um presente ${data.giftName} x${data.repeatCount}`);
    broadcast({ type: 'gift', userName: data.uniqueId, profilePicUrl: data.profilePictureUrl, giftName: data.giftName, repeatCount: data.repeatCount });
});

tiktokLiveConnection.on('share', (data) => {
    console.log(`${data.uniqueId} partilhou a live!`);
    broadcast({ type: 'share', userName: data.uniqueId, profilePicUrl: data.profilePictureUrl });
})

tiktokLiveConnection.on('like', (data) => {
    console.log(`${data.uniqueId} enviou ${data.likeCount} curtidas!`);
    broadcast({ type: 'like', userName: data.uniqueId, profilePicUrl: data.profilePictureUrl, likeCount: data.likeCount });
});

wss.on('connection', ws => {
    console.log('O jogo Plinko conectou-se ao servidor!');
});
