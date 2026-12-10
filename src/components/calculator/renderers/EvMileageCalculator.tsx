"use client";

import { useMemo, useState } from "react";
import ResultsSection from "../ResultsSection";

type Method = "charger" | "battery";

const defaults = {
  distance: "150",
  chargerEnergy: "25",
  batteryCapacity: "30",
  startCharge: "90",
  endCharge: "40",
  electricityPrice: "8",
  chargingLoss: "10",
  monthlyDistance: "1200",
};

function formatNumber(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits }).format(value);
}

export default function EvMileageCalculator() {
  const [method, setMethod] = useState<Method>("charger");
  const [distance, setDistance] = useState(defaults.distance);
  const [chargerEnergy, setChargerEnergy] = useState(defaults.chargerEnergy);
  const [batteryCapacity, setBatteryCapacity] = useState(defaults.batteryCapacity);
  const [startCharge, setStartCharge] = useState(defaults.startCharge);
  const [endCharge, setEndCharge] = useState(defaults.endCharge);
  const [electricityPrice, setElectricityPrice] = useState(defaults.electricityPrice);
  const [chargingLoss, setChargingLoss] = useState(defaults.chargingLoss);
  const [monthlyDistance, setMonthlyDistance] = useState(defaults.monthlyDistance);
  const [submitted, setSubmitted] = useState(false);

  const result = useMemo(() => {
    if (!submitted) return null;

    const km = Number(distance);
    const tariff = Number(electricityPrice);
    const losses = Number(chargingLoss);
    const monthlyKm = monthlyDistance.trim() === "" ? 0 : Number(monthlyDistance);

    if (!Number.isFinite(km) || !Number.isFinite(tariff) || !Number.isFinite(losses) || km <= 0 || tariff < 0 || losses < 0 || losses >= 100 || monthlyKm < 0) {
      return null;
    }

    let batteryEnergyUsed: number;
    let gridEnergyUsed: number;
    let usableCapacity: number | null = null;

    if (method === "charger") {
      gridEnergyUsed = Number(chargerEnergy);
      if (!Number.isFinite(gridEnergyUsed) || gridEnergyUsed <= 0) return null;
      batteryEnergyUsed = gridEnergyUsed * (1 - losses / 100);
    } else {
      const capacity = Number(batteryCapacity);
      const start = Number(startCharge);
      const end = Number(endCharge);
      if (!Number.isFinite(capacity) || !Number.isFinite(start) || !Number.isFinite(end) || capacity <= 0 || start < 0 || start > 100 || end < 0 || end > 100 || start <= end) return null;
      usableCapacity = capacity;
      batteryEnergyUsed = capacity * ((start - end) / 100);
      gridEnergyUsed = batteryEnergyUsed / (1 - losses / 100);
    }

    const batteryMileage = km / batteryEnergyUsed;
    const gridMileage = km / gridEnergyUsed;
    const tripCost = gridEnergyUsed * tariff;
    const costPerKm = tripCost / km;
    const monthlyCost = monthlyKm > 0 ? monthlyKm * costPerKm : null;
    const annualCost = monthlyCost === null ? null : monthlyCost * 12;
    const fullChargeRange = usableCapacity === null ? null : usableCapacity * batteryMileage;
    const fullChargeCost = usableCapacity === null ? null : (usableCapacity / (1 - losses / 100)) * tariff;

    return {
      batteryEnergyUsed,
      gridEnergyUsed,
      batteryMileage,
      gridMileage,
      tripCost,
      costPerKm,
      monthlyCost,
      annualCost,
      fullChargeRange,
      fullChargeCost,
    };
  }, [batteryCapacity, chargerEnergy, chargingLoss, distance, electricityPrice, endCharge, method, monthlyDistance, startCharge, submitted]);

  const results = result
    ? [
        { label: "Real-world EV Mileage", value: `${formatNumber(result.batteryMileage)} km/kWh`, highlight: true },
        { label: "Wall-to-wheel Efficiency", value: `${formatNumber(result.gridMileage)} km/kWh` },
        { label: "Battery Energy Used", value: `${formatNumber(result.batteryEnergyUsed)} kWh` },
        { label: "Electricity Drawn From Grid", value: `${formatNumber(result.gridEnergyUsed)} kWh` },
        { label: "Trip Charging Cost", value: `₹${formatNumber(result.tripCost)}` },
        { label: "Electricity Cost per km", value: `₹${formatNumber(result.costPerKm)}` },
        { label: "Electricity Cost per 100 km", value: `₹${formatNumber(result.costPerKm * 100)}` },
        ...(result.fullChargeRange === null ? [] : [{ label: "Estimated Full-charge Range", value: `${formatNumber(result.fullChargeRange, 0)} km` }]),
        ...(result.fullChargeCost === null ? [] : [{ label: "Estimated Full-charge Cost", value: `₹${formatNumber(result.fullChargeCost)}` }]),
        ...(result.monthlyCost === null ? [] : [
          { label: "Estimated Monthly Charging Cost", value: `₹${formatNumber(result.monthlyCost, 0)}` },
          { label: "Estimated Annual Charging Cost", value: `₹${formatNumber(result.annualCost ?? 0, 0)}` },
        ]),
      ]
    : [];

  const reset = () => {
    setMethod("charger");
    setDistance(defaults.distance);
    setChargerEnergy(defaults.chargerEnergy);
    setBatteryCapacity(defaults.batteryCapacity);
    setStartCharge(defaults.startCharge);
    setEndCharge(defaults.endCharge);
    setElectricityPrice(defaults.electricityPrice);
    setChargingLoss(defaults.chargingLoss);
    setMonthlyDistance(defaults.monthlyDistance);
    setSubmitted(false);
  };

  const invalid = submitted && !result;
  const inputClass = "mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-950 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className="calculator-panel mt-8 rounded-3xl border bg-white p-5 shadow-sm dark:bg-slate-900 sm:p-7">
      <h2 className="text-2xl font-bold text-slate-950 dark:text-white">EV Mileage &amp; Charging Cost Calculator</h2>
      <p className="mt-2 leading-6 text-slate-600 dark:text-slate-300">Measure real-world electric-car efficiency in km/kWh, include charging losses, and estimate your home-charging cost.</p>

      <fieldset className="mt-6">
        <legend className="mb-2 text-sm font-semibold text-slate-800 dark:text-slate-100">How do you want to measure energy used?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => { setMethod("charger"); setSubmitted(false); }} className={`rounded-xl border p-4 text-left transition ${method === "charger" ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600 dark:bg-blue-950/30" : "border-slate-200 hover:border-slate-400 dark:border-slate-700"}`} aria-pressed={method === "charger"}>
            <span className="block font-semibold">Charger or meter reading</span>
            <span className="mt-1 block text-sm leading-5 text-slate-600 dark:text-slate-300">Use the kWh shown by your charger or electricity meter. This is the most complete cost reading.</span>
          </button>
          <button type="button" onClick={() => { setMethod("battery"); setSubmitted(false); }} className={`rounded-xl border p-4 text-left transition ${method === "battery" ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600 dark:bg-blue-950/30" : "border-slate-200 hover:border-slate-400 dark:border-slate-700"}`} aria-pressed={method === "battery"}>
            <span className="block font-semibold">Battery percentage</span>
            <span className="mt-1 block text-sm leading-5 text-slate-600 dark:text-slate-300">Use usable battery capacity and the charge level before and after the trip.</span>
          </button>
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Distance travelled (km)<input className={inputClass} type="number" min="0.01" step="any" inputMode="decimal" value={distance} onChange={(event) => { setDistance(event.target.value); setSubmitted(false); }} /></label>
        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Home electricity price (₹/kWh)<input className={inputClass} type="number" min="0" step="any" inputMode="decimal" value={electricityPrice} onChange={(event) => { setElectricityPrice(event.target.value); setSubmitted(false); }} /></label>

        {method === "charger" ? (
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Energy shown by charger or meter (kWh)<input className={inputClass} type="number" min="0.01" step="any" inputMode="decimal" value={chargerEnergy} onChange={(event) => { setChargerEnergy(event.target.value); setSubmitted(false); }} /></label>
        ) : (
          <>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Usable battery capacity (kWh)<input className={inputClass} type="number" min="0.01" step="any" inputMode="decimal" value={batteryCapacity} onChange={(event) => { setBatteryCapacity(event.target.value); setSubmitted(false); }} /></label>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Starting battery level (%)<input className={inputClass} type="number" min="0" max="100" step="any" inputMode="decimal" value={startCharge} onChange={(event) => { setStartCharge(event.target.value); setSubmitted(false); }} /></label>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Ending battery level (%)<input className={inputClass} type="number" min="0" max="100" step="any" inputMode="decimal" value={endCharge} onChange={(event) => { setEndCharge(event.target.value); setSubmitted(false); }} /></label>
          </>
        )}

        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Estimated charging loss (%)<input className={inputClass} type="number" min="0" max="99" step="any" inputMode="decimal" value={chargingLoss} onChange={(event) => { setChargingLoss(event.target.value); setSubmitted(false); }} /><span className="mt-1 block text-xs font-normal text-slate-500">For an AC meter or charger reading, 8–15% is a practical estimate. Use 0 only when the figure represents energy delivered to the battery.</span></label>
        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Monthly driving distance (optional km)<input className={inputClass} type="number" min="0" step="any" inputMode="decimal" value={monthlyDistance} onChange={(event) => { setMonthlyDistance(event.target.value); setSubmitted(false); }} /></label>
      </div>

      {invalid && <p className="mt-4 text-sm font-semibold text-red-600" role="alert">Enter valid positive trip values. With battery percentage, the starting charge must be higher than the ending charge.</p>}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => setSubmitted(true)} className="w-full rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white transition hover:bg-slate-800 sm:w-auto">Calculate EV Mileage</button>
        <button type="button" onClick={reset} className="w-full rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 sm:w-auto">Reset</button>
      </div>

      {result && <section className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-center dark:border-blue-900/60 dark:bg-blue-950/30" aria-live="polite"><h3 className="text-lg font-bold text-slate-950 dark:text-white">Your real-world EV mileage</h3><p className="mt-2 text-3xl font-bold text-blue-700 dark:text-blue-300">{formatNumber(result.batteryMileage)} km/kWh</p><p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">Your charging electricity works out to <strong>₹{formatNumber(result.costPerKm)} per km</strong>. Cost uses grid energy, so it includes the charging loss you entered.</p></section>}
      {results.length > 0 && <ResultsSection title="EV Mileage Results" results={results} calculatorName="EV Mileage Results" />}
      <p className="mt-6 text-xs leading-5 text-slate-500 dark:text-slate-400">This is an estimate. Efficiency changes with speed, traffic, air-conditioning, tyre pressure, gradient, passenger load, temperature and battery condition. Use charger-meter kWh over several normal trips for the most reliable personal average.</p>
    </div>
  );
}
