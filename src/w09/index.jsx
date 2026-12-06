import { lazy, Suspense, useEffect } from 'react';
import './foundations.css';
import './chrome.css';

/**
 * W09 creative-direction prototypes.
 * Isolated from the current W08 candidate: these routes are the review surface,
 * not a replacement for the homepage.
 */

const ConceptA = lazy(() => import('./concepts/ConceptA'));
const ConceptB = lazy(() => import('./concepts/ConceptB'));
const ConceptC = lazy(() => import('./concepts/ConceptC'));
const Chooser = lazy(() => import('./Chooser'));

export const CONCEPTS = {
  a: { id: 'a', name: 'Luminous Precision', Component: ConceptA },
  b: { id: 'b', name: 'Industrial Minimalism', Component: ConceptB },
  c: { id: 'c', name: 'Cinematic Editorial', Component: ConceptC },
};

const TITLES = {
  a: 'Sornio — Small business, big numbers.',
  b: 'Sornio — Small business, big numbers.',
  c: 'Sornio — Small business, big numbers.',
  index: 'Sornio — W09 direction review',
};

export function W09Concept({ id }) {
  useEffect(() => {
    document.title = TITLES[id] ?? TITLES.index;
  }, [id]);
  const concept = CONCEPTS[id];
  if (!concept) return null;
  const { Component } = concept;
  return (
    <Suspense fallback={<div className="w09-loading" aria-hidden="true" />}>
      <Component />
    </Suspense>
  );
}

export function W09Chooser() {
  useEffect(() => {
    document.title = TITLES.index;
  }, []);
  return (
    <Suspense fallback={<div className="w09-loading" aria-hidden="true" />}>
      <Chooser />
    </Suspense>
  );
}
