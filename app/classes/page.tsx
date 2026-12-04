import type { Metadata } from "next";
import Timetable from "@/components/Timetable";
import Reveal from "@/components/Reveal";
export const metadata: Metadata = { title: "Live Class Timetable", description: "Book live Zumba, HIIT, Yoga, Dance and Strength classes. 15 batches a day, 7 AM to 8 PM IST." };
export default function Classes() {
  return (
    <div className="wrap"><div className="page-head"><Reveal><span className="eyebrow">Live timetable · IST</span><h1 style={{ fontSize: "clamp(3rem,9vw,7rem)", margin: "1rem 0" }}>Book your <span className="lime">batch</span></h1><p className="lead">Pick a day, filter by style, and reserve in one tap. Members get a reminder before class.</p></Reveal></div>
      <div style={{ paddingBottom: 100 }}><Timetable /></div></div>
  );
}
