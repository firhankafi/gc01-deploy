import { ObjectId } from "mongodb";
import { getDB } from "../config/mongodb.js";
import User from "./User.js";

export default class Post {
  static getCollection() {
    const db = getDB();
    const collection = db.collection("posts");

    return collection;
  }

  static async addPost(payload, authUser) {
    if (!payload?.content) throw new Error("Post content is required");

    const now = new Date();
    const post = {
      content: payload.content,
      tags: payload.tags || [],
      imgUrl: payload.imgUrl || "",
      authorId: new ObjectId(authUser._id),
      comments: [],
      likes: [],
      createdAt: now,
      updatedAt: now,
    };

    const result = await this.getCollection().insertOne(post);
    const newPost = await this.getPostById(result.insertedId);

    return newPost;
  }

  static async getPosts() {
    const posts = await this.getCollection()
      .aggregate([
        { $sort: { createdAt: -1 } },
        ...this.authorLookupPipeline(),
      ])
      .toArray();

    return posts;
  }

  static async getPostById(id) {
    const [post] = await this.getCollection()
      .aggregate([
        { $match: { _id: new ObjectId(id) } },
        ...this.authorLookupPipeline(),
      ])
      .toArray();

    if (!post) throw new Error("Post not found");
    const postWithEmbeddedUserNames = await this.withEmbeddedUserNames(post);

    return postWithEmbeddedUserNames;
  }

  static async commentPost(postId, content, authUser) {
    if (!content) throw new Error("Word is required");

    const now = new Date();
    const result = await this.getCollection().updateOne(
      { _id: new ObjectId(postId) },
      {
        $push: {
          comments: {
            content,
            username: authUser.username,
            createdAt: now,
            updatedAt: now,
          },
        },
        $set: { updatedAt: now },
      }
    );

    if (!result.matchedCount) throw new Error("Post is not exist"); 
    const post = await this.getPostById(postId);

    return post;
  }

  static async likePost(postId, authUser) {
    const collection = this.getCollection();
    const _id = new ObjectId(postId);
    const post = await collection.findOne({ _id });
    if (!post) throw new Error("Post is not exist");

    const alreadyLiked = post.likes?.some((like) => like.username === authUser.username);
    if (alreadyLiked) throw new Error("Already liked");

    const now = new Date();
    await collection.updateOne(
      { _id },
      {
        $push: {
          likes: {
            username: authUser.username,
            createdAt: now,
            updatedAt: now,
          },
        },
        $set: { updatedAt: now },
      }
    );

    const likedPost = await this.getPostById(postId);

    return likedPost;
  }

  static authorLookupPipeline() {
    const pipeline = [
      {
        $lookup: {
          from: "users",
          localField: "authorId",
          foreignField: "_id",
          as: "author",
        },
      },
      { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },
    ];

    return pipeline;
  }

  static async withEmbeddedUserNames(post) {
    const usernames = [
      ...(post.comments || []).map((comment) => comment.username),
      ...(post.likes || []).map((like) => like.username),
    ];

    if (!usernames.length) {
      const postWithoutEmbeddedUserNames = post;

      return postWithoutEmbeddedUserNames;
    }

    const users = await User.getCollection()
      .find({ username: { $in: usernames } })
      .toArray();
    const usersByUsername = new Map(users.map((user) => [user.username, user]));

    const postWithEmbeddedUserNames = {
      ...post,
      comments: (post.comments || []).map((comment) => ({
        ...comment,
        name: usersByUsername.get(comment.username)?.name,
      })),
      likes: (post.likes || []).map((like) => ({
        ...like,
        name: usersByUsername.get(like.username)?.name,
      })),
    };

    return postWithEmbeddedUserNames;
  }
}
