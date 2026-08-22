export type LoginFormValues = {
  phone: string;
  name: string;
};

export type LoginFieldErrors = Partial<Record<keyof LoginFormValues, string>>;

export function validateLoginForm(values: LoginFormValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};
  const phone = values.phone.trim().replace(/[\s().-]/g, "");
  const name = values.name.trim();

  if (!phone) {
    errors.phone = "Enter a phone number.";
  } else if (!/^\+?\d{7,15}$/.test(phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!name) {
    errors.name = "Enter your name.";
  } else if (name.length < 2) {
    errors.name = "Use at least two characters.";
  }

  return errors;
}
