import React from "react";
import { cn } from "@/lib/utils";
import {
  Google,
  Spotify,
  YouTube,
  Figma,
  Canva,
  Netflix,
  Gemini,
  ClaudeAI,
  OpenAI,
  AppleMusic,
} from "@/components/svg-icon";
import {
  IconBus,
  IconCloud,
  IconHomeDollar,
  IconMovie,
  IconPackage,
  IconToolsKitchen2,
} from "@tabler/icons-react";

// 1. Buat mapping (kamus) yang berisi custom SVG milik Anda sendiri
const CustomIcons: Record<string, React.ReactNode> = {
  Spotify: <Spotify />,
  Google: <Google />,
  YouTube: <YouTube />,
  Figma: <Figma />,
  Canva: <Canva />,
  Netflix: <Netflix />,
  Gemini: <Gemini />,
  Claude: <ClaudeAI />,
  OpenAI: <OpenAI />,
  AppleMusic: <AppleMusic />,
  ICloud: <IconCloud />,

  "Biaya Sewa": <IconHomeDollar />,
  Entertainment: <IconMovie />,
  Makanan: <IconToolsKitchen2 />,
  Transportasi: <IconBus />,
  Other: <IconPackage />,
};

// 2. Helper component mengambil SVG dari mapping di atas
export const DynamicIcon = ({
  name,
  fallbackText,
  className,
}: {
  name?: string | null;
  fallbackText?: string;
  className?: string;
}) => {
  let IconNode = null;

  if (name) {
    // Cari exact match
    IconNode = CustomIcons[name];

    // Jika tidak ada exact match, coba fuzzy match (misal "Spotify Premium" -> "Spotify")
    if (!IconNode) {
      const normalizedName = name.toLowerCase();
      const matchedKey = Object.keys(CustomIcons).find((key) =>
        normalizedName.includes(key.toLowerCase())
      );
      if (matchedKey) {
        IconNode = CustomIcons[matchedKey];
      }
    }
  }

  // Jika tetap tidak ditemukan
  if (!IconNode) {
    // Jika ada teks fallback (misal huruf depan), tampilkan itu
    if (fallbackText) {
      return (
        <span className={cn("text-lg font-bold uppercase", className)}>
          {fallbackText.charAt(0)}
        </span>
      );
    }
    // Jika tidak ada fallbackText, kembalikan SVG default
    return (
      <svg
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </svg>
    );
  }

  // Bungkus ReactNode SVG dengan span untuk mengaplikasikan className
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center [&>svg]:size-full",
        className
      )}
    >
      {IconNode}
    </span>
  );
};
