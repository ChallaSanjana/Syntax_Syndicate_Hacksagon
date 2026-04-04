import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import {
  Upload,
  X,
  FileText,
  Image,
  Video,
  Plus,
  Lightbulb,
  Target,
  DollarSign,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import toast from "react-hot-toast";

const CreateIdeaPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [tags, setTags] = useState([]);
  const [currentTag, setCurrentTag] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const categories = [
    "technology",
    "healthcare",
    "finance",
    "education",
    "environment",
    "social",
    "consumer",
    "enterprise",
  ];

  const stages = ["idea", "prototype", "mvp", "beta", "launched"];

  const addTag = () => {
    const trimmed = currentTag.trim();
    if (!trimmed) return;
    if (tags.includes(trimmed)) return;
    if (tags.length >= 10) {
      toast.error("You can add up to 10 tags");
      return;
    }
    setTags((prev) => [...prev, trimmed]);
    setCurrentTag("");
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  };

  const handleFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    const nextFiles = incoming.slice(0, 5 - files.length);
    setFiles((prev) => [...prev, ...nextFiles]);
  };

  const onFileChange = (event) => {
    handleFiles(event.target.files);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    handleFiles(event.dataTransfer.files);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const getFileIcon = (file) => {
    if (file.type.startsWith("image/")) return <Image className="w-5 h-5" />;
    if (file.type.startsWith("video/")) return <Video className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const onSubmit = async (data) => {
    if (user?.userType !== "innovator") {
      toast.error("Only innovators can create ideas.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.ideas.createIdea({
        ...data,
        tags,
        fundingGoal: Number(data.fundingGoal),
      });

      const ideaId = response.data.idea?._id;

      if (ideaId && files.length > 0) {
        await api.ideas.uploadFiles(ideaId, files);
      }

      toast.success("Idea created successfully!");
      navigate(ideaId ? `/ideas/${ideaId}` : "/ideas");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create idea");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (user.userType !== "innovator") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Innovators only
          </h2>
          <p className="text-gray-600 mb-6">
            You need an innovator account to submit new ideas.
          </p>
          <Button onClick={() => navigate("/ideas")}>Back to Ideas</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-8"
        >
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
              <Lightbulb className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Submit New Idea
              </h1>
              <p className="text-gray-600">
                Share your innovation with investors and collaborators
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Idea Title"
              placeholder="Enter a clear, concise title"
              icon={<Lightbulb className="w-4 h-4" />}
              error={errors.title?.message}
              {...register("title", {
                required: "Title is required",
                minLength: { value: 5, message: "Minimum 5 characters" },
                maxLength: { value: 200, message: "Maximum 200 characters" },
              })}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                className="w-full min-h-[140px] rounded-lg border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Describe the problem, solution, and impact"
                {...register("description", {
                  required: "Description is required",
                  minLength: { value: 20, message: "Minimum 20 characters" },
                  maxLength: {
                    value: 2000,
                    message: "Maximum 2000 characters",
                  },
                })}
              />
              {errors.description && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  defaultValue=""
                  {...register("category", {
                    required: "Category is required",
                  })}
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.category.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stage
                </label>
                <select
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  defaultValue=""
                  {...register("stage", { required: "Stage is required" })}
                >
                  <option value="" disabled>
                    Select stage
                  </option>
                  {stages.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
                {errors.stage && (
                  <p className="text-sm text-red-600 mt-1">
                    {errors.stage.message}
                  </p>
                )}
              </div>
            </div>

            <Input
              label="Funding Goal"
              placeholder="100000"
              type="number"
              icon={<DollarSign className="w-4 h-4" />}
              error={errors.fundingGoal?.message}
              {...register("fundingGoal", {
                required: "Funding goal is required",
                min: { value: 1000, message: "Minimum funding is 1000" },
              })}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Add a tag"
                  value={currentTag}
                  onChange={(event) => setCurrentTag(event.target.value)}
                  icon={<Target className="w-4 h-4" />}
                />
                <Button type="button" variant="outline" onClick={addTag}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments (optional)
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                  dragActive
                    ? "border-primary-400 bg-primary-50"
                    : "border-gray-200"
                }`}
                onDragEnter={() => setDragActive(true)}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={() => setDragActive(false)}
                onDrop={onDrop}
              >
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  Drag and drop files here, or click to upload
                </p>
                <input
                  type="file"
                  multiple
                  className="hidden"
                  id="idea-files"
                  onChange={onFileChange}
                />
                <label htmlFor="idea-files" className="inline-block mt-3">
                  <Button type="button" variant="outline">
                    Select Files
                  </Button>
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  Up to 5 files. Max 10MB each.
                </p>
              </div>

              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {files.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-4 py-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-primary-600">
                          {getFileIcon(file)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end">
              <Button type="submit" loading={isSubmitting}>
                {isSubmitting ? "Submitting" : "Submit Idea"}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateIdeaPage;
