import { Suspense, type ReactNode } from 'react';
import { RequestTimeConnection } from './RequestTimeConnection';

export const RequestTimeMarker = (): ReactNode => (
  <Suspense>
    <RequestTimeConnection />
  </Suspense>
);
