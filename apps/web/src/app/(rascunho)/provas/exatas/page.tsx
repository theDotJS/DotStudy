import type { Metadata } from "next";
import { Assuntos } from "./assuntos";

export const metadata: Metadata = {
  title: "Exatas · DotStudy",
};

export default function Page() {
  return <Assuntos />;
}
