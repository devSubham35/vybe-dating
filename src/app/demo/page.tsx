import { notFound } from "next/navigation";
import { StartDemo } from "./start";

export default function Demo() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <StartDemo />;
}
