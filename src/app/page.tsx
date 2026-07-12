import { redirect } from "next/navigation";

// Kök səhifə → canlı növbə ekranına yönləndir.
export default function Home() {
  redirect("/novbe");
}
