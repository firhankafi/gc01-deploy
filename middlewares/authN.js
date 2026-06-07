import { verifyToken } from "../helpers/jwt.js"
import User from "../models/User.js"

export async function authN(req, res) {
  const token = req.headers.authorization || "" 
  if(!token) throw new Error("Unauthorized")
  const [tokenType, accessToken] = token.split(" ")

  if(tokenType !== "Bearer") throw new Error("Invalid token")
  
  if(!accessToken) throw new Error("Invalid token")

  const payload = verifyToken(accessToken)
  
  const user = await User.getUserById(payload._id)
  if(!user) throw new Error("Unauthorized")

  return user
}
