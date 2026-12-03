import type { FastifyRequest, FastifyReply } from 'fastify'

import { AUTH_COOKIE_NAME } from '../config/auth-cookie.js'

export async function Authenticate(request: FastifyRequest, reply: FastifyReply) {
  const token = request.cookies[AUTH_COOKIE_NAME]

  if(!token) {
    request.log.warn(
      {
        hasCookieHeader: Boolean(request.headers.cookie),
        cookieNames: Object.keys(request.cookies)
      },
      "Authentication failed: cookie not received."
    )

    return reply.status(401).send({
      message: "Unauthorized"
    })
  }

  try {
    const payload = request.server.jwt.verify<{sub: string}>(token)
    request.user ={ id: payload.sub }
  } catch (error) {
    request.log.error(
      {err: error},
      "Authentication failed: invalid JWT"
    )
    
    return reply.status(401).send({
      message: `${error} Unauthorized`
    })
  }
}