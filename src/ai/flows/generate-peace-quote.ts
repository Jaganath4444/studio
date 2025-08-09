
'use server';

/**
 * @fileOverview AI agent that generates motivational quotes from famous figures aligned with a given theme.
 *
 * - generateQuote - A function that handles the quote generation process.
 * - GenerateQuoteInput - The input type for the generateQuote function.
 * - GenerateQuoteOutput - The return type for the generateQuote function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuoteInputSchema = z.object({
  theme: z.string().describe('The theme for the quote (e.g., peace, love, success).'),
  seed: z.string().optional().describe('Optional seed to ensure consistent quote generation.'),
});
export type GenerateQuoteInput = z.infer<typeof GenerateQuoteInputSchema>;

const GenerateQuoteOutputSchema = z.object({
  quote: z.string().describe('The generated motivational quote.'),
  author: z.string().describe('The author of the quote.'),
  isThemeAligned: z.boolean().describe('Whether the quote aligns with the provided theme.'),
});
export type GenerateQuoteOutput = z.infer<typeof GenerateQuoteOutputSchema>;

export async function generateQuote(input: GenerateQuoteInput): Promise<GenerateQuoteOutput> {
  return generateQuoteFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuotePrompt',
  input: {schema: GenerateQuoteInputSchema},
  output: {schema: GenerateQuoteOutputSchema},
  prompt: `You are an AI that generates motivational quotes from famous figures. The quotes should be aligned with the theme provided by the user.

Theme: {{{theme}}}

Generate a quote and the author of the quote. Set isThemeAligned to true if the quote is related to the theme, otherwise false.

Seed: {{{seed}}}
`,
});

const generateQuoteFlow = ai.defineFlow(
  {
    name: 'generateQuoteFlow',
    inputSchema: GenerateQuoteInputSchema,
    outputSchema: GenerateQuoteOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
