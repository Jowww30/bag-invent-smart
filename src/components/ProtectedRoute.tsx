<<<<<<< HEAD
import { Navigate } from "react-router-dom";
=======
import { Navigate, useLocation } from "react-router-dom";
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
import { useAuthContext } from "@/contexts/AuthContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthContext();
<<<<<<< HEAD
=======
  const location = useLocation();
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
<<<<<<< HEAD
}
=======
}
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
