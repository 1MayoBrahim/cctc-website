"use client";
import { shiftLabels } from "@/lib/shifts";
import { useState } from "react";
export function AttendanceFields({
  en,
  status,
  minutes,
  duration,
  ended,
}: { en: boolean; status: string; minutes: number; duration: number; ended: boolean }) {
  const [choice, setChoice] = useState(status);
  const field = "mt-1 block w-full rounded-lg border border-fog-700 bg-white p-3";
  return (
    <>
      <label className="min-w-0 flex-1">
        {en ? "Status" : "Statut"}
        <select
          className={field}
          name="status"
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
        >
          {Object.entries(shiftLabels(en)).map(([value, label]) => (
            <option
              key={value}
              value={value}
              disabled={!ended && (value === "attended" || value === "absent")}
            >
              {label}
            </option>
          ))}
        </select>
      </label>
      {choice === "attended" && (
        <label className="block">
          {en ? "Minutes worked" : "Minutes effectuées"} (1–{duration})
          <input
            className={field}
            type="number"
            name="minutes"
            min={1}
            max={duration}
            step={1}
            required
            defaultValue={minutes || duration}
          />
        </label>
      )}
    </>
  );
}
