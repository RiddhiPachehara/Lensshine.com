import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-background px-4">
      <div className="text-center max-w-md border border-border bg-card rounded-lg p-10 shadow-sm">
        <p className="section-eyebrow mb-2">Page Not Found</p>
        <h1 className="mb-3 font-display text-6xl font-medium text-foreground">404</h1>
        <p className="mb-6 text-sm text-muted-foreground leading-relaxed">
          The page you are looking for is unavailable or has been moved.
        </p>
        <Button asChild className="btn-neon rounded-sm px-7 h-10 text-xs uppercase tracking-[0.16em]">
          <Link to="/">Return to Home</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
