import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import useKill from '../hooks/useKill';

const ROLE_DASHBOARDS = {
  Customer: '/customer/dashboard',
  Mistri: '/mistri/dashboard',
  Agent: '/agent/dashboard',
  Merchant: '/merchant/dashboard',
};

const getPasswordStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  return score;
};

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup } = useContext(AuthContext);
  const { mistriSignupControl } = useKill();

  const [role, setRole] = useState('Customer');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [agentReferralCode, setAgentReferralCode] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [merchantCommissionAgreed, setMerchantCommissionAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isMistriPaused =
    role === 'Mistri' && mistriSignupControl?.newMistriSignupEnabled === false;
  const isUpazilaQuotaActive =
    role === 'Mistri' && (mistriSignupControl?.maxMistriPerUpazila || 0) > 0;
  const strengthScore = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isMistriPaused) {
      setError('New Mistri registration is currently paused by administration.');
      return;
    }

    if (name.trim().length < 3) {
      setError('Name must be at least 3 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (strengthScore < 3 || password.length < 8) {
      setError('Password must have at least 8 characters with uppercase, lowercase, and a number.');
      return;
    }

    if (isUpazilaQuotaActive && (!district.trim() || !upazila.trim())) {
      setError('District and Upazila are mandatory for Mistri registration.');
      return;
    }

    if (!termsAccepted) {
      setError('You must accept the Role-Specific Terms and Conditions.');
      return;
    }
    if (role === 'Merchant' && !merchantCommissionAgreed) {
      setError('Merchant commission agreement is required for activation.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        password,
        role,
        district: district.trim(),
        upazila: upazila.trim(),
        termsAcceptedVersion: 'v1.0',
        merchantCommissionAgreed: role === 'Merchant' ? merchantCommissionAgreed : false,
        agentReferralCode: role === 'Customer' ? agentReferralCode.trim() : '',
      };

      const data = await signup(payload);
      if (data?.success && data?.user) {
        const targetRoute = ROLE_DASHBOARDS[data.user.role] || '/';
        navigate(targetRoute, { replace: true });
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="max-w-lg w-full bg-white rounded-xl shadow-md p-6 sm:p-8 border border-gray-100">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          <p className="text-sm text-gray-500 mt-1">Register with a unique name and password</p>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-5">
          {['Customer', 'Mistri', 'Agent', 'Merchant'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRole(r);
                setError('');
              }}
              className={`py-2 px-2 text-xs sm:text-sm font-semibold rounded-lg border transition ${
                role === r
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {isMistriPaused && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 text-sm">
            New Mistri registration is currently paused. Existing Mistris can still log in.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unique Name (Used for Login)
            </label>
            <input
              type="text"
              required
              disabled={isMistriPaused}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahim_Painter"
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                disabled={isMistriPaused}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, A-z & 0-9"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                disabled={isMistriPaused}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {password.length > 0 && (
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  strengthScore <= 2
                    ? 'bg-red-500 w-1/3'
                    : strengthScore === 3
                    ? 'bg-yellow-500 w-2/3'
                    : 'bg-green-600 w-full'
                }`}
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                District {isUpazilaQuotaActive && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                required={isUpazilaQuotaActive}
                disabled={isMistriPaused}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Jhalokati"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Upazila {isUpazilaQuotaActive && <span className="text-red-500">*</span>}
              </label>
              <input
                type="text"
                required={isUpazilaQuotaActive}
                disabled={isMistriPaused}
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                placeholder="e.g. Kathalia"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {role === 'Customer' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Agent Referral Name (Optional)
              </label>
              <input
                type="text"
                value={agentReferralCode}
                onChange={(e) => setAgentReferralCode(e.target.value)}
                placeholder="Enter referring Agent name"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          )}

          <div className="space-y-2 pt-1">
            <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                disabled={isMistriPaused}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
              />
              <span>
                I agree to the{' '}
                <Link to="/legal" className="text-blue-600 underline">
                  Role-Specific Terms &amp; Conditions
                </Link>
                {role === 'Mistri' && ' (including anti-poaching and anti-theft policy)'}.
              </span>
            </label>

            {role === 'Merchant' && (
              <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={merchantCommissionAgreed}
                  onChange={(e) => setMerchantCommissionAgreed(e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                />
                <span>
                  I accept the platform Merchant commission structure (3-5% + dealer margin).
                </span>
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || isMistriPaused}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition duration-150"
          >
            {loading ? 'Creating Account...' : `Register as ${role}`}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
