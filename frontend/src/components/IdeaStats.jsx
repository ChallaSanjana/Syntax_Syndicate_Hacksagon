import React from "react";
import { Eye, Heart, MessageSquare, Users } from "lucide-react";

const Stat = ({ icon: Icon, label, value }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-xl font-semibold text-gray-900">{value}</p>
      </div>
      <Icon className="w-5 h-5 text-primary-600" />
    </div>
  </div>
);

const IdeaStats = ({ idea }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Stat icon={Eye} label="Views" value={idea?.views || 0} />
      <Stat icon={Heart} label="Likes" value={idea?.likes?.length || 0} />
      <Stat icon={MessageSquare} label="Comments" value={idea?.comments?.length || 0} />
      <Stat icon={Users} label="Investors" value={idea?.investments?.length || 0} />
    </div>
  );
};

export default IdeaStats;
