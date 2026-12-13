import jwt from 'jsonwebtoken'
import { getAuthUser } from '../databases/authdb.js'

export const verifyToken = async (authHeader) => {
    if(!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
        return null
    }

    const token = authHeader.slice(7).trim()
    if (!token) return null

    let decodedToken
    try {
        decodedToken = jwt.verify(token, process.env.JWT_ACCESS_SECRET)
    } catch {
        return null
    }

    if (!decodedToken || typeof decodedToken !== 'object' || typeof decodedToken.username !== 'string') {
        return null
    }

    const user = await getAuthUser(decodedToken.username)
    return user ? { username: user.username } : null
}