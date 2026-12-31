import { notFound } from "next/navigation";
import { Examples } from "./examples";

export const metadata = { title: "Components" };

// Every shared part in every state, to compare with "Components and states"
// in design/olea-mockup.html. It does not exist on the live site
export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Examples />;
}
