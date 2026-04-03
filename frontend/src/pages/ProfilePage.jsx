import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { Camera, Edit, Building, MapPin, Globe, Linkedin } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    bio: "",
    location: "",
    company: "",
    website: "",
    linkedinProfile: "",
  });

  const profileId = id || user?._id;
  const isOwnProfile = !id || id === user?._id;

  const { data: profileResponse, isLoading } = useQuery(
    ["profile", profileId],
    () => api.users.getProfile(profileId),
    { enabled: !!profileId }
  );

  const profile = profileResponse?.data?.user;

  const updateProfileMutation = useMutation(
    (data) => api.users.updateProfile(data),
    {
      onSuccess: (response) => {
        queryClient.invalidateQueries(["profile", profileId]);
        updateUser(response.data.user);
        setIsEditing(false);
        toast.success("Profile updated successfully");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update profile");
      },
    }
  );

  const uploadPictureMutation = useMutation(
    (file) => api.users.uploadProfilePicture(file),
    {
      onSuccess: (response) => {
        queryClient.invalidateQueries(["profile", profileId]);
        updateUser({ profilePicture: response.data.profilePicture });
        toast.success("Profile picture updated");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to upload picture");
      },
    }
  );

  const handleEditProfile = () => {
    setProfileData({
      name: profile?.name || "",
      bio: profile?.bio || "",
      location: profile?.location || "",
      company: profile?.company || "",
      website: profile?.website || "",
      linkedinProfile: profile?.linkedinProfile || "",
    });
    setIsEditing(true);
  };

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(profileData);
  };

  const handleProfilePictureChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadPictureMutation.mutate(file);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Profile not found
          </h2>
          <p className="text-gray-600">
            The profile you are looking for does not exist.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-8 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
            <div className="relative">
              <img
                src={
                  profile.profilePicture ||
                  `https://ui-avatars.com/api/?name=${profile.name}&background=667eea&color=fff&size=120`
                }
                alt={profile.name}
                className="w-24 h-24 rounded-full object-cover"
              />
              {isOwnProfile && (
                <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors">
                  <Camera className="w-4 h-4 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-1">
                    {profile.name}
                  </h1>
                  <div className="flex items-center text-sm text-gray-600 dark:text-slate-400 space-x-4 mb-2">
                    <span className="capitalize font-medium text-primary-600">
                      {profile.userType}
                    </span>
                    {profile.company && (
                      <span className="flex items-center">
                        <Building className="w-4 h-4 mr-1" />
                        {profile.company}
                      </span>
                    )}
                    {profile.location && (
                      <span className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {profile.location}
                      </span>
                    )}
                  </div>
                  {profile.bio && (
                    <p className="text-gray-600 dark:text-slate-300 max-w-2xl">
                      {profile.bio}
                    </p>
                  )}
                </div>

                {isOwnProfile && (
                  <Button
                    variant="outline"
                    onClick={handleEditProfile}
                    className="mt-4 sm:mt-0"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
              </div>

              <div className="flex items-center space-x-4 mt-4">
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-sm text-gray-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400"
                  >
                    <Globe className="w-4 h-4 mr-1" />
                    Website
                  </a>
                )}
                {profile.linkedinProfile && (
                  <a
                    href={profile.linkedinProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-sm text-gray-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400"
                  >
                    <Linkedin className="w-4 h-4 mr-1" />
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 p-8 mt-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-6">
              Update Profile
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Full name"
                value={profileData.name}
                onChange={(event) =>
                  setProfileData((prev) => ({
                    ...prev,
                    name: event.target.value,
                  }))
                }
              />
              <Input
                label="Company"
                value={profileData.company}
                onChange={(event) =>
                  setProfileData((prev) => ({
                    ...prev,
                    company: event.target.value,
                  }))
                }
              />
              <Input
                label="Location"
                value={profileData.location}
                onChange={(event) =>
                  setProfileData((prev) => ({
                    ...prev,
                    location: event.target.value,
                  }))
                }
              />
              <Input
                label="Website"
                value={profileData.website}
                onChange={(event) =>
                  setProfileData((prev) => ({
                    ...prev,
                    website: event.target.value,
                  }))
                }
              />
              <Input
                label="LinkedIn"
                value={profileData.linkedinProfile}
                onChange={(event) =>
                  setProfileData((prev) => ({
                    ...prev,
                    linkedinProfile: event.target.value,
                  }))
                }
              />
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Bio
              </label>
              <textarea
                rows={4}
                value={profileData.bio}
                onChange={(event) =>
                  setProfileData((prev) => ({
                    ...prev,
                    bio: event.target.value,
                  }))
                }
                className="w-full px-3 py-2 border rounded-lg shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-200 bg-white dark:bg-slate-800/70 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-400 border-gray-300 dark:border-slate-600"
              />
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button onClick={handleSaveProfile}>Save Changes</Button>
              <Button
                variant="secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
