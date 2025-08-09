
'use server';

/**
 * @fileOverview AI agent that generates a list of motivational quotes from famous figures aligned with a given theme.
 *
 * - generateQuotes - A function that handles the quote generation process.
 * - GenerateQuotesInput - The input type for the generateQuotes function.
 * - GenerateQuotesOutput - The return type for the generateQuotes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuotesInputSchema = z.object({
  theme: z.string().describe('The theme for the quotes (e.g., peace, love, success).'),
  seed: z.string().optional().describe('Optional seed to ensure consistent quote generation.'),
});
export type GenerateQuotesInput = z.infer<typeof GenerateQuotesInputSchema>;

const QuoteSchema = z.object({
    quote: z.string().describe('The generated motivational quote.'),
    author: z.string().describe('The author of the quote.'),
});

const GenerateQuotesOutputSchema = z.object({
  quotes: z.array(QuoteSchema).describe('A list of 10 motivational quotes.'),
});
export type GenerateQuotesOutput = z.infer<typeof GenerateQuotesOutputSchema>;

export async function generateQuotes(input: GenerateQuotesInput): Promise<GenerateQuotesOutput> {
  return generateQuotesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuotesPrompt',
  input: {schema: GenerateQuotesInputSchema},
  output: {schema: GenerateQuotesOutputSchema},
  prompt: `You are an AI that generates motivational quotes from famous figures. The quotes should be aligned with the theme provided by the user.

Theme: {{{theme}}}

Generate a list of 10 quotes with their authors.

Seed: {{{seed}}}
`,
});

const generateQuotesFlow = ai.defineFlow(
  {
    name: 'generateQuotesFlow',
    inputSchema: GenerateQuotesInputSchema,
    outputSchema: GenerateQuotesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
