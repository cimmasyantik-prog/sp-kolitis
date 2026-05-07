import React, { useState, useEffect } from 'react';
import { 
  Home, Stethoscope, History, Activity, List, Settings, 
  FileText, LogOut, User as UserIcon, Plus, Edit, Trash2, CheckSquare,
  Menu, X, Loader2, XCircle, ArrowLeft
} from 'lucide-react';

// GANTI TEKS DI BAWAH INI DENGAN URL APPS SCRIPT ATAU API ANDA
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw2MtawMclrJYTISI1elUd3ck8rsW6_OvDsO04unKYQSAOMiuQAuKZEt-ObA7HG_C_uEA/exec";

// --- DATA AWAL (MOCK DATABASE) ---
const initialDiseases = [
  { id: 'P01', name: 'Kolitis Ulseratif', description: 'Peradangan kronis yang mempengaruhi mukosa kolon dan rektum.', suggestions: 'Perbanyak minum air putih. Hindari makanan pedas dan berlemak. Segera konsultasi ke dokter spesialis gastroenterologi.' },
  { id: 'P02', name: 'Kolitis Crohn', description: 'Peradangan kronis pada saluran pencernaan yang dapat menyebar ke lapisan jaringan usus.', suggestions: 'Makan dalam porsi kecil namun sering. Hindari produk susu jika intoleran. Perlu penanganan medis segera.' },
  { id: 'P03', name: 'Kolitis Iskemik', description: 'Terjadi akibat berkurangnya aliran darah ke usus besar.', suggestions: 'Istirahat total. Hindari obat yang menyebabkan vasokonstriksi. Segera ke IGD untuk penanganan aliran darah.' },
  { id: 'P04', name: 'Kolitis Pseudomembran', description: 'Peradangan akibat pertumbuhan bakteri Clostridium difficile yang tidak terkendali.', suggestions: 'Hentikan penggunaan antibiotik yang tidak diresepkan. Jaga hidrasi tubuh.' },
  { id: 'P05', name: 'Kolitis Spastik (IBS)', description: 'Nyeri perut dan kejang tanpa adanya peradangan yang terlihat secara fisik.', suggestions: 'Kelola stres dengan baik. Konsumsi makanan tinggi serat. Rutin berolahraga.' }
];

const initialSymptoms = [
  { id: 'G01', name: 'Nyeri perut / Kram perut' },
  { id: 'G02', name: 'Diare berkepanjangan' },
  { id: 'G03', name: 'BAB Berdarah / Feses hitam' },
  { id: 'G04', name: 'Mual dan muntah' },
  { id: 'G05', name: 'Demam / Menggigil' },
  { id: 'G06', name: 'Penurunan berat badan drastis' },
  { id: 'G07', name: 'Sering ingin BAB tapi tinja sulit keluar' },
  { id: 'G08', name: 'Tubuh mudah lelah / Lemas' }
];

const initialRules = [
  { id: 'R01', diseaseId: 'P01', symptomId: 'G01', mb: 0.8, md: 0.2 },
  { id: 'R02', diseaseId: 'P01', symptomId: 'G02', mb: 0.9, md: 0.1 },
  { id: 'R03', diseaseId: 'P01', symptomId: 'G03', mb: 0.9, md: 0.1 },
  { id: 'R04', diseaseId: 'P02', symptomId: 'G01', mb: 0.8, md: 0.1 },
  { id: 'R05', diseaseId: 'P02', symptomId: 'G02', mb: 0.7, md: 0.2 },
  { id: 'R06', diseaseId: 'P02', symptomId: 'G06', mb: 0.8, md: 0.2 },
  { id: 'R07', diseaseId: 'P03', symptomId: 'G01', mb: 0.9, md: 0.1 },
  { id: 'R08', diseaseId: 'P03', symptomId: 'G03', mb: 0.8, md: 0.2 },
  { id: 'R09', diseaseId: 'P04', symptomId: 'G02', mb: 0.9, md: 0.1 },
  { id: 'R10', diseaseId: 'P04', symptomId: 'G05', mb: 0.8, md: 0.2 },
  { id: 'R11', diseaseId: 'P05', symptomId: 'G01', mb: 0.8, md: 0.1 },
  { id: 'R12', diseaseId: 'P05', symptomId: 'G07', mb: 0.9, md: 0.1 },
  { id: 'R13', diseaseId: 'P05', symptomId: 'G08', mb: 0.6, md: 0.2 },
];

export default function App() {
  // --- STATE MANAGEMENT ---
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null); 
  const [usersDb, setUsersDb] = useState([{ username: 'admin', password: 'admin123', role: 'admin' }]);
  
  const [diseases, setDiseases] = useState(initialDiseases);
  const [symptoms, setSymptoms] = useState(initialSymptoms);
  const [rules, setRules] = useState(initialRules);
  const [history, setHistory] = useState([]);

  // Responsive & Modal States
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: '', action: '', data: null });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // --- FETCH DATA DARI DATABASE ---
  useEffect(() => {
    if (SCRIPT_URL && !SCRIPT_URL.includes("MASUKKAN_URL")) {
      setIsLoading(true);
      fetch(SCRIPT_URL)
        .then(res => {
          if (!res.ok) throw new Error("Gagal terhubung ke server");
          return res.json();
        })
        .then(data => {
          if(data.users && data.users.length > 0) setUsersDb(data.users);
          if(data.diseases && data.diseases.length > 0) setDiseases(data.diseases);
          if(data.symptoms && data.symptoms.length > 0) setSymptoms(data.symptoms);
          if(data.rules && data.rules.length > 0) setRules(data.rules);
          if(data.history && data.history.length > 0) setHistory(data.history);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Kesalahan fetch Database:", err);
          setIsLoading(false);
        });
    }
  }, []);

  // Sync Ke Database (Helper Function)
  const syncToDatabase = (action, payloadData) => {
    if (SCRIPT_URL && !SCRIPT_URL.includes("MASUKKAN_URL")) {
      fetch(SCRIPT_URL, {
        method: 'POST',
        body: JSON.stringify({ action: action, data: payloadData })
      }).catch(err => console.error("Gagal sinkronisasi DB:", err));
    }
  };

  // --- CRUD HANDLERS ---
  const handleSaveData = (formData) => {
    const { type, action } = modalConfig;
    let targetState, setTargetState;

    if (type === 'disease') { targetState = diseases; setTargetState = setDiseases; }
    else if (type === 'symptom') { targetState = symptoms; setTargetState = setSymptoms; }
    else if (type === 'rule') { targetState = rules; setTargetState = setRules; }

    if (action === 'add') {
      setTargetState([...targetState, formData]);
      syncToDatabase(`add_${type}`, formData);
    } else if (action === 'edit') {
      setTargetState(targetState.map(item => item.id === formData.id ? formData : item));
      syncToDatabase(`edit_${type}`, formData);
    }
    setModalConfig({ isOpen: false, type: '', action: '', data: null });
  };

  const handleDeleteData = (type, id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus data ini?")) return;

    if (type === 'disease') {
      setDiseases(diseases.filter(d => d.id !== id));
    } else if (type === 'symptom') {
      setSymptoms(symptoms.filter(s => s.id !== id));
    } else if (type === 'rule') {
      setRules(rules.filter(r => r.id !== id));
    } else if (type === 'history') {
      setHistory(history.filter(h => h.id !== id));
    }

    syncToDatabase(`delete_${type}`, { id });
  };

  const openModal = (type, action, data = null) => {
    setModalConfig({ isOpen: true, type, action, data });
  };


  // --- AUTH STATES & FUNCTIONS ---
  const [authMode, setAuthMode] = useState('user-login'); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false); 
  };

  const handleLogin = (e, role) => {
    e.preventDefault();
    const foundUser = usersDb.find(u => u.username === username && u.password === password && u.role === role);
    if (foundUser) {
      setUser(foundUser);
      handleTabChange('dashboard');
      setUsername('');
      setPassword('');
    } else {
      alert('Username atau password salah!'); 
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (usersDb.find(u => u.username === username)) {
      alert('Username sudah digunakan! Silakan pilih yang lain.');
      return;
    }
    const newUser = { username, password, role: 'user' };
    setUsersDb([...usersDb, newUser]);
    setUser(newUser);
    handleTabChange('dashboard');
    setUsername('');
    setPassword('');
    syncToDatabase('register', newUser);
  };

  const executeLogout = () => {
    setUser(null);
    setAuthMode('user-login');
    setIsMobileMenuOpen(false);
    setShowLogoutConfirm(false);
  };

  // --- UI COMPONENTS: AUTH ---
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg w-full max-w-md">
          <div className="text-center mb-6 sm:mb-8">
            <div className="bg-blue-100 text-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity size={32} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-blue-900">Sistem Pakar Kolitis</h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">Diagnosis Penyakit Radang Usus</p>
          </div>

          <div className="mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 text-center">
              {authMode === 'user-login' && 'Masuk ke Akun Anda'}
              {authMode === 'register' && 'Buat Akun Baru'}
              {authMode === 'admin-login' && 'Portal Administrator'}
            </h2>
          </div>

          <form onSubmit={(e) => {
            if (authMode === 'user-login') handleLogin(e, 'user');
            if (authMode === 'admin-login') handleLogin(e, 'admin');
            if (authMode === 'register') handleRegister(e);
          }}>
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input 
                  type="text" 
                  required 
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm sm:text-base" 
                  placeholder="Masukkan username"
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input 
                  type="password" 
                  required 
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm sm:text-base" 
                  placeholder="Masukkan password"
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-md mt-2 text-sm sm:text-base">
                {authMode === 'register' ? 'Daftar Sekarang' : 'Masuk'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs sm:text-sm">
            {authMode === 'user-login' && (
              <>
                <p className="text-gray-600">
                  Belum punya akun?{' '}
                  <button onClick={() => setAuthMode('register')} className="text-blue-600 font-semibold hover:underline">
                    Daftar di sini
                  </button>
                </p>
                <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-100">
                  <button onClick={() => setAuthMode('admin-login')} className="text-gray-400 hover:text-gray-600 transition">
                    Masuk sebagai Administrator
                  </button>
                </div>
              </>
            )}

            {authMode === 'register' && (
              <p className="text-gray-600">
                Sudah punya akun?{' '}
                <button onClick={() => setAuthMode('user-login')} className="text-blue-600 font-semibold hover:underline">
                  Masuk di sini
                </button>
              </p>
            )}

            {authMode === 'admin-login' && (
              <p className="text-gray-600 mt-4">
                Bukan admin?{' '}
                <button onClick={() => setAuthMode('user-login')} className="text-blue-600 font-semibold hover:underline">
                  Kembali ke portal Pasien
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN LAYOUT ---
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Mobile Top Header */}
      <div className="md:hidden bg-blue-900 text-white p-4 flex justify-between items-center shadow-md z-30">
        <div className="flex items-center">
          <Activity size={24} className="mr-2 text-blue-200" />
          <span className="font-bold text-lg">Sistem Pakar</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          className="p-1 rounded-md hover:bg-blue-800 focus:outline-none transition"
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:static inset-y-0 left-0 w-64 bg-blue-900 text-white flex flex-col shadow-xl z-50 
        transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out
      `}>
        <div className="p-6 text-center border-b border-blue-800 relative hidden md:block">
          <div className="bg-white text-blue-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 shadow-md">
            <Activity size={32} />
          </div>
          <h2 className="font-bold text-lg leading-tight">Sistem Pakar</h2>
          <p className="text-blue-300 text-sm">Kolitis (Radang Usus)</p>
        </div>

        {/* Mobile Sidebar Header */}
        <div className="p-6 text-center border-b border-blue-800 md:hidden mt-2">
          <h2 className="font-bold text-xl leading-tight">Menu Navigasi</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1">
            <li>
              <button onClick={() => handleTabChange('dashboard')} className={`w-full flex items-center px-6 py-3 hover:bg-blue-800 transition ${activeTab === 'dashboard' ? 'bg-blue-800 border-l-4 border-yellow-400' : ''}`}>
                <Home size={20} className="mr-3" /> Dashboard
              </button>
            </li>
            
            {user.role === 'user' && (
              <>
                <li>
                  <button onClick={() => handleTabChange('diagnosis')} className={`w-full flex items-center px-6 py-3 hover:bg-blue-800 transition ${activeTab === 'diagnosis' ? 'bg-blue-800 border-l-4 border-yellow-400' : ''}`}>
                    <Stethoscope size={20} className="mr-3" /> Diagnosis Penyakit
                  </button>
                </li>
                <li>
                  <button onClick={() => handleTabChange('riwayat')} className={`w-full flex items-center px-6 py-3 hover:bg-blue-800 transition ${activeTab === 'riwayat' ? 'bg-blue-800 border-l-4 border-yellow-400' : ''}`}>
                    <History size={20} className="mr-3" /> Riwayat Diagnosis
                  </button>
                </li>
              </>
            )}

            {user.role === 'admin' && (
              <>
                <li>
                  <button onClick={() => handleTabChange('penyakit')} className={`w-full flex items-center px-6 py-3 hover:bg-blue-800 transition ${activeTab === 'penyakit' ? 'bg-blue-800 border-l-4 border-yellow-400' : ''}`}>
                    <Activity size={20} className="mr-3" /> Data Penyakit
                  </button>
                </li>
                <li>
                  <button onClick={() => handleTabChange('gejala')} className={`w-full flex items-center px-6 py-3 hover:bg-blue-800 transition ${activeTab === 'gejala' ? 'bg-blue-800 border-l-4 border-yellow-400' : ''}`}>
                    <List size={20} className="mr-3" /> Data Gejala
                  </button>
                </li>
                <li>
                  <button onClick={() => handleTabChange('aturan')} className={`w-full flex items-center px-6 py-3 hover:bg-blue-800 transition ${activeTab === 'aturan' ? 'bg-blue-800 border-l-4 border-yellow-400' : ''}`}>
                    <Settings size={20} className="mr-3" /> Basis Aturan (CF)
                  </button>
                </li>
                <li>
                  <button onClick={() => handleTabChange('laporan')} className={`w-full flex items-center px-6 py-3 hover:bg-blue-800 transition ${activeTab === 'laporan' ? 'bg-blue-800 border-l-4 border-yellow-400' : ''}`}>
                    <FileText size={20} className="mr-3" /> Laporan Diagnosis
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="p-4 border-t border-blue-800">
          <button onClick={() => setShowLogoutConfirm(true)} className="w-full flex items-center justify-center px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg text-white transition font-medium">
            <LogOut size={18} className="mr-2" /> Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto w-full relative">
        
        {isLoading && (
          <div className="absolute top-4 right-4 bg-white/90 px-4 py-2 rounded-full shadow-md flex items-center text-blue-600 text-sm font-semibold z-10 border border-blue-100">
            <Loader2 className="animate-spin mr-2" size={16} /> Sedang sinkronisasi data...
          </div>
        )}

        {/* Main Content Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-8 border-b pb-4 gap-4">
          <div className="flex items-center">
            {activeTab !== 'dashboard' && (
              <button
                onClick={() => handleTabChange('dashboard')}
                className="flex items-center justify-center mr-3 p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-300 group"
                title="Kembali ke Dashboard"
              >
                <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
              </button>
            )}
            <h1 className="text-xl md:text-2xl font-bold text-gray-800 capitalize">
              {activeTab.replace('-', ' ')}
            </h1>
          </div>
          <div className="flex items-center text-gray-600 bg-white px-4 py-2 rounded-full shadow-sm w-full sm:w-auto justify-center sm:justify-start">
            <UserIcon size={18} className="mr-2 text-blue-600" />
            <span className="font-medium text-sm truncate max-w-[200px]">{user.username} ({user.role})</span>
          </div>
        </div>

        {/* --- VIEW ROUTER --- */}
        {activeTab === 'dashboard' && <DashboardView role={user.role} username={user.username} stat={{d: diseases.length, g: symptoms.length, r: rules.length, h: history.length}} onNavigate={handleTabChange} />}
        
        {/* User Views */}
        {activeTab === 'diagnosis' && user.role === 'user' && (
          <DiagnosisView 
            symptoms={symptoms} 
            diseases={diseases} 
            rules={rules} 
            onSave={(result) => {
              const newHistory = { ...result, id: Date.now(), userId: user.username, date: new Date().toLocaleDateString('id-ID') };
              setHistory([...history, newHistory]);
              handleTabChange('riwayat');
              syncToDatabase('addHistory', newHistory);
            }} 
          />
        )}
        {activeTab === 'riwayat' && user.role === 'user' && <RiwayatView history={history.filter(h => h.userId === user.username)} />}
        
        {/* Admin Views */}
        {activeTab === 'penyakit' && user.role === 'admin' && (
          <AdminTable 
            title="Data Penyakit" 
            type="disease"
            data={diseases} 
            columns={[
              {key: 'id', label: 'Kode'}, 
              {key: 'name', label: 'Nama Penyakit'}, 
              {key: 'description', label: 'Deskripsi'}
            ]}
            onAdd={() => openModal('disease', 'add')}
            onEdit={(data) => openModal('disease', 'edit', data)}
            onDelete={(id) => handleDeleteData('disease', id)}
          />
        )}
        {activeTab === 'gejala' && user.role === 'admin' && (
          <AdminTable 
            title="Data Gejala" 
            type="symptom"
            data={symptoms} 
            columns={[
              {key: 'id', label: 'Kode'}, 
              {key: 'name', label: 'Gejala yang Dialami'}
            ]}
            onAdd={() => openModal('symptom', 'add')}
            onEdit={(data) => openModal('symptom', 'edit', data)}
            onDelete={(id) => handleDeleteData('symptom', id)}
          />
        )}
        {activeTab === 'aturan' && user.role === 'admin' && (
          <AdminRules 
            rules={rules} 
            diseases={diseases} 
            symptoms={symptoms}
            onAdd={() => openModal('rule', 'add')}
            onEdit={(data) => openModal('rule', 'edit', data)}
            onDelete={(id) => handleDeleteData('rule', id)} 
          />
        )}
        {activeTab === 'laporan' && user.role === 'admin' && (
          <LaporanView 
            history={history} 
            onDelete={(id) => handleDeleteData('history', id)}
          />
        )}
      </div>

      {/* MODAL FORM UMUM (HANYA UNTUK ADMIN) */}
      {modalConfig.isOpen && (
        <ModalForm 
          config={modalConfig} 
          diseases={diseases} 
          symptoms={symptoms}
          onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
          onSave={handleSaveData}
        />
      )}

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 sm:p-8 animate-in fade-in zoom-in duration-300">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-5">
                <LogOut size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Konfirmasi Keluar</h3>
              <p className="text-gray-500 mb-8 text-sm sm:text-base">Apakah Anda yakin ingin keluar dari akun ini?</p>
              <div className="flex w-full gap-3">
                <button 
                  onClick={() => setShowLogoutConfirm(false)} 
                  className="flex-1 py-2.5 sm:py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition duration-200"
                >
                  Batal
                </button>
                <button 
                  onClick={executeLogout} 
                  className="flex-1 py-2.5 sm:py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 shadow-md shadow-red-200 hover:shadow-lg hover:-translate-y-0.5 transition duration-200"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// COMPONENTS
// ============================================================================

function DashboardView({ role, username, stat, onNavigate }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8 text-center border border-gray-100">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">Selamat Datang, {username} 👋</h2>
      <p className="text-gray-600 max-w-2xl mx-auto mb-8 text-sm sm:text-lg">
        Sistem ini membantu Anda melakukan diagnosis awal penyakit kolitis (radang usus) 
        berdasarkan gejala yang dirasakan menggunakan metode Certainty Factor.
      </p>

      {role === 'admin' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-8">
          <StatCard title="Penyakit" count={stat.d} icon={<Activity />} color="bg-blue-100 text-blue-600" onClick={() => onNavigate('penyakit')} />
          <StatCard title="Gejala" count={stat.g} icon={<List />} color="bg-green-100 text-green-600" onClick={() => onNavigate('gejala')} />
          <StatCard title="Aturan (Rule)" count={stat.r} icon={<Settings />} color="bg-purple-100 text-purple-600" onClick={() => onNavigate('aturan')} />
          <StatCard title="Total Diagnosis" count={stat.h} icon={<History />} color="bg-orange-100 text-orange-600" onClick={() => onNavigate('laporan')} />
        </div>
      )}
    </div>
  );
}

function StatCard({ title, count, icon, color, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="p-4 sm:p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center cursor-pointer hover:shadow-md hover:-translate-y-1 hover:border-blue-200 transition-all duration-200"
    >
      <div className={`p-4 rounded-full mb-3 ${color}`}>
        {icon}
      </div>
      <h3 className="text-2xl sm:text-3xl font-bold text-gray-800">{count}</h3>
      <p className="text-gray-500 font-medium text-sm sm:text-base">{title}</p>
    </div>
  );
}

// --- MODULE: DIAGNOSIS EXPERT SYSTEM ---
function DiagnosisView({ symptoms, diseases, rules, onSave }) {
  const [selectedSymptoms, setSelectedSymptoms] = useState({}); 
  const [result, setResult] = useState(null);

  const confidenceLevels = [
    { label: 'Pilih Keyakinan...', value: 0 },
    { label: 'Tidak Tahu (0.2)', value: 0.2 },
    { label: 'Sedikit Yakin (0.4)', value: 0.4 },
    { label: 'Cukup Yakin (0.6)', value: 0.6 },
    { label: 'Yakin (0.8)', value: 0.8 },
    { label: 'Sangat Yakin (1.0)', value: 1.0 }
  ];

  const handleSelect = (symptomId, value) => {
    setSelectedSymptoms(prev => ({ ...prev, [symptomId]: parseFloat(value) }));
  };

  const calculateCertaintyFactor = () => {
    const userEvidences = Object.entries(selectedSymptoms).filter(([_, val]) => val > 0);
    if (userEvidences.length === 0) {
      alert("Harap pilih tingkat keyakinan untuk minimal satu gejala!");
      return;
    }

    let diseaseScores = {};
    diseases.forEach(d => diseaseScores[d.id] = 0); 

    diseases.forEach(disease => {
      let cfCombine = 0; 
      const diseaseRules = rules.filter(r => r.diseaseId === disease.id);

      diseaseRules.forEach(rule => {
        if (selectedSymptoms[rule.symptomId] > 0) {
          const userCF = selectedSymptoms[rule.symptomId];
          const expertCF = parseFloat(rule.mb) - parseFloat(rule.md); 
          const cfSymptom = expertCF * userCF;
          
          cfCombine = cfCombine + cfSymptom * (1 - cfCombine);
        }
      });

      diseaseScores[disease.id] = cfCombine;
    });

    let maxDiseaseId = null;
    let maxScore = 0;

    for (const [dId, score] of Object.entries(diseaseScores)) {
      if (score > maxScore) {
        maxScore = score;
        maxDiseaseId = dId;
      }
    }

    if (maxScore > 0) {
      const diagnosedDisease = diseases.find(d => d.id === maxDiseaseId);
      setResult({
        disease: diagnosedDisease,
        cfValue: maxScore,
        percentage: (maxScore * 100).toFixed(2)
      });
    } else {
      setResult({
        disease: { name: 'Tidak Terdiagnosis', description: 'Gejala tidak cukup kuat untuk mendiagnosis jenis kolitis tertentu.', suggestions: 'Harap konsultasi ke dokter untuk pemeriksaan klinis lebih lanjut.' },
        cfValue: 0,
        percentage: 0
      });
    }
  };

  if (result) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-blue-600 text-white p-4 sm:p-6">
          <h2 className="text-xl sm:text-2xl font-bold">Hasil Diagnosis</h2>
        </div>
        <div className="p-4 sm:p-8 space-y-6">
          <div>
            <p className="text-xs sm:text-sm text-gray-500 uppercase font-bold tracking-wider">Penyakit Terdiagnosis:</p>
            <h3 className="text-2xl sm:text-3xl font-bold text-red-600 mt-1">{result.disease.name}</h3>
          </div>
          
          <div>
            <p className="text-xs sm:text-sm text-gray-500 uppercase font-bold tracking-wider">Tingkat Kepastian (CF):</p>
            <div className="flex items-baseline mt-1">
              <span className="text-3xl sm:text-4xl font-black text-gray-800">{result.percentage}%</span>
              <span className="text-gray-500 ml-2 text-sm sm:text-base">({result.cfValue.toFixed(4)})</span>
            </div>
          </div>

          <div className="bg-blue-50 p-4 sm:p-6 rounded-lg border border-blue-100">
            <h4 className="font-bold text-blue-900 mb-2">Keterangan:</h4>
            <p className="text-blue-800 text-sm sm:text-base">{result.disease.description}</p>
            
            <h4 className="font-bold text-blue-900 mt-4 mb-2">Saran Penanganan Awal:</h4>
            <ul className="list-disc pl-5 text-blue-800 space-y-1 text-sm sm:text-base">
              {result.disease.suggestions?.split('. ').filter(s => s).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
            <button onClick={() => onSave({ diseaseName: result.disease.name, cfPercentage: result.percentage })} className="w-full sm:flex-1 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-sm text-sm sm:text-base">
              Simpan Hasil Diagnosis
            </button>
            <button onClick={() => { setResult(null); setSelectedSymptoms({}); }} className="w-full sm:flex-1 bg-white text-gray-700 border border-gray-300 py-3 rounded-lg font-bold hover:bg-gray-50 transition shadow-sm text-sm sm:text-base">
              Diagnosis Ulang
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-4 sm:p-6 border-b bg-gray-50 rounded-t-xl">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800">Form Input Gejala</h2>
        <p className="text-gray-500 text-xs sm:text-sm mt-1">Silakan pilih tingkat keyakinan untuk setiap gejala yang Anda rasakan.</p>
      </div>
      <div className="p-4 sm:p-6">
        <div className="space-y-3 sm:space-y-4">
          {symptoms.map((symptom) => (
            <div key={symptom.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 border rounded-lg hover:border-blue-300 transition bg-white">
              <div className="flex items-start sm:items-center mb-3 sm:mb-0">
                <CheckSquare className={`mr-3 shrink-0 mt-0.5 sm:mt-0 ${selectedSymptoms[symptom.id] > 0 ? 'text-blue-600' : 'text-gray-300'}`} />
                <span className="font-medium text-gray-700 text-sm sm:text-base">[{symptom.id}] {symptom.name}</span>
              </div>
              <select 
                className={`w-full sm:w-56 border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm ${selectedSymptoms[symptom.id] > 0 ? 'bg-blue-50 border-blue-300' : 'bg-gray-50'}`}
                value={selectedSymptoms[symptom.id] || 0}
                onChange={(e) => handleSelect(symptom.id, e.target.value)}
              >
                {confidenceLevels.map(lvl => (
                  <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <div className="mt-6 sm:mt-8 flex justify-end">
          <button onClick={calculateCertaintyFactor} className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 transition shadow-md text-sm sm:text-base">
            Proses Diagnosis
          </button>
        </div>
      </div>
    </div>
  );
}

// --- MODULE: HISTORY USER ---
function RiwayatView({ history }) {
  if (history.length === 0) {
    return <div className="p-8 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-gray-200">Belum ada riwayat diagnosis yang disimpan.</div>;
  }
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse min-w-[500px]">
          <thead>
            <tr className="bg-gray-50 text-gray-700 text-xs sm:text-sm uppercase tracking-wide">
              <th className="p-4 border-b whitespace-nowrap">Tanggal</th>
              <th className="p-4 border-b whitespace-nowrap">Penyakit Terdiagnosis</th>
              <th className="p-4 border-b whitespace-nowrap text-center">Tingkat Kepastian (CF)</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h, i) => (
              <tr key={i} className="hover:bg-gray-50 transition border-b last:border-0 text-sm sm:text-base">
                <td className="p-4 text-gray-600 whitespace-nowrap">{h.date}</td>
                <td className="p-4 font-bold text-gray-800">{h.diseaseName}</td>
                <td className="p-4 whitespace-nowrap text-center">
                  <span className="bg-blue-100 text-blue-800 py-1 px-3 rounded-full text-xs sm:text-sm font-bold">
                    {h.cfPercentage}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- MODULE: ADMIN TABLES ---
function AdminTable({ title, type, data, columns, onAdd, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-4 sm:p-6 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="font-bold text-lg text-gray-800">{title}</h2>
        <button onClick={onAdd} className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-md font-medium text-sm hover:bg-blue-700 flex items-center justify-center transition">
          <Plus size={16} className="mr-1" /> Tambah Data
        </button>
      </div>
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left min-w-[600px]">
          <thead>
            <tr className="bg-gray-50 border-b">
              {columns.map(col => <th key={col.key} className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase whitespace-nowrap">{col.label}</th>)}
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
               <tr><td colSpan={columns.length + 1} className="p-4 text-center text-gray-500">Data masih kosong.</td></tr>
            ) : (
              data.map((row, i) => (
                <tr key={i} className="border-b hover:bg-gray-50 text-sm sm:text-base">
                  {columns.map(col => (
                    <td key={col.key} className="p-4 text-gray-700">
                      {row[col.key] && row[col.key].length > 60 ? row[col.key].substring(0, 60) + '...' : row[col.key]}
                    </td>
                  ))}
                  <td className="p-4 text-right whitespace-nowrap">
                    <button onClick={() => onEdit(row)} className="text-blue-600 hover:text-blue-800 mr-3 p-1 transition"><Edit size={18} /></button>
                    <button onClick={() => onDelete(row.id)} className="text-red-600 hover:text-red-800 p-1 transition"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminRules({ rules, diseases, symptoms, onAdd, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-4 sm:p-6 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="font-bold text-lg text-gray-800">Basis Aturan (Certainty Factor)</h2>
        <button onClick={onAdd} className="w-full sm:w-auto bg-blue-600 text-white px-4 py-2 rounded-md font-medium text-sm hover:bg-blue-700 flex items-center justify-center transition">
          <Plus size={16} className="mr-1" /> Tambah Aturan
        </button>
      </div>
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left min-w-[700px]">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase whitespace-nowrap">Penyakit</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase whitespace-nowrap">Gejala</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase text-center whitespace-nowrap">MB</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase text-center whitespace-nowrap">MD</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase text-center whitespace-nowrap">Nilai CF</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rules.length === 0 ? (
               <tr><td colSpan="6" className="p-4 text-center text-gray-500">Aturan masih kosong.</td></tr>
            ) : (
              rules.map((rule, i) => {
                const dName = diseases.find(d => d.id === rule.diseaseId)?.name || rule.diseaseId;
                const sName = symptoms.find(s => s.id === rule.symptomId)?.name || rule.symptomId;
                return (
                  <tr key={i} className="border-b hover:bg-gray-50 text-sm">
                    <td className="p-4 text-gray-700 font-medium whitespace-nowrap">{dName}</td>
                    <td className="p-4 text-gray-600 min-w-[200px]">[{rule.symptomId}] {sName}</td>
                    <td className="p-4 text-gray-700 text-center">{rule.mb}</td>
                    <td className="p-4 text-gray-700 text-center">{rule.md}</td>
                    <td className="p-4 text-gray-700 text-center font-bold">{(rule.mb - rule.md).toFixed(2)}</td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <button onClick={() => onEdit(rule)} className="text-blue-600 hover:text-blue-800 mr-3 transition"><Edit size={18} /></button>
                      <button onClick={() => onDelete(rule.id)} className="text-red-600 hover:text-red-800 transition"><Trash2 size={18} /></button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LaporanView({ history, onDelete }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-4 sm:p-6 border-b flex justify-between items-center">
        <h2 className="font-bold text-lg text-gray-800">Laporan Seluruh Diagnosis</h2>
      </div>
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left min-w-[700px]">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase whitespace-nowrap">Username</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase whitespace-nowrap">Tanggal</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase whitespace-nowrap">Penyakit Terdiagnosis</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase text-center whitespace-nowrap">Tingkat Kepastian</th>
              <th className="p-4 text-xs sm:text-sm font-bold text-gray-600 uppercase text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">Belum ada data laporan diagnosis.</td></tr>
            ) : (
              history.map((h, i) => (
                <tr key={i} className="border-b hover:bg-gray-50 text-sm sm:text-base">
                  <td className="p-4 text-gray-800 font-medium whitespace-nowrap">{h.userId}</td>
                  <td className="p-4 text-gray-600 whitespace-nowrap">{h.date}</td>
                  <td className="p-4 text-gray-800 font-medium whitespace-nowrap">{h.diseaseName}</td>
                  <td className="p-4 text-center whitespace-nowrap">
                    <span className="bg-blue-100 text-blue-800 py-1 px-3 rounded-full text-xs sm:text-sm font-bold">
                      {h.cfPercentage}%
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2 whitespace-nowrap">
                    <button onClick={() => onDelete(h.id)} className="bg-red-100 hover:bg-red-200 text-red-600 px-3 py-1 rounded text-sm transition">Hapus</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- MODULE: DYNAMIC MODAL FORM ---
function ModalForm({ config, diseases, symptoms, onClose, onSave }) {
  const [formData, setFormData] = useState({});

  // Setup form fields and initial state based on action/type
  useEffect(() => {
    if (config.action === 'edit' && config.data) {
      setFormData(config.data);
    } else {
      // Setup empty state for new items
      const newId = `NEW-${Date.now().toString().slice(-4)}`; // Simple ID generator
      if (config.type === 'disease') setFormData({ id: newId, name: '', description: '', suggestions: '' });
      if (config.type === 'symptom') setFormData({ id: newId, name: '' });
      if (config.type === 'rule') setFormData({ id: newId, diseaseId: diseases[0]?.id || '', symptomId: symptoms[0]?.id || '', mb: 0, md: 0 });
    }
  }, [config, diseases, symptoms]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const title = `${config.action === 'add' ? 'Tambah' : 'Edit'} ${config.type === 'disease' ? 'Penyakit' : config.type === 'symptom' ? 'Gejala' : 'Aturan'}`;

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col max-h-[95vh] sm:max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header (Fixed/Sticky) */}
        <div className="flex justify-between items-center p-4 sm:p-5 border-b bg-gray-50 shrink-0 rounded-t-xl">
          <h2 className="font-bold text-lg sm:text-xl text-gray-800">{title}</h2>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-red-500 transition focus:outline-none rounded-full p-1 hover:bg-red-50">
            <XCircle size={24} />
          </button>
        </div>
        
        {/* Area Form dengan Scroll Internal */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          
          {/* Scrollable Content Area */}
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
            
            {/* Form Fields untuk Penyakit */}
            {config.type === 'disease' && (
              <>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Kode ID</label>
                  <input required name="id" value={formData.id || ''} onChange={handleChange} className="w-full border p-2.5 rounded-md bg-gray-100 text-sm sm:text-base focus:outline-none" readOnly={config.action === 'edit'} />
                </div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Nama Penyakit</label>
                  <input required name="name" value={formData.name || ''} onChange={handleChange} className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base" />
                </div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Deskripsi</label>
                  <textarea required name="description" value={formData.description || ''} onChange={handleChange} rows="3" className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base resize-y min-h-[80px]"></textarea>
                </div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Saran Penanganan</label>
                  <textarea required name="suggestions" value={formData.suggestions || ''} onChange={handleChange} rows="3" className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base resize-y min-h-[80px]"></textarea>
                </div>
              </>
            )}

            {/* Form Fields untuk Gejala */}
            {config.type === 'symptom' && (
              <>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Kode ID</label>
                  <input required name="id" value={formData.id || ''} onChange={handleChange} className="w-full border p-2.5 rounded-md bg-gray-100 text-sm sm:text-base focus:outline-none" readOnly={config.action === 'edit'} />
                </div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Nama Gejala</label>
                  <input required name="name" value={formData.name || ''} onChange={handleChange} className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base" />
                </div>
              </>
            )}

            {/* Form Fields untuk Aturan */}
            {config.type === 'rule' && (
              <>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Kode Rule</label>
                  <input required name="id" value={formData.id || ''} onChange={handleChange} className="w-full border p-2.5 rounded-md bg-gray-100 text-sm sm:text-base focus:outline-none" readOnly={config.action === 'edit'} />
                </div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Penyakit</label>
                  <select required name="diseaseId" value={formData.diseaseId || ''} onChange={handleChange} className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base bg-white">
                    {diseases.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1">Gejala</label>
                  <select required name="symptomId" value={formData.symptomId || ''} onChange={handleChange} className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base bg-white">
                    {symptoms.map(s => <option key={s.id} value={s.id}>[{s.id}] {s.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-bold text-gray-700 mb-1">Nilai MB (0.0 - 1.0)</label>
                    <input required type="number" step="0.1" min="0" max="1" name="mb" value={formData.mb || 0} onChange={handleChange} className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base" />
                  </div>
                  <div><label className="block text-sm font-bold text-gray-700 mb-1">Nilai MD (0.0 - 1.0)</label>
                    <input required type="number" step="0.1" min="0" max="1" name="md" value={formData.md || 0} onChange={handleChange} className="w-full border p-2.5 rounded-md focus:ring-2 focus:ring-blue-500 outline-none text-sm sm:text-base" />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Modal Footer (Fixed/Sticky) */}
          <div className="flex gap-3 p-4 sm:p-5 border-t bg-white shrink-0 mt-auto rounded-b-xl">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 sm:py-2 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition text-sm sm:text-base">
              Batal
            </button>
            <button type="submit" className="flex-1 py-2.5 sm:py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition shadow-sm text-sm sm:text-base">
              Simpan Data
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
