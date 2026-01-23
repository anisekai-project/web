import {User} from '../app/composables/auth/types';

declare module '#app' {
  interface PageMeta {
    hasSearch?: boolean;
    acl?: (user: User) => boolean;
  }
}

export {};