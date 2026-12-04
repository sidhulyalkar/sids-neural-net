import { NextResponse } from 'next/server';
import { publicSimulation } from '@/lib/twin/calibration';
export function GET(request:Request){
 const params=new URL(request.url).searchParams;
 const allowed=new Set(['trials','high','reversal','seed']);
 if([...params.keys()].some(k=>!allowed.has(k)||params.getAll(k).length!==1))return NextResponse.json({error:'Unsupported parameter'}, {status:400});
 const number=(key:string,fallback:number)=>{const value=params.get(key);return value===null?fallback:value.trim()===''?NaN:Number(value);};
 try{
  const trials=number('trials',60);
  return NextResponse.json(publicSimulation({trials,high:number('high',.8),reversal:number('reversal',Math.floor(trials/2)),seed:number('seed',42)}),{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Outside supported synthetic reversal task domain'},{status:400});}
}
