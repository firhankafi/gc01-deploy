import jwt from "jsonwebtoken"

const secretKey = process.env.JWT_SECRET || "12345"

export function signToken(payload) {
  return jwt.sign(payload, secretKey)
}

export function verifyToken(token) {
  return jwt.verify(token, secretKey)
}
