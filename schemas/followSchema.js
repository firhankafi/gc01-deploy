import Follow from "../models/Follow.js";

export const followTypeDefs = `#graphql
  type Follow {
    _id: ID
    followingId: ID
    followerId: ID
    createdAt: String
    updatedAt: String
  }

  extend type Mutation {
    follow(followingId: ID!): Follow
    followUser(followingId: ID!): Follow
  }
`;

export const followResolvers = {
  Mutation: {
    follow: async (_, args, contextValue) => {
      const authUser = await contextValue.authN();
      const follow = await Follow.followUser(args.followingId, authUser);

      return follow;
    },
    followUser: async (_, args, contextValue) => {
      const authUser = await contextValue.authN();
      const follow = await Follow.followUser(args.followingId, authUser);

      return follow;
    },
  },
};
