import { redirect } from "next/navigation";

/*Auto redirect to dashboard */
export default function Home() {
  redirect("/dashboard");
}
