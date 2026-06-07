import "dotenv/config"
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { userTypeDefs, userResolvers} from './schemas/userSchema.js';
import { authN } from './middlewares/authN.js';
import { postResolvers, postTypeDefs } from './schemas/postSchema.js';
import { commentResolvers, commentTypeDefs } from './schemas/commentSchema.js';
import { likeResolvers, likeTypeDefs } from './schemas/likeSchema.js';
import { followResolvers, followTypeDefs } from './schemas/followSchema.js';


const server = new ApolloServer({
  typeDefs: [userTypeDefs, commentTypeDefs, likeTypeDefs, postTypeDefs, followTypeDefs],
  resolvers: [userResolvers, commentResolvers, likeResolvers, postResolvers, followResolvers],
  introspection:true
});

const { url } = await startStandaloneServer(server, {
listen: { port: process.env.PORT|| 4000},
context: async({req,res}) => {
    return {
      authN: async () => authN(req, res)
    }
},
})
console.log(`Server ready at: ${url}`)
