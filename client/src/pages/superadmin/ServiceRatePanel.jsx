import React, { useState, useEffect } from 'react';
import axios from '../../api/axiosConfig';

const ServiceRatePanel = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchAllServices = async () => {
    try {
      const { data } = await axios.get('/services/all');
      if (data?.success) {
        setServices(data.services);
      }
    } catch (err) {
      setStatusMsg('Error loading service categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllServices();
  }, []);

  const handleFieldChange = (id, field, value) => {
    setServices((prev) =>
      prev.map((srv) => (srv._id === id ? { ...srv, [field]: Number(value) } : srv))
    );
  };

  const handleUpdateRow = async (service) => {
    setSavingId(service._id);
    setStatusMsg('');
    try {
      await axios.put(`/services/${service._id}`, {
        slotSqftPerDay: service.slotSqftPerDay,
        labourRatePerSqft: service.labourRatePerSqft,
        withMaterialRatePerSqft: service.withMaterialRatePerSqft
      });
      setStatusMsg(`Updated ${service.nameEn} rates & slot capacity.`);
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Update failed.');
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      const { data } = await axios.patch(`/services/${id}/toggle`);
      if (data?.success) {
        setServices((prev) =>
          prev.map((srv) => (srv._id === id ? { ...srv, isActive: data.isActive } : srv))
        );
      }
    } catch (err) {
      setStatusMsg('Failed to toggle service status.');
    }
  };

  if (loading) {
    return <div className="p-6 text-slate-300 bg-slate-950 min-h-screen">Loading service rates...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-white">Live Service & Sqft Slot Control</h1>
        <p className="text-xs text-slate-400">
          Changes apply immediately to the Landing Page calculator and Job Creation engine.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-indigo-900/50 border border-indigo-500 text-indigo-200 text-sm">
          {statusMsg}
        </div>
      )}

      <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800 text-slate-300 text-xs uppercase">
            <tr>
              <th className="p-3">Category</th>
              <th className="p-3">Sqft / Day Slot</th>
              <th className="p-3">Mistri-Only (৳/Sqft)</th>
              <th className="p-3">With-Material (৳/Sqft)</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {services.map((srv) => (
              <tr key={srv._id} className="hover:bg-slate-800/40">
                <td className="p-3 font-semibold text-white">{srv.nameEn}</td>
                <td className="p-3">
                  <input
                    type="number"
                    min="50"
                    value={srv.slotSqftPerDay}
                    onChange={(e) => handleFieldChange(srv._id, 'slotSqftPerDay', e.target.value)}
                    className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white"
                  />
                </td>
                <td className="p-3">
                  <input
                    type="number"
                    min="1"
                    value={srv.labourRatePerSqft}
                    onChange={(e) => handleFieldChange(srv._id, 'labourRatePerSqft', e.target.value)}
                    className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white"
                  />
                </td>
                <td className="p-3">
                  <input
                    type="number"
                    min="1"
                    value={srv.withMaterialRatePerSqft}
                    onChange={(e) =>
                      handleFieldChange(srv._id, 'withMaterialRatePerSqft', e.target.value)
                    }
                    className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white"
                  />
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(srv._id)}
                    className={`px-2.5 py-1 rounded text-xs font-bold ${
                      srv.isActive
                        ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-600'
                        : 'bg-rose-900/60 text-rose-300 border border-rose-600'
                    }`}
                  >
                    {srv.isActive ? 'ACTIVE' : 'OFF'}
                  </button>
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    disabled={savingId === srv._id}
                    onClick={() => handleUpdateRow(srv)}
                    className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold disabled:opacity-50"
                  >
                    {savingId === srv._id ? 'Saving...' : 'Save'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ServiceRatePanel;
