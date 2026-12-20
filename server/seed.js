import { connect } from "./db.js";
import { Application } from "./api.js";
import { today } from "../shared.js";
import mongoose from "mongoose";
const date = (offset, h = 10, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(h, m, 0, 0);
  return d;
};
const samples = [
  ["Luma", "Frontend Engineer", "Bengaluru", "Interview", 1, 1, 10, 30],
  ["Orbit", "Product Engineer", "Remote", "Applied", 2],
  ["Forma", "UI Developer", "Mumbai", "Offer", 3],
  ["Prism", "Full Stack Intern", "Pune", "Interview", 4, 3, 14, 0],
  ["Terra", "Backend Developer", "Remote", "Applied", 5],
  ["Beacon", "Software Engineer", "Hyderabad", "Applied", 6],
  ["Capsule", "React Developer", "Mumbai", "Interview", 7, 5, 11, 0],
  ["Arcway", "Platform Intern", "Chennai", "Rejected", 9],
  ["Mosaic", "QA Engineer", "Pune", "Applied", 10],
  ["Pebble", "Web Developer", "Remote", "Offer", 12],
  ["Quartz", "Software Intern", "Delhi", "Applied", 13],
  ["Vista", "Frontend Intern", "Bengaluru", "Rejected", 15],
];
try {
  await connect();
  if (await Application.exists({}))
    console.log("Skipped sample data. Applications already exist.");
  else {
    await Application.insertMany(
      samples.map(([company, role, location, stage, days, when, h, m]) => ({
        company,
        role,
        location,
        stage,
        applied: today(date(-days)),
        interview: when ? date(when, h, m) : null,
        notes: when
          ? "Prepare a project walkthrough and two questions about the team."
          : "",
      })),
    );
    console.log("Added 12 fictional applications.");
  }
} catch {
  console.error("Seeding failed. Check MongoDB and .env.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
