import { describe, expect, it } from '@jest/globals';
import { Suspense, type ReactElement } from 'react';
import { RequestTimeConnection } from '@/components/metadata/RequestTimeMarker/RequestTimeConnection';
import { RequestTimeMarker } from '@/components/metadata/RequestTimeMarker/RequestTimeMarker';

// The marker only builds an element tree, so the test reads the tree instead of rendering it.
const marker = RequestTimeMarker() as ReactElement<{ children: ReactElement; fallback?: unknown }>;

describe('RequestTimeMarker', () => {
  it('wraps the connection in Suspense', () => {
    expect(marker.type).toBe(Suspense);
  });

  it('renders the request-time connection inside', () => {
    expect(marker.props.children.type).toBe(RequestTimeConnection);
  });

  it('has no visible fallback', () => {
    expect(marker.props.fallback).toBeUndefined();
  });
});
