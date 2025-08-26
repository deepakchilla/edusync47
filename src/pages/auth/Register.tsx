import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AuthLayout } from "./AuthLayout";
import { Eye, EyeOff, Mail, Lock, User, GraduationCap, UserCheck } from "lucide-react";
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
      subtitle="Join EduSync and start your educational journey"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role Selection */}
        <div>
          <Label className="text-foreground">I am a</Label>
          <RadioGroup
            value={formData.role}
            onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}
            className="mt-3"
          >
            <div className="flex items-center space-x-2 p-4 border border-border rounded-lg hover:bg-muted transition-colors">
              <RadioGroupItem value="student" id="student" />
              <div className="flex items-center space-x-3 flex-1">
                <div className="bg-primary text-primary-foreground p-2 rounded">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div>
                  <Label htmlFor="student" className="font-medium text-foreground cursor-pointer">
                    Student
                  </Label>
                  <p className="text-sm text-muted-foreground">Access and download educational resources</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2 p-4 border border-border rounded-lg hover:bg-muted transition-colors">
              <RadioGroupItem value="faculty" id="faculty" />
              <div className="flex items-center space-x-3 flex-1">
                <div className="bg-accent text-accent-foreground p-2 rounded">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <Label htmlFor="faculty" className="font-medium text-foreground cursor-pointer">
                    Faculty
                  </Label>
                  <p className="text-sm text-muted-foreground">Upload and manage educational content</p>
                </div>
              </div>
            </div>
          </RadioGroup>
        </div>

        {/* Name Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="firstName" className="text-foreground">First name</Label>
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
                className="edu-input pl-10"
                placeholder="First name"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="lastName" className="text-foreground">Last name</Label>
            <div className="mt-2">
              <Input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={formData.lastName}
                onChange={handleInputChange}
                className="edu-input"
                placeholder="Last name"
              />
            </div>
          </div>
        </div>

        {/* Email */}
        <div>
          <Label htmlFor="email" className="text-foreground">Email address</Label>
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
              className="edu-input pl-10"
              placeholder="Enter your email"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <Label htmlFor="password" className="text-foreground">Password</Label>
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
              className="edu-input pl-10 pr-10"
              placeholder="Create a password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <Label htmlFor="confirmPassword" className="text-foreground">Confirm password</Label>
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
              className="edu-input pl-10"
              placeholder="Confirm your password"
            />
          </div>
        </div>

        {/* Terms Agreement */}
        <div className="flex items-start space-x-2">
          <Checkbox
            id="agree-terms"
            checked={formData.agreeToTerms}
            onCheckedChange={(checked) =>
              setFormData(prev => ({ ...prev, agreeToTerms: checked as boolean }))
            }
          />
          <Label htmlFor="agree-terms" className="text-sm text-muted-foreground leading-relaxed">
            I agree to the{" "}
            <Link to="/terms" className="text-primary hover:text-primary-hover">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="text-primary hover:text-primary-hover">
              Privacy Policy
            </Link>
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full edu-button-primary"
        >
          {isLoading ? "Creating account..." : "Create account"}
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Already have an account?
            </span>
          </div>
        </div>

        <Link to="/auth/login">
          <Button variant="outline" className="w-full">
            Sign in instead
          </Button>
        </Link>
      </form>
    </AuthLayout>
  );
}