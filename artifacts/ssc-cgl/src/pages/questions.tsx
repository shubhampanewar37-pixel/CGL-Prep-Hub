import { useState } from "react";
import { Link } from "wouter";
import { 
  useListQuestions, 
  useGetAvailableSubjects, 
  useGetAvailableYears,
  Question
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ChevronLeft, ChevronRight, Eye, EyeOff, BookOpen, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Questions() {
  const [page, setPage] = useState(1);
  const [subject, setSubject] = useState<string>("all");
  const [year, setYear] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

  // Debounce search
  useState(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 on new search
    }, 500);
    return () => clearTimeout(handler);
  });

  const { data: subjects } = useGetAvailableSubjects();
  const { data: years } = useGetAvailableYears();

  const queryParams = {
    page,
    limit: 10,
    ...(subject !== "all" && { subject }),
    ...(year !== "all" && { year: parseInt(year) }),
    ...(debouncedSearch && { search: debouncedSearch })
  };

  const { data: questionsData, isLoading, isFetching } = useListQuestions(queryParams, {
    query: { keepPreviousData: true }
  });

  const handleSubjectChange = (val: string) => {
    setSubject(val);
    setPage(1);
  };

  const handleYearChange = (val: string) => {
    setYear(val);
    setPage(1);
  };

  const toggleAnswer = (id: number) => {
    setRevealedAnswers(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Question Bank</h1>
          <p className="text-muted-foreground mt-1">Browse, filter, and practice previous year questions.</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-card shadow-sm border-border/60">
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search questions..." 
              className="pl-9 bg-background"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="md:col-span-3">
            <Select value={subject} onValueChange={handleSubjectChange}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects?.subjects.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="md:col-span-3">
            <Select value={year} onValueChange={handleYearChange}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="All Years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years?.years.map(y => (
                  <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      <div className="space-y-6">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <Card key={i} className="opacity-50">
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-full mb-2" />
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mt-4">
                  {Array(4).fill(0).map((_, j) => (
                    <Skeleton key={j} className="h-10 w-full rounded-md" />
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        ) : questionsData?.questions && questionsData.questions.length > 0 ? (
          <>
            <div className="text-sm font-medium text-muted-foreground flex items-center justify-between">
              <span>Showing {questionsData.questions.length} of {questionsData.total} questions</span>
              {isFetching && <span className="text-primary text-xs flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div> Updating...</span>}
            </div>
            
            <div className="space-y-6">
              {questionsData.questions.map((q: Question, index) => {
                const isRevealed = revealedAnswers[q.id];
                const options = [
                  { key: 'A', text: q.optionA },
                  { key: 'B', text: q.optionB },
                  { key: 'C', text: q.optionC },
                  { key: 'D', text: q.optionD },
                ];
                
                return (
                  <Card key={q.id} className="overflow-hidden border-border/80 shadow-sm transition-all hover:shadow-md">
                    <CardHeader className="bg-muted/20 pb-4 border-b border-border/40">
                      <div className="flex justify-between items-start gap-4 mb-2">
                        <div className="flex gap-2">
                          <Badge variant="secondary" className="font-mono bg-secondary/50 hover:bg-secondary/70">
                            <Clock className="h-3 w-3 mr-1" /> {q.year}
                          </Badge>
                          <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5">
                            <BookOpen className="h-3 w-3 mr-1" /> {q.subject}
                          </Badge>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                          ID: {q.id}
                        </span>
                      </div>
                      <h3 className="text-lg font-medium leading-relaxed">
                        <span className="text-primary font-bold mr-2">Q{((page - 1) * 10) + index + 1}.</span>
                        {q.question}
                      </h3>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {options.map((opt) => (
                          <div 
                            key={opt.key}
                            className={`p-3 rounded-lg border flex items-start gap-3 transition-colors ${
                              isRevealed && q.correctOption === opt.key 
                                ? 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400 font-medium' 
                                : 'bg-background border-border/50'
                            }`}
                          >
                            <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              isRevealed && q.correctOption === opt.key
                                ? 'bg-green-500 text-white'
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              {opt.key}
                            </span>
                            <span className="pt-0.5">{opt.text}</span>
                          </div>
                        ))}
                      </div>
                      
                      {isRevealed && q.explanation && (
                        <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/10">
                          <h4 className="font-bold text-sm text-primary mb-2">Explanation:</h4>
                          <p className="text-sm leading-relaxed text-muted-foreground">{q.explanation}</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="bg-muted/10 border-t border-border/40 py-3 flex justify-between">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => toggleAnswer(q.id)}
                        className={isRevealed ? "text-primary" : "text-muted-foreground"}
                      >
                        {isRevealed ? (
                          <><EyeOff className="h-4 w-4 mr-2" /> Hide Answer</>
                        ) : (
                          <><Eye className="h-4 w-4 mr-2" /> Reveal Answer</>
                        )}
                      </Button>
                      
                      <Link href={`/questions/${q.id}`}>
                        <Button variant="outline" size="sm" className="font-medium text-xs">
                          View Details
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
            
            {/* Pagination */}
            {questionsData.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <Button 
                  variant="outline" 
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <div className="text-sm font-medium mx-4">
                  Page {page} of {questionsData.totalPages}
                </div>
                <Button 
                  variant="outline" 
                  disabled={page === questionsData.totalPages}
                  onClick={() => setPage(p => Math.min(questionsData.totalPages, p + 1))}
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 px-4 bg-card border border-dashed rounded-xl">
            <DatabaseIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No questions found</h3>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              We couldn't find any questions matching your current filters. Try adjusting your search criteria.
            </p>
            {(subject !== 'all' || year !== 'all' || search !== '') && (
              <Button 
                variant="outline" 
                className="mt-6"
                onClick={() => {
                  setSubject('all');
                  setYear('all');
                  setSearch('');
                  setPage(1);
                }}
              >
                Clear all filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function DatabaseIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  );
}
