import React, { useMemo } from 'react';
import { Alert, Combobox, ComboboxOption, InlineField, Stack } from '@grafana/ui';
import { QueryEditorProps } from '@grafana/data';
import { DataSource } from '../datasource';
import { MyDataSourceOptions, MyQuery } from '../types';
import { useStudies } from 'hooks';
import { useSeries } from 'hooks/useSeries';

type Props = QueryEditorProps<DataSource, MyQuery, MyDataSourceOptions>;

export function QueryEditor({ query, onChange, datasource }: Props) {
  const { studies, loading, error } = useStudies(datasource);
  const { series, loading: seriesLoading, error: seriesError } = useSeries(datasource, query);
  const options = useMemo(
    () =>
      studies?.map((study) => {
        const label = study['0020000D']?.Value?.[0] || '';
        const value = label;
        return { label, value };
      }),
    [studies]
  );

  const seriesOptions = useMemo(
    () =>
      series?.map((serie) => {
        const label = serie['0020000E']?.Value?.[0] || '';
        const value = label;
        return { label, value };
      }),
    [series]
  );

  const { seriesInstanceUID, studyInstanceUID } = query;

  const onStudyInstanceUIDChange = (option: ComboboxOption<string>) => {
    onChange({ ...query, studyInstanceUID: option.value });
  };

  const onSerieInstanceUIDChange = (option: ComboboxOption<string>) => {
    onChange({ ...query, seriesInstanceUID: option.value });
  };

  if (error || seriesError) {
    return (
      <Alert title="Error" severity="error">
        {error || seriesError}
      </Alert>
    );
  }

  return (
    <Stack gap={0}>
      <InlineField label="Study Instance UID">
        <Combobox loading={loading} options={options} onChange={onStudyInstanceUIDChange} value={studyInstanceUID} />
      </InlineField>
      <InlineField label="Series Instance UID">
        <Combobox
          loading={seriesLoading}
          options={seriesOptions}
          onChange={onSerieInstanceUIDChange}
          value={seriesInstanceUID}
        />
      </InlineField>
    </Stack>
  );
}
