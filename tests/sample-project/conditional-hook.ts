function useCount() {
  return 1;
}

export function useVisibleCount(visible: boolean) {
  if (visible) {
    return useCount();
  }

  return 0;
}
