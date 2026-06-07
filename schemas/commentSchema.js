import Comment from "../models/Comment.js";
import { redis } from "../config/redis.js";

export const commentTypeDefs = `#graphql
  type Comment {
    content: String
    username: String
    name: String
    createdAt: String
    updatedAt: String
  }

  extend type Mutation {
    commentPost(postId: ID!, content: String!): Post
  }
`;

export const commentResolvers = {
  Mutation: {
    commentPost: async (_, args, contextValue) => {
      const authUser = await contextValue.authN();
      const post = await Comment.commentPost(args.postId, args.content, authUser);

      await redis.del("posts");
      await redis.del(`post:${args.postId}`);
      return post;
    },
  },
};
