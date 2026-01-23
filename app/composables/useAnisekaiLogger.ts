import {useStorage} from '@vueuse/core';

export function useAnisekaiLogger(name: string) {
  const enabled = useStorage<boolean>('anisekai-logger-enabled', false);

  const ConsoleLogAnsk = 'background-color: #00BEF9; color: white; font-weight: bold; border-top-left-radius: 4px; border-bottom-left-radius: 4px; padding: 2px 6px';
  const ConsoleLogName = 'background-color: #2C434F; color: white; font-weight: bold; border-top-right-radius: 4px; border-bottom-right-radius: 4px; padding: 2px 6px';

  const log = (...data: unknown[]) => {
    if (!enabled.value) return;
    console.log(`%canisekai%c${name}`, ConsoleLogAnsk, ConsoleLogName, ...data);
  };

  const warn = (...data: unknown[]) => {
    console.warn(`%canisekai%c${name}`, ConsoleLogAnsk, ConsoleLogName, ...data);
  };

  const error = (...data: unknown[]) => {
    console.error(`%canisekai%c${name}`, ConsoleLogAnsk, ConsoleLogName, ...data);
  };

  return {log, warn, error};
}
