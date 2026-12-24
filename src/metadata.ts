import { parse } from 'yaml';
import { z } from 'zod';

export function parseMetadata(source: string, origin: string): Metadata {
  const result = scheme.safeParse(parse(source));
  if (!result.success) throw new Error(`Invalid action metadata in ${origin}:\n${z.prettifyError(result.error)}`);

  return result.data;
}

// The runner passes all inputs as strings (true === 'true', missing default === '').
const text = z.union([z.string(), z.number(), z.boolean()]).transform(String);

const input = z
  .object({ required: text.nullish(), default: text.nullish() })
  .nullish()
  .transform((input) => ({ required: input?.required === 'true', default: input?.default ?? '' }));

const scheme = z
  .object({
    inputs: z.record(z.string(), input).nullish(),
    outputs: z.record(z.string(), z.unknown()).nullish(),
    runs: z.object({ using: text }),
  })
  .transform(({ inputs, outputs, runs }) => ({
    inputs: inputs ?? {},
    outputs: Object.keys(outputs ?? {}),
    using: runs.using,
  }));

export type Metadata = z.infer<typeof scheme>;
export type Input = z.infer<typeof input>;
