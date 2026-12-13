
// Note! GrapQl server must be running in one terminal, and then run node tests/ws-smoke-test.js in another
import WebSocket from 'ws';

const WS_URL = 'ws://localhost:4000/graphql';
const TIMEOUT_MS = 5000;

const ws = new WebSocket(WS_URL, 'graphql-transport-ws');

let acknowledged = false;

const timeout = setTimeout(() => {
    console.error('WebSocket test timed out!');
    ws.terminate();
    process.exitCode = 1;
}, TIMEOUT_MS);

ws.on('open', () => {
    console.log('WebSocket connected!');

    ws.send(JSON.stringify({
        type: 'connection_init',
        payload: {}
    }));
});

ws.on('message', (message) => {
    const data = JSON.parse(message.toString());

    console.log('Received:', data);

    if (data.type === 'connection_ack') {
        acknowledged = true;
        console.log('GraphQL WebSocket protocol is working!');
        clearTimeout(timeout);
        ws.close();
    }

    if (data.type === 'connection_error') {
        console.error('WebSocket connection rejected:', data.payload);
        clearTimeout(timeout);
        process.exitCode = 1;
        ws.close();
    }
});

ws.on('error', (error) => {
    console.error('WebSocket error:', error.message);
    clearTimeout(timeout);
    process.exitCode = 1;
});

ws.on('close', (code, reason) => {
    console.log('Connection closed:', code, reason.toString());

    clearTimeout(timeout);

    if (!acknowledged) {
        process.exitCode = 1;
    }
});
