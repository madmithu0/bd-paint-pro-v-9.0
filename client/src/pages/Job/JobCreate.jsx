import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import useToast from '../../hooks/useToast';
import useKill from '../../hooks/useKill';
import { formatTaka } from '../../format';
import CustomerServiceSelector from '../../components/CustomerServiceSelector';
import HotlineWidget from '../../components/HotlineWidget';
import { WeatherAlertWidget } from '../../components/SmartWidgets';

const PRESET_COLORS = [
  { name: 'Original Wall', hex: '' },
  { name: 'Cream Silk', hex: '#F5E6CA' },
  { name: 'Sky Mist', hex: '#BAE6FD' },
  { name: 'Mint Fresh', hex: '#BBF7D0' },
  { name: 'Soft Peach', hex: '#FED7AA' },
  { name: 'Lavender Glow', hex: '#E9D5FF' },
];

const JobCreate = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isKilled } = useKill();

  const [serviceSelection, setServiceSelection] = useState({
    items: [],
    totalSqft: 0,
    totalSlots: 0,
    estimatedDays: 0,
    totalBill: 0,
    totalMaterialCost: 0,
    labourCost: 0,
    advance30Percent: 0,
  });

  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);
  const [isExpatBooking, setIsExpatBooking] = useState(false);
  const [expatWhatsapp, setExpatWhatsapp] = useState('');
  const [previewColor, setPreviewColor] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [isSiteVisitRequested, setIsSiteVisitRequested] = useState(false);
  const [wallPhoto, setWallPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [hasAgent, setHasAgent] = useState(false);
  const [agentCode, setAgentCode] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiOffline, setAiOffline] = useState(false);
  const [wallProblems, setWallProblems] = useState({
    nona: false,
    damp: false,
    fatol: false,
  });
  const [damageLevel, setDamageLevel] = useState('low');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const handleSelectionChange = useCallback((summary) => {
    setServiceSelection(summary);
  }, []);

  const calculations = useMemo(() => {
    const numericSqft = Number(serviceSelection.totalSqft) || 0;
    if (numericSqft <= 0 || serviceSelection.items.length === 0) {
      return {
        totalSqft: 0,
        totalSlots: 0,
        totalDays: 0,
        mistriCount: 1,
        materialCost: 0,
        labourCost: 0,
        repairCost: 0,
        urgentSurcharge: 0,
        totalPrice: 0,
        advance30Percent: 0,
        mistriShare: 0,
        agentShare: 0,
        platformShare: 0,
        isAllMistriOnly: false,
      };
    }

    const multiplier =
      damageLevel === 'high' ? 1.5 : damageLevel === 'medium' ? 1.2 : 1;
    let repairCost = 0;
    if (wallProblems.nona) repairCost += numericSqft * 3 * multiplier;
    if (wallProblems.damp) repairCost += numericSqft * 4 * multiplier;
    if (wallProblems.fatol) repairCost += numericSqft * 2 * multiplier;
    repairCost = Math.round(repairCost);

    const labourCost = serviceSelection.labourCost + repairCost;
    const materialCost = serviceSelection.totalMaterialCost;
    const basePrice = labourCost + materialCost;
    const urgentSurcharge = isUrgent ? Math.round(basePrice * 0.15) : 0;
    const totalPrice = Math.max(0, basePrice + urgentSurcharge - couponDiscount);
    const advance30Percent = Math.round(totalPrice * 0.3);

    const mistriCount = Math.max(
      1,
      Math.ceil(serviceSelection.totalSlots / 5) || 1
    );
    const totalDays = Number(
      (serviceSelection.totalSlots / mistriCount).toFixed(2)
    );

    const netProfit = Math.max(0, totalPrice - materialCost);
    const mistriShare = Math.round(netProfit * 0.8);
    const agentShare = hasAgent ? Math.round(netProfit * 0.05) : 0;
    const platformShare = netProfit - mistriShare - agentShare;
    const isAllMistriOnly = serviceSelection.items.every((i) => i.isMistriOnly);

    return {
      totalSqft: numericSqft,
      totalSlots: serviceSelection.totalSlots,
      totalDays,
      mistriCount,
      materialCost,
      labourCost,
      repairCost,
      urgentSurcharge,
      totalPrice,
      advance30Percent,
      mistriShare,
      agentShare,
      platformShare,
      isAllMistriOnly,
    };
  }, [serviceSelection, wallProblems, damageLevel, hasAgent, isUrgent, couponDiscount]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const baseAmount = serviceSelection.labourCost + serviceSelection.totalMaterialCost;
      const res = await api.post('/extras/validate-coupon', {
        code: couponCode.trim(),
        orderAmount: baseAmount,
      });
      if (res.data?.success) {
        setCouponDiscount(res.data.discountAmount || 0);
        showToast(`Coupon applied: BDT ${res.data.discountAmount} off`, 'success');
      }
    } catch (err) {
      setCouponDiscount(0);
      showToast(err.response?.data?.message || 'Invalid coupon code', 'error');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please upload a valid image file.', 'error');
      return;
    }

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setWallPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append('wallPhoto', file);

    setAiLoading(true);
    setAiOffline(false);

    try {
      const res = await api.post('/jobs/ai-analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success && Number(res.data.confidence) >= 0.8) {
        setWallProblems({
          nona: Boolean(res.data.problems?.nona),
          damp: Boolean(res.data.problems?.damp),
          fatol: Boolean(res.data.problems?.fatol),
        });
        if (['low', 'medium', 'high'].includes(res.data.damageLevel)) {
          setDamageLevel(res.data.damageLevel);
        }
        showToast('AI wall analysis completed.', 'success');
      } else {
        setAiOffline(true);
        showToast('Low AI confidence. Switched to manual input mode.', 'warning');
      }
    } catch (error) {
      setAiOffline(true);
      showToast('AI service unavailable. Manual calculation mode active.', 'info');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (typeof isKilled === 'function' && isKilled('JOB_CREATE')) {
      showToast('Job creation is temporarily disabled.', 'error');
      return;
    }

    if (serviceSelection.items.length === 0 || calculations.totalSqft <= 0) {
      showToast('Please select at least one work category and enter Sqft.', 'error');
      return;
    }

    if (hasAgent && !agentCode.trim()) {
      showToast('Please enter a valid Agent Code or Phone.', 'error');
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();

      payload.append('selectedServices', JSON.stringify(serviceSelection.items));
      payload.append('sqft', calculations.totalSqft);
      payload.append('price', calculations.totalPrice);
      payload.append('materialSource', calculations.isAllMistriOnly ? 'CustomerOwn' : 'Platform');
      payload.append('materialCost', calculations.materialCost);
      payload.append('labourCost', calculations.labourCost);
      payload.append('isMistriOnly', String(calculations.isAllMistriOnly));
      payload.append('isSiteVisitRequested', String(isSiteVisitRequested));
      payload.append('totalDays', calculations.totalDays);
      payload.append('mistriCount', calculations.mistriCount);
      payload.append('wallProblems', JSON.stringify(wallProblems));
      payload.append('damageLevel', damageLevel);
      payload.append('hasAgent', String(hasAgent));
      payload.append('district', district.trim());
      payload.append('upazila', upazila.trim());
      payload.append('isUrgent', String(isUrgent));
      payload.append('isExpatBooking', String(isExpatBooking));
      payload.append('weatherChecked', String(Boolean(district.trim())));
      if (isExpatBooking && expatWhatsapp.trim()) {
        payload.append('expatWhatsapp', expatWhatsapp.trim());
      }
      if (couponCode.trim() && couponDiscount > 0) {
        payload.append('couponCode', couponCode.trim().toUpperCase());
      }
      if (hasAgent) {
        payload.append('agentCode', agentCode.trim());
      }
      if (wallPhoto) {
        payload.append('wallPhoto', wallPhoto);
      }

      const res = await api.post('/jobs/create', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success && res.data?.job?._id) {
        showToast('Job created successfully. Complete 30% advance to unlock Mistri chat.', 'success');
        navigate(`/jobs/${res.data.job._id}`);
      } else {
        throw new Error('Invalid server response');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create job.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const hasAnyWallProblem =
    wallProblems.nona || wallProblems.damp || wallProblems.fatol;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-white dark:bg-gray-900 rounded-xl shadow-md space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-4 dark:border-gray-700">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
          Create New Painting Job
        </h2>
        {calculations.isAllMistriOnly && serviceSelection.items.length > 0 && (
          <span className="px-3 py-1 text-xs font-semibold bg-amber-100 text-amber-800 rounded-full">
            Mistri-Only Mode
          </span>
        )}
      </div>
      <HotlineWidget
        compact={true}
        contextMessage="Hello, I need help calculating Sqft or selecting paint services."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <CustomerServiceSelector onSelectionChange={handleSelectionChange} />

        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            Location & Weather Check
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="District (e.g. Dhaka, Chattogram)"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="px-3 py-2 text-sm border rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
            <input
              type="text"
              placeholder="Upazila / Area"
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="px-3 py-2 text-sm border rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
          </div>
          <WeatherAlertWidget district={district} />
        </div>

        <div className="p-4 border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-700">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Wall Photo (AI Problem Detection & Live Color Preview)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {aiLoading && (
            <p className="mt-2 text-sm text-blue-600 animate-pulse">
              Analyzing wall photo...
            </p>
          )}
          {aiOffline && (
            <p className="mt-2 text-xs text-amber-600">
              AI Fallback Active: Please check wall conditions manually below.
            </p>
          )}
          {photoPreview && (
            <div className="mt-3 space-y-2">
              <div className="relative inline-block overflow-hidden rounded-lg border dark:border-gray-700">
                <img
                  src={photoPreview}
                  alt="Wall Preview"
                  className="h-44 w-auto object-cover"
                />
                {previewColor && (
                  <div
                    className="pointer-events-none absolute inset-0 mix-blend-multiply opacity-60 transition-colors"
                    style={{ backgroundColor: previewColor }}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Live Wall Color Preview:
                </span>
                {PRESET_COLORS.map((col) => (
                  <button
                    key={col.name}
                    type="button"
                    onClick={() => setPreviewColor(col.hex)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs ${
                      previewColor === col.hex
                        ? 'border-blue-600 font-bold text-blue-600'
                        : 'border-gray-300 text-gray-600'
                    }`}
                  >
                    {col.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            Wall Conditions & Site Inspection
          </h3>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center space-x-2 text-sm dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={wallProblems.nona}
                onChange={(e) =>
                  setWallProblems((prev) => ({ ...prev, nona: e.target.checked }))
                }
              />
              <span>Nona</span>
            </label>
            <label className="flex items-center space-x-2 text-sm dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={wallProblems.damp}
                onChange={(e) =>
                  setWallProblems((prev) => ({ ...prev, damp: e.target.checked }))
                }
              />
              <span>Damp</span>
            </label>
            <label className="flex items-center space-x-2 text-sm dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={wallProblems.fatol}
                onChange={(e) =>
                  setWallProblems((prev) => ({ ...prev, fatol: e.target.checked }))
                }
              />
              <span>Fatol</span>
            </label>
          </div>

          {hasAnyWallProblem && (
            <div className="pt-2">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Damage Severity Level
              </label>
              <select
                value={damageLevel}
                onChange={(e) => setDamageLevel(e.target.value)}
                className="px-3 py-1.5 text-sm border rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-white"
              >
                <option value="low">Low (1.0x)</option>
                <option value="medium">Medium (1.2x)</option>
                <option value="high">High (1.5x)</option>
              </select>
            </div>
          )}

          <div className="pt-2 border-t dark:border-gray-700">
            <label className="flex items-center space-x-2 text-sm dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isSiteVisitRequested}
                onChange={(e) => setIsSiteVisitRequested(e.target.checked)}
              />
              <span>Request Pre-Work Site Visit / Inspection</span>
            </label>
          </div>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            Booking Options & Referral
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center space-x-2 text-sm dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
              />
              <span>Emergency / Urgent Booking (+15% Surcharge)</span>
            </label>

            <label className="flex items-center space-x-2 text-sm dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isExpatBooking}
                onChange={(e) => setIsExpatBooking(e.target.checked)}
              />
              <span>Probashi Care (Expat Family Booking)</span>
            </label>
          </div>

          {isExpatBooking && (
            <input
              type="text"
              placeholder="Expat WhatsApp Number (with Country Code)"
              value={expatWhatsapp}
              onChange={(e) => setExpatWhatsapp(e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
          )}

          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm dark:text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={hasAgent}
                onChange={(e) => setHasAgent(e.target.checked)}
              />
              <span>Referred by an Agent</span>
            </label>

            {hasAgent && (
              <input
                type="text"
                placeholder="Enter Agent Code or Phone Number"
                value={agentCode}
                onChange={(e) => setAgentCode(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-900 dark:border-gray-700 dark:text-white"
              />
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t dark:border-gray-700">
            <input
              type="text"
              placeholder="Promo / Coupon Code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border rounded-lg uppercase dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              disabled={applyingCoupon || !couponCode.trim()}
              className="px-4 py-2 text-sm font-medium bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {applyingCoupon ? 'Applying...' : 'Apply Coupon'}
            </button>
          </div>
        </div>

        <div className="p-4 bg-blue-50 dark:bg-gray-800 border border-blue-100 dark:border-gray-700 rounded-lg space-y-2 text-sm">
          <h3 className="font-semibold text-gray-800 dark:text-white border-b pb-2 dark:border-gray-700">
            Estimated Cost & Schedule Summary
          </h3>
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Total Area & Duration:</span>
            <span className="font-medium">
              {calculations.totalSqft} Sqft ({calculations.totalDays} Days • {calculations.mistriCount} Mistri)
            </span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Labour & Repair Cost:</span>
            <span>{formatTaka(calculations.labourCost)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Material Cost:</span>
            <span>{formatTaka(calculations.materialCost)}</span>
          </div>
          {calculations.urgentSurcharge > 0 && (
            <div className="flex justify-between text-amber-600">
              <span>Urgent Surcharge (15%):</span>
              <span>+{formatTaka(calculations.urgentSurcharge)}</span>
            </div>
          )}
          {couponDiscount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Coupon Discount:</span>
              <span>-{formatTaka(couponDiscount)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white pt-2 border-t dark:border-gray-700">
            <span>Total Estimated Bill:</span>
            <span>{formatTaka(calculations.totalPrice)}</span>
          </div>
          <div className="flex justify-between text-xs font-semibold text-blue-700 dark:text-blue-400">
            <span>30% Advance Escrow (Unlocks Mistri Chat & Phone):</span>
            <span>{formatTaka(calculations.advance30Percent)}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || calculations.totalSqft <= 0}
          className="w-full py-3 px-6 text-white font-semibold bg-blue-600 hover:bg-blue-700 rounded-lg shadow transition disabled:opacity-50"
        >
          {loading ? 'Creating Job...' : 'Confirm & Create Job'}
        </button>
      </form>
    </div>
  );
};

export default JobCreate;
