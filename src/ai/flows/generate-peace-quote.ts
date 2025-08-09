'use server';

/**
 * @fileOverview AI agent that generates motivational quotes from famous figures aligned with the 'peace' theme.
 *
 * - generatePeaceQuote - A function that handles the peace quote generation process.
 * - GeneratePeaceQuoteInput - The input type for the generatePeaceQuote function.
 * - GeneratePeaceQuoteOutput - The return type for the generatePeaceQuote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePeaceQuoteInputSchema = z.object({
  seed: z.string().optional().describe('Optional seed to ensure consistent quote generation.'),
});
export type GeneratePeaceQuoteInput = z.infer<typeof GeneratePeaceQuoteInputSchema>;

const GeneratePeaceQuoteOutputSchema = z.object({
  quote: z.string().describe('The generated motivational quote.'),
  author: z.string().describe('The author of the quote.'),
  isPeaceThemed: z.boolean().describe('Whether the quote aligns with the peace theme.'),
});
export type GeneratePeaceQuoteOutput = z.infer<typeof GeneratePeaceQuoteOutputSchema>;

export async function generatePeaceQuote(input: GeneratePeaceQuoteInput): Promise<GeneratePeaceQuoteOutput> {
  return generatePeaceQuoteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePeaceQuotePrompt',
  input: {schema: GeneratePeaceQuoteInputSchema},
  output: {schema: GeneratePeaceQuoteOutputSchema},
  prompt: `You are an AI that generates motivational quotes from famous figures. The quotes should be aligned with the theme of peace.

Generate a quote and the author of the quote.  Set isPeaceThemed to true if the quote is related to peace, otherwise false.

Seed: {{{seed}}}
`,
});

const generatePeaceQuoteFlow = ai.defineFlow(
  {
    name: 'generatePeaceQuoteFlow',
    inputSchema: GeneratePeaceQuoteInputSchema,
    outputSchema: GeneratePeaceQuoteOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
