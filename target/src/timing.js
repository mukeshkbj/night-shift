export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function timed(task) {
  const start = process.hrtime.bigint();
  await task();
  return Number(process.hrtime.bigint() - start) / 1e6;
}
