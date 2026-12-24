import { parse } from 'yaml';
import { z } from 'zod';

// The runner passes all inputs as strings (true === 'true', missing default === '').
const text = z.union([z.string(), z.number(), z.boolean()]).transform(String);

const scheme = z
  .object({
    inputs: z.record(z.string(), z.object({ required: text.nullish(), default: text.nullish() }).nullish()).nullish(),
    outputs: z.record(z.string(), z.unknown()).nullish(),
    runs: z.object({ using: text }),
  })
  .transform(({ inputs, outputs, runs }) => ({
    inputs: Object.fromEntries(
      Object.entries(inputs ?? {}).map(([name, input]) => [
        name,
        { required: input?.required === 'true', default: input?.default ?? '' },
      ]),
    ),
    outputs: Object.keys(outputs ?? {}),
    using: runs.using,
  }));

export function parseMetadata(source: string, origin: string): Metadata {
  const result = scheme.safeParse(parse(source));
  if (!result.success) throw new Error(`Invalid action metadata in ${origin}:\n${z.prettifyError(result.error)}`);

  return result.data;
}

export type Metadata = z.infer<typeof scheme>;
