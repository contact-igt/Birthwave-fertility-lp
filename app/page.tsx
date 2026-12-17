import { redirect } from "next/navigation";
import { content } from "./content";

export default function Home() {
  redirect(content.seo.path);
}
