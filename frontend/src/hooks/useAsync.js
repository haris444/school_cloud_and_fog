import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for handling async data fetching with loading/error states.
 *
 * @param {Function} asyncFn - Async function that returns a promise
 * @param {Array} deps - Dependencies array (like useEffect)
 * @param {Object} options - Optional configuration
 * @param {boolean} options.immediate - Whether to run immediately (default: true)
 *
 * @returns {Object} { data, loading, error, refetch }
 *
 * @example
 * const { data: users, loading, error, refetch } = useAsync(() => fetchAllUsers(), []);
 *
 * @example
 * // With dependencies
 * const { data: tasks } = useAsync(() => fetchTasks(projectId), [projectId]);
 *
 * @example
 * // Manual trigger
 * const { data, refetch } = useAsync(() => fetchData(), [], { immediate: false });
 * // Later: refetch();
 */
export function useAsync(asyncFn, deps = [], options = {}) {
  const { immediate = true } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await asyncFn();
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (immediate) {
      execute().catch(() => {}); // Error already captured in state
    }
  }, [execute, immediate]);

  return { data, loading, error, refetch: execute };
}

/**
 * Hook for multiple parallel async operations.
 *
 * @param {Array<Function>} asyncFns - Array of async functions
 * @param {Array} deps - Dependencies array
 *
 * @returns {Object} { data: Array, loading, error, refetch }
 *
 * @example
 * const { data: [users, teams], loading, error } = useAsyncAll([
 *   () => fetchAllUsers(),
 *   () => fetchTeams()
 * ], []);
 */
export function useAsyncAll(asyncFns, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(asyncFns.map(fn => fn()));
      setData(results);
      return results;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    execute().catch(() => {});
  }, [execute]);

  return { data, loading, error, refetch: execute };
}

export default useAsync;
