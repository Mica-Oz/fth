import type { Metadata } from "next";
import Book from "./Book";

export const metadata: Metadata = { title: "Book your strategy call" };

export default function Page() {
  return <Book />;
}
