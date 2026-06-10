export async function retryWithBackoff(fn, maxRetries = 3, baseDelay = 1000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      const status = error.response?.status;
      if (status >= 400 && status <= 500) {
        throw error;
      }
      const isLastRetry = i === maxRetries - 1;

      if (isLastRetry) {
        throw error;
      }

      const delay = baseDelay * Math.pow(2, i);
      console.log(`Retry ${i + 1}/${maxRetries} in ${delay}ms...`);

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
