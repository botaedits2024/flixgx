import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import SEO from "@/components/SEO";
import { Home, Search, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <SEO
        title="Page Not Found"
        description="The page you're looking for doesn't exist. Browse our collection of movies and TV shows on StreamFlix."
        noIndex={true}
      />
      <main className="text-center px-4">
        <h1 className="mb-2 text-7xl sm:text-8xl font-display text-primary tracking-wider">404</h1>
        <p className="mb-2 text-xl sm:text-2xl font-semibold text-foreground">Page not found</p>
        <p className="mb-8 text-muted-foreground max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved. Try browsing our collection instead.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-semibold text-sm transition-all hover:scale-105"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-foreground/10 text-foreground font-semibold text-sm border border-foreground/20 transition-all hover:bg-foreground/20"
          >
            <Search className="w-4 h-4" />
            Browse Categories
          </Link>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
