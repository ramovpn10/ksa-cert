import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { useAuth } from "./_core/hooks/useAuth";
import DashboardLayout from "./components/DashboardLayout";
import CertificatesPage from "./pages/Certificates";
import CertificateDetailPage from "./pages/CertificateDetail";
import PublicCertificatePage from "./pages/PublicCertificate";
import AmanaaPage from "./pages/Amanaa";
import MunicipalitiesPage from "./pages/Municipalities";
import CertificateFormPage from "./pages/CertificateForm";
import { useEffect } from "react";

function ProtectedRoute({ component: Component }: { component: React.ComponentType<any> }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">جاري التحميل...</div>;
  }

  if (!isAuthenticated) {
    return <NotFound />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path={"/"} component={Home} />
      <Route path={"/certificate/:certificateNumber"} component={PublicCertificatePage} />
      
      {/* Protected routes */}
      <Route path={"/dashboard"} component={() => <ProtectedRoute component={DashboardLayout} />} />
      <Route path={"/certificates"} component={() => <ProtectedRoute component={CertificatesPage} />} />
      <Route path={"/certificates/new"} component={() => <ProtectedRoute component={CertificateFormPage} />} />
      <Route path={"/certificates/:id/edit"} component={() => <ProtectedRoute component={CertificateFormPage} />} />
      <Route path={"/certificates/:id"} component={() => <ProtectedRoute component={CertificateDetailPage} />} />
      <Route path={"/amanaa"} component={() => <ProtectedRoute component={AmanaaPage} />} />
      <Route path={"/municipalities"} component={() => <ProtectedRoute component={MunicipalitiesPage} />} />
      
      {/* 404 route */}
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Set RTL direction on document root
  useEffect(() => {
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
