import React, { useState, useEffect } from 'react';
import axios from '../api/axiosConfig';
import { useAuth } from '../hooks/useAuth';

const MistriAcademy = () => {
  const { user } = useAuth();
  const [modules, setModules] = useState([]);
  const [certified, setCertified] = useState(Boolean(user?.isCertifiedMistri));
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);

  const loadModules = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/extras/training');
      setModules(res.data.modules || []);
    } catch {
      setModules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModules();
  }, []);

  const handleComplete = async (moduleId) => {
    setSubmittingId(moduleId);
    try {
      const res = await axios.post(`/extras/training/${moduleId}/complete`);
      if (res.data.isCertifiedMistri) {
        setCertified(true);
      }
      loadModules();
    } catch {
      alert('Failed to mark module as completed.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Mistri Training Academy</h1>
          <p className="text-xs text-gray-500">
            Complete all video modules to earn your Certified Mistri badge and higher search rank
          </p>
        </div>
        <span
          className={`rounded-full px-4 py-1.5 text-xs font-bold ${
            certified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}
        >
          {certified ? 'Certified Mistri' : 'Training In Progress'}
        </span>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-gray-500">Loading training modules...</p>
      ) : modules.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">
          No active training modules available right now.
        </p>
      ) : (
        <div className="space-y-4">
          {modules.map((mod) => {
            const isDone =
              user &&
              Array.isArray(mod.completedBy) &&
              mod.completedBy.some((id) => String(id) === String(user._id));

            return (
              <div key={mod._id} className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                      {mod.category} • {mod.durationMinutes} min
                    </span>
                    <h3 className="mt-1 text-base font-bold text-gray-900">{mod.title}</h3>
                    {mod.description && <p className="mt-1 text-xs text-gray-600">{mod.description}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={mod.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-blue-600 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                    >
                      Watch Video
                    </a>
                    <button
                      onClick={() => handleComplete(mod._id)}
                      disabled={isDone || submittingId === mod._id}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${
                        isDone ? 'bg-emerald-600' : 'bg-gray-900 hover:bg-gray-800'
                      }`}
                    >
                      {isDone ? 'Completed' : submittingId === mod._id ? 'Saving...' : 'Mark Complete'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MistriAcademy;
