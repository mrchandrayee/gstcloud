"use client"
import { PasswordInput } from "@/components/forms/password-input"
import { Preview, Section } from "../_components/preview"
import { useState } from "react"
import { Button } from "@/components/ui/button"

export default function PasswordPage() {
  const [pwd, setPwd] = useState("")
  const [confirm, setConfirm] = useState("")

  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Password Input</h1>
        <p className="text-gray-500">With show/hide toggle and optional strength meter.</p>
      </div>

      <Section title="Basic Password Field">
        <Preview>
          <div className="max-w-sm space-y-4">
            <PasswordInput label="Password" placeholder="Enter password" />
            <PasswordInput
              label="Password (with hint)"
              placeholder="Enter password"
              hint="Must be at least 8 characters."
            />
          </div>
        </Preview>
      </Section>

      <Section title="With Strength Meter">
        <Preview>
          <div className="max-w-sm space-y-2">
            <PasswordInput
              label="Create Password"
              placeholder="Enter a strong password"
              showStrength
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
            />
            <ul className="text-xs text-gray-500 space-y-1 mt-2 ml-1">
              <li className={pwd.length >= 8 ? "text-green-600" : ""}>
                {pwd.length >= 8 ? "✓" : "○"} At least 8 characters
              </li>
              <li className={/[A-Z]/.test(pwd) ? "text-green-600" : ""}>
                {/[A-Z]/.test(pwd) ? "✓" : "○"} At least one uppercase letter
              </li>
              <li className={/[0-9]/.test(pwd) ? "text-green-600" : ""}>
                {/[0-9]/.test(pwd) ? "✓" : "○"} At least one number
              </li>
              <li className={/[^A-Za-z0-9]/.test(pwd) ? "text-green-600" : ""}>
                {/[^A-Za-z0-9]/.test(pwd) ? "✓" : "○"} At least one special character
              </li>
            </ul>
          </div>
        </Preview>
      </Section>

      <Section title="In Registration Form">
        <Preview>
          <div className="max-w-sm space-y-4">
            <PasswordInput
              label="New Password"
              placeholder="Create a password"
              showStrength
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              required
            />
            <PasswordInput
              label="Confirm Password"
              placeholder="Repeat the password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={confirm && confirm !== pwd ? "Passwords do not match" : ""}
              required
            />
            <Button
              className="w-full"
              disabled={!pwd || pwd !== confirm || pwd.length < 8}
            >
              Set Password
            </Button>
          </div>
        </Preview>
      </Section>
    </div>
  )
}
