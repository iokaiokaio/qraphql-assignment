import { createClient } from 'graphql-ws'
import WebSocket from 'ws'

const client = createClient({
  url: 'ws://localhost:4000/graphql',
  webSocketImpl: WebSocket,
})

client.subscribe(
  {
    query: `
      subscription {
        userAdded {
          id
          name
        }
      }
    `,
  },
  {
    next: (data) => console.log('Subscription data:', data),
    error: (error) => console.error('Subscription error:', error),
    complete: () => console.log('Subscription completed'),
  }
)

console.log('Waiting for userAdded events...')