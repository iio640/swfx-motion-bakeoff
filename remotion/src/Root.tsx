import React from 'react';
import {Composition} from 'remotion';
import {NightWalk} from './NightWalk';
import {Card} from './Card';
export const Root: React.FC = () => (<>
  <Composition id="NightWalk" component={NightWalk} durationInFrames={300} fps={30} width={1920} height={1080} defaultProps={{chapter: ''}}
    calculateMetadata={({props}) => ({durationInFrames: (props as any).frames || 300})} />
  <Composition id="Card" component={Card} durationInFrames={150} fps={30} width={1920} height={1080}
    defaultProps={{variant: 'dateline', title: 'TITLE', sub: '', src: ''} as any}
    calculateMetadata={({props}) => ({durationInFrames: (props as any).frames || 150})} />
</>);
