import { useState, useEffect, useCallback } from 'react';
import axios from '../api/axiosConfig';
import { io } from 'socket.io-client';

const DEFAULT_CONFIG = {
  hotlineConfig: {
    number: '+8801700000000',
    isLive: true
  },
  features: {
    siteVisit: true,
    midJobAddOn: true,
    directStore: true,
    chat: true,
    aiMeasure: true,
    paymentGateway: true,
    agentLeadLock: true
  },
  govtFeatureFlags: {
    autoVatEnabled: false,
    nbrBinMandateEnabled: false,
    govtAuditEnabled: false
  },
  mistriSignupControl: {
    newMistriSignupEnabled: true,
    maxMistriPerUpazila: 0
  }
};

export const useKill = () => {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);

  const fetchPublicStatus = useCallback(async () => {
    try {
      const { data } = await axios.get('/kill/public-status');
      if (data?.success) {
        setConfig({
          hotlineConfig: data.hotlineConfig || DEFAULT_CONFIG.hotlineConfig,
          features: { ...DEFAULT_CONFIG.features, ...data.features },
          govtFeatureFlags: { ...DEFAULT_CONFIG.govtFeatureFlags, ...data.govtFeatureFlags },
          mistriSignupControl: {
            ...DEFAULT_CONFIG.mistriSignupControl,
            ...data.mistriSignupControl
          }
        });
      }
    } catch (err) {
      console.error('Failed to sync system status:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicStatus();

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });

    socket.on('system:killUpdated', (updated) => {
      setConfig((prev) => ({
        ...prev,
        hotlineConfig: updated.hotlineConfig || prev.hotlineConfig,
        features: updated.features ? { ...prev.features, ...updated.features } : prev.features
      }));
    });

    socket.on('system:mistriSignupUpdated', (updatedSignup) => {
      setConfig((prev) => ({
        ...prev,
        mistriSignupControl: {
          ...prev.mistriSignupControl,
          ...updatedSignup
        }
      }));
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchPublicStatus]);

  return {
    ...config,
    loading,
    refreshStatus: fetchPublicStatus
  };
};

export default useKill;
