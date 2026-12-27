import { useState } from "react";

interface CountChange {
  /** How much the count moved last time; 0 before the first change. */
  delta: number;
  /** Goes up on each change, to restart the animations. */
  tick: number;
}

/**
 * Follows a tab's count and says how it last changed. The jump from nothing
 * to the first loaded count is not a change.
 */
export const useCountChange = (value: number, isLoaded: boolean) => {
  const [state, setState] = useState({
    value,
    isLoaded,
    delta: 0,
    tick: 0,
  });

  if (state.value !== value || state.isLoaded !== isLoaded) {
    const isChange = state.isLoaded && isLoaded && state.value !== value;
    setState({
      value,
      isLoaded,
      delta: isChange ? value - state.value : state.delta,
      tick: isChange ? state.tick + 1 : state.tick,
    });
  }

  return { delta: state.delta, tick: state.tick } satisfies CountChange;
};
