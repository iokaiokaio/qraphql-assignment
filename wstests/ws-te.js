import WebSocket from 'ws'

const ws = new WebSocket('ws://localhost:4000/graphql', 'graphql-transport-ws')

ws.on('open', () => {
    console.log('WebSocket connected!')

    ws.send(JSON.stringify({
        type: 'connection_init',
        payload: {}
    }))
})

ws.on('message', (message) => {
    const data = JSON.parse(message.toString())

    console.log('Received:', data)

    if (data.type === 'connection_ack') {
        console.log('GraphQL WebSocket protocol is working!')
        ws.close()
    }
})

ws.on('error', (error) => {
    console.error('WebSocket error:', error.message)
})

ws.on('close', (code, reason) => {
    console.log('Connection closed:', code, reason.toString())
})