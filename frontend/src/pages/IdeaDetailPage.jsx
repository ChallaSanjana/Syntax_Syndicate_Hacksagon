import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Heart,
  MessageSquare,
  Share2,
  Eye,
  Star,
  DollarSign,
  Users,
  Calendar,
  Tag,
  ArrowLeft,
  Send,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { api } from "../services/api";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import Modal from "../components/ui/Modal";
import toast from "react-hot-toast";

const IdeaDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");
  const [investmentAmount, setInvestmentAmount] = useState("");
  const [investmentTerms, setInvestmentTerms] = useState("");
  const [showInvestmentModal, setShowInvestmentModal] = useState(false);

  const { data: ideaData, isLoading } = useQuery(
    ["idea", id],
    () => api.ideas.getIdea(id),
    { enabled: !!id },
  );

  const idea = ideaData?.data?.idea;

  const likeMutation = useMutation(() => api.ideas.likeIdea(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(["idea", id]);
      toast.success("Idea liked!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to like idea");
    },
  });

  const commentMutation = useMutation(
    (content) => api.ideas.addComment(id, { content }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["idea", id]);
        setComment("");
        toast.success("Comment added!");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to add comment");
      },
    },
  );

  const investmentMutation = useMutation(
    (data) => api.investors.makeInvestment(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["idea", id]);
        setShowInvestmentModal(false);
        setInvestmentAmount("");
        setInvestmentTerms("");
        toast.success("Investment made successfully!");
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Failed to make investment",
        );
      },
    },
  );

  const collaborationMutation = useMutation(
    () => api.ideas.requestCollaboration(id),
    {
      onSuccess: () => {
        toast.success("Collaboration request sent!");
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message ||
            "Failed to send collaboration request",
        );
      },
    },
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStageColor = (stage) => {
    const colors = {
      idea: "bg-gray-100 text-gray-800",
      prototype: "bg-blue-100 text-blue-800",
      mvp: "bg-yellow-100 text-yellow-800",
      beta: "bg-orange-100 text-orange-800",
      launched: "bg-green-100 text-green-800",
    };
    return colors[stage] || "bg-gray-100 text-gray-800";
  };

  const handleLike = () => {
    likeMutation.mutate();
  };

  const handleComment = (event) => {
    event.preventDefault();
    if (comment.trim()) {
      commentMutation.mutate(comment.trim());
    }
  };

  const handleInvestment = (event) => {
    event.preventDefault();
    if (investmentAmount && parseFloat(investmentAmount) > 0) {
      investmentMutation.mutate({
        amount: parseFloat(investmentAmount),
        terms: investmentTerms,
      });
    }
  };

  const handleCollaboration = () => {
    collaborationMutation.mutate();
  };

  const isLiked = idea?.likes?.some((like) => like.user._id === user?._id);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Idea not found
          </h2>
          <p className="text-gray-600 mb-4">
            The idea you're looking for doesn't exist.
          </p>
          <Link to="/ideas">
            <Button>Back to Ideas</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            to="/ideas"
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Ideas
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="h-64 bg-gradient-to-br from-primary-100 to-secondary-100 relative">
                {idea.videoUrl ? (
                  <video
                    src={idea.videoUrl}
                    poster={idea.thumbnailUrl}
                    controls
                    className="w-full h-full object-cover"
                  />
                ) : idea.thumbnailUrl ? (
                  <img
                    src={idea.thumbnailUrl}
                    alt={idea.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Star className="w-10 h-10 text-primary-600" />
                      </div>
                      <p className="text-primary-600 font-medium text-lg">
                        {idea.category}
                      </p>
                    </div>
                  </div>
                )}

                <div className="absolute top-4 right-4">
                  <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-2 flex items-center">
                    <Star className="w-4 h-4 text-yellow-500 mr-2" />
                    <span className="font-medium">
                      Impact Score: {idea.impactScore}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStageColor(
                          idea.stage,
                        )}`}
                      >
                        {idea.stage}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                        {idea.category}
                      </span>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {idea.title}
                    </h1>
                    <div className="flex items-center text-sm text-gray-500 space-x-4">
                      <span className="flex items-center">
                        <Eye className="w-4 h-4 mr-1" />
                        {idea.views} views
                      </span>
                      <span className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(idea.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 mb-6">
                  <Button
                    variant={isLiked ? "primary" : "outline"}
                    onClick={handleLike}
                    loading={likeMutation.isLoading}
                  >
                    <Heart
                      className={`w-4 h-4 mr-2 ${isLiked ? "fill-current" : ""}`}
                    />
                    {idea.likes?.length || 0}
                  </Button>

                  <Button variant="outline">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>

                  {user?.userType === "investor" &&
                    idea.creator &&
                    user._id !== idea.creator._id && (
                      <Button onClick={() => setShowInvestmentModal(true)}>
                        <DollarSign className="w-4 h-4 mr-2" />
                        Invest
                      </Button>
                    )}

                  {user?.userType === "innovator" &&
                    idea.creator &&
                    user._id !== idea.creator._id && (
                      <Button
                        variant="outline"
                        onClick={handleCollaboration}
                        loading={collaborationMutation.isLoading}
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Collaborate
                      </Button>
                    )}
                </div>

                <div className="prose max-w-none">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Description
                  </h3>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                    {idea.description}
                  </p>
                </div>

                {idea.tags && idea.tags.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {idea.tags.map((tag, index) => (
                        <span
                          key={`${tag}-${index}`}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700"
                        >
                          <Tag className="w-3 h-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {idea.attachments && idea.attachments.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Attachments
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {idea.attachments.map((attachment, index) => (
                        <a
                          key={`${attachment.fileUrl}-${index}`}
                          href={attachment.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                            <Tag className="w-4 h-4 text-primary-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {attachment.fileName}
                            </p>
                            <p className="text-xs text-gray-500">
                              {attachment.fileType}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Comments ({idea.comments?.length || 0})
              </h3>

              <form onSubmit={handleComment} className="mb-6">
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
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!comment.trim()}
                      loading={commentMutation.isLoading}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Comment
                    </Button>
                  </div>
                </div>
              </form>

              <div className="space-y-4">
                {idea.comments?.map((commentItem, index) => (
                  <div key={index} className="flex space-x-3">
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
                          <span className="text-xs text-gray-500">
                            {new Date(
                              commentItem.createdAt,
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700">
                          {commentItem.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {(!idea.comments || idea.comments.length === 0) && (
                  <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No comments yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Funding Progress
              </h3>
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-lg font-bold text-gray-900">
                    {formatCurrency(idea.currentFunding)}
                  </span>
                  <span className="text-sm text-gray-500">
                    of {formatCurrency(idea.fundingGoal)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (idea.currentFunding / idea.fundingGoal) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Team</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <img
                    src={
                      idea.creator?.profilePicture ||
                      `https://ui-avatars.com/api/?name=${idea.creator?.name}&background=667eea&color=fff`
                    }
                    alt={idea.creator?.name}
                    className="w-10 h-10 rounded-full object-cover mr-3"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {idea.creator?.name}
                    </p>
                    <p className="text-xs text-gray-500">Founder</p>
                  </div>
                </div>

                {idea.collaborators?.map((collaborator, index) => (
                  <div key={index} className="flex items-center">
                    <img
                      src={
                        collaborator.user?.profilePicture ||
                        `https://ui-avatars.com/api/?name=${collaborator.user?.name}&background=667eea&color=fff`
                      }
                      alt={collaborator.user?.name}
                      className="w-10 h-10 rounded-full object-cover mr-3"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {collaborator.user?.name}
                      </p>
                      <p className="text-xs text-gray-500">Collaborator</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showInvestmentModal}
        onClose={() => setShowInvestmentModal(false)}
        title="Make an Investment"
      >
        <form onSubmit={handleInvestment} className="space-y-4">
          <Input
            label="Investment Amount"
            type="number"
            value={investmentAmount}
            onChange={(event) => setInvestmentAmount(event.target.value)}
            placeholder="Enter amount"
            icon={<DollarSign className="w-4 h-4" />}
          />
          <Input
            label="Terms (optional)"
            value={investmentTerms}
            onChange={(event) => setInvestmentTerms(event.target.value)}
            placeholder="Investment terms or message"
            icon={<Users className="w-4 h-4" />}
          />
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowInvestmentModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={investmentMutation.isLoading}>
              Confirm Investment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default IdeaDetailPage;
