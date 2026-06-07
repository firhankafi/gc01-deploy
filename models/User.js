import { getDB } from "../config/mongodb.js";
import { comparePassword, hashPassword } from "../helpers/bcrypt.js";
import { ObjectId } from "mongodb";
import { signToken } from "../helpers/jwt.js";

export default class User {

    static getCollection() {
    const db = getDB()
    const collection = db.collection("users")

    return collection
    }
    static async register(payload){
        const collection = this.getCollection()

        if (!payload?.name) throw new Error("Name is required")
        if (!payload?.username) throw new Error("Username is required")
        if (!payload?.email) throw new Error("Email is required")
        if (!payload?.password) throw new Error("Password is required")
        if (!payload.email.includes("@")) throw new Error("Invalid email format")
        if (payload.password.length < 5) throw new Error("Password minimum length is 5")

        const existingUser = await collection.findOne({
            $or: [{ username: payload.username }, { email: payload.email }]
        })
        if (existingUser) throw new Error("Username/email already registered")

        payload.password = hashPassword(payload.password)
        await collection.insertOne(payload)

        const message = "Register success, please login to your account"

        return message
    }

    static async getUsers() {
        const collection = this.getCollection()
        const users = await collection.find().toArray()

        return users
    }

    static async getUserById(id) {
        const _id = new ObjectId(id)
        const [user] = await this.getCollection().aggregate([
            { $match: { _id } },
            ...this.followLookupPipeline()
        ]).toArray()

    return user
  }

    static async login(payload){ 
        const {username, password}= payload
        if (!username || !password) throw new Error("invalid username/password")

        const collection = this.getCollection()
        const user = await collection.findOne({username})
        if(!user) throw new Error("invalid username/password")
        
        const isPasswordValid = comparePassword(password, user.password)
        if(!isPasswordValid) throw new Error("invalid username/password")

        const token = signToken({_id: user._id, email: user.email, username: user.username})

        return token
    }

    static async searchUsers(keyword) {
        const collection = this.getCollection()
        const escapedKeyword = (keyword || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const regex = new RegExp(escapedKeyword, "i")
        const users = await collection.find({
            $or: [{ name: regex }, { username: regex }]
        }).toArray()

        return users
    }

    static followLookupPipeline() {
        const pipeline = [
            {
                $lookup: {
                    from: "follows",
                    localField: "_id",
                    foreignField: "followingId",
                    as: "followerFollows"
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "followerFollows.followerId",
                    foreignField: "_id",
                    as: "followers"
                }
            },
            {
                $lookup: {
                    from: "follows",
                    localField: "_id",
                    foreignField: "followerId",
                    as: "followingFollows"
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "followingFollows.followingId",
                    foreignField: "_id",
                    as: "followings"
                }
            },
            {
                $project: {
                    password: 0,
                    "followers.password": 0,
                    "followings.password": 0,
                    followerFollows: 0,
                    followingFollows: 0
                }
            }
        ]

        return pipeline
    }
}
