import Post from "../models/Post.js";
import { redis } from "../config/redis.js";

export const postTypeDefs = `#graphql
  type Author {
    _id: ID
    name: String
    username: String
    email: String
  }

  type Post {
    _id: ID
    content: String
    tags: [String]
    imgUrl: String
    authorId: ID
    author: Author
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updatedAt: String
  }

  input NewPost {
    content: String!
    tags: [String]
    imgUrl: String
  }

  extend type Query {
    getPosts: [Post]
    getPostById(postId: ID!): Post
  }

  extend type Mutation {
    addPost(payload: NewPost!): Post
  }
`;

export const postResolvers = {
  Query: {
    getPosts: async () => {
      const cachedPosts = await redis.get("posts");
      if (cachedPosts) {
        const posts = JSON.parse(cachedPosts);

        return posts;
      }

      const posts = await Post.getPosts();
      await redis.set("posts", JSON.stringify(posts));

      return posts;
    },
    getPostById: async (_, args) => {
      const cachedPost = await redis.get(`post:${args.postId}`);
      if (cachedPost) {
        const post = JSON.parse(cachedPost);

        return post;
      }

      const post = await Post.getPostById(args.postId);
      await redis.set(`post:${args.postId}`, JSON.stringify(post));

      return post;
    },
  },
  Mutation: {
    addPost: async (_, args, contextValue) => {
      const authUser = await contextValue.authN();
      const post = await Post.addPost(args.payload, authUser);
      await redis.del("posts");

      return post;
    },
  },
};
