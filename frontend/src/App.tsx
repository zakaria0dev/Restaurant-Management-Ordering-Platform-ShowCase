import React, { useState } from 'react';
import { SizzleProvider, useSizzle } from './components/SizzleStore';
import { CustomerMenu } from './components/customer/CustomerMenu';
import { TrackingView } from './components/customer/TrackingView';
import { CashierDashboard } from './components/cashier/CashierDashboard';
import { KitchenDashboard } from './components/kitchen/KitchenDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Shield, ChefHat, LayoutDashboard, LogOut, X } from 'lucide-react';

function TerminalContents() {
  const { currentOrder, setAuthToken, authToken, userRole, setUserRole } = useSizzle();

  // Active terminal interface role selection
  const [role, setRole] = React.useState<'customer' | 'cashier' | 'kitchen' | 'admin'>((userRole as any) || 'customer');
  
  // Under customer role, support toggling between Menu and Track
  const [customerSubView, setCustomerSubView] = useState<'menu' | 'track'>('menu');

  // Role password protection states
  const [unlockedRoles, setUnlockedRoles] = React.useState<Record<string, boolean>>({
    cashier: !!(authToken && userRole === 'cashier'),
    kitchen: !!(authToken && userRole === 'kitchen'),
    admin: !!(authToken && userRole === 'admin')
  });

  // Effect to synchronize role if store updates (e.g. on mount)
  React.useEffect(() => {
    if (authToken && userRole) {
      setUnlockedRoles(prev => ({ ...prev, [userRole]: true }));
      setRole(userRole as any);
    }
  }, [authToken, userRole]);

  // Login Modal states
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [loginRole, setLoginRole] = useState<'cashier' | 'kitchen' | 'admin'>('cashier');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleModalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const normalizedUser = loginUsername.trim();

    if (!normalizedUser) {
      setLoginError('Please enter a username.');
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: normalizedUser,
          password: loginPassword
        })
      });

      if (res.ok) {
        const data = await res.json();
        const userRole = data.user.role;

        if (userRole !== loginRole) {
          setLoginError(`Profile mismatch: account is registered as ${userRole}.`);
          return;
        }

        setUnlockedRoles(prev => ({ ...prev, [loginRole]: true }));
        setAuthToken(data.access_token);
        setUserRole(loginRole);
        setRole(loginRole);
        setLoginModalOpen(false);
        setLoginUsername('');
        setLoginPassword('');
      } else {
        const errData = await res.json();
        setLoginError(errData.error || 'Incorrect password. Access denied.');
      }
    } catch (err) {
      setLoginError('Could not connect to authentication services.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background relative pt-4">
      
      {/* Top Right Floating Portal Access Button */}
      <div className="fixed top-6 right-6 z-50 flex items-center gap-2">
        {role === 'customer' ? (
          <button
            onClick={() => {
              setLoginModalOpen(true);
              setLoginError('');
            }}
            className="bg-slate-900 border border-white/20 text-white rounded-full py-2.5 px-4 shadow-[0_4px_20px_rgba(0,0,0,0.25)] hover:bg-slate-800 transition-all flex items-center gap-2 text-xs font-bold font-display cursor-pointer hover:scale-105 active:scale-95"
            title="Staff Login Portal"
            id="staff-portal-btn"
          >
            <Shield className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Staff Portal</span>
          </button>
        ) : (
          <button
            onClick={() => {
              setRole('customer');
              // Log out and lock again
              setAuthToken(null);
              setUserRole(null);
              setUnlockedRoles({ cashier: false, kitchen: false, admin: false });
            }}
            className="bg-red-650 bg-red-600 text-white rounded-full py-2.5 px-4 shadow-[0_4px_20px_rgba(0,0,0,0.25)] border border-red-500 hover:bg-red-700 transition-all flex items-center gap-1.5 text-xs font-black font-display cursor-pointer hover:scale-105 active:scale-95"
            id="exit-portal-btn"
          >
            <LogOut className="w-4 h-4" />
            <span>Kiosk Mode (Log Out)</span>
          </button>
        )}
      </div>

      {/* Staff Login Modal */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-8 md:p-10 max-w-sm w-full border border-gray-100 shadow-2xl flex flex-col gap-4 relative animate-fade-in" id="login-modal">
            
            <button 
              onClick={() => setLoginModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-650 p-2 rounded-full cursor-pointer hover:bg-gray-100 transition-colors"
              type="button"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="bg-primary/10 text-primary w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-1">
              <Shield className="w-7 h-7 text-primary" />
            </div>

            <h2 className="font-display font-black text-xl text-gray-900 text-center leading-tight">
              Staff Portal Login
            </h2>
            <p className="text-center text-[11px] text-secondary font-semibold -mt-2">
              Select role and enter passcode to gain backend access
            </p>

            <form onSubmit={handleModalLogin} className="flex flex-col gap-4 text-xs font-semibold mt-2">
              
              {/* Role selector buttons */}
              <div className="flex flex-col gap-1.5">
                <label className="text-gray-600">Select Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['cashier', 'kitchen', 'admin'] as const).map((r) => {
                    const isSelected = loginRole === r;
                    return (
                      <button
                        type="button"
                        key={r}
                        onClick={() => setLoginRole(r)}
                        className={`py-2.5 px-1 capitalize rounded-xl font-bold tracking-tight text-[10px] border transition-all text-center flex flex-col items-center gap-1.5 cursor-pointer ${
                          isSelected 
                            ? 'bg-primary border-primary text-white shadow-sm scale-105' 
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-650 border-gray-200'
                        }`}
                      >
                        {r === 'cashier' && <Shield className="w-3.5 h-3.5" />}
                        {r === 'kitchen' && <ChefHat className="w-3.5 h-3.5" />}
                        {r === 'admin' && <LayoutDashboard className="w-3.5 h-3.5" />}
                        <span>{r === 'admin' ? 'Admin' : r}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Username Input */}
              <div className="flex flex-col gap-1 text-left">
                <label className="text-gray-600">Username</label>
                <input 
                  type="text" 
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-semibold text-gray-850"
                  required
                />
              </div>

              {/* Password Input */}
              <div className="flex flex-col gap-1 text-left">
                <label className="text-gray-600">Password</label>
                <input 
                  type="password" 
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full bg-gray-50 border border-gray-200 outline-none p-2.5 rounded-lg focus:bg-white text-xs font-semibold focus:border-primary transition-all text-gray-850"
                  required
                />
              </div>

              {loginError && (
                <p className="text-red-500 font-bold text-center text-[11px] bg-red-50 p-2 rounded-lg border border-red-100">
                  ⚠️ {loginError}
                </p>
              )}

              <button 
                type="submit"
                className="w-full bg-primary text-white font-display font-bold py-3.5 rounded-xl shadow-md cursor-pointer hover:bg-primary-container hover:text-on-primary-container active:scale-98 transition-all"
              >
                Sign In & Unlock
              </button>


            </form>
          </div>
        </div>
      )}

      {/* Render selected view */}
      <div className="flex-grow">
        
        {role === 'customer' && (
          customerSubView === 'menu' ? (
            <CustomerMenu onNavigateToTrack={() => setCustomerSubView('track')} />
          ) : (
            <TrackingView onBackToMenu={() => setCustomerSubView('menu')} />
          )
        )}

        {role === 'cashier' && unlockedRoles.cashier && <CashierDashboard />}
        {role === 'kitchen' && unlockedRoles.kitchen && <KitchenDashboard />}
        {role === 'admin' && unlockedRoles.admin && <AdminDashboard />}

      </div>

    </div>
  );
}

export default function App() {
  return (
    <SizzleProvider>
      <TerminalContents />
    </SizzleProvider>
  );
}
