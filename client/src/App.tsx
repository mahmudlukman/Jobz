import { Toaster } from "react-hot-toast";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { useTokenRefresh } from "./utils/userRefreshToken";
import ProtectedRoute from "./utils/ProtectedRoute";
import LandingPage from "./pages/LandingPage/LandingPage";
import SignUp from "./pages/Auth/SignUp";
import Login from "./pages/Auth/Login";
import JobSeekerDashboard from "./pages/JobSeeker/JobSeekerDashboard";
import JobDetails from "./pages/JobSeeker/JobDetails";
import SavedJobs from "./pages/JobSeeker/SavedJobs";
import UserProfile from "./pages/JobSeeker/UserProfile";
import EmployerDashboard from "./pages/Employer/EmployerDashboard";
import JobPostingForm from "./pages/Employer/JobPostingForm";
import ManageJobs from "./pages/Employer/ManageJobs";
import ApplicationViewer from "./pages/Employer/ApplicationViewer";
import EmployerProfilePage from "./pages/Employer/EmployerProfilePage";
import NotFound from "./pages/NotFound";


const router = createBrowserRouter([
  { path: "/", element: <LandingPage /> },
  { path: "/signup", element: <SignUp /> },
  { path: "/login", element: <Login /> },
   // { path: "/reset-password", element: <ResetPassword /> },
  // { path: "/activation/:activation_token", element: <Activation /> },

  { path: "/find-jobs", element: <JobSeekerDashboard /> },
  { path: "/job/:jobId", element: <JobDetails /> },
  { path: "/saved-jobs", element: <SavedJobs /> },
  { path: "/profile", element: <UserProfile /> },

  // admin protected routes
  {
    element: <ProtectedRoute allowedRoles="employer" />,
    children: [
      {
        path: "employer-dashboard",
        element: <EmployerDashboard />,
      },
      { path: "post-job", element: <JobPostingForm /> },
      { path: "manage-jobs", element: <ManageJobs /> },
      { path: "applicants", element: <ApplicationViewer /> },
      { path: "company-profile", element: <EmployerProfilePage /> },
    ],
  },
  // user protected routes
  { path: "*", element: <NotFound /> },
]);

const App = () => {
  useTokenRefresh();

  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        toastOptions={{
          style: { fontSize: "13px" },
        }}
      />
    </>
  );
};

export default App;
