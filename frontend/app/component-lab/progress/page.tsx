"use client"
import { ProgressBar, StepProgress } from "@/components/ui/progress"
import { Preview, Section } from "../_components/preview"
import { useState } from "react"
import { Button } from "@/components/ui/button"

export default function ProgressPage() {
  const [step, setStep] = useState(1)

  const onboardingSteps = [
    { label: "Organisation", description: "Company details" },
    { label: "Account Type", description: "User role" },
    { label: "GSTIN", description: "Tax details" },
    { label: "OTP Verify", description: "Verification" },
    { label: "Complete", description: "Done" },
  ]

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Progress</h1>
        <p className="text-gray-500">Progress bars and step indicators for wizards and onboarding.</p>
      </div>

      <Section title="Progress Bars">
        <Preview>
          <div className="space-y-5 max-w-md">
            <ProgressBar value={30} label="Production Readiness" showLabel color="blue" />
            <ProgressBar value={75} label="Profile Completion" showLabel color="green" />
            <ProgressBar value={45} label="API Quota Used" showLabel color="amber" />
            <ProgressBar value={90} label="Storage" showLabel color="red" size="md" />
            <ProgressBar value={100} label="Onboarding" showLabel color="green" size="xs" />
          </div>
        </Preview>
      </Section>

      <Section title="Step Progress — Wizard">
        <Preview>
          <div className="space-y-6">
            <StepProgress steps={onboardingSteps} current={step} />
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-sm text-gray-700">
                Step {step + 1}: <strong>{onboardingSteps[step]?.label}</strong>
              </p>
            </div>
            <div className="flex justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
              >
                Previous
              </Button>
              <Button
                size="sm"
                onClick={() => setStep((s) => Math.min(onboardingSteps.length - 1, s + 1))}
                disabled={step === onboardingSteps.length - 1}
              >
                {step === onboardingSteps.length - 2 ? "Complete" : "Continue"}
              </Button>
            </div>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
