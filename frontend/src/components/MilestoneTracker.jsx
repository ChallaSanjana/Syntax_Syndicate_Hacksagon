import React from "react";
import { CheckCircle2, Circle } from "lucide-react";

const MilestoneTracker = ({ milestones = [], summary, onToggleMilestone, isOwner = false }) => {
  const completed = summary?.completed ?? milestones.filter((m) => m.achieved).length;
  const total = summary?.total ?? milestones.length;
  const progress = summary?.progress ?? (total ? Math.round((completed / total) * 100) : 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Milestones</h3>

      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>
            {completed} of {total} completed
          </span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className="bg-green-600 h-2 rounded-full" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="space-y-3">
        {milestones.map((milestone) => (
          <div
            key={milestone._id || milestone.title}
            className="flex items-start justify-between border border-gray-100 rounded-lg p-3"
          >
            <div>
              <p className="font-medium text-gray-900">{milestone.title}</p>
              {milestone.description && (
                <p className="text-sm text-gray-600">{milestone.description}</p>
              )}
              {typeof milestone.targetAmount === "number" && (
                <p className="text-xs text-gray-500 mt-1">Target: ${milestone.targetAmount}</p>
              )}
            </div>

            <button
              type="button"
              disabled={!isOwner}
              onClick={() => isOwner && onToggleMilestone?.(milestone)}
              className={isOwner ? "text-green-600" : "text-gray-400 cursor-not-allowed"}
              title={isOwner ? "Toggle milestone status" : "Only creator can update milestones"}
            >
              {milestone.achieved ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
            </button>
          </div>
        ))}

        {milestones.length === 0 && <p className="text-sm text-gray-500">No milestones added yet.</p>}
      </div>
    </div>
  );
};

export default MilestoneTracker;
