import { useAsync } from 'react-use';
import { DataSource } from '../datasource';
import { MyQuery, Serie } from '../types';

type UseSeriesResult = {
  series: Serie[];
  loading: boolean;
  error: string | null;
};

export function useSeries(datasource: DataSource | null, query: MyQuery): UseSeriesResult {
  const asyncState = useAsync(async () => {
    if (!datasource) {
      throw new Error('No datasource provided');
    }

    if (!query.studyInstanceUID) {
      return;
    }

    return await datasource.getSeries(query.studyInstanceUID);
  }, [datasource, query.studyInstanceUID]);

  return {
    series: asyncState.value || [],
    loading: asyncState.loading,
    error: asyncState.error?.message || null,
  };
}
