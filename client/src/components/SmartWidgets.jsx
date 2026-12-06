import React, { useState, useEffect } from 'react';
import axios from '../api/axiosConfig';

export const OneClickBookingModal = ({ isOpen, onClose, defaultService = '' }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [serviceCategory, setServiceCategory] = useState(defaultService);
  const [estimatedSqft, setEstimatedSqft] = useState('');
  const [isExpat, setIsExpat] = useState(false);
  const [expatWhatsapp, setExpatWhatsapp] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('/extras/one-click-booking', {
        name,
        phone,
        district,
        upazila,
        serviceCategory,
        estimatedSqft: Number(estimatedSqft) || 0,
        isExpat,
        expatWhatsapp,
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">1-Click Instant Booking</h3>
          <button onClick={onClose} className="text-sm font-semibold text-gray-500 hover:text-gray-800">
            Close
          </button>
        </div>

        {result ? (
          <div className="space-y-3 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            <p className="font-semibold">Booking Request Received!</p>
            <p>Tracking ID: {result.trackingToken}</p>
            <a
              href={result.trackingUrl}
              className="inline-block rounded-lg bg-green-600 px-4 py-2 text-white font-medium"
            >
              Open Live Tracking Link
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="rounded bg-red-50 p-2 text-xs text-red-600">{error}</p>}
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Mobile Number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="District *"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Upazila"
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Service Type (e.g. Interior, Weathercoat)"
              value={serviceCategory}
              onChange={(e) => setServiceCategory(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Approx. Area in Sqft (Optional)"
              value={estimatedSqft}
              onChange={(e) => setEstimatedSqft(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={isExpat}
                onChange={(e) => setIsExpat(e.target.checked)}
              />
              Booking from Abroad (Expat / Probashi)
            </label>
            {isExpat && (
              <input
                type="text"
                placeholder="International WhatsApp Number"
                value={expatWhatsapp}
                onChange={(e) => setExpatWhatsapp(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Confirm 1-Click Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const PriceCalculatorWidget = ({ services = [] }) => {
  const [serviceId, setServiceId] = useState('');
  const [sqft, setSqft] = useState(500);
  const [coatCount, setCoatCount] = useState(2);
  const [isMistriOnly, setIsMistriOnly] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (services.length > 0 && !serviceId) {
      setServiceId(services[0]._id);
    }
  }, [services, serviceId]);

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (!serviceId || !sqft) return;
    setLoading(true);
    try {
      const res = await axios.post('/extras/calculate-estimate', {
        serviceId,
        sqft: Number(sqft),
        coatCount: Number(coatCount),
        isMistriOnly,
        isUrgent,
      });
      setEstimate(res.data);
    } catch {
      setEstimate(null);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-lg font-bold text-gray-900">Instant Painting Cost Calculator</h3>
      <form onSubmit={handleCalculate} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Select Paint Category</label>
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          >
            {services.map((srv) => (
              <option key={srv._id} value={srv._id}>
                {srv.nameEn || srv.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Area (Sqft)</label>
            <input
              type="number"
              min="50"
              value={sqft}
              onChange={(e) => setSqft(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Coats</label>
            <select
              value={coatCount}
              onChange={(e) => setCoatCount(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value={1}>1 Coat</option>
              <option value={2}>2 Coats</option>
              <option value={3}>3 Coats</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-gray-700">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={isMistriOnly}
              onChange={(e) => setIsMistriOnly(e.target.checked)}
            />
            Labour Only (Mistri Only)
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={isUrgent}
              onChange={(e) => setIsUrgent(e.target.checked)}
            />
            Urgent Mistri (Today)
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          {loading ? 'Calculating...' : 'Calculate Total Cost'}
        </button>
      </form>

      {estimate && (
        <div className="mt-4 rounded-xl bg-gray-50 p-3.5 text-sm">
          <div className="flex justify-between">
            <span>Base Subtotal:</span>
            <span className="font-semibold">BDT {estimate.subtotal}</span>
          </div>
          {estimate.urgentSurcharge > 0 && (
            <div className="flex justify-between text-amber-700">
              <span>Urgent Surcharge:</span>
              <span>+ BDT {estimate.urgentSurcharge}</span>
            </div>
          )}
          <div className="mt-2 flex justify-between border-t pt-2 text-base font-bold text-gray-900">
            <span>Estimated Total:</span>
            <span>BDT {estimate.totalEstimate}</span>
          </div>
          <p className="mt-1 text-xs text-gray-500">Estimated Work Slots: {estimate.estimatedSlots} Days</p>
        </div>
      )}
    </div>
  );
};

export const FloatingWhatsApp = ({ phoneNumber = '+8801885165203', visible = true }) => {
  if (!visible || !phoneNumber) return null;
  const cleanDigits = String(phoneNumber).replace(/\D/g, '');
  const waUrl = `https://wa.me{cleanDigits}?text=${encodeURIComponent(
    'Hello, I want to inquire about painting services.'
  )}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-green-500 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-green-600"
    >
      <span>WhatsApp</span>
    </a>
  );
};

export const WeatherAlertWidget = ({ district }) => {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    if (!district || district.trim().length < 2) {
      setWeather(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`/extras/weather?district=${encodeURIComponent(district.trim())}`);
        setWeather(res.data);
      } catch {
        setWeather(null);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [district]);

  if (!weather) return null;

  return (
    <div
      className={`rounded-xl border p-3 text-xs ${
        weather.rainRisk
          ? 'border-amber-300 bg-amber-50 text-amber-900'
          : 'border-sky-200 bg-sky-50 text-sky-900'
      }`}
    >
      <p className="font-semibold">
        Weather Forecast ({weather.district}): {weather.condition}
      </p>
      <p className="mt-0.5">{weather.recommendation}</p>
    </div>
  );
};
