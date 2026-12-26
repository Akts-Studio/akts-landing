import * as React from "react";

/**
 * One state hook for every component that can be controlled or left alone.
 * Pass `value` to control it from outside; leave it undefined and the component
 * keeps its own state, starting from `defaultValue`. `onChange` fires either way.
 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = React.useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const ref = React.useRef(current);
  ref.current = current;
  const cb = React.useRef(onChange);
  cb.current = onChange;

  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(ref.current) : next;
      if (Object.is(resolved, ref.current)) return;
      if (!controlled) setInner(resolved);
      cb.current?.(resolved);
    },
    [controlled],
  );
  return [current, set];
}
