import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from '../api/axiosConfig';
import { useKill } from '../hooks/useKill';
import { OneClickBookingModal } from '../components/SmartWidgets';

const FALLBACK_SERVICES = [
  {
    _id: 'default-1',
    nameEn: 'Plastic / Emulsion Paint',
    slotSqftPerDay: 550,
    defaultCoats: 2,
    perCoatRateMultiplier: 0.25,
    labourRatePerSqft: 10,
    withMaterialRatePerSqft: 18,
  },
];

const LandingPage = () => {
  const { hotlineConfig } = useKill();
  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [selectedServiceId, setSelectedServiceId] = useState(FALLBACK_SERVICES[0]._id);
  const [sqft, setSqft] = useState(550);
  const [coats, setCoats] = useState(2);
  const [isMistriOnly, setIsMistriOnly] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  const [isOneClickOpen, setIsOneClickOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchServices = async () => {
      try {
        const { data } = await axios.get('/services');
        if (isMounted && data?.success && Array.isArray(data.services) && data.services.length > 0) {
          setServices(data.services);
          setSelectedServiceId(data.services[0]._id);
          setSqft(data.services[0].slotSqftPerDay || 450);
        }
      } catch (err) {
        console.error('Failed to load live service rates:', err.message);
      }
    };
    fetchServices();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeService = useMemo(() => {
    return services.find((s) => s._id === selectedServiceId) || services[0];
  }, [services, selectedServiceId]);

  const estimate = useMemo(() => {
    const validSqft = Math.max(100, Number(sqft) || 100);
    const slotPerDay = Number(activeService?.slotSqftPerDay) || 450;
    const defaultCoats = Number(activeService?.defaultCoats) || 2;
    const extraCoatFactor = Number(activeService?.perCoatRateMultiplier) || 0.25;

    const coatMultiplier = coats > defaultCoats ? 1 + (coats - defaultCoats) * extraCoatFactor : 1;
    const effectiveSqft = validSqft * coatMultiplier;
    const calculatedSlots = Number((effectiveSqft / slotPerDay).toFixed(2));
    const estimatedDays = Math.max(1, Math.ceil(calculatedSlots));
    const requiredMistris = Math.max(1, Math.ceil(calculatedSlots / 3));

    const unitRate = isMistriOnly
      ? Number(activeService?.labourRatePerSqft) || 10
      : Number(activeService?.withMaterialRatePerSqft) || 18;

    const baseCost = Math.round(validSqft * unitRate * coatMultiplier);
    const urgentFee = isUrgent ? Math.round(baseCost * 0.15) : 0;
    const totalCost = baseCost + urgentFee;

    return {
      slotPerDay,
      unitRate,
      calculatedSlots,
      estimatedDays,
      requiredMistris,
      totalCost,
    };
  }, [activeService, sqft, coats, isMistriOnly, isUrgent]);
  const handleServiceChange = (e) => {
    const newId = e.target.value;
    setSelectedServiceId(newId);
    const found = services.find((s) => s._id === newId);
    if (found) {
      setCoats(found.defaultCoats || 2);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50">
      <main className="max-w-5xl mx-auto w-full px-4 py-10 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">Need a Painter Fast?</h2>
            <p className="text-xs text-slate-500">Book in 10 seconds without creating an account</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/gallery"
              className="px-4 py-2 rounded-xl border border-indigo-600 text-indigo-600 text-xs font-bold hover:bg-indigo-50 transition"
            >
              Before & After Gallery
            </Link>
            <button
              type="button"
              onClick={() => setIsOneClickOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition"
            >
              1-Click Instant Booking
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 bg-gradient-to-r from-indigo-700 to-purple-700 text-white p-5 rounded-2xl shadow-lg text-center">
          <div>
            <div className="text-2xl font-extrabold">{estimate.slotPerDay}</div>
            <div className="text-xs opacity-90">Sqft / Day ({activeService?.nameEn})</div>
          </div>
          <div className="border-x border-white/20">
            <div className="text-2xl font-extrabold">100%</div>
            <div className="text-xs opacity-90">Escrow Safe Pay</div>
          </div>
          <div>
            <div className="text-2xl font-extrabold">AI Scan</div>
            <div className="text-xs opacity-90">Nona & Damp Check</div>
          </div>
        </div>

        <section className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Instant Live Estimator
              </span>
              <h1 className="text-2xl font-bold text-slate-900">
                {estimate.slotPerDay} Sqft/Day Dynamic Auto-Calculator
              </h1>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
              {estimate.calculatedSlots} Work Slots
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Select Painting Category
              </label>
              <select
                value={selectedServiceId}
                onChange={handleServiceChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {services.map((srv) => (
                  <option key={srv._id} value={srv._id}>
                    {srv.nameEn} ({srv.slotSqftPerDay} Sqft/Day)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Number of Coats
              </label>
              <select
                value={coats}
                onChange={(e) => setCoats(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={1}>1 Coat (Touch-up)</option>
                <option value={2}>2 Coats (Standard)</option>
                <option value={3}>3 Coats (Heavy Finish)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setIsMistriOnly(false)}
              className={`py-2.5 rounded-lg text-sm font-bold transition ${
                !isMistriOnly ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'
              }`}
            >
              With Paint (BDT {activeService?.withMaterialRatePerSqft}/Sqft)
            </button>
            <button
              type="button"
              onClick={() => setIsMistriOnly(true)}
              className={`py-2.5 rounded-lg text-sm font-bold transition ${
                isMistriOnly ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'
              }`}
            >
              Mistri-Only (BDT {activeService?.labourRatePerSqft}/Sqft)
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5">
            <label className="flex items-center gap-2 text-xs font-bold text-amber-900 cursor-pointer">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="accent-amber-600"
              />
              Urgent Mistri Needed Today (+15% Priority Charge)
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm font-semibold">
              <span>Wall Area Size</span>
              <span className="text-indigo-700 font-bold">{sqft} Sqft</span>
            </div>
            <input
              type="range"
              min="100"
              max="5000"
              step="50"
              value={sqft}
              onChange={(e) => setSqft(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>100 Sqft</span>
              <span>2,500 Sqft</span>
              <span>5,000 Sqft</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100">
              <div className="text-xs font-semibold text-slate-500">EST. COST</div>
              <div className="text-xl font-extrabold text-indigo-700">
                BDT {estimate.totalCost.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
              <div className="text-xs font-semibold text-slate-500">DURATION</div>
              <div className="text-xl font-extrabold text-amber-700">
                {estimate.estimatedDays} {estimate.estimatedDays > 1 ? 'Days' : 'Day'}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <div className="text-xs font-semibold text-slate-500">MISTRIS</div>
              <div className="text-xl font-extrabold text-emerald-700">
                {estimate.requiredMistris} Pro
              </div>
            </div>
          </div>

          <Link
            to="/jobs/create"
            className="block w-full text-center py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow transition"
          >
            Book This Estimate Now
          </Link>
        </section>
      </main>

      <OneClickBookingModal
        isOpen={isOneClickOpen}
        onClose={() => setIsOneClickOpen(false)}
        defaultService={activeService?.nameEn || ''}
      />

      <footer className="bg-white border-t border-slate-200 py-5 px-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="font-semibold text-slate-700">BD Paint Pro Platform</div>
          <div>
            Hotline:{' '}
            <a href={`tel:${hotlineConfig?.number}`} className="font-bold text-indigo-600">
              {hotlineConfig?.number || '+8801700000000'}
            </a>
          </div>
          <div className="font-mono font-semibold text-slate-600">
            {import.meta.env.VITE_APP_VERSION || 'v3.9.0 LOCK'}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
