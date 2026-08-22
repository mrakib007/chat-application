"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useLoginMutation } from "../../redux/api/authApi";
import { setAuthSession } from "../../redux/features/authSlice";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { getApiErrorMessage } from "../../lib/apiError";
import { writeSession } from "../../lib/session";
import {
  validateLoginForm,
  type LoginFieldErrors,
  type LoginFormValues,
} from "./loginValidation";

const initialValues: LoginFormValues = {
  phone: "",
  name: "",
};

export default function LoginForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isHydrated } = useAppSelector((state) => state.auth);
  const [login, { error: loginError, isLoading }] = useLoginMutation();
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});

  useEffect(() => {
    if (isHydrated && isAuthenticated) {
      router.replace("/chat");
    }
  }, [isAuthenticated, isHydrated, router]);

  function updateField(field: keyof LoginFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors = validateLoginForm(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const session = await login({
        phone: values.phone.trim(),
        name: values.name.trim(),
      }).unwrap();

      writeSession(session);
      dispatch(setAuthSession(session));
      router.replace("/chat");
    } catch {
      // RTK Query exposes the request error through loginError below.
    }
  }

  if (!isHydrated || isAuthenticated) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#07111f] text-slate-100">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111f] text-slate-100">
      <div className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-violet-400/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl items-center px-6 py-10 lg:px-10">
        <div className="grid w-full gap-12 lg:grid-cols-[1fr_460px] lg:items-center">
          <section className="hidden max-w-xl lg:block">
            <Link
              href="/"
              className="mb-16 inline-flex items-center gap-3 text-sm font-semibold tracking-[0.18em] text-cyan-200 uppercase"
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-300 text-[#07111f] shadow-lg shadow-cyan-300/20">
                <MessageCircle size={20} strokeWidth={2.5} />
              </span>
              Relay
            </Link>
            <p className="mb-5 flex items-center gap-2 text-sm font-medium text-cyan-200">
              <Sparkles size={16} />
              Conversation, without the distance
            </p>
            <h1 className="max-w-lg text-5xl font-semibold leading-[1.05] tracking-[-0.05em] text-white xl:text-7xl">
              Start with a name. Stay in the moment.
            </h1>
            <p className="mt-7 max-w-md text-lg leading-8 text-slate-400">
              Sign in to find people, open a conversation, and keep every message moving in real time.
            </p>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8">
            <div className="mb-8 lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center gap-3 text-sm font-semibold tracking-[0.18em] text-cyan-200 uppercase"
              >
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-300 text-[#07111f]">
                  <MessageCircle size={20} strokeWidth={2.5} />
                </span>
                Relay
              </Link>
            </div>

            <div className="mb-8">
              <p className="mb-2 text-sm font-medium text-cyan-200">Welcome in</p>
              <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white">Enter your details</h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                New phone numbers are registered automatically. No separate sign-up step.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-200">
                  Phone number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 555 123 4567"
                  value={values.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={fieldErrors.phone ? "phone-error" : undefined}
                  className="h-13 w-full rounded-2xl border border-white/10 bg-black/20 px-4 text-base text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-300/10 aria-[invalid=true]:border-rose-300/70"
                />
                {fieldErrors.phone ? (
                  <p id="phone-error" className="mt-2 text-sm text-rose-300">
                    {fieldErrors.phone}
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-200">
                  Your name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                  value={values.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "name-error" : undefined}
                  className="h-13 w-full rounded-2xl border border-white/10 bg-black/20 px-4 text-base text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-300/10 aria-[invalid=true]:border-rose-300/70"
                />
                {fieldErrors.name ? (
                  <p id="name-error" className="mt-2 text-sm text-rose-300">
                    {fieldErrors.name}
                  </p>
                ) : null}
              </div>

              {loginError ? (
                <p role="alert" className="rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm leading-6 text-rose-200">
                  {getApiErrorMessage(loginError)}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isLoading}
                className="group flex h-13 w-full items-center justify-center gap-3 rounded-2xl bg-cyan-300 px-5 font-semibold text-[#07111f] transition hover:bg-cyan-200 focus:outline-none focus:ring-4 focus:ring-cyan-200/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Connecting..." : "Continue to Relay"}
                {!isLoading ? <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /> : null}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
