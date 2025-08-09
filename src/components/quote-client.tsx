
"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { generateQuotes, type GenerateQuotesOutput } from '@/ai/flows/generate-quotes-flow';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Bot, Clock, Search, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from "@/hooks/use-toast";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay"

export default function QuoteClient() {
  const [quotesData, setQuotesData] = useState<GenerateQuotesOutput | null>(null);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [theme, setTheme] = useState('inspiration');
  const [inputValue, setInputValue] = useState('inspiration');
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  const [count, setCount] = useState(0)
  const plugin = useRef(
    Autoplay({ delay: 10000, stopOnInteraction: true, stopOnMouseEnter: true })
  )

  const fetchQuotes = useCallback(async (newTheme?: string) => {
    const currentTheme = newTheme || theme;
    setIsLoading(true);
    
    try {
      const newQuotes = await generateQuotes({ theme: currentTheme, seed: new Date().toISOString() });
      setQuotesData(newQuotes);
    } catch (error) {
      console.error("Failed to generate quotes:", error);
      toast({
        title: "Error",
        description: "Could not fetch new quotes. Please try again later.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [theme, toast]);

  useEffect(() => {
    fetchQuotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  useEffect(() => {
    if (!carouselApi) {
      return
    }
 
    setCount(carouselApi.scrollSnapList().length)
    setCurrent(carouselApi.selectedScrollSnap() + 1)
 
    carouselApi.on("select", () => {
      setCurrent(carouselApi.selectedScrollSnap() + 1)
    })
  }, [carouselApi])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleThemeChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if(inputValue) {
      setTheme(inputValue);
      fetchQuotes(inputValue);
    }
  };
  
  const handleRefresh = () => {
    fetchQuotes(theme);
  }

  const formattedTime = useMemo(() => format(currentDateTime, 'h:mm:ss a'), [currentDateTime]);
  const formattedDate = useMemo(() => format(currentDateTime, 'EEEE, MMMM d, yyyy'), [currentDateTime]);

  return (
    <div className="w-full max-w-3xl p-4">
       <form onSubmit={handleThemeChange} className="flex w-full items-center space-x-2 mb-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Enter a theme (e.g. love, success)"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit">Find Quotes</Button>
          <Button type="button" variant="outline" size="icon" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
          </Button>
        </form>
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
            <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-card-foreground/70">Powered by Gemini</span>
                <Bot className="h-7 w-7 text-card-foreground/70" />
            </div>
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
            <Carousel 
              setApi={setCarouselApi} 
              className="w-full max-w-xl"
              plugins={[plugin.current]}
              onMouseEnter={plugin.current.stop}
              onMouseLeave={plugin.current.reset}
            >
              <CarouselContent>
                {quotesData?.quotes.map((quoteData, index) => (
                  <CarouselItem key={index}>
                    <div className="p-1">
                       <blockquote className="text-2xl md:text-4xl font-medium leading-snug">
                          &ldquo;{quoteData?.quote}&rdquo;
                        </blockquote>
                        <p className="mt-6 text-xl font-bold text-card-foreground/80">- {quoteData?.author}</p>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          )}
        </CardContent>
        <CardFooter className="flex flex-col items-center justify-center gap-2 p-6 bg-black/5">
           <div className="py-2 text-center text-sm text-muted-foreground">
              Quote {current} of {count}
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}
