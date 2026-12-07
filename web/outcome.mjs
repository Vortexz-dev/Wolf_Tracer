export function scanOutcome(total, failed, stopped) {
  if (stopped) return 'stopped';
  if (total === 0) return 'unqueried';
  if (failed === total) return 'failed';
  return failed > 0 ? 'partial' : 'done';
}
