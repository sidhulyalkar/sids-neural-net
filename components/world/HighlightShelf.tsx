'use client';
import { useState } from 'react';
import { HIGHLIGHT_LABELS, SPORT_HIGHLIGHTS, type HighlightSport } from '@/lib/world/highlightCairns';
import styles from './world.module.css';

/** Mount only inside an open cairn dialog; closing it unloads media. */
export function HighlightShelf({sport}:{sport:HighlightSport}) {
 const clips=SPORT_HIGHLIGHTS[sport];
 const [selected,setSelected]=useState(0);
 const [failed,setFailed]=useState(false);
 const clip=clips[selected]??clips[0];
 return <section aria-label={`${HIGHLIGHT_LABELS[sport]} highlights`}>
  <h3>{HIGHLIGHT_LABELS[sport]} highlights</h3>
  {!clip?<p>Films from my adventures will appear here soon.</p>:<>
   <video key={clip.id} className={styles.memoryVideo} controls playsInline preload="none"
    poster={clip.poster} src={clip.src} aria-label={clip.title} onError={()=>setFailed(true)}/>
   <p>{clip.description}</p>
   {failed&&<p role="status">This film could not load. Please try again later.</p>}
   {clips.length>1&&<nav aria-label="Choose a highlight">{clips.map((item,i)=><button
    key={item.id} type="button" aria-pressed={i===selected}
    onClick={()=>{setSelected(i);setFailed(false);}}>{item.title}</button>)}</nav>}
  </>}
 </section>;
}
