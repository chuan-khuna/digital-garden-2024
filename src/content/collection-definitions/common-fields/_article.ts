import { z } from 'astro/zod'
import { evergreenStages } from './_evergreen-stages'
import { ogStyleChoices } from './_og-styles'

export const articleSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  // created date
  date: z.string().optional(),
  // updated date
  updated: z.string().optional(),
  aliases: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  stage: evergreenStages,
  ogStyle: ogStyleChoices,
  // how much an LLM wrote: 'assist' (helped rephrase, paraphrase, summarise my own notes)
  // or 'generate' (the LLM summarised it and I posted it, no personal opinion). Omit for no AI label.
  llmAssistedLevel: z.enum(['assist', 'generate']).optional(),
})
