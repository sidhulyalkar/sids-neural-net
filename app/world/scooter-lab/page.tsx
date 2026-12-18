import type { Metadata } from "next";
import ScooterLab from "@/components/world/scooter/ScooterLab";
export const metadata:Metadata={title:"Scooter Dynamics Lab | iLand",description:"Experimental freestyle scooter physics and rendering qualification course.",robots:{index:false,follow:false}};
export default function Page(){return <ScooterLab/>;}
