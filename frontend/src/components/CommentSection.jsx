import React, { useState } from "react";
import { MessageSquare, Send, Trash2 } from "lucide-react";
import Button from "./ui/Button";
import Input from "./ui/Input";

const CommentSection = ({
  comments = [],
  user,
  onAddComment,
  onDeleteComment,
  adding = false,
  deletingCommentId = "",
  canDelete,
}) => {
  const [comment, setComment] = useState("");

  const submitComment = (event) => {
    event.preventDefault();
    const value = comment.trim();
    if (!value) return;
    onAddComment(value);
    setComment("");
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Comments ({comments.length})
      </h3>

      <form onSubmit={submitComment} className="mb-6">
        <div className="flex space-x-3">
          <img
            src={
              user?.profilePicture ||
              `https://ui-avatars.com/api/?name=${user?.name}&background=667eea&color=fff`
            }
            alt={user?.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1">
            <Input
              placeholder="Add a comment..."
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              className="mb-2"
            />
            <Button type="submit" size="sm" disabled={!comment.trim()} loading={adding}>
              <Send className="w-4 h-4 mr-2" />
              Comment
            </Button>
          </div>
        </div>
      </form>

      <div className="space-y-4">
        {comments.map((commentItem) => {
          const allowDelete = canDelete?.(commentItem);
          return (
            <div key={commentItem._id || commentItem.createdAt} className="flex space-x-3">
              <img
                src={
                  commentItem.user?.profilePicture ||
                  `https://ui-avatars.com/api/?name=${commentItem.user?.name}&background=667eea&color=fff`
                }
                alt={commentItem.user?.name}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="flex-1">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {commentItem.user?.name}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        {new Date(commentItem.createdAt).toLocaleDateString()}
                      </span>
                      {allowDelete && (
                        <button
                          type="button"
                          className="text-gray-500 hover:text-red-600 transition-colors"
                          onClick={() => onDeleteComment(commentItem._id)}
                          disabled={deletingCommentId === commentItem._id}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">{commentItem.content}</p>
                </div>
              </div>
            </div>
          );
        })}

        {comments.length === 0 && (
          <div className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No comments yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
