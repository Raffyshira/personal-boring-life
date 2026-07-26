"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { driver, DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import { getUserSettings, updateOnboardingState } from "@/app/actions/settings";

type OnboardingContextType = {
  startTour: (tourKey: string, steps: DriveStep[], force?: boolean) => void;
  hasSeenTour: (tourKey: string) => boolean;
  isLoading: boolean;
};

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined
);

export function OnboardingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [onboardingState, setOnboardingState] = useState<
    Record<string, boolean>
  >({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await getUserSettings();
      if (data?.onboarding_state) {
        setOnboardingState(data.onboarding_state);
      }
      setIsLoading(false);
    };
    fetchSettings();
  }, []);

  const hasSeenTour = useCallback(
    (tourKey: string) => {
      return !!onboardingState[tourKey];
    },
    [onboardingState]
  );

  const startTour = useCallback(
    (tourKey: string, steps: DriveStep[], force = false) => {
      if (!force && hasSeenTour(tourKey)) return;

      const driverObj = driver({
        showProgress: true,
        allowClose: true,
        nextBtnText: "Lanjut",
        prevBtnText: "Kembali",
        doneBtnText: "Selesai",
        steps: steps,
        popoverClass: "driverjs-theme",
        onDestroyStarted: () => {
          if (!driverObj.hasNextStep() || confirm("Tutup panduan ini?")) {
            driverObj.destroy();
            // Save state to DB in background
            if (!hasSeenTour(tourKey)) {
              setOnboardingState((prev) => ({ ...prev, [tourKey]: true }));
              updateOnboardingState(tourKey, true).catch(console.error);
            }
          }
        },
      });

      driverObj.drive();
    },
    [hasSeenTour]
  );

  return (
    <OnboardingContext.Provider value={{ startTour, hasSeenTour, isLoading }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error("useOnboarding must be used within an OnboardingProvider");
  }
  return context;
}
