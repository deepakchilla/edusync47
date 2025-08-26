import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Layout/Header";
import { 
  BookOpen, 
  Upload, 
  Download, 
  Users, 
  TrendingUp,
  FileText,
  Video,
  Image,
  Archive,
  Clock,
  Eye,
  Heart,
  Plus
} from "lucide-react";

// Mock user data - in real app this would come from authentication context
const mockUser = {
  name: "Alex Johnson",
  role: "faculty" as "student" | "faculty", // Change between "student" and "faculty" to see different dashboards
  email: "alex.johnson@university.edu"
};

export default function Dashboard() {
  const [user] = useState(mockUser);

  // Student Dashboard Data
  const recentResources = [
    {
      id: 1,
      title: "Advanced Calculus - Chapter 7",
      subject: "Mathematics",
      type: "PDF",
      size: "2.4 MB",
      downloadedAt: "2 hours ago",
      author: "Dr. Smith"
    },
    {
      id: 2,
      title: "Physics Lab Manual",
      subject: "Physics",
      type: "PDF",
      size: "5.1 MB",
      downloadedAt: "1 day ago",
      author: "Prof. Johnson"
    },
    {
      id: 3,
      title: "World History Timeline",
      subject: "History",
      type: "Image",
      size: "1.8 MB",
      downloadedAt: "3 days ago",
      author: "Dr. Williams"
    }
  ];

  const recommendedResources = [
    {
      id: 4,
      title: "Linear Algebra Fundamentals",
      subject: "Mathematics",
      type: "Video",
      views: 1250,
      rating: 4.8
    },
    {
      id: 5,
      title: "Organic Chemistry Notes",
      subject: "Chemistry",
      type: "PDF",
      views: 890,
      rating: 4.6
    },
    {
      id: 6,
      title: "Programming Exercises",
      subject: "Computer Science",
      type: "Archive",
      views: 2100,
      rating: 4.9
    }
  ];

  // Faculty Dashboard Data (would be conditionally rendered based on role)
  const myUploads = [
    {
      id: 1,
      title: "Quantum Mechanics - Lecture 5",
      subject: "Physics",
      type: "PDF",
      uploads: "15 minutes ago",
      views: 45,
      downloads: 12
    },
    {
      id: 2,
      title: "Statistical Analysis Guide",
      subject: "Statistics",
      type: "PDF",
      uploads: "2 days ago",
      views: 156,
      downloads: 67
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'video':
        return <Video className="h-4 w-4" />;
      case 'image':
        return <Image className="h-4 w-4" />;
      case 'archive':
        return <Archive className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  if (user.role === 'faculty') {
    return (
      <div className="min-h-screen bg-background">
        <Header isAuthenticated={true} userRole={user.role} userName={user.name} />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Faculty Dashboard</h1>
            <p className="text-muted-foreground">Manage your educational resources and track engagement</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="edu-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Uploads</CardTitle>
                <Upload className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23</div>
                <p className="text-xs text-muted-foreground">+2 from last week</p>
              </CardContent>
            </Card>

            <Card className="edu-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">+15% from last month</p>
              </CardContent>
            </Card>

            <Card className="edu-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Downloads</CardTitle>
                <Download className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">456</div>
                <p className="text-xs text-muted-foreground">+8% from last month</p>
              </CardContent>
            </Card>

            <Card className="edu-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Rating</CardTitle>
                <Heart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4.7</div>
                <p className="text-xs text-muted-foreground">Based on 89 ratings</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Quick Actions */}
            <Card className="edu-card">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your content efficiently</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full edu-button-primary">
                  <Plus className="mr-2 h-4 w-4" />
                  Upload New Resource
                </Button>
                <Button variant="outline" className="w-full">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Analytics
                </Button>
                <Button variant="outline" className="w-full">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Students
                </Button>
              </CardContent>
            </Card>

            {/* Recent Uploads */}
            <Card className="edu-card lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent Uploads</CardTitle>
                <CardDescription>Your latest educational content</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myUploads.map((resource) => (
                    <div
                      key={resource.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-primary text-primary-foreground p-2 rounded">
                          {getTypeIcon(resource.type)}
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground">{resource.title}</h4>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>{resource.subject}</span>
                            <span>•</span>
                            <span className="flex items-center">
                              <Clock className="mr-1 h-3 w-3" />
                              {resource.uploads}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-foreground">
                          {resource.views} views
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {resource.downloads} downloads
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Student Dashboard
  return (
    <div className="min-h-screen bg-background">
      <Header isAuthenticated={true} userRole={user.role} userName={user.name} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {user.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Continue your learning journey with these resources</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="edu-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resources Accessed</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">47</div>
              <p className="text-xs text-muted-foreground">+5 this week</p>
            </CardContent>
          </Card>

          <Card className="edu-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Downloads</CardTitle>
              <Download className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">23</div>
              <p className="text-xs text-muted-foreground">+3 this week</p>
            </CardContent>
          </Card>

          <Card className="edu-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Study Hours</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12.5</div>
              <p className="text-xs text-muted-foreground">This week</p>
            </CardContent>
          </Card>

          <Card className="edu-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Favorite Subjects</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
              <p className="text-xs text-muted-foreground">Math, Physics, CS</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Downloads */}
          <Card className="edu-card lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Downloads</CardTitle>
              <CardDescription>Your recently accessed resources</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentResources.map((resource) => (
                  <div
                    key={resource.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary text-primary-foreground p-2 rounded">
                        {getTypeIcon(resource.type)}
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{resource.title}</h4>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{resource.subject}</span>
                          <span>•</span>
                          <span>{resource.size}</span>
                          <span>•</span>
                          <span>by {resource.author}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {resource.downloadedAt}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommended Resources */}
          <Card className="edu-card">
            <CardHeader>
              <CardTitle>Recommended</CardTitle>
              <CardDescription>Resources you might like</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recommendedResources.map((resource) => (
                  <div
                    key={resource.id}
                    className="p-3 border border-border rounded-lg hover:bg-muted transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="bg-accent text-accent-foreground p-1 rounded">
                        {getTypeIcon(resource.type)}
                      </div>
                      <h5 className="font-medium text-foreground text-sm">{resource.title}</h5>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{resource.subject}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">
                          ★ {resource.rating}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {resource.views} views
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}