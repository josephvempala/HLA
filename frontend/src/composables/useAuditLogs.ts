import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useInfiniteQuery } from '@tanstack/vue-query'
import { logsApi } from '../services/api/logs'

export function useAuditLogs(eventId: MaybeRefOrGetter<number>) {
  const limit = 10;

  const { 
    data, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage, 
    isLoading, 
    isError 
  } = useInfiniteQuery({
    queryKey: ['auditLogs', eventId],
    queryFn: ({ pageParam }) => logsApi.getLogsByEvent(toValue(eventId), pageParam as number | undefined, limit),
    initialPageParam: undefined,
    getNextPageParam: (lastPage: any[]) => {
      if (lastPage.length < limit) return undefined;
      return lastPage[lastPage.length - 1].id;
    },
    enabled: computed(() => toValue(eventId) > 0)
  })

  const logs = computed(() => data.value?.pages.flat() || [])

  return { logs, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError }
}
