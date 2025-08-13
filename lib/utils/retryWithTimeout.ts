export async function retryWithTimeout<T>(
  fn: () => Promise<T>,           // The async operation to run
  retries = 3,                    // How many times to retry
  timeoutMs = 30000,               // Timeout per try in ms
  delayMs = 1000                   // Delay between retries in ms
): Promise<T> {
  let lastError: any;

  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      // Pass signal if the function supports it (like fetch)
      const result = await fn(); 
      clearTimeout(timeout);
      return result;
    } catch (error) {
      clearTimeout(timeout);
      lastError = error;

      const isLastTry = attempt === retries;
      console.error(`Attempt ${attempt} failed:`, error);

      if (!isLastTry) {
        await new Promise(res => setTimeout(res, delayMs));
        console.log(`Retrying... (${attempt + 1}/${retries})`);
      }
    }
  }

  throw lastError; // Throw last error after all retries fail
}
