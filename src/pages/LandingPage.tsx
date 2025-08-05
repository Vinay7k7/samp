import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Zap, Download, Bot, FileJson, BarChart3, Shuffle, Code, Database, Settings, Globe, ArrowDown, Key, Hash, Type, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { ThemeToggle } from "@/components/ThemeToggle";

// 3D Tilt Card Component
const TiltCard = ({ children, index }: { children: React.ReactNode; index: number }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const tiltX = (y - centerY) / centerY * -10; // Max 10 degrees
    const tiltY = (x - centerX) / centerX * 10;
    
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="transform-gpu transition-all duration-300 ease-out"
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(20px)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </div>
  );
};

const LandingPage = () => {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Optimized mouse tracking with throttling
  useEffect(() => {
    let animationFrameId: number;
    let lastUpdateTime = 0;
    const throttleDelay = 8; // Update every 8ms for 120fps-like smoothness

    const handleMouseMove = (e: MouseEvent) => {
      const currentTime = Date.now();
      
      if (currentTime - lastUpdateTime >= throttleDelay) {
        // Cancel previous frame if pending
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
        
        // Use requestAnimationFrame for smooth updates
        animationFrameId = requestAnimationFrame(() => {
          setMousePosition({ x: e.clientX, y: e.clientY });
          lastUpdateTime = currentTime;
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  const features = [
    {
      icon: <FileJson className="w-8 h-8" />,
      title: "JSON Viewer & Editor",
      description: "Visualize and edit your JSON data with our intuitive interface"
    },
    {
      icon: <Shuffle className="w-8 h-8" />,
      title: "Flatten & Unflatten", 
      description: "Transform nested JSON structures with one click"
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Export Formats",
      description: "Export to JSON, Parquet, and other popular data formats"
    },
    {
      icon: <Bot className="w-8 h-8" />,
      title: "AI-Powered Editing",
      description: "Use natural language to modify your data with our AI assistant"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Real-time Processing",
      description: "See changes instantly as you edit and transform your data"
    },
    {
      icon: <Download className="w-8 h-8" />,
      title: "Easy Downloads",
      description: "Download your processed data in multiple formats"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
      {/* Side Light Effects */}
      <div className="fixed left-0 top-0 w-32 h-full pointer-events-none z-30">
        <div className="w-full h-full bg-gradient-to-r from-primary/10 via-primary/5 to-transparent blur-3xl opacity-70" />
      </div>
      <div className="fixed right-0 top-0 w-32 h-full pointer-events-none z-30">
        <div className="w-full h-full bg-gradient-to-l from-accent/10 via-accent/5 to-transparent blur-3xl opacity-70" />
      </div>
      
      {/* Optimized Cursor Light Effect */}
      <div 
        className="fixed pointer-events-none z-50 w-96 h-96 rounded-full 
                   bg-gradient-radial from-primary/20 via-primary/5 to-transparent
                   opacity-80 blur-xl will-change-transform"
        style={{
          left: mousePosition.x - 192, // Center the 384px (w-96) circle
          top: mousePosition.y - 192,
          transform: 'translate3d(0, 0, 0)', // Hardware acceleration
        }}
      />
      
      {/* Secondary softer glow with offset timing */}
      <div 
        className="fixed pointer-events-none z-40 w-64 h-64 rounded-full 
                   bg-gradient-radial from-accent/15 via-accent/5 to-transparent
                   opacity-60 blur-2xl will-change-transform"
        style={{
          left: mousePosition.x - 128, // Center the 256px (w-64) circle
          top: mousePosition.y - 128,
          transform: 'translate3d(0, 0, 0)',
        }}
      />
      {/* Navigation */}
      <nav className="border-b border-border/10 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <FileJson className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">JSONWiz</h1>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <Button 
              variant="outline" 
              onClick={() => navigate('/editor')}
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="container mx-auto px-4 py-20 text-center"
      >
        <div className="max-w-4xl mx-auto space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-4"
          >
            <h2 className="text-5xl md:text-6xl font-bold text-foreground">
              Transform Your
              <span className="text-primary block">JSON Data</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Upload, edit, and transform JSON data with powerful tools and AI assistance. 
              Export to multiple formats with just a few clicks.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button 
              variant="hero" 
              size="xl" 
              onClick={() => navigate('/editor')}
            >
              <Upload className="w-5 h-5" />
              Upload JSON File
            </Button>
            <Button variant="outline" size="xl">
              Watch Demo
            </Button>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Powerful JSON Processing Tools
          </h3>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to work with JSON data efficiently and effectively
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <TiltCard key={index} index={index}>
              <Card 
                className="group relative bg-gradient-card border-2 border-border/30 
                           transition-all duration-300 ease-smooth cursor-pointer
                           hover:border-primary/60 hover:shadow-elevated
                           overflow-hidden h-full
                           before:absolute before:inset-0 before:bg-gradient-to-br 
                           before:from-primary/5 before:via-transparent before:to-accent/5 
                           before:opacity-0 before:transition-opacity before:duration-300
                           hover:before:opacity-100"
              >
                <div className="relative z-10">
                  <CardHeader>
                    <div className="text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                    <CardTitle className="text-foreground group-hover:text-primary transition-colors duration-300">
                      {feature.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-muted-foreground group-hover:text-foreground/80 transition-colors duration-300">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </div>
                
                {/* Soft light overlay effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-primary/10 
                              opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                
                {/* Subtle glow border effect */}
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/20 to-accent/20 
                              opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 
                              blur-sm scale-105" />
              </Card>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            How It Works
          </h3>
          <p className="text-muted-foreground text-lg">
            Get started in three simple steps
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-primary-foreground">1</span>
            </div>
            <h4 className="text-xl font-semibold text-foreground">Upload JSON</h4>
            <p className="text-muted-foreground">
              Upload your JSON file or paste your data directly into the editor
            </p>
          </div>
          
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-primary-foreground">2</span>
            </div>
            <h4 className="text-xl font-semibold text-foreground">Edit & Transform</h4>
            <p className="text-muted-foreground">
              Use our tools or AI assistant to modify and transform your data
            </p>
          </div>
          
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-primary-foreground">3</span>
            </div>
            <h4 className="text-xl font-semibold text-foreground">Download</h4>
            <p className="text-muted-foreground">
              Export your processed data in your preferred format
            </p>
          </div>
        </div>
      </section>

      {/* About JSON Section */}
      <motion.section 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: true }}
        className="container mx-auto px-4 py-20"
      >
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center mb-4">
            <Database className="w-12 h-12 text-primary mr-4" />
            <h3 className="text-4xl font-bold text-foreground">
              Master JSON Data Structure
            </h3>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Learn the fundamentals of JSON and see how our powerful tools transform your data processing workflow
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto" style={{ gridAutoRows: '1fr' }}>
          {/* Left Side - IDE Like View with Sample JSON */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            viewport={{ once: true }}
            className="xl:col-span-2 space-y-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {/* JSON Sample */}
              <div className="lg:col-span-2">
                <div className="bg-card border border-border rounded-lg overflow-hidden shadow-elevated h-full flex flex-col">
                  {/* IDE Header */}
                  <div className="bg-muted border-b border-border px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div className="flex items-center ml-4 space-x-2">
                        <FileJson className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground font-mono">sample-users.json</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <Code className="w-3 h-3" />
                      <span>JSON</span>
                      <span>•</span>
                      <CheckCircle className="w-3 h-3 text-green-500" />
                      <span>Valid</span>
                    </div>
                  </div>
                  
                  {/* JSON Content with Normal Formatting */}
                  <div className="bg-slate-900 p-6 font-mono text-sm overflow-x-auto flex-1">
                    <pre className="text-gray-300 whitespace-pre">
{JSON.stringify({
  "users": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "profile": {
        "age": 30,
        "location": "New York",
        "avatar": "https://example.com/avatar1.jpg",
        "preferences": ["coding", "music", "travel"],
        "settings": {
          "theme": "dark",
          "notifications": true
        }
      },
      "skills": ["JavaScript", "React", "Node.js"],
      "active": true,
      "lastLogin": "2024-01-15T10:30:00Z"
    },
    {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com",
      "profile": {
        "age": 28,
        "location": "San Francisco",
        "avatar": "https://example.com/avatar2.jpg",
        "preferences": ["design", "photography"],
        "settings": {
          "theme": "light",
          "notifications": false
        }
      },
      "skills": ["Figma", "UI/UX", "Prototyping"],
      "active": false,
      "lastLogin": "2024-01-10T15:45:00Z"
    }
  ],
  "metadata": {
    "total": 2,
    "active": 1,
    "created": "2024-01-15T10:30:00Z",
    "version": "1.2.0"
  }
}, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>

              {/* JSON Education Content */}
              <div className="bg-card border border-border rounded-lg p-6 h-full flex flex-col">
                <div className="flex items-center mb-6">
                  <Database className="w-6 h-6 text-primary mr-3" />
                  <h3 className="text-lg font-semibold">Understanding JSON Data</h3>
                </div>
                
                <div className="space-y-6 text-sm flex-1">
                  <div>
                    <h4 className="font-medium text-primary mb-3">What is JSON?</h4>
                    <p className="text-muted-foreground leading-relaxed">JSON (JavaScript Object Notation) is a lightweight, text-based data interchange format that's easy for humans to read and write, and easy for machines to parse and generate. Originally developed for JavaScript, it has become the de facto standard for data exchange across all programming languages.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-primary mb-4">Core Data Types</h4>
                    <div className="space-y-3">
                      <div className="flex items-start">
                        <div className="w-3 h-3 rounded-full bg-blue-500 mt-2 mr-4 flex-shrink-0"></div>
                        <div>
                          <span className="font-medium text-blue-600 dark:text-blue-400">Objects</span>
                          <span className="text-muted-foreground"> - Collections of key/value pairs enclosed in curly braces {}</span>
                          <div className="text-xs text-muted-foreground mt-1 font-mono bg-muted/50 p-1 rounded">{"{ \"name\": \"John\", \"age\": 30 }"}</div>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-3 h-3 rounded-full bg-green-500 mt-2 mr-4 flex-shrink-0"></div>
                        <div>
                          <span className="font-medium text-green-600 dark:text-green-400">Arrays</span>
                          <span className="text-muted-foreground"> - Ordered lists of values enclosed in square brackets []</span>
                          <div className="text-xs text-muted-foreground mt-1 font-mono bg-muted/50 p-1 rounded">["apple", "banana", "cherry"]</div>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-3 h-3 rounded-full bg-yellow-500 mt-2 mr-4 flex-shrink-0"></div>
                        <div>
                          <span className="font-medium text-yellow-600 dark:text-yellow-400">Strings</span>
                          <span className="text-muted-foreground"> - Text data enclosed in double quotes ""</span>
                          <div className="text-xs text-muted-foreground mt-1 font-mono bg-muted/50 p-1 rounded">"Hello World"</div>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-3 h-3 rounded-full bg-orange-500 mt-2 mr-4 flex-shrink-0"></div>
                        <div>
                          <span className="font-medium text-orange-600 dark:text-orange-400">Numbers</span>
                          <span className="text-muted-foreground"> - Integer or floating point numbers</span>
                          <div className="text-xs text-muted-foreground mt-1 font-mono bg-muted/50 p-1 rounded">42, 3.14159, -10</div>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-3 h-3 rounded-full bg-purple-500 mt-2 mr-4 flex-shrink-0"></div>
                        <div>
                          <span className="font-medium text-purple-600 dark:text-purple-400">Booleans</span>
                          <span className="text-muted-foreground"> - True or false values</span>
                          <div className="text-xs text-muted-foreground mt-1 font-mono bg-muted/50 p-1 rounded">true, false</div>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-3 h-3 rounded-full bg-gray-500 mt-2 mr-4 flex-shrink-0"></div>
                        <div>
                          <span className="font-medium text-gray-600 dark:text-gray-400">Null</span>
                          <span className="text-muted-foreground"> - Represents empty or no value</span>
                          <div className="text-xs text-muted-foreground mt-1 font-mono bg-muted/50 p-1 rounded">null</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-primary mb-3">JSON Advantages</h4>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-muted-foreground">Lightweight and fast parsing</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-muted-foreground">Human-readable format</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-muted-foreground">Language independent</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-muted-foreground">Wide browser support</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-primary mb-3">Common Use Cases</h4>
                    <div className="grid grid-cols-1 gap-2">
                      <div className="bg-muted/30 p-3 rounded border border-border/50">
                        <div className="font-medium text-sm">API Communication</div>
                        <div className="text-xs text-muted-foreground">RESTful APIs and data exchange</div>
                      </div>
                      <div className="bg-muted/30 p-3 rounded border border-border/50">
                        <div className="font-medium text-sm">Configuration Files</div>
                        <div className="text-xs text-muted-foreground">Application settings and preferences</div>
                      </div>
                      <div className="bg-muted/30 p-3 rounded border border-border/50">
                        <div className="font-medium text-sm">Database Storage</div>
                        <div className="text-xs text-muted-foreground">NoSQL databases like MongoDB</div>
                      </div>
                      <div className="bg-muted/30 p-3 rounded border border-border/50">
                        <div className="font-medium text-sm">State Management</div>
                        <div className="text-xs text-muted-foreground">Frontend application state</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>

        </div>

        {/* Bottom CTA with Arrow */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
          className="text-center mt-16"
        >
          <div className="flex flex-col items-center space-y-4">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <ArrowDown className="w-8 h-8 text-primary" />
            </motion.div>
            <p className="text-lg text-muted-foreground">Ready to transform your JSON data?</p>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/editor')}
              className="flex items-center space-x-2"
            >
              <span>Try JSONWiz Now</span>
              <Zap className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      </motion.section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-gradient-card border-primary/20 shadow-elevated">
          <CardContent className="text-center py-16">
            <h3 className="text-3xl font-bold text-foreground mb-4">
              Ready to Transform Your JSON Data?
            </h3>
            <p className="text-muted-foreground mb-8 text-lg max-w-2xl mx-auto">
              Join thousands of developers who use JSONWiz to process their data efficiently
            </p>
            <Button 
              variant="hero" 
              size="xl"
              onClick={() => navigate('/editor')}
            >
              Start Processing Now
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/10 py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <FileJson className="w-6 h-6 text-primary" />
            <span className="text-lg font-semibold text-foreground">JSONWiz</span>
          </div>
          <p className="text-muted-foreground">
            Transform your JSON data with ease
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;