import express from "express";
import multer from "multer";
import User from "../models/User.js";
import { validateRequest, schemas } from "../middleware/validation.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Change password
router.post("/change-password", async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current and new password required." });
    }
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Current password is incorrect." });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update notification preferences
router.put("/notifications", async (req, res) => {
  try {
    const { enabled } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { notificationsEnabled: !!enabled },
      { new: true }
    ).select("-password -fcmToken");
    res.json({ message: "Notification preferences updated.", user });
  } catch (error) {
    console.error("Update notifications error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete account
router.delete("/delete", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: "Account deleted successfully." });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user profile
router.get("/profile/:id?", async (req, res) => {
  try {
    const userId = req.params.id || req.user._id;
    const user = await User.findById(userId).select("-password -fcmToken");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update user profile
router.put("/profile", validateRequest(schemas.updateProfile), async (req, res) => {
  try {
    const {
      name,
      bio,
      location,
      company,
      website,
      linkedinProfile,
      expertise,
      sectorsOfInterest,
      investmentRange,
      notificationsEnabled,
    } = req.body;

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (location !== undefined) updateData.location = location;
    if (company !== undefined) updateData.company = company;
    if (website !== undefined) updateData.website = website;
    if (linkedinProfile !== undefined)
      updateData.linkedinProfile = linkedinProfile;
    if (expertise !== undefined) updateData.expertise = expertise;
    if (sectorsOfInterest !== undefined) updateData.sectorsOfInterest = sectorsOfInterest;
    if (investmentRange !== undefined) updateData.investmentRange = investmentRange;
    if (notificationsEnabled !== undefined) updateData.notificationsEnabled = notificationsEnabled;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password -fcmToken");

    res.json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(400).json({
      message: "Update failed",
      error: error.message,
    });
  }
});

// Upload profile picture
router.post(
  "/profile-picture",
  upload.single("profilePicture"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "Profile picture is required" });
      }
      const mimeType = req.file.mimetype || "image/jpeg";
      const base64 = req.file.buffer.toString("base64");
      const imageUrl = `data:${mimeType};base64,${base64}`;

      req.user.profilePicture = imageUrl;
      await req.user.save();

      res.json({
        message: "Profile picture updated successfully",
        profilePicture: imageUrl,
      });
    } catch (error) {
      console.error("Upload profile picture error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Search users
router.get("/search", async (req, res) => {
  try {
    const { q, type, page = 1, limit = 20 } = req.query;
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    const skip = (parsedPage - 1) * parsedLimit;

    if (!q) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const filter = {
      $or: [
        { name: { $regex: q, $options: "i" } },
        { company: { $regex: q, $options: "i" } },
        { bio: { $regex: q, $options: "i" } },
      ],
    };

    if (type && ["innovator", "investor"].includes(type)) {
      filter.userType = type;
    }

    const users = await User.find(filter)
      .select(
        "name profilePicture company bio userType sectorsOfInterest reputationScore"
      )
      .skip(skip)
      .limit(parsedLimit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        currentPage: parsedPage,
        totalPages: Math.ceil(total / parsedLimit),
        totalItems: total,
      },
    });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
