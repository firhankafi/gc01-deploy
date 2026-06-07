import { ObjectId } from "mongodb";
import { getDB } from "../config/mongodb.js";
import User from "./User.js";

export default class Follow {
  static getCollection() {
    const db = getDB();
    const collection = db.collection("follows");

    return collection;
  }

  static async followUser(followingId, authUser) {
    if (String(authUser._id) === followingId) throw new Error("follow yourself is not allowed");

    const following = await User.getUserById(followingId);
    if (!following) throw new Error("Account not found");

    const followingObjectId = new ObjectId(followingId);
    const followerObjectId = new ObjectId(authUser._id);
    const existingFollow = await this.getCollection().findOne({
      followingId: followingObjectId,
      followerId: followerObjectId,
    });

    if (existingFollow) throw new Error("Followed already");

    const now = new Date();
    const follow = {
      followingId: followingObjectId,
      followerId: followerObjectId,
      createdAt: now,
      updatedAt: now,
    };

    const result = await this.getCollection().insertOne(follow);
    const newFollow = { _id: result.insertedId, ...follow };

    return newFollow;
  }
}
