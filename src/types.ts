import { DataSourceJsonData } from '@grafana/data';
import { DataQuery } from '@grafana/schema';

export interface MyQuery extends DataQuery {
  studyInstanceUID?: string;
  seriesInstanceUID?: string;
}

export interface DataSourceResponse {
  imageIds: string[];
}

/**
 * These are options configured for each DataSource instance
 */
export interface MyDataSourceOptions extends DataSourceJsonData {
  url?: string;
}

/**
 * Value that is used in the backend, but never sent over HTTP to the frontend
 */
export interface MySecureJsonData {}

export interface DicomUID {
  Value?: string[];
}
export interface Study {
  '0020000D'?: DicomUID;
}

export interface Serie {
  '0020000E'?: DicomUID;
}

export interface Instance {
  '00080018'?: DicomUID;
}
