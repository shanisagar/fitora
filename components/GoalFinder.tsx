"use client";
import { useState } from "react";
import Timetable from "./Timetable";
import { GOALS } from "@/lib/seed";

export default function GoalFinder() {
  const [g, setG] = useState("weight-loss");
  const goal = GOALS.find((x) => x.id === g)!;
  return (
    <div className="stack" style={{ marginTop: "2.5rem" }}>
      <div className="goals" role="radiogroup" aria-label="Your goal">
        {GOALS.map((x) => <button key={x.id} role="radio" aria-checked={g === x.id} className={"goal" + (g === x.id ? " on" : "")} onClick={() => setG(x.id)}><em>{x.emoji}</em><b>{x.label}</b><small style={{ opacity: .7 }}>{x.style}</small></button>)}
      </div>
      <p className="mute">Your next <b className="lime">{goal.label.toLowerCase()}</b> classes:</p>
      <Timetable goal={g} limit={4} tabs={false} styleFilter={false} />
    </div>
  );
}
