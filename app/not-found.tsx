
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for does not exist on Gemstone Empire.",
  openGraph: {
    title: `Page Not Found`,
    description: "The page you are looking for does not exist on Gemstone Empire.",
    siteName: "Gemstone Empire",
    images: [
      {
        url: "/images/not-found.png",
        width: 1200,
        height: 630,
        alt: "Not found",
      },
    ],
  },
};

export default function NotFound() {
  return (
    <div className='notFoundContainer'>
      <h1 className='notFoundTitle'>404 - Page not found</h1>
      <p className='notFoundDescription'>
        Sorry, the page you are looking for does not exist.
      </p>

      <Link href="/" className='notFoundBtn'>Go back home</Link>
    </div>
  );
}