import { redis } from "../config/redis.js";
import User from "../models/User.js";

export const userTypeDefs = `#graphql
  type User {
    _id: ID
    name: String
    username: String
    email: String
    followers: [User]
    followings: [User]
  }
    type Query {
    getUsers: [User]
    getUserById(userId: ID): User
    getUser(userId: ID): User
    getProfile: User
    searchUsers(keyword: String!): [User]
    
  }

  input NewUser{
    name: String
    username: String
    email: String
    password: String
  }
  
  input LoginInput{
    username: String
    password: String
    }

  type Mutation {
    register(payload: NewUser): String
    login(payload: LoginInput): String
  }

`

export const userResolvers = {
    Query: {
        getUsers: async () => {
             const cachedUser = await redis.get("users")
            if(cachedUser) return JSON.parse(cachedUser)

            const users =  await User.getUsers()
            await redis.set("users", JSON.stringify(users))

            return users
            },
    
        getUserById: async (_, args) => {
            const {userId} = args

            const user = await User.getUserById(userId)

            return user
        },

        getUser: async (_, args) => {
            const {userId} = args

            const user = await User.getUserById(userId)

            return user
        },

        getProfile: async(parent, args, contextValue, info)=>{
            const {authN} = contextValue
            const authUser = await authN()
            const user = await User.getUserById(authUser._id)

      return user
        },

        searchUsers: async (_, args) => {
            const {keyword} = args
            const users = await User.searchUsers(keyword)

            return users
        }
    },
    Mutation: {
        register : async (_,args) => {
            const payload = args.payload
            const message = await User.register(payload)

            await redis.del("users")
            
            return message
        },
        login: async (_,args) => {
            const {payload} = args

            const token = await User.login(payload)

            return token
        }

    }
};
