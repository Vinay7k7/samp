import { useState, useRef, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileJson, 
  Upload, 
  Download, 
  Bot, 
  Menu, 
  X, 
  Maximize2, 
  RotateCcw,
  FileText,
  Database,
  Edit3,
  Eye,
  Save,
  ArrowLeft,
  User,
  LogOut,
  Filter,
  Search,
  Code,
  Settings
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const JsonEditor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [jsonData, setJsonData] = useState<string>('');
  const [originalData, setOriginalData] = useState<string>('');
  const [documentTitle, setDocumentTitle] = useState<string>('Untitled Document');
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [isValidJson, setIsValidJson] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: string, content: string}[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  
  // Filter panel state
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filteredData, setFilteredData] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterExpression, setFilterExpression] = useState<string>('');
  const [filterKey, setFilterKey] = useState<string>('');
  const [filterValue, setFilterValue] = useState<string>('');
  const [filterPath, setFilterPath] = useState<string>('');
  const [showFilteredTab, setShowFilteredTab] = useState(false);

  // Load document if editing existing one
  useEffect(() => {
    if (id) {
      loadDocument(id);
    }
  }, [id]);

  const loadDocument = async (docId: string) => {
    try {
      const { data, error } = await supabase
        .from('json_documents')
        .select('*')
        .eq('id', docId)
        .eq('user_id', user?.id)
        .single();

      if (error) {
        toast({
          title: "Error loading document",
          description: error.message,
          variant: "destructive",
        });
        navigate('/dashboard');
        return;
      }

      setDocumentId(data.id);
      setDocumentTitle(data.title);
      setOriginalData(JSON.stringify(data.original_data, null, 2));
      setJsonData(JSON.stringify(data.current_data, null, 2));
      setIsValidJson(true);
    } catch (error) {
      toast({
        title: "Failed to load document",
        description: "Please try again later.",
        variant: "destructive",
      });
      navigate('/dashboard');
    }
  };

  const saveDocument = async () => {
    if (!isValidJson || !jsonData.trim()) {
      toast({
        title: "Cannot save",
        description: "Please ensure your JSON is valid before saving.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const parsedData = JSON.parse(jsonData);
      const originalParsed = originalData ? JSON.parse(originalData) : parsedData;
      
      if (documentId) {
        // Update existing document
        const { error } = await supabase
          .from('json_documents')
          .update({
            title: documentTitle,
            current_data: parsedData,
            file_size: new Blob([jsonData]).size,
          })
          .eq('id', documentId);

        if (error) throw error;
        
        toast({
          title: "Document updated",
          description: "Your changes have been saved successfully.",
        });
      } else {
        // Create new document
        const { data, error } = await supabase
          .from('json_documents')
          .insert({
            user_id: user?.id,
            title: documentTitle,
            original_data: originalParsed,
            current_data: parsedData,
            file_size: new Blob([jsonData]).size,
          })
          .select()
          .single();

        if (error) throw error;
        
        setDocumentId(data.id);
        setOriginalData(jsonData);
        
        toast({
          title: "Document saved",
          description: "Your document has been saved successfully.",
        });
      }
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Calculate differences between original and current data
  const hasChanges = useMemo(() => {
    return originalData !== jsonData && originalData !== '';
  }, [originalData, jsonData]);

  const getChangedData = useMemo(() => {
    if (!hasChanges || !isValidJson) return '';
    try {
      const original = JSON.parse(originalData || '{}');
      const current = JSON.parse(jsonData || '{}');
      
      // Simple difference - show only modified values
      const changes: any = {};
      const findChanges = (orig: any, curr: any, path = '') => {
        for (const key in curr) {
          const currentPath = path ? `${path}.${key}` : key;
          if (JSON.stringify(orig[key]) !== JSON.stringify(curr[key])) {
            changes[currentPath] = curr[key];
          }
        }
      };
      
      findChanges(original, current);
      return JSON.stringify(changes, null, 2);
    } catch {
      return '';
    }
  }, [originalData, jsonData, isValidJson, hasChanges]);

  const getUnchangedData = useMemo(() => {
    if (!hasChanges || !isValidJson) return originalData;
    try {
      const original = JSON.parse(originalData || '{}');
      const current = JSON.parse(jsonData || '{}');
      
      // Show unchanged values
      const unchanged: any = {};
      const findUnchanged = (orig: any, curr: any, path = '') => {
        for (const key in orig) {
          const currentPath = path ? `${path}.${key}` : key;
          if (JSON.stringify(orig[key]) === JSON.stringify(curr[key])) {
            unchanged[currentPath] = orig[key];
          }
        }
      };
      
      findUnchanged(original, current);
      return JSON.stringify(unchanged, null, 2);
    } catch {
      return originalData;
    }
  }, [originalData, jsonData, isValidJson, hasChanges]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        try {
          const parsed = JSON.parse(content);
          const formatted = JSON.stringify(parsed, null, 2);
          setJsonData(formatted);
          setOriginalData(formatted);
          setIsValidJson(true);
          toast({
            title: "File uploaded successfully",
            description: "Your JSON file has been loaded into the editor."
          });
        } catch {
          toast({
            title: "Invalid JSON file",
            description: "Please upload a valid JSON file.",
            variant: "destructive"
          });
        }
      };
      reader.readAsText(file);
    } else {
      toast({
        title: "Invalid file type",
        description: "Please upload a JSON file.",
        variant: "destructive"
      });
    }
  };

  const validateAndFormatJson = (value: string) => {
    try {
      if (value.trim()) {
        const parsed = JSON.parse(value);
        setIsValidJson(true);
        return JSON.stringify(parsed, null, 2);
      }
      return value;
    } catch {
      setIsValidJson(false);
      return value;
    }
  };

  const handleJsonChange = (value: string) => {
    setJsonData(value);
    validateAndFormatJson(value);
  };

  const formatJson = () => {
    if (jsonData.trim()) {
      const formatted = validateAndFormatJson(jsonData);
      setJsonData(formatted);
    }
  };

  const flattenJson = (obj: any, prefix = '', result: any = {}): any => {
    for (let key in obj) {
      if (obj.hasOwnProperty(key)) {
        const newKey = prefix ? `${prefix}.${key}` : key;
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          flattenJson(obj[key], newKey, result);
        } else {
          result[newKey] = obj[key];
        }
      }
    }
    return result;
  };

  const unflattenJson = (obj: any): any => {
    const result: any = {};
    for (let key in obj) {
      if (obj.hasOwnProperty(key)) {
        const keys = key.split('.');
        let current = result;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) {
            current[keys[i]] = {};
          }
          current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = obj[key];
      }
    }
    return result;
  };

  const handleFlatten = () => {
    try {
      const parsed = JSON.parse(jsonData);
      const flattened = flattenJson(parsed);
      const formatted = JSON.stringify(flattened, null, 2);
      setJsonData(formatted);
      toast({
        title: "JSON flattened",
        description: "Your JSON has been flattened successfully."
      });
    } catch {
      toast({
        title: "Invalid JSON",
        description: "Please ensure your JSON is valid before flattening.",
        variant: "destructive"
      });
    }
  };

  const handleUnflatten = () => {
    try {
      const parsed = JSON.parse(jsonData);
      const unflattened = unflattenJson(parsed);
      const formatted = JSON.stringify(unflattened, null, 2);
      setJsonData(formatted);
      toast({
        title: "JSON unflattened",
        description: "Your JSON has been unflattened successfully."
      });
    } catch {
      toast({
        title: "Invalid JSON",
        description: "Please ensure your JSON is valid before unflattening.",
        variant: "destructive"
      });
    }
  };

  const downloadJson = () => {
    if (!isValidJson) {
      toast({
        title: "Invalid JSON",
        description: "Please fix JSON errors before downloading.",
        variant: "destructive"
      });
      return;
    }
    
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'processed-data.json';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download started",
      description: "Your JSON file is being downloaded."
    });
  };

  const downloadParquet = () => {
    // Placeholder for parquet export
    toast({
      title: "Parquet export",
      description: "Parquet export feature coming soon!"
    });
  };

  const sendMessage = () => {
    if (!currentMessage.trim()) return;
    
    const newMessages = [
      ...chatMessages,
      { role: 'user', content: currentMessage },
      { role: 'assistant', content: 'I can help you modify your JSON data. What changes would you like to make?' }
    ];
    
    setChatMessages(newMessages);
    setCurrentMessage('');
  };

  const resetToOriginal = () => {
    setJsonData(originalData);
    setIsValidJson(true);
    toast({
      title: "Reset successful",
      description: "JSON has been reset to original version."
    });
  };

  // Filter functions
  const applyFilter = () => {
    if (!isValidJson || !jsonData.trim()) {
      toast({
        title: "Invalid JSON",
        description: "Please ensure your JSON is valid before filtering.",
        variant: "destructive"
      });
      return;
    }

    try {
      const data = JSON.parse(jsonData);
      let result = data;

      switch (filterType) {
        case 'array':
          if (Array.isArray(data)) {
            if (filterKey && filterValue) {
              result = data.filter(item => 
                typeof item === 'object' && item[filterKey] === filterValue
              );
            } else if (filterExpression) {
              // Simple array filter by index or length
              const expr = filterExpression.toLowerCase();
              if (expr.includes('length')) {
                result = { length: data.length, data: data };
              } else if (expr.includes('first')) {
                result = data.slice(0, parseInt(expr.match(/\d+/)?.[0] || '1'));
              } else if (expr.includes('last')) {
                result = data.slice(-parseInt(expr.match(/\d+/)?.[0] || '1'));
              }
            }
          }
          break;

        case 'object':
          if (typeof data === 'object' && !Array.isArray(data)) {
            if (filterKey) {
              if (filterKey === '*') {
                result = Object.keys(data);
              } else {
                result = filterKey.split(',').reduce((acc: any, key: string) => {
                  const trimmedKey = key.trim();
                  if (data.hasOwnProperty(trimmedKey)) {
                    acc[trimmedKey] = data[trimmedKey];
                  }
                  return acc;
                }, {});
              }
            }
          }
          break;

        case 'value':
          if (filterValue) {
            const searchValue = filterValue.toLowerCase();
            const filterByValue = (obj: any, path = ''): any => {
              if (typeof obj === 'string' && obj.toLowerCase().includes(searchValue)) {
                return obj;
              }
              if (typeof obj === 'object' && obj !== null) {
                if (Array.isArray(obj)) {
                  return obj.filter(item => {
                    if (typeof item === 'string') {
                      return item.toLowerCase().includes(searchValue);
                    }
                    return filterByValue(item) !== null;
                  });
                } else {
                  const filtered: any = {};
                  for (const [key, value] of Object.entries(obj)) {
                    const filteredValue = filterByValue(value, `${path}.${key}`);
                    if (filteredValue !== null && filteredValue !== undefined) {
                      filtered[key] = filteredValue;
                    }
                  }
                  return Object.keys(filtered).length > 0 ? filtered : null;
                }
              }
              return null;
            };
            result = filterByValue(data) || {};
          }
          break;

        case 'path':
          if (filterPath) {
            try {
              const pathParts = filterPath.split('.');
              result = pathParts.reduce((current, part) => {
                if (current && typeof current === 'object') {
                  // Handle array indices
                  if (/^\d+$/.test(part)) {
                    return Array.isArray(current) ? current[parseInt(part)] : current;
                  }
                  // Handle wildcard
                  if (part === '*') {
                    return Array.isArray(current) ? current : Object.values(current);
                  }
                  return current[part];
                }
                return undefined;
              }, data);
            } catch (error) {
              toast({
                title: "Invalid path",
                description: "Please check your JSON path syntax.",
                variant: "destructive"
              });
              return;
            }
          }
          break;

        case 'expression':
          if (filterExpression) {
            try {
              // Simple expression evaluation (basic operations)
              if (filterExpression.includes('typeof')) {
                const typeFilter = filterExpression.match(/typeof\s*===?\s*["'](\w+)["']/)?.[1];
                if (typeFilter) {
                  const filterByType = (obj: any): any => {
                    if (Array.isArray(obj)) {
                      return obj.filter(item => typeof item === typeFilter);
                    }
                    if (typeof obj === 'object' && obj !== null) {
                      const filtered: any = {};
                      for (const [key, value] of Object.entries(obj)) {
                        if (typeof value === typeFilter) {
                          filtered[key] = value;
                        }
                      }
                      return filtered;
                    }
                    return typeof obj === typeFilter ? obj : null;
                  };
                  result = filterByType(data);
                }
              }
            } catch (error) {
              toast({
                title: "Invalid expression",
                description: "Please check your filter expression.",
                variant: "destructive"
              });
              return;
            }
          }
          break;
      }

      const formattedResult = JSON.stringify(result, null, 2);
      setFilteredData(formattedResult);
      setShowFilteredTab(true);
      
      toast({
        title: "Filter applied",
        description: "Filtered data is now available in the Filtered tab."
      });
    } catch (error) {
      toast({
        title: "Filter error",
        description: "An error occurred while applying the filter.",
        variant: "destructive"
      });
    }
  };

  const replaceWithFilteredData = () => {
    if (filteredData) {
      setJsonData(filteredData);
      setFilteredData('');
      setShowFilteredTab(false);
      setFilterPanelOpen(false);
      toast({
        title: "Data replaced",
        description: "Main data has been replaced with filtered results."
      });
    }
  };

  const downloadFilteredData = () => {
    if (!filteredData) {
      toast({
        title: "No filtered data",
        description: "Please apply a filter first.",
        variant: "destructive"
      });
      return;
    }
    
    const blob = new Blob([filteredData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'filtered-data.json';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download started",
      description: "Your filtered JSON file is being downloaded."
    });
  };

  const clearFilter = () => {
    setFilteredData('');
    setShowFilteredTab(false);
    setFilterType('');
    setFilterExpression('');
    setFilterKey('');
    setFilterValue('');
    setFilterPath('');
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Navigation */}
      <nav className="border-b border-border/10 backdrop-blur-sm bg-background/95">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 flex flex-col sm:flex-row gap-3 sm:gap-4 sm:justify-between sm:items-center">
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/dashboard')}
              className="hover:bg-secondary/80 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <FileJson className="w-6 h-6 sm:w-8 sm:h-8 text-primary shrink-0" />
              <Input
                value={documentTitle}
                onChange={(e) => setDocumentTitle(e.target.value)}
                className="text-lg sm:text-xl font-bold bg-transparent border-none focus:ring-0 text-foreground min-w-0 flex-1"
                placeholder="Document title"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
            <Button 
              variant="default" 
              size="sm"
              onClick={saveDocument} 
              disabled={saving}
              className="shadow-sm hover:shadow-md transition-all duration-200"
            >
              <Save className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save'}</span>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="transition-all duration-200 hover:bg-secondary/50"
            >
              <Upload className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Upload</span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="transition-all duration-200 hover:bg-secondary/50">
                  <Menu className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Tools</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleFlatten}>
                  <FileText className="w-4 h-4 mr-2" />
                  Flatten JSON
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleUnflatten}>
                  <FileText className="w-4 h-4 mr-2" />
                  Unflatten JSON
                </DropdownMenuItem>
                <DropdownMenuItem onClick={downloadJson}>
                  <Download className="w-4 h-4 mr-2" />
                  Export as JSON
                </DropdownMenuItem>
                <DropdownMenuItem onClick={downloadParquet}>
                  <Database className="w-4 h-4 mr-2" />
                  Export as Parquet
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Sheet open={aiChatOpen} onOpenChange={setAiChatOpen}>
              <SheetTrigger asChild>
                <Button variant="glow">
                  <Bot className="w-4 h-4" />
                  AI Assistant
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[400px] bg-gradient-card border-l border-border/20">
                <SheetHeader>
                  <SheetTitle className="text-foreground">AI Assistant</SheetTitle>
                </SheetHeader>
                
                <div className="flex flex-col h-full">
                  <div className="flex-1 space-y-4 py-4">
                    {chatMessages.map((message, index) => (
                      <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg ${
                          message.role === 'user' 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-secondary text-secondary-foreground'
                        }`}>
                          {message.content}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-border/20 pt-4">
                    <div className="flex space-x-2">
                      <Textarea
                        placeholder="Ask AI to modify your JSON..."
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        className="min-h-[40px] resize-none"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                          }
                        }}
                      />
                      <Button onClick={sendMessage} variant="default">
                        Send
                      </Button>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>

      {/* Main Editor */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main JSON Editor Panel */}
          <div className="lg:col-span-3">
            <Card className="bg-gradient-card border-border/20 shadow-elevated h-[600px]">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center space-x-4">
                  <CardTitle className="text-foreground">JSON Editor</CardTitle>
                  {hasChanges && (
                    <span className="px-2 py-1 bg-primary/20 text-primary text-xs rounded-full">
                      Changes detected
                    </span>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={formatJson}>
                    <Maximize2 className="w-4 h-4" />
                    Format
                  </Button>
                  <Button variant="outline" size="sm" onClick={resetToOriginal}>
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </Button>
                  
                  <Sheet open={filterPanelOpen} onOpenChange={setFilterPanelOpen}>
                    <SheetTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Filter className="w-4 h-4" />
                        Filter
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-[400px] bg-gradient-card border-l border-border/20">
                      <SheetHeader>
                        <SheetTitle className="text-foreground">Data Filter</SheetTitle>
                      </SheetHeader>
                      
                      <div className="flex flex-col h-full py-4 space-y-4">
                        {/* Filter Type Selection */}
                        <div className="space-y-2">
                          <Label>Filter Type</Label>
                          <Select value={filterType} onValueChange={setFilterType}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select filter type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="array">Array Filter</SelectItem>
                              <SelectItem value="object">Object Key Filter</SelectItem>
                              <SelectItem value="value">Value-based Filter</SelectItem>
                              <SelectItem value="path">JSON Path Filter</SelectItem>
                              <SelectItem value="expression">Expression Filter</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Dynamic Filter Options */}
                        {filterType === 'array' && (
                          <div className="space-y-4">
                            <div className="space-y-3">
                              <Label className="text-sm font-medium">Filter by Property</Label>
                              <Input
                                placeholder="Property name (e.g., 'status')"
                                value={filterKey}
                                onChange={(e) => setFilterKey(e.target.value)}
                                className="h-12 text-sm px-4"
                              />
                            </div>
                            <div className="space-y-3">
                              <Label className="text-sm font-medium">Property Value</Label>
                              <Input
                                placeholder="Value to match (e.g., 'active')"
                                value={filterValue}
                                onChange={(e) => setFilterValue(e.target.value)}
                                className="h-12 text-sm px-4"
                              />
                            </div>
                            <div className="space-y-3">
                              <Label className="text-sm font-medium">Or use Expression</Label>
                              <Input
                                placeholder="e.g., 'first 5', 'last 3', 'length'"
                                value={filterExpression}
                                onChange={(e) => setFilterExpression(e.target.value)}
                                className="h-12 text-sm px-4"
                              />
                            </div>
                          </div>
                        )}

                        {filterType === 'object' && (
                          <div className="space-y-3">
                            <Label className="text-sm font-medium">Keys to Extract</Label>
                            <Input
                              placeholder="e.g., 'name,age,email' or '*' for all keys"
                              value={filterKey}
                              onChange={(e) => setFilterKey(e.target.value)}
                              className="h-12 text-sm px-4"
                            />
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              Comma-separated keys, or * to get all property names
                            </p>
                          </div>
                        )}

                        {filterType === 'value' && (
                          <div className="space-y-3">
                            <Label className="text-sm font-medium">Search Value</Label>
                            <Input
                              placeholder="Value to search for"
                              value={filterValue}
                              onChange={(e) => setFilterValue(e.target.value)}
                              className="h-12 text-sm px-4"
                            />
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              Searches for this value in all string fields
                            </p>
                          </div>
                        )}

                        {filterType === 'path' && (
                          <div className="space-y-3">
                            <Label className="text-sm font-medium">JSON Path</Label>
                            <Input
                              placeholder="e.g., 'users.0.name' or 'data.*'"
                              value={filterPath}
                              onChange={(e) => setFilterPath(e.target.value)}
                              className="h-12 text-sm px-4"
                            />
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              Use dot notation. * for wildcard, numbers for array indices
                            </p>
                          </div>
                        )}

                        {filterType === 'expression' && (
                          <div className="space-y-3">
                            <Label className="text-sm font-medium">Filter Expression</Label>
                            <Textarea
                              placeholder="e.g., typeof === 'string'"
                              value={filterExpression}
                              onChange={(e) => setFilterExpression(e.target.value)}
                              className="min-h-[100px] text-sm px-4 py-3"
                            />
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              Simple expressions like typeof checks
                            </p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="space-y-2 pt-4">
                          <Button 
                            onClick={applyFilter} 
                            disabled={!filterType}
                            className="w-full"
                          >
                            <Search className="w-4 h-4 mr-2" />
                            Apply Filter
                          </Button>
                          
                          {filteredData && (
                            <>
                              <Button 
                                onClick={downloadFilteredData}
                                variant="outline"
                                className="w-full"
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download Filtered Data
                              </Button>
                              
                              <Button 
                                onClick={replaceWithFilteredData}
                                variant="secondary"
                                className="w-full"
                              >
                                Replace Main Data
                              </Button>
                              
                              <Button 
                                onClick={clearFilter}
                                variant="ghost"
                                className="w-full"
                              >
                                Clear Filter
                              </Button>
                            </>
                          )}
                        </div>

                        {/* Preview */}
                        {filteredData && (
                          <div className="flex-1 min-h-0">
                            <Label>Preview</Label>
                            <Textarea
                              value={filteredData.slice(0, 500) + (filteredData.length > 500 ? '...' : '')}
                              readOnly
                              className="h-32 mt-2 text-xs font-mono bg-muted/20"
                            />
                          </div>
                        )}
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </CardHeader>
              <CardContent className="h-[500px]">
                <Tabs defaultValue="main" className="h-full">
                  <TabsList className={`grid w-full ${showFilteredTab ? 'grid-cols-4' : 'grid-cols-3'}`}>
                    <TabsTrigger value="main" className="flex items-center space-x-2">
                      <Edit3 className="w-4 h-4" />
                      <span>Main</span>
                    </TabsTrigger>
                    <TabsTrigger value="changed" disabled={!hasChanges} className="flex items-center space-x-2">
                      <FileText className="w-4 h-4" />
                      <span>Changed</span>
                    </TabsTrigger>
                    <TabsTrigger value="unchanged" disabled={!hasChanges} className="flex items-center space-x-2">
                      <Eye className="w-4 h-4" />
                      <span>Unchanged</span>
                    </TabsTrigger>
                    {showFilteredTab && (
                      <TabsTrigger value="filtered" className="flex items-center space-x-2">
                        <Filter className="w-4 h-4" />
                        <span>Filtered</span>
                      </TabsTrigger>
                    )}
                  </TabsList>

                  <TabsContent value="main" className="h-[420px] mt-4">
                    <Textarea
                      value={jsonData}
                      onChange={(e) => handleJsonChange(e.target.value)}
                      placeholder="Upload a JSON file or paste your JSON data here..."
                      className={`h-full font-mono text-sm resize-none ${
                        !isValidJson ? 'border-destructive' : ''
                      }`}
                    />
                    {!isValidJson && (
                      <p className="text-destructive text-sm mt-2">
                        Invalid JSON format. Please check your syntax.
                      </p>
                    )}
                  </TabsContent>

                  <TabsContent value="changed" className="h-[420px] mt-4">
                    <Textarea
                      value={getChangedData}
                      readOnly
                      placeholder="Changed data will appear here when you modify the JSON..."
                      className="h-full font-mono text-sm resize-none bg-muted/20 border-primary/20"
                    />
                    <p className="text-muted-foreground text-xs mt-2">
                      This panel shows only the fields that have been modified from the original data.
                    </p>
                  </TabsContent>

                  <TabsContent value="unchanged" className="h-[420px] mt-4">
                    <Textarea
                      value={getUnchangedData}
                      readOnly
                      placeholder="Unchanged data will appear here when you modify the JSON..."
                      className="h-full font-mono text-sm resize-none bg-muted/20 border-secondary/20"
                    />
                    <p className="text-muted-foreground text-xs mt-2">
                      This panel shows the fields that remain unchanged from the original data.
                    </p>
                  </TabsContent>

                  {showFilteredTab && (
                    <TabsContent value="filtered" className="h-[420px] mt-4">
                      <Textarea
                        value={filteredData}
                        readOnly
                        placeholder="Filtered data will appear here when you apply a filter..."
                        className="h-full font-mono text-sm resize-none bg-primary/5 border-primary/20"
                      />
                      <div className="flex justify-between items-center mt-2">
                        <p className="text-muted-foreground text-xs">
                          This panel shows the result of your applied filter.
                        </p>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" onClick={downloadFilteredData}>
                            <Download className="w-3 h-3 mr-1" />
                            Download
                          </Button>
                          <Button size="sm" variant="secondary" onClick={replaceWithFilteredData}>
                            Replace Main
                          </Button>
                        </div>
                      </div>
                    </TabsContent>
                  )}
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="bg-gradient-card border-border/20">
              <CardHeader>
                <CardTitle className="text-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" onClick={handleFlatten} className="w-full">
                  Flatten JSON
                </Button>
                <Button variant="outline" onClick={handleUnflatten} className="w-full">
                  Unflatten JSON
                </Button>
                <Button variant="default" onClick={downloadJson} className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Download JSON
                </Button>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="bg-gradient-card border-border/20">
              <CardHeader>
                <CardTitle className="text-foreground">Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Characters:</span>
                    <span className="text-foreground">{jsonData.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Lines:</span>
                    <span className="text-foreground">{jsonData.split('\n').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <span className={isValidJson ? 'text-primary' : 'text-destructive'}>
                      {isValidJson ? 'Valid' : 'Invalid'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JsonEditor;