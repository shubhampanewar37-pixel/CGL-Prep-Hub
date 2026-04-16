import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetQuestion } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Clock, BookOpen, CheckCircle2, Eye } from "lucide-react";

export function QuestionDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  
  const [revealed, setRevealed] = useState(false);

  const { data: question, isLoading, isError } = useGetQuestion(id, {
    query: {
      enabled: !!id,
    }
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-10 w-32" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48 mb-4" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-5/6" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !question) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <h2 className="text-2xl font-bold text-destructive">Question Not Found</h2>
        <p className="text-muted-foreground mt-2 mb-6">The question you're looking for doesn't exist or has been removed.</p>
        <Link href="/questions">
          <Button><ArrowLeft className="mr-2 h-4 w-4" /> Back to Question Bank</Button>
        </Link>
      </div>
    );
  }

  const options = [
    { key: 'A', text: question.optionA },
    { key: 'B', text: question.optionB },
    { key: 'C', text: question.optionC },
    { key: 'D', text: question.optionD },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <Link href="/questions">
          <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-muted-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Questions
          </Button>
        </Link>
      </div>

      <Card className="overflow-hidden border-border/80 shadow-md">
        <CardHeader className="bg-muted/20 pb-6 border-b border-border/40">
          <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="font-mono text-sm px-3 py-1">
                <Clock className="h-3.5 w-3.5 mr-1.5" /> SSC CGL {question.year}
              </Badge>
              <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 text-sm px-3 py-1">
                <BookOpen className="h-3.5 w-3.5 mr-1.5" /> {question.subject}
              </Badge>
            </div>
            <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
              ID: {question.id}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-semibold leading-relaxed text-foreground">
            {question.question}
          </h1>
        </CardHeader>
        
        <CardContent className="pt-8 space-y-8">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Answer Options</h3>
            <div className="grid grid-cols-1 gap-3">
              {options.map((opt) => {
                const isCorrect = revealed && question.correctOption === opt.key;
                
                return (
                  <div 
                    key={opt.key}
                    className={`p-4 rounded-xl border-2 flex items-center gap-4 transition-all ${
                      isCorrect 
                        ? 'bg-green-500/10 border-green-500/40 text-green-800 dark:text-green-300' 
                        : revealed 
                          ? 'bg-background border-border/30 opacity-60' 
                          : 'bg-background border-border hover:border-primary/30 hover:bg-muted/20'
                    }`}
                  >
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      isCorrect
                        ? 'bg-green-500 text-white shadow-sm'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {opt.key}
                    </div>
                    <span className={`text-base ${isCorrect ? 'font-medium' : ''}`}>{opt.text}</span>
                    
                    {isCorrect && (
                      <CheckCircle2 className="h-5 w-5 text-green-500 ml-auto" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {!revealed ? (
            <div className="flex justify-center pt-4">
              <Button size="lg" onClick={() => setRevealed(true)} className="w-full md:w-auto px-8 font-semibold shadow-sm">
                <Eye className="mr-2 h-5 w-5" /> Reveal Correct Answer
              </Button>
            </div>
          ) : (
            <div className="mt-8 pt-6 border-t border-border animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                <h3 className="text-lg font-bold text-primary mb-3 flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Detailed Explanation
                </h3>
                <div className="prose prose-sm dark:prose-invert max-w-none text-foreground/90">
                  {question.explanation ? (
                    <p className="whitespace-pre-wrap leading-relaxed text-base">{question.explanation}</p>
                  ) : (
                    <p className="italic text-muted-foreground">No detailed explanation provided for this question.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
