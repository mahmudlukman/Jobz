import { useEffect, useState } from "react";
import { Save, X, Trash2 } from "lucide-react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import Navbar from "../../components/Layout/Navbar";
import { useUpdateUserProfileMutation } from "../../redux/features/user/userApi";
import type { RootState, ServerError, User } from "../../@types";

interface ProfileData {
  name: string;
  email: string;
  avatar: string;
  resume: string;
}

interface UploadingState {
  avatar: boolean;
  resume: boolean;
}

const toProfileData = (user: User | null): ProfileData => ({
  name: user?.name ?? "",
  email: user?.email ?? "",
  avatar: user?.avatar?.url ?? "",
  resume: user?.resume?.url ?? "",
});

const UserProfile = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [updateProfile, { isLoading: saving }] = useUpdateUserProfileMutation();

  const [profileData, setProfileData] = useState<ProfileData>(() =>
    toProfileData(user),
  );
  const [formData, setFormData] = useState<ProfileData>({ ...profileData });
  const [uploading, setUploading] = useState<UploadingState>({
    avatar: false,
    resume: false,
  });

  useEffect(() => {
    if (user) {
      const updated = toProfileData(user);
      setProfileData(updated);
      setFormData(updated);
    }
  }, [user]);

  const handleInputChange = (field: keyof ProfileData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "resume",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading((prev) => ({ ...prev, [type]: true }));
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      handleInputChange(type, base64);
    } catch {
      toast.error("File read failed");
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  const handleSave = async () => {
    try {
      await updateProfile({ data: formData }).unwrap();
      toast.success("Profile updated successfully!");
      setProfileData({ ...formData });
      // dispatch(userLoggedIn({ user: result.user }));
    } catch (err: unknown) {
      const serverError = err as ServerError;
      const errorMessage =
        serverError.data?.message || serverError.message || "Activation failed";
      toast.error(errorMessage);
    }
  };

  const handleDeleteResume = async () => {
    try {
      await updateProfile({
        data: { ...formData, resume: "" },
      }).unwrap();
      toast.success("Resume deleted successfully!");
      setProfileData((prev) => ({ ...prev, resume: "" }));
      setFormData((prev) => ({ ...prev, resume: "" }));
      // dispatch(userLoggedIn({ user: result.user }));
    } catch (err: unknown) {
      const serverError = err as ServerError;
      const errorMessage =
        serverError.data?.message ||
        serverError.message ||
        "Failed to delete resume";
      toast.error(errorMessage);
    }
  };

  const handleCancel = () => setFormData({ ...profileData });

  return (
    <div className="bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar />

      <div className="min-h-screen bg-gray-50 py-8 px-4 mt-16 lg:m-20">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6">
              <h1 className="text-xl font-medium text-white">Profile</h1>
            </div>

            <div className="p-8">
              <div className="space-y-6">
                {/* Avatar */}
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    {formData.avatar ? (
                      <img
                        src={formData.avatar}
                        alt="Avatar"
                        className="w-20 h-20 rounded-full object-cover border-4 border-gray-200"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-blue-100 border-4 border-gray-200 flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-xl">
                          {formData.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    {uploading.avatar && (
                      <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                  <label className="block">
                    <span className="sr-only">Choose avatar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "avatar")}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                    />
                  </label>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Enter your full name"
                  />
                </div>

                {/* Email (read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                  />
                </div>

                {/* Resume */}
                {formData.resume ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resume
                    </label>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-gray-600">
                        Link:{" "}
                        <Link
                          to={formData.resume}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-500 underline cursor-pointer"
                        >
                          {formData.resume.startsWith("data:")
                            ? "New file selected (not saved yet)"
                            : formData.resume}
                        </Link>
                      </p>
                      <button
                        onClick={handleDeleteResume}
                        className="cursor-pointer"
                      >
                        <Trash2 className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resume
                    </label>
                    <div className="relative">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => handleFileChange(e, "resume")}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                      />
                      {uploading.resume && (
                        <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-lg">
                          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-4 mt-8 pt-6 border-t">
                <Link
                  to="/find-jobs"
                  onClick={handleCancel}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </Link>
                <button
                  onClick={handleSave}
                  disabled={saving || uploading.avatar || uploading.resume}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
