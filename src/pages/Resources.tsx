import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Header } from "@/components/Layout/Header";
import { Footer } from "@/components/Layout/Footer";
import { 
  Search, 
  Filter,
  FileText,
  Video,
  Image,
  Archive,
  Download,
  Eye,
  Star,
  Clock
} from "lucide-react";

export default function Resources() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedType, setSelectedType] = useState("all");

  const mockResources = [
    {
      id: 1,
      title: "Advanced Calculus - Complete Course",
      description: "Comprehensive course materials covering derivatives, integrals, and applications",
      subject: "Mathematics",
      type: "PDF",
      author: "Dr. Sarah Smith",
      uploadDate: "2024-01-15",
      size: "15.2 MB",
      views: 1250,
      downloads: 456,
      rating: 4.8,
      tags: ["calculus", "derivatives", "integrals"]
    },
    {
      id: 2,
      title: "Quantum Physics Lecture Series",
      description: "Video lectures on quantum mechanics fundamentals",
      subject: "Physics",
      type: "Video",
      author: "Prof. Michael Johnson",
      uploadDate: "2024-01-10",
      size: "2.1 GB",
      views: 890,
      downloads: 234,
      rating: 4.9,
      tags: ["quantum", "mechanics", "physics"]
    },
    {
      id: 3,
      title: "Organic Chemistry Lab Manual",
      description: "Step-by-step laboratory procedures and safety guidelines",
      subject: "Chemistry",
      type: "PDF",
      author: "Dr. Emily Brown",
      uploadDate: "2024-01-12",
      size: "8.7 MB",
      views: 567,
      downloads: 189,
      rating: 4.6,
      tags: ["organic", "chemistry", "lab", "experiments"]
    },
    {
      id: 4,
      title: "Data Structures Implementation",
      description: "Complete source code examples for common data structures",
      subject: "Computer Science",
      type: "Archive",
      author: "Prof. David Wilson",
      uploadDate: "2024-01-08",
      size: "12.4 MB",
      views: 1100,
      downloads: 678,
      rating: 4.7,
      tags: ["programming", "algorithms", "data structures"]
    },
    {
      id: 5,
      title: "World War II Historical Timeline",
      description: "Interactive timeline with key events and figures",
      subject: "History",
      type: "Image",
      author: "Dr. Lisa Anderson",
      uploadDate: "2024-01-14",
      size: "5.3 MB",
      views: 432,
      downloads: 123,
      rating: 4.5,
      tags: ["history", "world war", "timeline"]
    },
    {
      id: 6,
      title: "Business Strategy Case Studies",
      description: "Real-world business cases with analysis and solutions",
      subject: "Business",
      type: "PDF",
      author: "Prof. Robert Miller",
      uploadDate: "2024-01-11",
      size: "11.8 MB",
      views: 723,
      downloads: 298,
      rating: 4.4,
      tags: ["business", "strategy", "case studies"]
    }
  ];

  const subjects = ["all", "Mathematics", "Physics", "Chemistry", "Computer Science", "History", "Business"];
  const types = ["all", "PDF", "Video", "Image", "Archive"];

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

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return 'bg-red-100 text-red-800';
      case 'video':
        return 'bg-blue-100 text-blue-800';
      case 'image':
        return 'bg-green-100 text-green-800';
      case 'archive':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredResources = mockResources.filter((resource) => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesSubject = selectedSubject === "all" || resource.subject === selectedSubject;
    const matchesType = selectedType === "all" || resource.type === selectedType;
    
    return matchesSearch && matchesSubject && matchesType;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Educational Resources</h1>
          <p className="text-muted-foreground">Discover and access thousands of learning materials</p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4 lg:space-y-0 lg:flex lg:items-center lg:space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search resources, subjects, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="edu-input pl-10"
            />
          </div>
          
          <div className="flex space-x-4">
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-48">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((subject) => (
                  <SelectItem key={subject} value={subject}>
                    {subject === "all" ? "All Subjects" : subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                {types.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type === "all" ? "All Types" : type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            {filteredResources.length} resource{filteredResources.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Resources Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredResources.map((resource) => (
            <Card key={resource.id} className="edu-card animate-fade-in">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="bg-primary text-primary-foreground p-2 rounded">
                      {getTypeIcon(resource.type)}
                    </div>
                    <Badge variant="secondary" className={getTypeColor(resource.type)}>
                      {resource.type}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-medium">{resource.rating}</span>
                  </div>
                </div>
                <CardTitle className="text-lg leading-tight">{resource.title}</CardTitle>
                <CardDescription className="text-muted-foreground">
                  {resource.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{resource.subject}</span>
                    <span>{resource.size}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>by {resource.author}</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(resource.uploadDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Eye className="h-3 w-3" />
                        <span>{resource.views}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Download className="h-3 w-3" />
                        <span>{resource.downloads}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {resource.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <Button size="sm" className="flex-1 edu-button-primary">
                      <Eye className="mr-2 h-4 w-4" />
                      View
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredResources.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-muted rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No resources found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search terms or filters
            </p>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchQuery("");
                setSelectedSubject("all");
                setSelectedType("all");
              }}
            >
              Clear all filters
            </Button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}