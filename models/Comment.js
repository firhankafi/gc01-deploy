import Post from "./Post.js";

export default class Comment {
  static async commentPost(postId, content, authUser) {
    const post = await Post.commentPost(postId, content, authUser);

    return post;
  }
}
