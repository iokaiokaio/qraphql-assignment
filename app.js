import './config.js'
import express from 'express'
import http from 'node:http'
import cors from 'cors'
import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express5'
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer'
import { makeExecutableSchema } from '@graphql-tools/schema'
import { GraphQLError } from 'graphql'

import { typeDefs } from './typedefs.js'
import { resolvers } from './resolvers.js'
import { pool } from './databases/mariadb.js'
import { verifyToken } from './services/tokenService.js'
import { rateLimiter } from './services/rateLimiterService.js'

// Create Express application and HTTP server
const app = express()
const httpServer = http.createServer(app)

// Create executable GraphQL schema
const schema = makeExecutableSchema({
    typeDefs,
    resolvers,
})

// Apollo Server
const server = new ApolloServer({
    schema,
    plugins: [
        ApolloServerPluginDrainHttpServer({ httpServer })
    ],
})

await server.start()

// HTTP GraphQL endpoint
app.use(
    '/graphql',
    cors(),
    express.json(),

    expressMiddleware(server, {
        context: async ({ req, res }) => {
            const isIntrospection =
                req.body?.operationName === 'IntrospectionQuery' ||
                req.body?.query?.includes('__schema') ||
                req.body?.query?.includes('__type')

            if (!isIntrospection) {
                const rateLimit = rateLimiter(req)
                res.setHeader('RateLimit-Limit', rateLimit.limit)
                res.setHeader('RateLimit-Remaining', rateLimit.remaining)
                res.setHeader('RateLimit-Reset', rateLimit.reset + 's')

                if (rateLimit.exceeded) {
                    throw new GraphQLError(
                        'Too many requests. Please try again later.',
                        {
                            extensions: {
                                code: 'TOO_MANY_REQUESTS',
                                http: { status: 429 }
                            }
                        }
                    )
                }
            }

            const authHeader = req.headers.authorization

            const user = authHeader
                ? await verifyToken(authHeader)
                : null

            return { user }
        },
    })
)


// Start HTTP and WebSocket server
await new Promise((resolve, reject) => {
    httpServer.once('error', reject)
    httpServer.listen(4000, () => {
        httpServer.removeListener('error', reject)
        resolve()
    })
})

console.log('GraphQL HTTP: http://localhost:4000/graphql')


// Graceful shutdown
let shuttingDown = false

const shutdown = async () => {
    if (shuttingDown) return
    shuttingDown = true

    console.log('Shutting down server...')

    try {
        // Stop Apollo Server and drain HTTP server
        await server.stop()
        // Close database connections
        await pool.end()
        console.log('Server and database connections closed.')
        process.exit(0)
    } catch (error) {
        console.error('Shutdown error:', error)
        process.exit(1)
    }
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
