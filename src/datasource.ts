import {
  DataSourceInstanceSettings,
  CoreApp,
  ScopedVars,
  DataQueryRequest,
  DataQueryResponse,
  DataFrameWithValue,
  Field,
  FieldType,
} from '@grafana/data';
import { DataSourceWithBackend, getTemplateSrv } from '@grafana/runtime';

import { MyQuery, MyDataSourceOptions, Study, Serie, Instance } from './types';
import { from, map, Observable, of } from 'rxjs';

export class DataSource extends DataSourceWithBackend<MyQuery, MyDataSourceOptions> {
  url: string | undefined;
  constructor(instanceSettings: DataSourceInstanceSettings<MyDataSourceOptions>) {
    super(instanceSettings);
    this.url = instanceSettings.jsonData.url;
  }

  query(request: DataQueryRequest<MyQuery>): Observable<DataQueryResponse> {
    if (!request.targets) {
      return of({ data: [] });
    }

    // only return the first target
    const { seriesInstanceUID, studyInstanceUID } = request.targets[0];
    return from(this.getInstances(studyInstanceUID!, seriesInstanceUID!)).pipe(
      map((instances) => {
        const imageIds = Object.values(instances)
          .map((i) => i['00080018']?.Value?.[0])
          .filter(Boolean)
          .map(
            (i) =>
              `wadors:${this.ensureSlash(
                this.url
              )}studies/${studyInstanceUID}/series/${seriesInstanceUID}/instances/${i}/frames/1`
          );

        const imageIdField: Field = {
          name: 'value',
          type: FieldType.string,
          values: imageIds,
          config: {},
        };

        const dataFrame: DataFrameWithValue = {
          length: imageIds.length,
          name: 'dicom',
          fields: [imageIdField],
          value: 0,
        };
        return {
          data: [dataFrame],
        };
      })
    );
  }

  getDefaultQuery(_: CoreApp): Partial<MyQuery> {
    return {};
  }

  applyTemplateVariables(query: MyQuery, scopedVars: ScopedVars) {
    return {
      ...query,
      studyInstanceUID: getTemplateSrv().replace(query.studyInstanceUID, scopedVars),
      seriesInstanceUID: getTemplateSrv().replace(query.seriesInstanceUID, scopedVars),
    };
  }

  filterQuery(query: MyQuery): boolean {
    // if no query has been provided, prevent the query from being executed
    return Boolean(query.studyInstanceUID) && Boolean(query.seriesInstanceUID);
  }

  async getStudies(): Promise<Study[]> {
    try {
      const response = await fetch(`${this.url}/studies`);
      const data = (await response.json()) as Study[];
      return data || [];
    } catch (error) {
      console.error('Failed to fetch studies:', error);
      throw new Error('Failed to fetch studies');
    }
  }

  async getSeries(studyInstanceUID: string): Promise<Serie[]> {
    try {
      const response = await fetch(`${this.url}/studies/${studyInstanceUID}/series`);
      const data = (await response.json()) as Serie[];
      return data || [];
    } catch (error) {
      console.error('Failed to fetch series:', error);
      throw new Error('Failed to fetch series');
    }
  }

  async getInstances(studyInstanceUID: string, seriesInstanceUID: string): Promise<Instance[]> {
    try {
      const response = await fetch(`${this.url}/studies/${studyInstanceUID}/series/${seriesInstanceUID}/metadata`);
      const data = (await response.json()) as Instance[];
      return data || [];
    } catch (error) {
      console.error('Failed to fetch instances:', error);
      throw new Error('Failed to fetch instances');
    }
  }

  private ensureSlash(url: string | undefined): string {
    return url?.endsWith('/') ? url : `${url}/`;
  }
}
