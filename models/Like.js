import Post from "./Post.js";

export default class Like {
  static async likePost(postId, authUser) {
    const post = await Post.likePost(postId, authUser);

    return post;
  }
}
