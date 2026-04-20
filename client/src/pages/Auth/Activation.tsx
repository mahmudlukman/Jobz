import { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Clock, Loader } from "lucide-react";
import { useActivationMutation } from "../../redux/features/auth/authApi";
import type { ServerError } from "../../@types";

const Activation = () => {
  const { activation_token } = useParams<{ activation_token: string }>();
  const navigate = useNavigate();
  const [activation, { isLoading, isSuccess, isError }] =
    useActivationMutation();

  const activate = useCallback(async () => {
    if (!activation_token) {
      toast.error("Missing activation token");
      return;
    }
    try {
      const result = await activation({ activation_token }).unwrap();
      toast.success(result.message || "Account activated successfully");
    } catch (err: unknown) {
      const serverError = err as ServerError;
      const errorMessage =
        serverError.data?.message || serverError.message || "Activation failed";
      toast.error(errorMessage);
    }
  }, [activation_token, activation]);

  useEffect(() => {
    activate();
  }, [activate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center"
      >
        {isLoading && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-50 rounded-full flex items-center justify-center animate-pulse">
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Activating your account...
            </h2>
            <p className="text-gray-600 mb-4">
              Please wait while we verify your token.
            </p>
            <Loader className="w-6 h-6 animate-spin text-blue-600 mx-auto" />
          </>
        )}

        {isSuccess && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Activation Successful!
            </h2>
            <p className="text-gray-600 mb-6">
              Your account has been activated. You can now log in and start
              using the platform.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
            >
              Go to Login
            </button>
          </>
        )}

        {isError && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 bg-red-50 rounded-full flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Activation Failed
            </h2>
            <p className="text-gray-600 mb-6">
              Please try again or contact support for assistance.
            </p>
            <button
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-300"
            >
              Go Back Home
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default Activation;
