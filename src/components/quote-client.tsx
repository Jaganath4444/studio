"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import { generatePeaceQuote, type GeneratePeaceQuoteOutput } from '@/ai/flows/generate-peace-quote';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Bird, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from "@/hooks/use-toast";

const QUOTE_INTERVAL_SECONDS = 10;

export default function QuoteClient() {
  const [quoteData, setQuoteData] = useState<GeneratePeaceQuoteOutput | null>(null);
  const [countdown, setCountdown] = useState(QUOTE_INTERVAL_SECONDS);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [isChanging, setIsChanging] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchQuote = useCallback(async () => {
    if (isChanging) return;

    setIsChanging(true);
    
    // For smooth UI, let fade-out complete before fetching
    if (quoteData) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    let newQuote: GeneratePeaceQuoteOutput | null = null;
    let attempts = 0;
    while ((!newQuote || !newQuote.isPeaceThemed) && attempts < 5) {
      try {
        newQuote = await generatePeaceQuote({ seed: new Date().toISOString() + attempts });
        attempts++;
      } catch (error) {
        console.error("Failed to generate quote:", error);
        toast({
          title: "Error",
          description: "Could not fetch a new quote. Please try again later.",
          variant: "destructive"
        });
        setIsChanging(false);
        setIsLoading(false);
        return;
      }
    }
    
    setQuoteData(newQuote);
    setIsLoading(false);
    setIsChanging(false);
  }, [isChanging, quoteData, toast]);

  useEffect(() => {
    fetchQuote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
      setCountdown(prev => {
        if (prev <= 1) {
          fetchQuote();
          return QUOTE_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchQuote]);

  const formattedTime = useMemo(() => format(currentDateTime, 'h:mm:ss a'), [currentDateTime]);
  const formattedDate = useMemo(() => format(currentDateTime, 'EEEE, MMMM d, yyyy'), [currentDateTime]);

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (countdown / QUOTE_INTERVAL_SECONDS) * circumference;

  return (
    <div className="w-full max-w-3xl p-4">
      <Card className="w-full text-center bg-card/80 backdrop-blur-sm border-2 shadow-2xl rounded-3xl overflow-hidden">
        <CardHeader className="p-6 bg-black/5">
          <div className="flex justify-between items-center text-muted-foreground">
            <div className="flex items-center gap-3 text-left">
              <Clock className="h-5 w-5" />
              <div>
                <p className="font-mono font-semibold text-base text-card-foreground">{formattedTime}</p>
                <p className="text-xs">{formattedDate}</p>
              </div>
            </div>
            <Bird className="h-9 w-9 text-card-foreground/70" />
          </div>
        </CardHeader>
        <CardContent className="min-h-[250px] flex items-center justify-center p-6 md:p-12">
          {isLoading ? (
            <div className="space-y-4 w-full">
              <Skeleton className="h-8 w-3/4 mx-auto bg-black/10" />
              <Skeleton className="h-8 w-1/2 mx-auto bg-black/10" />
              <Skeleton className="h-6 w-1/4 mx-auto mt-4 bg-black/10" />
            </div>
          ) : (
            <div
              className={cn(
                "transition-all duration-500 ease-in-out",
                isChanging ? "opacity-0 scale-95" : "opacity-100 scale-100"
              )}
            >
              <blockquote className="text-2xl md:text-4xl font-medium leading-snug">
                &ldquo;{quoteData?.quote}&rdquo;
              </blockquote>
              <p className="mt-6 text-xl font-bold text-card-foreground/80">- {quoteData?.author}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col items-center justify-center gap-2 p-6 bg-black/5">
          <div className="relative h-20 w-20">
            <svg className="h-full w-full" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-current text-primary"
                strokeOpacity="0.2"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-current text-accent-foreground"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold font-mono text-card-foreground">
              {countdown}
            </div>
          </div>
          <p className="text-xs text-muted-foreground tracking-widest uppercase">Next Quote</p>
        </CardFooter>
      </Card>
    </div>
  );
}
