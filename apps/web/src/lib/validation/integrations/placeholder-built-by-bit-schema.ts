import { regex } from '@lukittu/shared';
import { z } from 'zod';

export type PlaceholderBuiltByBitSchema = z.infer<
  ReturnType<typeof placeholderBuiltByBitSchema>
>;

export const placeholderBuiltByBitSchema = () =>
  z.object({
    builtbybit: z.string().nullish(),
    steam_id: z.string().nullish(),
    version_id: z.string().nullish(),
    version_number: z.string().nullish(),
    user_id: z.string().min(1, {
      message: 'User ID is required',
    }),
    resource_id: z.string().min(1, {
      message: 'Resource ID is required',
    }),
    secret: z
      .string({
        required_error: 'API Secret is required',
      })
      .regex(regex.builtByBitApiSecret, {
        message: 'Invalid API Secret format',
      }),
  });
