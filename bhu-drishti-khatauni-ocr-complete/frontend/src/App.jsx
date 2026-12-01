import React, { useState } from 'react';
import Navbar from './components/Navbar';
import CommandCenter from './components/CommandCenter';
import GeospatialViewer from './components/GeospatialViewer';
import OcrStudio from './components/OcrStudio';
import KnowledgeGraph from './components/KnowledgeGraph';
import TemporalSlider from './components/TemporalSlider';
import NoticeGenerator from './components/NoticeGenerator';
import FieldPatwariApp from './components/FieldPatwariApp';
import CitizenPortal from './components/CitizenPortal';
import DigitalTwinModal from './components/DigitalTwinModal';
import VoiceAssistant from './components/VoiceAssistant';
import LoginModal from './components/LoginModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('command');
  const [activeRole, setActiveRole] = useState('collector');
  const [selectedParcelId, setSelectedParcelId] = useState(null);
  const [selectedSatelliteKhasra, setSelectedSatelliteKhasra] = useState('142');
  const [noticeParcelId, setNoticeParcelId] = useState(null);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  // Authenticated State (Pre-configured with District Magistrate for seamless demo)
  const [currentUser, setCurrentUser] = useState({
    name: 'Shri Satyendra Kumar, IAS',
    role: 'collector',
    email: 'dm.barabanki@nic.in',
    designation: 'District Magistrate & Collector',
    badge: 'IAS Cadre (DM)',
    initials: 'SK',
    default_tab: 'command'
  });

  const handleSelectParcel = (khasraNo) => {
    setSelectedParcelId(khasraNo);
  };

  const handleOpenNotice = (khasraNo) => {
    setNoticeParcelId(khasraNo);
    setActiveTab('legal');
  };

  const handleSimulateAlert = async (khasraNo) => {
    try {
      const res = await fetch('/api/alerts/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ khasra_no: khasraNo, phone: '+91 98765-43210' })
      });
      const data = await res.json();
      setNotification(`SMS Alert Sent to Citizen: ${data.message.slice(0, 60)}...`);
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setActiveRole(user.role);
    if (user.default_tab) {
      setActiveTab(user.default_tab);
    }
    setNotification(`Authenticated as ${user.name} (${user.designation}) via MeriPehchaan SSO`);
    setTimeout(() => setNotification(null), 5000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoginOpen(true);
  };

  // Synchronize activeRole change with tab if needed
  const handleRoleChange = (newRole) => {
    setActiveRole(newRole);
    if (newRole === 'collector') {
      setCurrentUser({
        name: 'Shri Satyendra Kumar, IAS',
        role: 'collector',
        email: 'dm.barabanki@nic.in',
        designation: 'District Magistrate & Collector',
        badge: 'IAS Cadre (DM)',
        initials: 'SK'
      });
      setActiveTab('command');
    } else if (newRole === 'tehsildar') {
      setCurrentUser({
        name: 'Shri R.K. Srivastava, PCS',
        role: 'tehsildar',
        email: 'tehsildar.sadar@up.gov.in',
        designation: 'Tehsildar & Assistant Collector',
        badge: 'Quasi-Judicial Magistrate',
        initials: 'RS'
      });
      setActiveTab('legal');
    } else if (newRole === 'patwari') {
      setCurrentUser({
        name: 'Shri Amit Kumar',
        role: 'patwari',
        email: 'lekhpal.amit@up.gov.in',
        designation: 'Revenue Lekhpal / Patwari',
        badge: 'Field Inspector',
        initials: 'AK'
      });
      setActiveTab('patwari');
    } else if (newRole === 'citizen') {
      setCurrentUser({
        name: 'Ramlal Verma s/o Shivcharan',
        role: 'citizen',
        email: 'citizen.ramlal@up.gov.in',
        designation: 'Registered Tenure-Holder / Farmer',
        badge: 'Kisan Landowner',
        initials: 'RV'
      });
      setActiveTab('citizen');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-black">
      {/* Toast Notification Banner */}
      {notification && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-center text-xs font-bold sticky top-0 z-[60] shadow-md animate-in slide-in-from-top duration-200">
          🏛️ {notification}
        </div>
      )}

      {/* Global Navigation Header with MeriPehchaan SSO Profile */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeRole={activeRole}
        setActiveRole={handleRoleChange}
        toggleVoiceAssistant={() => setIsVoiceOpen(!isVoiceOpen)}
        isVoiceActive={isVoiceOpen}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 pb-16">
        
        {activeTab === 'command' && (
          <CommandCenter
            onSelectParcel={handleSelectParcel}
            onOpenNotice={handleOpenNotice}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'gis' && (
          <GeospatialViewer
            onSelectParcel={handleSelectParcel}
          />
        )}

        {activeTab === 'ocr' && (
          <OcrStudio 
            onAnalyzeKhasra={(khasraNo) => {
              setSelectedSatelliteKhasra(khasraNo);
              setActiveTab('change');
            }} 
          />
        )}

        {activeTab === 'graph' && (
          <KnowledgeGraph />
        )}

        {activeTab === 'change' && (
          <TemporalSlider initialKhasra={selectedSatelliteKhasra} />
        )}

        {activeTab === 'legal' && (
          <NoticeGenerator khasraNo={noticeParcelId || '142'} />
        )}

        {activeTab === 'patwari' && (
          <FieldPatwariApp />
        )}

        {activeTab === 'citizen' && (
          <CitizenPortal
            currentUser={currentUser}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </main>

      {/* Digital Land Twin Intelligence Modal */}
      {selectedParcelId && (
        <DigitalTwinModal
          khasraNo={selectedParcelId}
          onClose={() => setSelectedParcelId(null)}
          onOpenNotice={handleOpenNotice}
          onSimulateAlert={handleSimulateAlert}
        />
      )}

      {/* Floating Indic Voice Assistant (Bhu-Mitra) */}
      <VoiceAssistant
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
      />

      {/* MeriPehchaan (National SSO) Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Footer Branding */}
      <footer className="bg-slate-950 border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>भू-दृष्टि AI (Bhu-Drishti AI) &bull; DILRMP & ULPIN Standard Compliant</span>
          <span className="text-[11px] text-slate-400">Developed for Smart India Hackathon (SIH) &bull; Ministry of Rural Development (DoLR)</span>
        </div>
      </footer>
    </div>
  );
}
