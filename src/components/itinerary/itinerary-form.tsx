"use client";

import { AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { ctaClasses } from "@/components/layout/button-classes";
import { Mascot } from "@/components/mascot/mascot";
import { resolveStartDate } from "@/lib/itinerary/time";
import { cn } from "@/lib/utils";
import type {
  BudgetTier,
  Interest,
  ItineraryInput,
  Transport,
} from "@/types/itinerary";

const DAYS = [1, 2, 3] as const;

const INTERESTS: Interest[] = [
  "alam",
  "sejarah",
  "kuliner",
  "belanja",
  "religi",
  "pulau",
];

const BUDGETS: BudgetTier[] = ["hemat", "sedang", "bebas"];

const TRANSPORTS: Transport[] = ["motor", "mobil", "online"];

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

type ItineraryFormProps = {
  actionPath: string;
  initialInput: ItineraryInput;
  showInvalidParams: boolean;
};

function optionClasses(selected: boolean): string {
  return cn(
    "flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-mangrove focus-within:ring-offset-2 focus-within:ring-offset-cream",
    selected
      ? "border-mangrove bg-mangrove text-cream"
      : "border-mangrove/15 bg-white/70 text-ink/70 hover:border-mangrove/30 hover:bg-white hover:text-mangrove",
  );
}

export function ItineraryForm({
  actionPath,
  initialInput,
  showInvalidParams,
}: ItineraryFormProps) {
  const t = useTranslations("Itinerary.form");
  const tLabels = useTranslations("Itinerary.labels");
  const tCategory = useTranslations("Common.categories");

  const [days, setDays] = useState<1 | 2 | 3>(initialInput.days);
  const [interests, setInterests] = useState<Interest[]>(
    initialInput.interests,
  );
  const [budget, setBudget] = useState<BudgetTier>(initialInput.budget);
  const [transport, setTransport] = useState<Transport>(
    initialInput.transport,
  );
  const [startTime, setStartTime] = useState(initialInput.startTime);
  const [people, setPeople] = useState(String(initialInput.people ?? 1));
  const [startDate, setStartDate] = useState(initialInput.startDate ?? "");
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (initialInput.startDate) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      setStartDate(resolveStartDate(undefined, new Date()));
    });

    return () => window.cancelAnimationFrame(frame);
  }, [initialInput.startDate]);

  function toggleInterest(interest: Interest) {
    setInterests((previous) =>
      previous.includes(interest)
        ? previous.filter((item) => item !== interest)
        : [...previous, interest],
    );
  }

  function validate(): string[] {
    const next: string[] = [];

    if (interests.length === 0) {
      next.push(t("validation.interests"));
    }

    if (!DAYS.includes(days)) {
      next.push(t("validation.days"));
    }

    if (!TIME_PATTERN.test(startTime)) {
      next.push(t("validation.startTime"));
    }

    const peopleNumber = Number(people);

    if (!Number.isInteger(peopleNumber) || peopleNumber < 1) {
      next.push(t("validation.people"));
    }

    if (startDate.trim().length > 0 && !isValidDate(startDate.trim())) {
      next.push(t("validation.date"));
    }

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const next = validate();
    setErrors(next);

    if (next.length > 0) {
      event.preventDefault();
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6">
      <header className="grid gap-4 pt-12 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:pt-16">
        <div className="min-w-0">
          <span className="inline-flex items-center rounded-full border border-mangrove/15 bg-white/70 px-3 py-1.5 text-xs font-semibold tracking-wider text-mangrove uppercase">
            {t("badge")}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-ink/70">
            {t("description")}
          </p>
        </div>
        <Mascot
          pose="beki-think"
          size="sm"
          className="justify-self-start sm:justify-self-end"
        />
      </header>

      <form
        action={actionPath}
        method="get"
        onSubmit={handleSubmit}
        className="mt-8 space-y-7 rounded-3xl border border-mangrove/10 bg-white/70 p-5 shadow-sm sm:p-6"
      >
        {showInvalidParams ? (
          <p className="flex items-start gap-2 rounded-2xl border border-crab/30 bg-crab/10 p-4 text-sm leading-relaxed text-ink">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0 text-crab"
              aria-hidden="true"
            />
            <span>{t("invalidParams")}</span>
          </p>
        ) : null}

        {errors.length > 0 ? (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <p className="flex items-center gap-2 font-semibold">
              <AlertCircle className="size-4" aria-hidden="true" />
              {t("errorsTitle")}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <fieldset>
          <legend className="font-heading text-sm font-semibold text-ink">
            {t("fields.days.label")}
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {DAYS.map((day) => (
              <label key={day} className={optionClasses(days === day)}>
                <input
                  type="radio"
                  name="d"
                  value={day}
                  checked={days === day}
                  onChange={() => setDays(day)}
                  className="sr-only"
                />
                {t("fields.days.option", { count: day })}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-heading text-sm font-semibold text-ink">
            {t("fields.interests.label")}
            <span className="ml-1 text-xs font-normal text-ink/70">
              ({t("requiredHint")})
            </span>
          </legend>
          <p className="mt-1 text-xs text-ink/70">
            {t("fields.interests.help")}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {INTERESTS.map((interest) => {
              const selected = interests.includes(interest);

              return (
                <label
                  key={interest}
                  className={optionClasses(selected)}
                >
                  <input
                    type="checkbox"
                    name="i"
                    value={interest}
                    checked={selected}
                    onChange={() => toggleInterest(interest)}
                    className="sr-only"
                  />
                  {tCategory(interest)}
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-heading text-sm font-semibold text-ink">
            {t("fields.budget.label")}
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {BUDGETS.map((tier) => (
              <label key={tier} className={optionClasses(budget === tier)}>
                <input
                  type="radio"
                  name="b"
                  value={tier}
                  checked={budget === tier}
                  onChange={() => setBudget(tier)}
                  className="sr-only"
                />
                {tLabels(`budget.${tier}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-heading text-sm font-semibold text-ink">
            {t("fields.transport.label")}
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {TRANSPORTS.map((mode) => (
              <label key={mode} className={optionClasses(transport === mode)}>
                <input
                  type="radio"
                  name="m"
                  value={mode}
                  checked={transport === mode}
                  onChange={() => setTransport(mode)}
                  className="sr-only"
                />
                {tLabels(`transport.${mode}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="itinerary-start-time"
              className="font-heading text-sm font-semibold text-ink"
            >
              {t("fields.startTime.label")}
            </label>
            <input
              id="itinerary-start-time"
              name="s"
              type="time"
              required
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-mangrove/15 bg-white px-3 text-sm text-ink focus:border-mangrove focus:ring-2 focus:ring-mangrove/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="itinerary-people"
              className="font-heading text-sm font-semibold text-ink"
            >
              {t("fields.people.label")}
            </label>
            <input
              id="itinerary-people"
              name="p"
              type="number"
              min={1}
              max={99}
              inputMode="numeric"
              required
              value={people}
              onChange={(event) => setPeople(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-mangrove/15 bg-white px-3 text-sm text-ink focus:border-mangrove focus:ring-2 focus:ring-mangrove/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="itinerary-start-date"
              className="font-heading text-sm font-semibold text-ink"
            >
              {t("fields.startDate.label")}
            </label>
            <input
              id="itinerary-start-date"
              name="date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              aria-describedby="itinerary-start-date-hint"
              className="mt-2 h-11 w-full rounded-xl border border-mangrove/15 bg-white px-3 text-sm text-ink focus:border-mangrove focus:ring-2 focus:ring-mangrove/20 focus:outline-none"
            />
            <p
              id="itinerary-start-date-hint"
              className="mt-1 text-xs text-ink/70"
            >
              {t("fields.startDate.hint")}
            </p>
          </div>
        </div>

        <input
          type="hidden"
          name="seed"
          value={String(initialInput.seed ?? 1)}
        />

        <button type="submit" className={cn(ctaClasses, "w-full")}>
          {t("submit")}
        </button>
      </form>
    </div>
  );
}
