import Like from "../models/Like.js";
import { redis } from "../config/redis.js";

export const likeTypeDefs = `#graphql
  type Like {
    username: String
    name: String
    createdAt: String
    updatedAt: String
  }

  extend type Mutation {
    likePost(postId: ID!): Post
  }
`;

export const likeResolvers = {
  Mutation: {
    likePost: async (_, args, contextValue) => {
      const authUser = await contextValue.authN();
      const post = await Like.likePost(args.postId, authUser);

      await redis.del("posts");
      await redis.del(`post:${args.postId}`);
      return post;
    },
  },
};
