import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Side - Auth Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="animate-fade-in">
            <Link to="/" className="flex items-center space-x-2 mb-8">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold text-foreground">EduSync</span>
            </Link>
            
            <h2 className="text-3xl font-bold text-foreground">{title}</h2>
            <p className="mt-2 text-muted-foreground">{subtitle}</p>
          </div>

          <div className="mt-8 animate-slide-up">
            {children}
          </div>
        </div>
      </div>

      {/* Right Side - Visual */}
      <div className="hidden lg:block relative w-0 flex-1">
        <div className="absolute inset-0 bg-primary/5">
          <div className="h-full flex items-center justify-center p-12">
            <div className="max-w-md text-center">
              <div className="bg-card border border-border rounded-2xl p-8 shadow-lg">
                <div className="mb-6">
                  <div className="bg-primary text-primary-foreground w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
                    <GraduationCap className="h-8 w-8" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  Welcome to EduSync
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Join our community of educators and learners. Share knowledge, 
                  access resources, and enhance your educational journey.
                </p>
                <div className="mt-6 flex items-center justify-center space-x-4">
                  <div className="bg-success/10 text-success px-3 py-1 rounded-full text-sm font-medium">
                    Secure
                  </div>
                  <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                    Fast
                  </div>
                  <div className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-medium">
                    Free
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}