import express from "express";
import multer from "multer";
import Idea from "../models/Idea.js";
import User from "../models/User.js";
import { requireRole } from "../middleware/auth.js";
import { validateRequest, schemas } from "../middleware/validation.js";
import { uploadFileToFirebase, generateImpactScore } from "../utils/helpers.js";
import { sendNotification } from "../controllers/notificationController.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});
// Update (edit) an idea (only by creator)
router.put("/:id", requireRole(["innovator"]), async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }
    if (idea.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    // Only allow updating certain fields
    const allowedFields = [
      "title",
      "description",
      "category",
      "stage",
      "fundingGoal",
      "tags",
      "status",
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        idea[field] = req.body[field];
      }
    });
    await idea.save();
    await idea.populate("creator", "name profilePicture company");
    res.json({ message: "Idea updated successfully", idea });
  } catch (error) {
    console.error("Update idea error:", error);
    res.status(500).json({ message: "Server error", details: error.message });
  }
});

// Get all published ideas with filtering and pagination
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      stage,
      search,
      sortBy = "createdAt",
    } = req.query;
    const skip = (page - 1) * limit;

    const filter = { status: "published" };

    if (category) filter.category = category;
    if (stage) filter.stage = stage;
    if (search) {
      filter.$text = { $search: search };
    }

    const sortOptions = {
      createdAt: { createdAt: -1 },
      likes: { likes: -1 },
      funding: { currentFunding: -1 },
      impact: { impactScore: -1 },
    };

    const ideas = await Idea.find(filter)
      .populate("creator", "name profilePicture company")
      .populate("likes.user", "name")
      .populate("comments.user", "name profilePicture")
      .sort(sortOptions[sortBy] || { createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));

    const total = await Idea.countDocuments(filter);

    res.json({
      ideas,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        hasNext: skip + limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Get ideas error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get single idea by ID
router.get("/:id", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id)
      .populate("creator", "name profilePicture company bio")
      .populate("collaborators.user", "name profilePicture")
      .populate("likes.user", "name")
      .populate("comments.user", "name profilePicture")
      .populate("investments.investor", "name profilePicture company");

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    // Increment view count
    idea.views += 1;
    await idea.save();

    res.json({ idea });
  } catch (error) {
    console.error("Get idea error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create new idea
router.post(
  "/",
  requireRole(["innovator"]),
  validateRequest(schemas.createIdea),
  async (req, res) => {
    try {
      const { title, description, category, stage, fundingGoal, tags } =
        req.body;

      // Generate AI impact score (dummy implementation)
      const impactScore = await generateImpactScore({
        title,
        description,
        category,
        stage,
      });

      const idea = new Idea({
        title,
        description,
        category,
        stage,
        fundingGoal,
        tags: tags || [],
        creator: req.user._id,
        impactScore,
      });

      await idea.save();
      await idea.populate("creator", "name profilePicture company");

      res.status(201).json({
        message: "Idea created successfully",
        idea,
      });
    } catch (error) {
      console.error("Create idea error:", error);
      if (error.name === "ValidationError") {
        return res
          .status(400)
          .json({ message: "Validation error", details: error.message });
      }
      if (error.code && error.code === 11000) {
        return res
          .status(400)
          .json({ message: "Duplicate key error", details: error.keyValue });
      }
      res.status(500).json({ message: "Server error", details: error.message });
    }
  }
);

// Upload files for idea
router.post("/:id/upload", upload.array("files", 5), async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    if (idea.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const uploadedFiles = [];

    for (const file of req.files) {
      try {
        const fileUrl = await uploadFileToFirebase(file, `ideas/${idea._id}`);
        uploadedFiles.push({
          fileName: file.originalname,
          fileUrl,
          fileType: file.mimetype,
        });
      } catch (uploadError) {
        console.error("File upload error:", uploadError);
      }
    }

    idea.attachments.push(...uploadedFiles);
    await idea.save();

    res.json({
      message: "Files uploaded successfully",
      files: uploadedFiles,
    });
  } catch (error) {
    console.error("Upload files error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Like/unlike idea
router.post("/:id/like", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    const existingLike = idea.likes.find(
      (like) => like.user.toString() === req.user._id.toString()
    );

    if (existingLike) {
      // Unlike
      idea.likes = idea.likes.filter(
        (like) => like.user.toString() !== req.user._id.toString()
      );
    } else {
      // Like
      idea.likes.push({ user: req.user._id });

      // Send notification to idea creator
      if (idea.creator.toString() !== req.user._id.toString()) {
        await sendNotification({
          recipient: idea.creator,
          sender: req.user._id,
          type: "idea_liked",
          title: "Your idea was liked!",
          message: `${req.user.name} liked your idea "${idea.title}"`,
          relatedItem: {
            itemType: "idea",
            itemId: idea._id,
          },
          actionUrl: `/ideas/${idea._id}`,
        });
      }
    }

    await idea.save();

    res.json({
      message: existingLike ? "Idea unliked" : "Idea liked",
      likesCount: idea.likes.length,
    });
  } catch (error) {
    console.error("Like idea error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add comment to idea
router.post(
  "/:id/comments",
  validateRequest(schemas.addComment),
  async (req, res) => {
    try {
      const { content } = req.body;
      const idea = await Idea.findById(req.params.id);

      if (!idea) {
        return res.status(404).json({ message: "Idea not found" });
      }

      const comment = {
        user: req.user._id,
        content,
        createdAt: new Date(),
      };

      idea.comments.push(comment);
      await idea.save();

      await idea.populate("comments.user", "name profilePicture");

      // Send notification to idea creator
      if (idea.creator.toString() !== req.user._id.toString()) {
        await sendNotification({
          recipient: idea.creator,
          sender: req.user._id,
          type: "idea_commented",
          title: "New comment on your idea",
          message: `${req.user.name} commented on your idea "${idea.title}"`,
          relatedItem: {
            itemType: "idea",
            itemId: idea._id,
          },
          actionUrl: `/ideas/${idea._id}`,
        });
      }

      res.status(201).json({
        message: "Comment added successfully",
        comment: idea.comments[idea.comments.length - 1],
      });
    } catch (error) {
      console.error("Add comment error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Get comments for an idea
router.get("/:id/comments", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id).populate(
      "comments.user",
      "name profilePicture"
    );

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    const comments = [...(idea.comments || [])].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json({ comments, count: comments.length });
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete own comment from an idea
router.delete("/:id/comments/:commentId", async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const idea = await Idea.findById(id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    const comment = idea.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const isCommentOwner = comment.user.toString() === req.user._id.toString();
    const isIdeaCreator = idea.creator.toString() === req.user._id.toString();

    if (!isCommentOwner && !isIdeaCreator) {
      return res.status(403).json({ message: "Not authorized to delete this comment" });
    }

    comment.deleteOne();
    await idea.save();

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Delete comment error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add a milestone to an idea
router.post(
  "/:id/milestones",
  validateRequest(schemas.addMilestone),
  async (req, res) => {
    try {
      const idea = await Idea.findById(req.params.id);

      if (!idea) {
        return res.status(404).json({ message: "Idea not found" });
      }

      if (idea.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Not authorized" });
      }

      idea.milestones.push({
        title: req.body.title,
        description: req.body.description || "",
        targetAmount: req.body.targetAmount,
      });

      await idea.save();

      res.status(201).json({
        message: "Milestone added successfully",
        milestone: idea.milestones[idea.milestones.length - 1],
      });
    } catch (error) {
      console.error("Add milestone error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Update a milestone on an idea
router.put(
  "/:id/milestones/:milestoneId",
  validateRequest(schemas.updateMilestone),
  async (req, res) => {
    try {
      const { id, milestoneId } = req.params;
      const idea = await Idea.findById(id);

      if (!idea) {
        return res.status(404).json({ message: "Idea not found" });
      }

      if (idea.creator.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const milestone = idea.milestones.id(milestoneId);
      if (!milestone) {
        return res.status(404).json({ message: "Milestone not found" });
      }

      if (req.body.title !== undefined) milestone.title = req.body.title;
      if (req.body.description !== undefined)
        milestone.description = req.body.description;
      if (req.body.targetAmount !== undefined)
        milestone.targetAmount = req.body.targetAmount;

      if (req.body.achieved !== undefined) {
        milestone.achieved = req.body.achieved;
        milestone.achievedAt = req.body.achieved ? new Date() : null;
      }

      await idea.save();

      res.json({ message: "Milestone updated successfully", milestone });
    } catch (error) {
      console.error("Update milestone error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Delete a milestone from an idea
router.delete("/:id/milestones/:milestoneId", async (req, res) => {
  try {
    const { id, milestoneId } = req.params;
    const idea = await Idea.findById(id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    if (idea.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const milestone = idea.milestones.id(milestoneId);
    if (!milestone) {
      return res.status(404).json({ message: "Milestone not found" });
    }

    milestone.deleteOne();
    await idea.save();

    res.json({ message: "Milestone deleted successfully" });
  } catch (error) {
    console.error("Delete milestone error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get milestone progress summary for an idea
router.get("/:id/milestones", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id).select(
      "milestones currentFunding fundingGoal"
    );

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    const milestones = idea.milestones || [];
    const completed = milestones.filter((m) => m.achieved).length;
    const progress = milestones.length
      ? Math.round((completed / milestones.length) * 100)
      : 0;

    res.json({
      milestones,
      summary: {
        total: milestones.length,
        completed,
        progress,
        fundingProgress: Math.min(
          100,
          Math.round((idea.currentFunding / Math.max(idea.fundingGoal, 1)) * 100)
        ),
      },
    });
  } catch (error) {
    console.error("Get milestones error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Request to join as collaborator
router.post("/:id/collaborate", async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({ message: "Idea not found" });
    }

    if (idea.creator.toString() === req.user._id.toString()) {
      return res
        .status(400)
        .json({ message: "You cannot collaborate on your own idea" });
    }

    const existingCollaborator = idea.collaborators.find(
      (collab) => collab.user.toString() === req.user._id.toString()
    );

    if (existingCollaborator) {
      return res
        .status(400)
        .json({ message: "You are already a collaborator" });
    }

    // Send collaboration request notification
    await sendNotification({
      recipient: idea.creator,
      sender: req.user._id,
      type: "collaboration_request",
      title: "Collaboration Request",
      message: `${req.user.name} wants to collaborate on "${idea.title}"`,
      relatedItem: {
        itemType: "idea",
        itemId: idea._id,
      },
      actionUrl: `/ideas/${idea._id}`,
    });

    res.json({ message: "Collaboration request sent successfully" });
  } catch (error) {
    console.error("Collaborate request error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
