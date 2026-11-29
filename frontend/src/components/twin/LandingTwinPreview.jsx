import React from 'react';
import FarmHealthView from '../FarmHealthView';

/** Landing preview: the live Khet Report Card (replaces the old map). */
export default function LandingTwinPreview() {
  return <div className="cs-rc-landing"><FarmHealthView compact /></div>;
}
