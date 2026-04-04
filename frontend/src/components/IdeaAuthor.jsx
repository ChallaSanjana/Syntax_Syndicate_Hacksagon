import React from "react";
import { Link } from "react-router-dom";
import Button from "./ui/Button";

const IdeaAuthor = ({ creator }) => {
  if (!creator) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Creator</h3>
        <p className="text-sm text-gray-500">Creator information not available.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Creator</h3>
      <div className="flex items-center mb-4">
        <img
          src={
            creator.profilePicture ||
            `https://ui-avatars.com/api/?name=${creator.name}&background=667eea&color=fff`
          }
          alt={creator.name}
          className="w-12 h-12 rounded-full object-cover mr-3"
        />
        <div>
          <h4 className="font-medium text-gray-900">{creator.name}</h4>
          {creator.company && <p className="text-sm text-gray-600">{creator.company}</p>}
        </div>
      </div>

      {creator.bio && <p className="text-sm text-gray-600 mb-4">{creator.bio}</p>}

      <Link to={`/profile/${creator._id}`}>
        <Button variant="outline" className="w-full">
          View Profile
        </Button>
      </Link>
    </div>
  );
};

export default IdeaAuthor;
