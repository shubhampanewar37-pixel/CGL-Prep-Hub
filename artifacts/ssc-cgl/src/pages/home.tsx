import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Trophy, Clock, Brain, Search, Database } from "lucide-react";
import { useGetAvailableSubjects, useGetAvailableYears } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export function Home() {
  const { data: subjects, isLoading: isLoadingSubjects } = useGetAvailableSubjects();
  const { data: years, isLoading: isLoadingYears } = useGetAvailableYears();

  return (
    <div className="flex flex-col gap-12 pb-12">
      {/* Hero Section */}
      <section className="bg-primary/5 border border-primary/20 rounded-2xl p-8 md:p-16 text-center space-y-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Trophy className="h-4 w-4" />
            <span>Master the Staff Selection Commission CGL Exam</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground">
            The Definitive <span className="text-primary">SSC CGL</span> Question Bank
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            A comprehensive, meticulously organized archive of previous year questions. 
            Analyze patterns, test your knowledge, and prepare with authority.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link href="/questions">
              <Button size="lg" className="h-12 px-8 text-lg font-semibold shadow-lg">
                <BookOpen className="mr-2 h-5 w-5" /> Start Practicing
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="h-12 px-8 text-lg">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <Database className="h-10 w-10 text-primary mb-4" />
            <CardTitle>Extensive Archive</CardTitle>
            <CardDescription>Thousands of authentic previous year questions from Tier I and Tier II examinations.</CardDescription>
          </CardHeader>
        </Card>
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <Search className="h-10 w-10 text-primary mb-4" />
            <CardTitle>Smart Filtering</CardTitle>
            <CardDescription>Isolate your weak areas by filtering questions by specific subjects, topics, and examination years.</CardDescription>
          </CardHeader>
        </Card>
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <Brain className="h-10 w-10 text-primary mb-4" />
            <CardTitle>Detailed Explanations</CardTitle>
            <CardDescription>Don't just memorize the answer. Understand the underlying concepts with expert explanations.</CardDescription>
          </CardHeader>
        </Card>
      </section>

      {/* Browse by Subject/Year */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="space-y-6">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">Browse by Subject</h2>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {isLoadingSubjects ? (
              Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)
            ) : subjects?.subjects && subjects.subjects.length > 0 ? (
              subjects.subjects.map(subject => (
                <Link key={subject} href={`/questions?subject=${encodeURIComponent(subject)}`}>
                  <Card className="hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer h-full">
                    <CardContent className="p-4 flex items-center justify-between">
                      <span className="font-semibold text-sm md:text-base">{subject}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))
            ) : (
              <div className="col-span-2 text-muted-foreground p-4 bg-muted/30 rounded-lg text-center">
                No subjects available yet.
              </div>
            )}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <Clock className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">Browse by Year</h2>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {isLoadingYears ? (
              Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-24 rounded-full" />)
            ) : years?.years && years.years.length > 0 ? (
              years.years.map(year => (
                <Link key={year} href={`/questions?year=${year}`}>
                  <Button variant="outline" className="rounded-full font-mono text-base hover:bg-primary hover:text-primary-foreground hover:border-primary">
                    {year}
                  </Button>
                </Link>
              ))
            ) : (
              <div className="w-full text-muted-foreground p-4 bg-muted/30 rounded-lg text-center">
                No years available yet.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
