"use client";

import { useMemo, useState } from "react";
import ResultsSection from "../ResultsSection";

const VALUE_LABELS = ["First", "Second", "Third", "Fourth"];

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function greatestCommonDivisor(values: number[]) {
  return values.reduce((divisor, value) => gcd(divisor, value));
}

function decimalPlaces(value: string) {
  const match = value.trim().match(/\.(\d+)/);
  return match ? Math.min(match[1].length, 8) : 0;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 8 }).format(value);
}

export default function RatioCalculator() {
  const [valueCount, setValueCount] = useState<2 | 3 | 4>(2);
  const [values, setValues] = useState(["", "", "", ""]);
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => {
    if (!submitted) return null;

    const activeValues = values.slice(0, valueCount);
    if (activeValues.some((value) => value.trim() === "")) return null;

    const numericValues = activeValues.map(Number);
    if (
      numericValues.some((value) => !Number.isFinite(value) || value < 0) ||
      numericValues.every((value) => value === 0)
    ) {
      return null;
    }

    // Work in scaled integers so values such as 1.5 : 2.25 simplify correctly.
    const scale = 10 ** Math.max(...activeValues.map(decimalPlaces));
    const scaledValues = numericValues.map((value) => Math.round(value * scale));
    const divisor = greatestCommonDivisor(scaledValues.filter((value) => value !== 0));
    const simplifiedValues = scaledValues.map((value) => value / divisor);
    const total = numericValues.reduce((sum, value) => sum + value, 0);

    return {
      numericValues,
      simplifiedValues,
      total,
      ratioValue: valueCount === 2 && numericValues[1] !== 0 ? numericValues[0] / numericValues[1] : null,
    };
  }, [submitted, valueCount, values]);

  const results = result
    ? [
        {
          label: "Simplified Ratio",
          value: result.simplifiedValues.map(formatNumber).join(" : "),
          highlight: true,
        },
        ...(result.ratioValue !== null
          ? [{ label: "First ÷ Second", value: result.ratioValue.toFixed(4) }]
          : []),
        ...result.numericValues.map((value, index) => ({
          label: `${VALUE_LABELS[index]} Value Share`,
          value: `${((value / result.total) * 100).toFixed(2)}%`,
        })),
        { label: "Total", value: formatNumber(result.total) },
      ]
    : [];

  const updateValue = (index: number, value: string) => {
    setValues((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)));
    setSubmitted(false);
  };

  const resetCalculator = () => {
    setValueCount(2);
    setValues(["", "", "", ""]);
    setSubmitted(false);
  };

  const activeValues = values.slice(0, valueCount);
  const hasInvalidInput = submitted && !result;

  return (
    <div className="calculator-panel mt-8 rounded-3xl border bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-bold">Ratio Calculator</h2>
      <p className="mt-2 text-slate-600">
        Simplify two, three, or four-part ratios and see how much each value contributes to the total.
      </p>

      <fieldset className="mt-6">
        <legend className="mb-2 block font-medium">How many values are in your ratio?</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Number of ratio values">
          {([2, 3, 4] as const).map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => {
                setValueCount(count);
                setSubmitted(false);
              }}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                valueCount === count ? "border-slate-950 bg-slate-950 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
              }`}
              aria-pressed={valueCount === count}
            >
              {count} values
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {activeValues.map((value, index) => (
          <div key={VALUE_LABELS[index]}>
            <label className="mb-2 block font-medium" htmlFor={`ratio-value-${index}`}>
              {VALUE_LABELS[index]} Value
            </label>
            <input
              id={`ratio-value-${index}`}
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={value}
              onChange={(event) => updateValue(index, event.target.value)}
              placeholder={String((index + 2) * 10)}
              className="w-full rounded-xl border p-3"
            />
          </div>
        ))}
      </div>

      {hasInvalidInput && (
        <p className="mt-4 text-sm font-medium text-red-600" role="alert">
          Enter {valueCount} non-negative values. At least one value must be greater than zero.
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-4">
        <button
          onClick={() => setSubmitted(true)}
          className="cursor-pointer rounded-xl bg-black px-6 py-3 text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
        >
          Calculate Ratio
        </button>
        <button
          onClick={resetCalculator}
          className="cursor-pointer rounded-xl border px-6 py-3 transition-all duration-300 hover:scale-105 hover:bg-gray-100 hover:shadow-lg"
        >
          Reset
        </button>
      </div>

      {result && (
        <div className="mt-8 rounded-2xl border bg-blue-50 p-6 text-center">
          <h3 className="text-xl font-semibold">Simplified Ratio</h3>
          <p className="mt-3 text-3xl font-bold text-blue-700">
            {result.simplifiedValues.map(formatNumber).join(" : ")}
          </p>
          <p className="mt-2 text-slate-600">
            {valueCount === 2
              ? "The first value is compared directly with the second value."
              : `This ratio has ${valueCount} parts, simplified by their common divisor.`}
          </p>
        </div>
      )}

      {results.length > 0 && <ResultsSection title="Ratio Results" results={results} />}
    </div>
  );
}
