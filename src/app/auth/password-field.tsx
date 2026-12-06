"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

type PasswordFieldProps = {
  autoComplete: "current-password" | "new-password";
  minLength?: number;
  name: string;
  required?: boolean;
};

export function PasswordField({ autoComplete, minLength, name, required }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  return (
    <div className="password-input-wrap">
      <input
        id={id}
        className="auth-password-input"
        autoComplete={autoComplete}
        minLength={minLength}
        name={name}
        type={visible ? "text" : "password"}
        required={required}
      />
      <button
        className="password-visibility-button"
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-controls={id}
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
      </button>
    </div>
  );
}
