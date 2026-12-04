import type {Metadata} from 'next';
import type {ReactNode} from 'react';
export const metadata:Metadata={title:'Local evidence collection',robots:{index:false,follow:false}};
export default function CollectLayout({children}:{children:ReactNode}){return children;}
