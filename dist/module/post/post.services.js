"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const error_response_1 = require("../../utils/Response/error.response");
const post_model_1 = require("../../Database/models/post.model");
const comment_model_1 = require("../../Database/models/comment.model");
const cloud_multer_1 = require("../../utils/multer/cloud.multer");
const notification_event_1 = require("../../utils/events/notification.event");
const success_response_1 = require("../../utils/Response/success.response");
class postService {
    constructor() { }
    // داخل class postService:
    createPost = async (req, res) => {
        const { content } = req.body;
        const files = req.files;
        if (!content && !files?.length) {
            throw new error_response_1.BadRequestException("post must have content or attachments");
        }
        let uploadedAttachments = [];
        if (files?.length) {
            const uploadResults = await Promise.all(files.map((file) => (0, cloud_multer_1.uploadBufferToCloudinary)(file.buffer, "posts")));
            uploadedAttachments = uploadResults.map((result) => result.secure_url);
        }
        const post = await post_model_1.PostModel.create({
            ...(typeof content === "string" && content ? { content } : {}),
            ...(uploadedAttachments.length ? { attachments: uploadedAttachments } : {}),
            createdBy: req.user._id,
        });
        return (0, success_response_1.createSuccessResponse)({ res, status: 201, message: "post created successfully", data: { post } });
    };
    //post
    //       createPost=async(req:Request,res:Response):Promise<Response>=>{
    //       const {content}:ICreatePostDTO=req.body
    //       const attachments=req.files as Express.Multer.File[] | undefined
    //       if(!content &&! attachments?.length) throw new BadRequestException("post must have content or attachments")
    //        const post = await PostModel.create({
    //   ...(typeof content === "string" && content ? { content } : {}),
    //   ...(attachments?.length
    //     ? {
    //         attachments: attachments.map(
    //           (file) => `uploads/posts/${file.filename}`
    //         ),
    //       }
    //     : {}),
    //   createdBy: req.user!._id,
    // });
    //       return res.status(201).json({message:"post created successfully",data:{post}})
    //       }
    toggleLikePost = async (req, res) => {
        const { postId } = req.params;
        const userId = req.user._id;
        const post = await post_model_1.PostModel.findOne({ _id: postId, freezedAt: { $exists: false } });
        if (!post)
            throw new error_response_1.NotFoundException("post not found");
        const alreadyLike = post.likes?.some((id) => id.equals(userId));
        const updated = await post_model_1.PostModel.findByIdAndUpdate(postId, alreadyLike ? { $pull: { likes: userId } } : { $addToSet: { likes: userId } }, { returnDocument: "after" });
        //emit
        if (!alreadyLike) {
            notification_event_1.notificationEvent.emit("postLike", {
                to: post.createdBy,
                sender: req.user,
                postId: post._id,
            });
        }
        return (0, success_response_1.successResponse)({ res, status: 200, message: alreadyLike ? "post unlike" : "post liked", data: { updated } });
    };
    updatePost = async (req, res) => {
        const { postId } = req.params;
        const { content } = req.body;
        const post = await post_model_1.PostModel.findOneAndUpdate({ _id: postId, createdBy: req.user._id }, { content, $inc: { _v: 1 } }, { new: true });
        if (!post)
            throw new error_response_1.ForbiddenException("post not found or you are not the author");
        return (0, success_response_1.successResponse)({ res, status: 200, message: "post updated successfully", data: { post } });
    };
    deletePost = async (req, res) => {
        const { postId } = req.params;
        const post = await post_model_1.PostModel.findOneAndDelete({ _id: postId, createdBy: req.user._id });
        if (!post)
            throw new error_response_1.ForbiddenException("post not found or you are not the author");
        //comment ---? remove related comments
        return (0, success_response_1.successResponse)({ res, status: 200, message: "post deleted successfully" });
    };
    getSpecificPost = async (req, res) => {
        const { postId } = req.params;
        const post = await post_model_1.PostModel.findOne({ _id: postId, freezedAt: { $exists: false }, }).populate("createdBy", "firstName lastName email -_id").lean();
        if (!post)
            throw new error_response_1.NotFoundException("post not found");
        //comments related with this post
        return (0, success_response_1.successResponse)({ res, status: 200, message: "Done", data: { post } });
    };
    getAllPosts = async (req, res) => {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.max(Number(req.query.limit) || 10, 1);
        const skip = (page - 1) * limit;
        const filter = { freezedAt: { $exists: false } };
        const [posts, totalPosts] = await Promise.all([
            post_model_1.PostModel.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("createdBy", "firstName lastName email -_id")
                .lean(),
            post_model_1.PostModel.countDocuments(filter),
        ]);
        if (!posts.length) {
            throw new error_response_1.NotFoundException("posts not found");
        }
        return (0, success_response_1.successResponse)({ res, status: 200, message: "Done", data: {
                posts,
                pagination: {
                    totalPosts,
                    currentPage: page,
                    totalPages: Math.ceil(totalPosts / limit),
                    limit,
                },
            }, });
    };
    //comments ---> create comments
    createComments = async (req, res) => {
        const { postId } = req.params;
        const { content, parentId } = req.body;
        const post = await post_model_1.PostModel.findOne({ _id: postId, freezedAt: { $exists: false }, });
        if (!post)
            throw new error_response_1.NotFoundException("post not found");
        let parentAuthor;
        if (parentId) {
            const parent = await comment_model_1.CommentModel.findOne({ _id: parentId, postId });
            if (!parent)
                throw new error_response_1.NotFoundException("parent comment not exists");
            parentAuthor = parent.createdBy;
        }
        const comment = await comment_model_1.CommentModel.create({ postId, ...(parentId && { parentId }), content, createdBy: req.user._id });
        if (parentAuthor) {
            notification_event_1.notificationEvent.emit("commentReply", {
                to: parentAuthor,
                sender: req.user,
                postId: post._id,
                commentId: comment._id,
                content,
            });
        }
        else {
            notification_event_1.notificationEvent.emit("posComment", {
                to: post.createdBy,
                sender: req.user,
                postId: post._id,
                commentId: comment._id,
                content,
            });
        }
        return (0, success_response_1.createSuccessResponse)({ res, status: 201, message: "comments created successfully", data: { comment } });
    };
    updateComment = async (req, res) => {
        const { commentId } = req.params;
        const { content } = req.body;
        const comment = await comment_model_1.CommentModel.findOneAndUpdate({ _id: commentId, createdBy: req.user._id }, { content }, { new: true });
        if (!comment)
            throw new error_response_1.ForbiddenException("comment not found or you are not the author");
        return (0, success_response_1.successResponse)({ res, status: 200, message: "comments updated successfully", data: { comment } });
    };
    deleteComment = async (req, res) => {
        const { commentId } = req.params;
        const userId = req.user._id;
        const comment = await comment_model_1.CommentModel.findById(commentId);
        if (!comment)
            throw new error_response_1.NotFoundException("comment not found");
        const post = await post_model_1.PostModel.findById(comment.postId);
        const isCommentAuthor = comment.createdBy.equals(userId);
        const isPostOwner = post?.createdBy.equals(userId);
        if (!isCommentAuthor && !isPostOwner)
            throw new error_response_1.ForbiddenException("not authorized to delete the comment");
        await Promise.all([
            comment_model_1.CommentModel.deleteOne({ _id: commentId }),
            comment_model_1.CommentModel.deleteMany({ parentId: commentId }),
        ]);
        return (0, success_response_1.successResponse)({ res, status: 200, message: "comments deleted successfully" });
    };
}
exports.default = new postService();
//DTO Data tranfer object
//Toggle Like --> Like -->Reacts
//friends[]-->usermodel
//Blockeduser []-->usermodel
