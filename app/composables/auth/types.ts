import {z} from 'zod';

export const AuthResponse = z.object(
  {
    accessToken:  z.jwt(),
    refreshToken: z.jwt()
  }
);
export type  AuthResponse = z.infer<typeof AuthResponse>;

export const ApiResponse = z.object({key: z.jwt()});
export type  ApiResponse = z.infer<typeof ApiResponse>

export const User = z.object(
  {
    id:            z.string(),
    username:      z.string(),
    nickname:      z.string().nullable(),
    avatarUrl:     z.string().nullable(),
    emote:         z.string().nullable(),
    active:        z.boolean(),
    administrator: z.boolean(),
    guest:         z.boolean()
  }
);
export type  User = z.infer<typeof User>;