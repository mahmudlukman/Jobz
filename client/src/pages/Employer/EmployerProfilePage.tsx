import { useEffect, useState } from "react";
import { Building2, Mail, Edit3 } from "lucide-react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import DashboardLayout from "../../components/Layout/DashboardLayout";
import EditProfileDetails from "./EditProfileDetails";
import { useUpdateUserProfileMutation } from "../../redux/features/user/userApi";
// import { userLoggedIn } from "../../redux/features/auth/authSlice";
import type { RootState, ServerError, User } from "../../@types";

interface ProfileData {
  name: string;
  email: string;
  avatar: string;
  companyName: string;
  companyDescription: string;
  companyLogo: string;
}

interface UploadingState {
  avatar: boolean;
  logo: boolean;
}

const toProfileData = (user: User | null): ProfileData => ({
  name: user?.name ?? "",
  email: user?.email ?? "",
  avatar: user?.avatar?.url ?? "",
  companyName: user?.companyName ?? "",
  companyDescription: user?.companyDescription ?? "",
  companyLogo: user?.companyLogo?.url ?? "",
});

const EmployerProfilePage = () => {
  // const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [updateProfile, { isLoading: saving }] = useUpdateUserProfileMutation();

  const [profileData, setProfileData] = useState<ProfileData>(() =>
    toProfileData(user),
  );
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<ProfileData>({ ...profileData });
  const [uploading, setUploading] = useState<UploadingState>({
    avatar: false,
    logo: false,
  });

  // Sync if user changes in Redux (e.g. after rehydration)
  useEffect(() => {
    if (user) {
      const updated = toProfileData(user);
      setProfileData(updated);
      setFormData(updated);
    }
  }, [user]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (file: File, type: "avatar" | "logo") => {
    setUploading((prev) => ({ ...prev, [type]: true }));
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });

      const field = type === "avatar" ? "avatar" : "companyLogo";
      handleInputChange(field, base64);
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: string,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Optimistic preview
    const type = field === "avatar" ? "avatar" : "logo";
    handleInputChange(field as keyof ProfileData, URL.createObjectURL(file));
    handleImageUpload(file, type);
  };

  const handleSave = async () => {
    try {
      await updateProfile({ data: formData }).unwrap();
      toast.success("Profile updated successfully!");
      setProfileData({ ...formData });
      // Sync updated user back into Redux so the rest of the app reflects changes
      // dispatch(userLoggedIn({ user: result.user, accessToken: undefined }));
      setEditMode(false);
    } catch (err: unknown) {
      const serverError = err as ServerError;
      const errorMessage =
        serverError.data?.message || serverError.message || "Activation failed";
      toast.error(errorMessage);
    }
  };

  const handleCancel = () => {
    setFormData({ ...profileData });
    setEditMode(false);
  };

  if (editMode) {
    return (
      <EditProfileDetails
        formData={formData}
        handleImageChange={handleImageChange}
        handleInputChange={handleInputChange}
        handleSave={handleSave}
        handleCancel={handleCancel}
        saving={saving}
        uploading={uploading}
      />
    );
  }

  return (
    <DashboardLayout activeMenu="company-profile">
      {user && (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-6 flex justify-between items-center">
                <h1 className="text-xl font-medium text-white">
                  Employer Profile
                </h1>
                <button
                  onClick={() => setEditMode(true)}
                  className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
              </div>

              {/* Profile Content */}
              <div className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Personal Information */}
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                      Personal Information
                    </h2>
                    <div className="flex items-center space-x-4">
                      {profileData.avatar ? (
                        <img
                          src={profileData.avatar}
                          alt="Avatar"
                          className="w-20 h-20 rounded-full object-cover border-4 border-blue-50"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center border-4 border-blue-50">
                          <span className="text-blue-600 font-semibold text-xl">
                            {profileData.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          {profileData.name}
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <Mail className="w-4 h-4 mr-2" />
                          <span>{profileData.email}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Company Information */}
                  <div className="space-y-6">
                    <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
                      Company Information
                    </h2>
                    <div className="flex items-center space-x-4">
                      {profileData.companyLogo ? (
                        <img
                          src={profileData.companyLogo}
                          alt="Company Logo"
                          className="w-20 h-20 rounded-lg object-cover border-4 border-blue-50"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-lg bg-blue-100 flex items-center justify-center border-4 border-blue-50">
                          <Building2 className="w-8 h-8 text-blue-400" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          {profileData.companyName || "No company name set"}
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <Building2 className="w-4 h-4 mr-2" />
                          <span>Company</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Company Description */}
                <div className="mt-8">
                  <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2 mb-6">
                    About Company
                  </h2>
                  <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-6 rounded-lg">
                    {profileData.companyDescription ||
                      "No description added yet."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default EmployerProfilePage;
