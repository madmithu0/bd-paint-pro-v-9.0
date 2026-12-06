import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from '../api/axiosConfig';

export const PortfolioGalleryPage = () => {
  const [items, setItems] = useState([]);
  const [districtFilter, setDistrictFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchGallery = async (district = '') => {
    setLoading(true);
    try {
      const query = district ? `?district=${encodeURIComponent(district)}` : '';
      const res = await axios.get(`/extras/gallery${query}`);
      setItems(res.data.gallery || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchGallery(districtFilter);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Before & After Project Gallery</h1>
          <p className="text-sm text-gray-600">Real completed painting transformations across Bangladesh</p>
        </div>
        <form onSubmit={handleFilter} className="flex gap-2">
          <input
            type="text"
            placeholder="Filter by District..."
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="rounded-lg border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-gray-500">Loading gallery...</p>
      ) : items.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
          No gallery projects found for this filter.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {items.map((item) => (
            <div key={item._id} className="overflow-hidden rounded-2xl border bg-white shadow-sm">
              <div className="grid grid-cols-2 gap-1 bg-gray-100">
                <div className="relative">
                  <img
                    src={item.beforeImageUrl}
                    alt="Before Painting"
                    className="h-52 w-full object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">
                    BEFORE
                  </span>
                </div>
                <div className="relative">
                  <img
                    src={item.afterImageUrl}
                    alt="After Painting"
                    className="h-52 w-full object-cover"
                  />
                  <span className="absolute right-2 top-2 rounded bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
                    AFTER
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900">{item.title}</h3>
                <p className="mt-1 text-xs text-gray-600">
                  {item.district} • {item.serviceCategory} {item.sqft > 0 ? `• ${item.sqft} Sqft` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export const PublicTrackPage = () => {
  const { token } = useParams();
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTracking = async () => {
      try {
        const res = await axios.get(`/extras/track/${token}`);
        setTracking(res.data.tracking);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or expired tracking link.');
      } finally {
        setLoading(false);
      }
    };
    if (token) loadTracking();
  }, [token]);

  if (loading) {
    return <p className="py-12 text-center text-sm text-gray-500">Loading job status...</p>;
  }

  if (error || !tracking) {
    return (
      <div className="mx-auto my-12 max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        {error}
      </div>
    );
  }

  const steps = ['Pending', 'Assigned', 'In-Progress', 'Completed'];
  const currentStepIdx = Math.max(0, steps.indexOf(tracking.status));

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b pb-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Live Project Tracker</h1>
            <p className="text-xs text-gray-500">
              {tracking.district} {tracking.upazila ? `, ${tracking.upazila}` : ''}
            </p>
          </div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
            {tracking.status}
          </span>
        </div>

        <div className="my-6 grid grid-cols-4 gap-2 text-center text-xs">
          {steps.map((step, index) => (
            <div key={step} className="space-y-1">
              <div
                className={`mx-auto h-2.5 w-full rounded-full ${
                  index <= currentStepIdx ? 'bg-emerald-600' : 'bg-gray-200'
                }`}
              />
              <span className={index <= currentStepIdx ? 'font-bold text-emerald-700' : 'text-gray-400'}>
                {step}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 rounded-xl bg-gray-50 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Area:</span>
            <span className="font-semibold">{tracking.totalSqft} Sqft</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Total Bill:</span>
            <span className="font-semibold">BDT {tracking.totalBill}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">30% Advance Gate:</span>
            <span className="font-semibold">{tracking.milestone1Paid ? 'Verified' : 'Pending'}</span>
          </div>
          {tracking.assignedMistris && tracking.assignedMistris.length > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Assigned Mistris:</span>
              <span className="font-semibold">{tracking.assignedMistris.join(', ')}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export const FamilyVotePage = () => {
  const { shareToken } = useParams();
  const [data, setData] = useState(null);
  const [voterName, setVoterName] = useState('');
  const [relation, setRelation] = useState('Family');
  const [approved, setApproved] = useState(true);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadVoteData = async () => {
    try {
      const res = await axios.get(`/extras/family-vote/${shareToken}`);
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (shareToken) loadVoteData();
  }, [shareToken]);

  const handleVoteSubmit = async (e) => {
    e.preventDefault();
    if (!voterName.trim()) return;
    try {
      await axios.post(`/extras/family-vote/${shareToken}`, {
        voterName,
        relation,
        approved,
        comment,
      });
      setSubmitted(true);
      loadVoteData();
    } catch {
      alert('Failed to submit vote.');
    }
  };

  if (loading) return <p className="py-12 text-center text-sm text-gray-500">Loading family poll...</p>;
  if (!data || !data.voteDoc) {
    return <p className="py-12 text-center text-sm text-red-600">Invalid family vote link.</p>;
  }

  const { voteDoc, summary } = data;

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">Family Color & Quote Approval</h1>
        <p className="mt-1 text-xs text-gray-500">Help your family finalize the wall color and estimate</p>

        <div className="my-4 flex items-center gap-4 rounded-xl border p-4">
          <div
            className="h-14 w-14 shrink-0 rounded-xl border shadow-inner"
            style={{ backgroundColor: voteDoc.selectedColorHex || '#FFFFFF' }}
          />
          <div>
            <p className="text-sm font-bold text-gray-900">{voteDoc.selectedColorName}</p>
            <p className="text-xs text-gray-500">Color Code: {voteDoc.selectedColorHex}</p>
            {voteDoc.jobId && (
              <p className="mt-1 text-xs font-medium text-emerald-700">
                Area: {voteDoc.jobId.totalSqft} Sqft • Total Bill: BDT {voteDoc.jobId.totalBill}
              </p>
            )}
          </div>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 text-center text-sm">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-800">
            <p className="text-lg font-bold">{summary.approveCount}</p>
            <p className="text-xs">Approved</p>
          </div>
          <div className="rounded-xl bg-rose-50 p-3 text-rose-800">
            <p className="text-lg font-bold">{summary.rejectCount}</p>
            <p className="text-xs">Suggested Change</p>
          </div>
        </div>

        {submitted ? (
          <p className="rounded-xl bg-blue-50 p-3 text-center text-sm font-medium text-blue-800">
            Thank you! Your family vote has been recorded.
          </p>
        ) : (
          <form onSubmit={handleVoteSubmit} className="space-y-3 border-t pt-4">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Your Name *"
                value={voterName}
                onChange={(e) => setVoterName(e.target.value)}
                className="rounded-lg border px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Relation (e.g. Father, Spouse)"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className="rounded-lg border px-3 py-2 text-sm"
              />
            </div>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-1.5">
                <input type="radio" checked={approved} onChange={() => setApproved(true)} />
                I Like This Choice
              </label>
              <label className="flex items-center gap-1.5">
                <input type="radio" checked={!approved} onChange={() => setApproved(false)} />
                Change Color
              </label>
            </div>
            <input
              type="text"
              placeholder="Optional comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Submit Family Vote
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
