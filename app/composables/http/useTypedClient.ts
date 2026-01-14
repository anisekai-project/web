import {type HttpMethod, ResponseKind, type ResponseType} from '~/composables/http/types';
import {z, type ZodType}                                  from 'zod';

export function useTypedClient<T extends ZodType>(schema: T) {
  const client = useClient();
  const logger = useAnisekaiLogger('http');

  const parseResponseData = (data: unknown) => {
    if (Array.isArray(data)) return z.array(schema).parse(data);

    if (data && typeof data === 'object' && 'content' in data && Array.isArray(data.content)) {
      return {...data, content: z.array(schema).parse(data.content)};
    }
    return schema.parse(data);
  };

  return async <K extends ResponseKind>(method: HttpMethod, url: string, data?: object): Promise<ResponseType<z.infer<T>>[K]> => {
    const response = await client<T, K>(method, url, data);

    if (response.isSuccessful && response.body) {
      try {
        const body = parseResponseData(response.body) as z.infer<T>;
        return {isSuccessful: true, body} as ResponseType<z.infer<T>>[K];
      } catch (e) {
        if (e instanceof z.ZodError) {
          const issues = e.issues.map(issue => `${issue.message} at json path '${issue.path.join('.')}')`);
          logger.error(`${method} ⥄ ${url}: Found ${issues.length} zod validation issue(s).\n`, issues);
          return {isSuccessful: false, error: {type: 'zod', issues: e.issues}} as ResponseType<z.infer<T>>[K];
        }
      }
    }

    return response as ResponseType<z.infer<T>>[K];
  };
}