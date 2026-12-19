type Cleanup = () => void;
// Schedule work after the initial frame. Cancel queued loads and run subscription cleanup on unmount or dependency changes.
export function scheduleAfterRender(task: () => void | Cleanup): Cleanup {
  let cleanup: void | Cleanup;
  const frame = requestAnimationFrame(() => {
    cleanup = task();
  });
  return () => {
    cancelAnimationFrame(frame);
    cleanup?.();
  };
}
