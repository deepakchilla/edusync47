import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthLayout } from "./AuthLayout";
import { Eye, EyeOff, ArrowRight, Mail, Lock, User, GraduationCap, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: searchParams.get("role") || "student",
    agreeToTerms: false
  });
  
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validation
      if (formData.password !== formData.confirmPassword) {
        throw new Error("Passwords do not match");
      }

      if (!formData.agreeToTerms) {
        throw new Error("Please agree to the terms of service");
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast({
        title: "Account created successfully!",
        description: `Welcome to EduSync, ${formData.firstName}!`,
      });
      
      navigate("/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: error.message || "Please check your information and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join our community of learners and educators."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role Selection */}
        <div>
          <Label className="text-foreground font-medium">I am joining as a</Label>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              className={`p-4 border-2 rounded-lg text-left transition-all duration-200 ${
                formData.role === "student"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-muted hover:border-primary/50 text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setFormData(prev => ({ ...prev, role: "student" }))}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded ${
                  formData.role === "student"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}>
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-medium">Student</div>
                  <div className="text-xs text-muted-foreground">Access resources</div>
                </div>
              </div>
            </button>
            
            <button
              type="button"
              className={`p-4 border-2 rounded-lg text-left transition-all duration-200 ${
                formData.role === "faculty"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-muted hover:border-primary/50 text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setFormData(prev => ({ ...prev, role: "faculty" }))}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded ${
                  formData.role === "faculty"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}>
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-medium">Faculty</div>
                  <div className="text-xs text-muted-foreground">Manage content</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Name Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="firstName" className="text-foreground font-medium">First name</Label>
            <div className="mt-2 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-muted-foreground" />
              </div>
              <Input
                id="firstName"
                name="firstName"
                type="text"
                required
                value={formData.firstName}
                onChange={handleInputChange}
                className="pl-10 h-12 border-2 focus:border-primary transition-colors"
                placeholder="First name"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="lastName" className="text-foreground font-medium">Last name</Label>
            <div className="mt-2">
              <Input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={formData.lastName}
                onChange={handleInputChange}
                className="h-12 border-2 focus:border-primary transition-colors"
                placeholder="Last name"
              />
            </div>
          </div>
        </div>

        {/* Email */}
        <div>
          <Label htmlFor="email" className="text-foreground font-medium">Email address</Label>
          <div className="mt-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-muted-foreground" />
            </div>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="pl-10 h-12 border-2 focus:border-primary transition-colors"
              placeholder="Enter your email"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <Label htmlFor="password" className="text-foreground font-medium">Password</Label>
          <div className="mt-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-muted-foreground" />
            </div>
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={handleInputChange}
              className="pl-10 pr-12 h-12 border-2 focus:border-primary transition-colors"
              placeholder="Create a password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <Label htmlFor="confirmPassword" className="text-foreground font-medium">Confirm password</Label>
          <div className="mt-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-muted-foreground" />
            </div>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              required
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className="pl-10 h-12 border-2 focus:border-primary transition-colors"
              placeholder="Confirm your password"
            />
          </div>
        </div>

        {/* Terms Agreement */}
        <div className="flex items-start space-x-3">
          <Checkbox
            id="agree-terms"
            checked={formData.agreeToTerms}
            onCheckedChange={(checked) =>
              setFormData(prev => ({ ...prev, agreeToTerms: checked as boolean }))
            }
            className="mt-1"
          />
          <Label htmlFor="agree-terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
            I agree to the{" "}
            <Link to="/terms" className="text-primary hover:text-primary-hover underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="text-primary hover:text-primary-hover underline">
              Privacy Policy
            </Link>
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-12 bg-primary hover:bg-primary-hover text-primary-foreground font-semibold transition-all duration-200 hover:shadow-lg"
        >
          {isLoading ? (
            "Creating account..."
          ) : (
            <>
              Create account
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-muted" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground font-medium">
              Already have an account?
            </span>
          </div>
        </div>

        <Link to="/auth/login">
          <Button 
            variant="outline" 
            className="w-full h-12 border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200"
          >
            Sign in instead
          </Button>
        </Link>
      </form>
    </AuthLayout>
  );
}