import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import authBg from "@/assets/auth-bg.jpg";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left Side - Background Image */}
      <div 
        className="hidden lg:flex lg:w-1/2 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${authBg})` }}
      >
        <div className="absolute inset-0 bg-primary/70"></div>
        <div className="relative z-10 flex flex-col justify-center items-center text-center p-12 text-white">
          <div className="max-w-md">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <div className="mb-6">
                <div className="bg-white/20 backdrop-blur-sm w-20 h-20 rounded-2xl flex items-center justify-center mx-auto">
                  <GraduationCap className="h-10 w-10 text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-4">Welcome to EduSync</h3>
              <p className="text-white/90 leading-relaxed mb-6">
                Transform your educational experience with our modern platform designed 
                for seamless knowledge sharing between students and faculty.
              </p>
              <div className="flex items-center justify-center space-x-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">10K+</div>
                  <div className="text-sm text-white/80">Students</div>
                </div>
                <div className="w-px h-12 bg-white/30"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">500+</div>
                  <div className="text-sm text-white/80">Faculty</div>
                </div>
                <div className="w-px h-12 bg-white/30"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">25K+</div>
                  <div className="text-sm text-white/80">Resources</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="flex-1 lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-16 xl:px-20 bg-background">
        <div className="mx-auto w-full max-w-sm">
          <div className="animate-fade-in">
            <Link to="/" className="flex items-center space-x-2 mb-8 justify-center lg:justify-start">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold text-foreground">EduSync</span>
            </Link>
            
            <div className="text-center lg:text-left">
              <h2 className="text-3xl font-bold text-foreground">{title}</h2>
              <p className="mt-2 text-muted-foreground">{subtitle}</p>
            </div>
          </div>

          <div className="mt-8 animate-slide-up">
            {children}
          </div>
        </div>

        {/* Mobile background decoration */}
        <div className="lg:hidden absolute top-0 left-0 w-full h-32 bg-primary/5 -z-10"></div>
      </div>
    </div>
  );
}