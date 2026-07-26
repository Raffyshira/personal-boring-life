"use client";
import { LoginForm } from "@/components/auth/login/login-form";
import { ModeSwitcher } from "@/components/theme-switcher";
import { useState } from "react";
import {
  MeshShader,
  OrbitMark,
  PALETTES,
  ShuffleButton,
} from "@/components/dashboard/shared/auth-graphics";

export function LoginView() {
  return (
    <div className="relative grid min-h-svh w-full grid-cols-1 bg-card text-foreground lg:grid-cols-[1fr_minmax(480px,640px)]">
      <LeftPanel />
      <RightPanel />
    </div>
  );
}

function LeftPanel() {
  const [paletteIndex, setPaletteIndex] = useState(1);
  const palette = PALETTES[paletteIndex];

  const shuffle = () => {
    setPaletteIndex((current) => {
      let next = current;
      while (next === current) {
        next = Math.floor(Math.random() * PALETTES.length);
      }
      return next;
    });
  };

  return (
    <div className="relative hidden overflow-hidden bg-[#0a0a0c] lg:block">
      <MeshShader palette={palette} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 50%, transparent 35%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      <div className="relative flex h-full flex-col justify-between p-12">
        <div className="flex items-start justify-end">
          <ShuffleButton onClick={shuffle} paletteName={palette.name} />
        </div>

        <div className="max-w-md">
          <h2
            className="font-heading text-3xl leading-tight font-semibold md:text-4xl"
            style={{ textShadow: "0 1px 24px rgba(0,0,0,0.55)" }}
          >
            <span className="text-white">Orbit.</span>
            <br />
            <span className="text-white/55">The Tools</span>{" "}
            <span className="text-white">you want</span>{" "}
            <span className="text-white/55">and need.</span>
          </h2>
          <p
            className="mt-5 max-w-sm text-sm leading-relaxed text-white/65"
            style={{ textShadow: "0 1px 16px rgba(0,0,0,0.55)" }}
          >
            Manage your money, bills, emails, and more — all in one place.
          </p>
        </div>
      </div>
    </div>
  );
}

function RightPanel() {
  return (
    <div className="relative flex min-h-[680px] flex-col overflow-y-auto bg-card text-foreground">
      <div className="absolute top-10 right-10">
        <ModeSwitcher />
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10 lg:py-14">
        <div className="pb-4">
          <OrbitMark />
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
