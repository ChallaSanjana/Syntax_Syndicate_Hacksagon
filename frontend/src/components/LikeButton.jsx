import React from "react";
import { Heart } from "lucide-react";
import Button from "./ui/Button";

const LikeButton = ({ isLiked, likesCount, onLike, loading = false }) => {
  return (
    <Button variant={isLiked ? "primary" : "outline"} onClick={onLike} loading={loading}>
      <Heart className={`w-4 h-4 mr-2 ${isLiked ? "fill-current" : ""}`} />
      {likesCount || 0}
    </Button>
  );
};

export default LikeButton;
