import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Home, CheckSquare, Award, ShoppingBag, Clock, 
  Settings, Moon, Sun, TrendingUp, Zap, ChevronRight, 
  Plus, Trash2, Calendar as CalendarIcon, CheckCircle, 
  XCircle, AlertCircle, LogOut, ArrowRight, BarChart2
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

// --- FIREBASE IMPORTS ---
import { initializeApp } from 'firebase/app';
import { 
  getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signOut
} from 'firebase/auth';
import { 
  getFirestore, doc, setDoc, collection, onSnapshot, addDoc, 
  deleteDoc, updateDoc, writeBatch
} from 'firebase/firestore';

// --- FIREBASE INITIALIZATION ---
// Dữ liệu config này sẽ được inject tự động bởi môi trường Canvas.
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'cua-hang-thanh-tuu-dev';

// --- PREDEFINED DATA ---
const CATEGORIES = {
  HOC_TAP: 'Học tập',
  PHAT_TRIEN: 'Phát triển bản thân',
  NHIEM_VU_NGAY: 'Nhiệm vụ ngày',
  PHAT: 'Thói quen xấu',
  MONG_MUON_NHO: 'Mong muốn nhỏ',
  MONG_MUON_LON: 'Mong muốn lớn',
  TINH_YEU_GIA_DINH: 'Tình yêu từ gia đình'
};

const DANH_MUC_KIEM_DIEM = [
  { id: 'h1', title: 'Hoàn thành nhiệm vụ Speaking IELTS', points: 20, cat: CATEGORIES.HOC_TAP },
  { id: 'h2', title: 'Hoàn thành nhiệm vụ Writing IELTS', points: 30, cat: CATEGORIES.HOC_TAP },
  { id: 'h3', title: 'Hoàn thành nhiệm vụ Reading IELTS', points: 50, cat: CATEGORIES.HOC_TAP },
  { id: 'h4', title: 'Hoàn thành nhiệm vụ Listening IELTS', points: 50, cat: CATEGORIES.HOC_TAP },
  { id: 'h5', title: 'Hoàn thành nhiệm vụ Vocabulary', points: 50, cat: CATEGORIES.HOC_TAP },
  { id: 'h6', title: 'Hoàn thành nhiệm vụ học Hoá NAP', points: 80, cat: CATEGORIES.HOC_TAP },
  { id: 'h7', title: 'Hoàn thành nhiệm vụ học Lý VNA', points: 80, cat: CATEGORIES.HOC_TAP },
  { id: 'h8', title: 'Hoàn thành nhiệm vụ học Toán Ngọc Huyền LB', points: 80, cat: CATEGORIES.HOC_TAP },

  { id: 'p1', title: 'Đọc sách 30 trang', points: 30, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p2', title: 'Nghe podcast', points: 20, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p3', title: 'Ghi chép podcast', points: 10, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p4', title: 'Luyện thanh 5 phút', points: 5, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p5', title: 'Hoàn thành đọc-nghe-sửa bài báo (MC)', points: 50, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p6', title: 'Học thêm phương pháp phát triển mới', points: 50, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p7', title: 'Lên kế hoạch phát triển bản thân', points: 80, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p8', title: 'Hoàn thành 1 deadline dự án', points: 10, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p9', title: 'Thiền 10-15 phút', points: 30, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p10', title: 'Chép 10 trang kinh', points: 30, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p11', title: 'Hoàn thành routine làm đẹp sáng/tối', points: 30, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p12', title: 'Tập yoga 30 phút', points: 20, cat: CATEGORIES.PHAT_TRIEN },
  { id: 'p13', title: 'Tập gym/đi bộ/cardio 30 phút', points: 30, cat: CATEGORIES.PHAT_TRIEN },

  { id: 'n1', title: 'Hoàn thành 1 BVN', points: 50, cat: CATEGORIES.NHIEM_VU_NGAY },

  { id: 'ph1', title: 'Không hoàn thành trên 30% nhiệm vụ ngày', points: -50, cat: CATEGORIES.PHAT },
  { id: 'ph2', title: 'Nói to tiếng/cãi/không nghe lời bố mẹ', points: -80, cat: CATEGORIES.PHAT },
  { id: 'ph3', title: 'Mỗi lần nói bậy', points: -5, cat: CATEGORIES.PHAT },
  { id: 'ph4', title: 'Ngủ sau 12 giờ đêm', points: -30, cat: CATEGORIES.PHAT },
  { id: 'ph5', title: 'Nói dối', points: -30, cat: CATEGORIES.PHAT },
  { id: 'ph6', title: 'Không ăn sáng', points: -30, cat: CATEGORIES.PHAT },
  { id: 'ph7', title: 'Ăn đêm', points: -50, cat: CATEGORIES.PHAT },
  { id: 'ph8', title: 'Không hoàn thành BVN trên trường', points: -80, cat: CATEGORIES.PHAT },
  { id: 'ph9', title: 'Không hoàn thành nhiệm vụ IELTS mỗi tuần', points: -300, cat: CATEGORIES.PHAT },
];

const DANH_MUC_TIEU_DIEM = [
  { id: 'm1', title: 'Uống trà sữa', points: 50, cat: CATEGORIES.MONG_MUON_NHO },
  { id: 'm2', title: 'Ăn đồ ăn không chất lượng', points: 50, cat: CATEGORIES.MONG_MUON_NHO },
  { id: 'm3', title: 'Lướt TikTok 60 phút', points: 30, cat: CATEGORIES.MONG_MUON_NHO },
  { id: 'm4', title: 'Lướt Facebook 60 phút', points: 30, cat: CATEGORIES.MONG_MUON_NHO },
  { id: 'm5', title: 'Nhắn tin 60 phút (không học tập)', points: 30, cat: CATEGORIES.MONG_MUON_NHO },
  { id: 'm6', title: 'Đọc truyện 60 phút', points: 60, cat: CATEGORIES.MONG_MUON_NHO },

  { id: 'l1', title: 'Đi chơi/chụp ảnh', points: 100, cat: CATEGORIES.MONG_MUON_LON },
  { id: 'l2', title: 'Tiêu quá hũ tiền cho phép', points: 150, cat: CATEGORIES.MONG_MUON_LON },
  { id: 'l3', title: 'Mỗi lần tiêu 200.000 VNĐ', points: 200, cat: CATEGORIES.MONG_MUON_LON },

  { id: 'g1', title: 'Đổi 50.000 VNĐ từ mẹ', points: 1000, cat: CATEGORIES.TINH_YEU_GIA_DINH },
  { id: 'g2', title: 'Đổi 100.000 VNĐ từ bố', points: 1000, cat: CATEGORIES.TINH_YEU_GIA_DINH },
];

// --- MAIN APP COMPONENT ---
export default function App() {
  // Authentication & Core State
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('light');
  
  // Data State
  const [profile, setProfile] = useState({
    balance: 0,
    streak: 0,
    lastActiveDate: '',
    lastRecordedMonth: new Date().toISOString().substring(0, 7), // YYYY-MM
    dailyTaskStatus: 0, // 0: chưa, 1: nửa, 2: full
    dailyTaskDate: ''
  });
  const [transactions, setTransactions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [monthlyHistory, setMonthlyHistory] = useState([]);
  
  // UI State
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  
  // CSS & Animations injection
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes popIn {
        0% { transform: scale(0.9); opacity: 0; }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); opacity: 1; }
      }
      .animate-pop { animation: popIn 0.3s ease-out forwards; }
      @keyframes slideUp {
        0% { transform: translateY(20px); opacity: 0; }
        100% { transform: translateY(0); opacity: 1; }
      }
      .animate-slide-up { animation: slideUp 0.4s ease-out forwards; }
      .bg-pastel-green { background-color: #d1fae5; }
      .text-pastel-green { color: #059669; }
      .dark .bg-pastel-green { background-color: #064e3b; }
      .dark .text-pastel-green { color: #34d399; }
      ::-webkit-scrollbar { width: 6px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
      .dark ::-webkit-scrollbar-thumb { background: #475569; }
    `;
    document.head.appendChild(style);
    
    // Theme setup
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  // Toast Helper
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- FIREBASE AUTH & SYNC ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth error:", error);
        showToast("Lỗi đăng nhập", "error");
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Data Fetching & Auto Reset Logic
  useEffect(() => {
    if (!user) return;

    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'config', 'profile');
    const txRef = collection(db, 'artifacts', appId, 'users', user.uid, 'transactions');
    const tasksRef = collection(db, 'artifacts', appId, 'users', user.uid, 'tasks');
    const historyRef = collection(db, 'artifacts', appId, 'users', user.uid, 'monthlyHistory');

    // Profile listener
    const unsubProfile = onSnapshot(profileRef, async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // CHECK AUTO RESET MONTH
        const currentMonth = new Date().toISOString().substring(0, 7);
        if (data.lastRecordedMonth && data.lastRecordedMonth !== currentMonth) {
          await handleMonthlyReset(data.lastRecordedMonth, currentMonth, data);
        } else {
          setProfile(data);
        }
      } else {
        // Initialize profile
        const initData = {
          balance: 0, streak: 0, lastActiveDate: '',
          lastRecordedMonth: new Date().toISOString().substring(0, 7),
          dailyTaskStatus: 0, dailyTaskDate: ''
        };
        await setDoc(profileRef, initData);
        setProfile(initData);
      }
    }, (error) => console.error("Profile sync error:", error));

    // Transactions listener
    const unsubTx = onSnapshot(txRef, (snapshot) => {
      const txs = [];
      snapshot.forEach(doc => txs.push({ id: doc.id, ...doc.data() }));
      // Sort by date desc in memory (Rule 2: No complex queries)
      txs.sort((a, b) => new Date(b.date) - new Date(a.date));
      setTransactions(txs);
    }, (error) => console.error("Tx sync error:", error));

    // Tasks listener
    const unsubTasks = onSnapshot(tasksRef, (snapshot) => {
      const tsks = [];
      snapshot.forEach(doc => tsks.push({ id: doc.id, ...doc.data() }));
      setTasks(tsks);
    }, (error) => console.error("Tasks sync error:", error));

    // Monthly history listener
    const unsubHist = onSnapshot(historyRef, (snapshot) => {
      const hists = [];
      snapshot.forEach(doc => hists.push({ id: doc.id, ...doc.data() }));
      hists.sort((a, b) => b.month.localeCompare(a.month));
      setMonthlyHistory(hists);
    });

    return () => {
      unsubProfile(); unsubTx(); unsubTasks(); unsubHist();
    };
  }, [user]);

  // --- CORE LOGIC FUNCTIONS ---
  
  const handleMonthlyReset = async (oldMonth, newMonth, currentProfile) => {
    try {
      // Calculate old month stats from current transactions
      let earned = 0;
      let spent = 0;
      transactions.forEach(tx => {
        if (tx.date.startsWith(oldMonth)) {
          if (tx.amount > 0) earned += tx.amount;
          if (tx.amount < 0) spent += Math.abs(tx.amount);
        }
      });

      // Archive old month
      const historyRef = collection(db, 'artifacts', appId, 'users', user.uid, 'monthlyHistory');
      await addDoc(historyRef, {
        month: oldMonth,
        earned,
        spent,
        balanceAtEnd: currentProfile.balance
      });

      // Delete old tasks (Reset nhiệm vụ tháng)
      const tasksRef = collection(db, 'artifacts', appId, 'users', user.uid, 'tasks');
      // We do this in memory since no complex queries allowed
      tasks.forEach(async (task) => {
         await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'tasks', task.id));
      });

      // Update profile with new month
      const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'config', 'profile');
      await updateDoc(profileRef, {
        lastRecordedMonth: newMonth
      });
      
      showToast("Đã tổng kết và reset tháng mới!", "success");
    } catch (error) {
      console.error("Reset month error:", error);
    }
  };

  const updateProfileProperty = async (updates) => {
    if (!user) return;
    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'config', 'profile');
    await updateDoc(profileRef, updates);
  };

  const checkAndUpdateStreak = async () => {
    const today = new Date().toISOString().split('T')[0];
    if (profile.lastActiveDate === today) return; // Already updated today

    let newStreak = profile.streak;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (profile.lastActiveDate === yesterdayStr) {
      newStreak += 1;
    } else {
      newStreak = 1; // Broke streak, reset to 1
    }

    await updateProfileProperty({
      streak: newStreak,
      lastActiveDate: today
    });
  };

  const processTransaction = async (title, points, category, isReward) => {
    if (!user) return;
    
    if (!isReward && profile.balance < Math.abs(points)) {
      showToast("Không đủ điểm để quy đổi!", "error");
      return;
    }

    try {
      const txRef = collection(db, 'artifacts', appId, 'users', user.uid, 'transactions');
      await addDoc(txRef, {
        title,
        amount: points, // Positive for earn, Negative for spend/penalty
        category,
        date: new Date().toISOString(),
        type: isReward ? (points > 0 ? 'earn' : 'penalty') : 'spend'
      });

      await updateProfileProperty({
        balance: profile.balance + points
      });

      if (points > 0) {
        checkAndUpdateStreak();
        showToast(`Tuyệt vời! +${points} điểm`, "success");
      } else {
        showToast(`Đã ghi nhận: ${points} điểm`, "success");
      }
    } catch (error) {
      console.error("Tx error:", error);
      showToast("Có lỗi xảy ra", "error");
    }
  };

  // Đặc thù Nhiệm vụ ngày (1/2 vs Full)
  const handleDailyTaskProgress = async (type) => {
    const today = new Date().toISOString().split('T')[0];
    let currentStatus = profile.dailyTaskDate === today ? profile.dailyTaskStatus : 0;

    if (type === 'half') {
      if (currentStatus >= 1) {
        showToast("Bạn đã nhận điểm mục này hôm nay rồi!", "error");
        return;
      }
      await processTransaction('Hoàn thành 1/2 task ngày', 100, CATEGORIES.NHIEM_VU_NGAY, true);
      await updateProfileProperty({ dailyTaskStatus: 1, dailyTaskDate: today });
    } else if (type === 'full') {
      if (currentStatus === 2) {
        showToast("Bạn đã hoàn thành toàn bộ task hôm nay rồi!", "error");
        return;
      }
      const pointsToAdd = currentStatus === 1 ? 100 : 200;
      await processTransaction('Hoàn thành toàn bộ task ngày', pointsToAdd, CATEGORIES.NHIEM_VU_NGAY, true);
      await updateProfileProperty({ dailyTaskStatus: 2, dailyTaskDate: today });
    }
  };

  const handleTaskAction = async (action, task = null) => {
    if (!user) return;
    const tasksRef = collection(db, 'artifacts', appId, 'users', user.uid, 'tasks');

    try {
      if (action === 'add') {
        if (!newTaskTitle.trim()) return;
        await addDoc(tasksRef, {
          title: newTaskTitle,
          date: newTaskDate || new Date().toISOString().split('T')[0],
          completed: false,
          createdAt: new Date().toISOString()
        });
        setNewTaskTitle('');
        showToast("Đã thêm nhiệm vụ", "success");
      } else if (action === 'delete') {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'tasks', task.id));
      } else if (action === 'toggle') {
        const newVal = !task.completed;
        await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'tasks', task.id), {
          completed: newVal
        });
        if (newVal) {
          // Cộng điểm nhỏ khích lệ khi hoàn thành task tùy chỉnh (ví dụ +5đ)
          await processTransaction(`Hoàn thành: ${task.title}`, 5, CATEGORIES.NHIEM_VU_NGAY, true);
        }
      }
    } catch (e) {
      console.error(e);
      showToast("Lỗi xử lý nhiệm vụ", "error");
    }
  };


  // --- CALCULATIONS ---
  const currentMonth = new Date().toISOString().substring(0, 7);
  
  const stats = useMemo(() => {
    let earnedThisMonth = 0;
    let spentThisMonth = 0;
    let categoryData = {};

    transactions.forEach(tx => {
      if (tx.date.startsWith(currentMonth)) {
        if (tx.amount > 0) earnedThisMonth += tx.amount;
        if (tx.type === 'spend') spentThisMonth += Math.abs(tx.amount); // Ignore penalties in 'spent' for progress
      }
      
      if (tx.amount > 0) {
        categoryData[tx.category] = (categoryData[tx.category] || 0) + tx.amount;
      }
    });

    const pieData = Object.keys(categoryData).map(key => ({
      name: key,
      value: categoryData[key]
    }));

    // Generate last 7 days chart data
    const last7Days = [];
    for(let i=6; i>=0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayEarn = transactions.filter(t => t.date.startsWith(dateStr) && t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
      last7Days.push({ name: `${d.getDate()}/${d.getMonth()+1}`, earned: dayEarn });
    }

    return { earnedThisMonth, spentThisMonth, pieData, last7Days };
  }, [transactions, currentMonth]);

  const userLevel = Math.floor(stats.earnedThisMonth / 500) + 1;
  const levelProgress = (stats.earnedThisMonth % 500) / 500 * 100;


  // --- RENDERERS ---

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
      <div className="animate-pulse flex flex-col items-center">
        <Zap size={48} className="text-emerald-500 mb-4" />
        <h2 className="text-xl font-bold">Đang tải Cửa Hàng Thành Tựu...</h2>
      </div>
    </div>;
  }

  const renderDashboard = () => (
    <div className="space-y-6 animate-slide-up">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Điểm hiện có</p>
            <h3 className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{profile.balance}</h3>
          </div>
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-emerald-600">
            <Award size={24} />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Kiếm được tháng này</p>
            <h3 className="text-3xl font-bold text-blue-600 dark:text-blue-400">+{stats.earnedThisMonth}</h3>
          </div>
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Đã tiêu tháng này</p>
            <h3 className="text-3xl font-bold text-orange-600 dark:text-orange-400">-{stats.spentThisMonth}</h3>
          </div>
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-orange-600">
            <ShoppingBag size={24} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between relative overflow-hidden">
          <div className="z-10">
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Streak hiện tại</p>
            <h3 className="text-3xl font-bold text-amber-500 flex items-center gap-2">
              {profile.streak} ngày <Zap size={20} className="fill-amber-500" />
            </h3>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-10">
            <Zap size={100} className="fill-amber-500" />
          </div>
        </div>
      </div>

      {/* Progress & Level */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex justify-between items-end mb-2">
          <div>
            <h4 className="font-bold text-lg">Cấp độ {userLevel}</h4>
            <p className="text-sm text-gray-500">Mục tiêu tháng: Kiếm điểm để lên cấp</p>
          </div>
          <span className="text-sm font-medium text-emerald-600">{Math.round(levelProgress)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
          <div className="bg-emerald-500 h-3 rounded-full transition-all duration-1000" style={{ width: `${levelProgress}%` }}></div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h4 className="font-bold mb-4 flex items-center gap-2"><BarChart2 size={18}/> Hoạt động 7 ngày qua</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.last7Days}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="name" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{stroke: '#10b981', strokeWidth: 1, strokeDasharray: '3 3'}}
                />
                <Line type="monotone" dataKey="earned" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981'}} activeDot={{r: 6}} name="Điểm kiếm được" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h4 className="font-bold mb-4">Phân bổ thành tựu tháng này</h4>
          <div className="h-64">
            {stats.pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.pieData}
                    cx="50%" cy="50%"
                    innerRadius={60} outerRadius={80}
                    paddingAngle={5} dataKey="value"
                  >
                    {stats.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'][index % 5]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">Chưa có dữ liệu</div>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {stats.pieData.map((entry, index) => (
               <div key={index} className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                 <div className="w-3 h-3 rounded-full" style={{backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'][index % 5]}}></div>
                 {entry.name}
               </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTasks = () => {
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter(t => t.date === today);
    const upcomingTasks = tasks.filter(t => t.date > today);

    return (
      <div className="space-y-6 animate-slide-up max-w-4xl mx-auto">
        {/* Mock Google Calendar Connection */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CalendarIcon className="text-blue-500" />
            <div>
              <h4 className="font-bold text-blue-900 dark:text-blue-100">Đồng bộ Google Calendar</h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">Nhập task tự động từ lịch của bạn</p>
            </div>
          </div>
          <button 
            onClick={() => showToast("Chức năng OAuth Google Calendar cần cấu hình Backend/GCP cụ thể để hoạt động.", "error")}
            className="px-4 py-2 bg-white dark:bg-gray-800 text-blue-600 font-medium rounded-lg shadow-sm text-sm hover:bg-gray-50 transition"
          >
            Kết nối
          </button>
        </div>

        {/* Add Task */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="font-bold text-lg mb-4">Thêm nhiệm vụ mới</h3>
          <div className="flex flex-col md:flex-row gap-3">
            <input 
              type="text" 
              placeholder="Nhập tên nhiệm vụ..." 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <input 
              type="date" 
              value={newTaskDate}
              onChange={(e) => setNewTaskDate(e.target.value)}
              className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button 
              onClick={() => handleTaskAction('add')}
              className="bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-600 transition flex items-center justify-center gap-2"
            >
              <Plus size={20} /> Thêm
            </button>
          </div>
        </div>

        {/* Task Lists */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Clock className="text-amber-500" size={20}/> Hôm nay ({todayTasks.length})</h3>
            <div className="space-y-3">
              {todayTasks.length === 0 ? <p className="text-gray-400 text-sm italic">Không có nhiệm vụ nào</p> : null}
              {todayTasks.map(task => (
                <div key={task.id} className={`flex items-center gap-3 p-3 rounded-xl border transition ${task.completed ? 'bg-gray-50 dark:bg-gray-800/50 border-transparent opacity-60' : 'border-gray-100 dark:border-gray-700'}`}>
                  <button onClick={() => handleTaskAction('toggle', task)} className={task.completed ? 'text-emerald-500' : 'text-gray-300 hover:text-emerald-400'}>
                    {task.completed ? <CheckCircle size={24} /> : <div className="w-6 h-6 rounded-full border-2 border-current"></div>}
                  </button>
                  <span className={`flex-1 font-medium ${task.completed ? 'line-through' : ''}`}>{task.title}</span>
                  <button onClick={() => handleTaskAction('delete', task)} className="text-gray-400 hover:text-red-500 transition"><Trash2 size={16}/></button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><CalendarIcon className="text-blue-500" size={20}/> Sắp tới ({upcomingTasks.length})</h3>
            <div className="space-y-3">
              {upcomingTasks.length === 0 ? <p className="text-gray-400 text-sm italic">Không có nhiệm vụ nào</p> : null}
              {upcomingTasks.map(task => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                  <div className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md whitespace-nowrap text-gray-500">{task.date}</div>
                  <span className="flex-1 font-medium truncate">{task.title}</span>
                  <button onClick={() => handleTaskAction('delete', task)} className="text-gray-400 hover:text-red-500 transition"><Trash2 size={16}/></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderEarn = () => {
    const renderCategory = (title, items) => (
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700 pb-2">{title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map(item => (
            <button 
              key={item.id}
              onClick={() => processTransaction(item.title, item.points, item.cat, true)}
              className={`flex items-center justify-between p-4 rounded-xl border transition-all hover:scale-[1.02] active:scale-95 text-left
                ${item.points > 0 
                  ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:border-emerald-300 dark:hover:border-emerald-700' 
                  : 'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30 hover:border-red-300'}`}
            >
              <span className={`font-medium pr-2 ${item.points < 0 ? 'text-red-700 dark:text-red-400' : ''}`}>{item.title}</span>
              <span className={`font-bold whitespace-nowrap px-3 py-1 rounded-full text-sm ${
                item.points > 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
              }`}>
                {item.points > 0 ? '+' : ''}{item.points}
              </span>
            </button>
          ))}
        </div>
      </div>
    );

    return (
      <div className="space-y-6 animate-slide-up max-w-5xl mx-auto pb-20">
        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-6 flex items-center justify-between border border-emerald-100 dark:border-emerald-800">
          <div>
            <h2 className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 mb-1">Kho Thành Tựu</h2>
            <p className="text-emerald-600 dark:text-emerald-500">Hoàn thành nhiệm vụ để tích lũy điểm thưởng</p>
          </div>
          <Award size={48} className="text-emerald-400 opacity-50" />
        </div>

        {/* Chức năng Nhiệm vụ ngày đặc biệt */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-6 border border-blue-100 dark:border-blue-800 mb-8">
          <h3 className="text-lg font-bold mb-4 text-blue-900 dark:text-blue-300 flex items-center gap-2">
            <CheckSquare size={20}/> Trạng thái Nhiệm vụ ngày (Hôm nay)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <button 
              onClick={() => handleDailyTaskProgress('half')}
              className={`p-4 rounded-xl font-bold flex justify-between items-center transition
                ${profile.dailyTaskStatus >= 1 ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-white dark:bg-gray-800 hover:shadow-md text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-700'}`}
             >
                Hoàn thành 1/2 task ngày <span>+100</span>
             </button>
             <button 
              onClick={() => handleDailyTaskProgress('full')}
              className={`p-4 rounded-xl font-bold flex justify-between items-center transition
                ${profile.dailyTaskStatus === 2 ? 'bg-gray-200 dark:bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600 shadow-md'}`}
             >
                Hoàn thành TOÀN BỘ task ngày <span>+{profile.dailyTaskStatus === 1 ? '100' : '200'}</span>
             </button>
          </div>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-3">*Quy tắc: Đã nhận 1/2 thì khi hoàn thành toàn bộ chỉ nhận thêm 100đ.</p>
        </div>

        {renderCategory('📚 Danh Mục Học Hành', DANH_MUC_KIEM_DIEM.filter(i => i.cat === CATEGORIES.HOC_TAP))}
        {renderCategory('🌱 Danh Mục Phát Triển Bản Thân', DANH_MUC_KIEM_DIEM.filter(i => i.cat === CATEGORIES.PHAT_TRIEN))}
        {renderCategory('☀️ Danh Mục Nhiệm Vụ Ngày', DANH_MUC_KIEM_DIEM.filter(i => i.cat === CATEGORIES.NHIEM_VU_NGAY))}
        {renderCategory('⚠️ Danh Mục Không Tốt (Trừ điểm)', DANH_MUC_KIEM_DIEM.filter(i => i.cat === CATEGORIES.PHAT))}
      </div>
    );
  };

  const renderSpend = () => {
    const handleSpendRequest = (item) => {
      if (profile.balance < item.points) {
        showToast("Bạn không đủ điểm để đổi món này!", "error");
        return;
      }
      setConfirmModal(item);
    };

    const confirmSpend = async () => {
      if (confirmModal) {
        await processTransaction(confirmModal.title, -confirmModal.points, confirmModal.cat, false);
        setConfirmModal(null);
      }
    };

    const renderCategory = (title, items, colorClass, icon) => (
      <div className="mb-8">
        <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 border-b pb-2 ${colorClass.text} ${colorClass.border}`}>
          {icon} {title}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(item => {
            const canAfford = profile.balance >= item.points;
            return (
              <button 
                key={item.id}
                onClick={() => handleSpendRequest(item)}
                disabled={!canAfford}
                className={`flex flex-col p-5 rounded-2xl border transition-all text-left relative overflow-hidden group
                  ${canAfford 
                    ? `bg-white dark:bg-gray-800 ${colorClass.borderLight} hover:shadow-md hover:scale-[1.02] cursor-pointer` 
                    : 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 opacity-60 cursor-not-allowed'}`}
              >
                <span className="font-bold text-lg mb-1">{item.title}</span>
                <span className={`font-bold inline-block px-3 py-1 rounded-lg text-sm w-max
                  ${canAfford ? colorClass.bgBadge : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>
                  -{item.points} điểm
                </span>
                
                {/* Visual feedback if can't afford */}
                {!canAfford && (
                  <div className="absolute top-3 right-3 text-gray-400">
                     <AlertCircle size={16}/>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    );

    return (
      <div className="space-y-6 animate-slide-up max-w-5xl mx-auto pb-20">
         <div className="bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-2xl p-6 flex items-center justify-between border border-amber-200 dark:border-amber-800">
          <div>
            <h2 className="text-2xl font-bold text-amber-800 dark:text-amber-400 mb-1">Kho Mong Muốn</h2>
            <p className="text-amber-700 dark:text-amber-500">Tự thưởng cho bản thân bằng điểm tích lũy</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-500 mb-1">Số dư hiện tại</p>
            <h3 className="text-4xl font-black text-amber-600 dark:text-amber-400">{profile.balance}</h3>
          </div>
        </div>

        {renderCategory(
          'Mong Muốn Nhỏ Nhoi', 
          DANH_MUC_TIEU_DIEM.filter(i => i.cat === CATEGORIES.MONG_MUON_NHO),
          { text: 'text-pink-600 dark:text-pink-400', border: 'border-pink-200 dark:border-pink-800/50', borderLight: 'border-pink-100 dark:border-pink-900/30 hover:border-pink-300', bgBadge: 'bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-300' },
          <span className="text-xl">🧁</span>
        )}

        {renderCategory(
          'Mong Muốn Lớn', 
          DANH_MUC_TIEU_DIEM.filter(i => i.cat === CATEGORIES.MONG_MUON_LON),
          { text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800/50', borderLight: 'border-purple-100 dark:border-purple-900/30 hover:border-purple-300', bgBadge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' },
          <span className="text-xl">✈️</span>
        )}

        {renderCategory(
          'Tình Yêu Từ Gia Đình', 
          DANH_MUC_TIEU_DIEM.filter(i => i.cat === CATEGORIES.TINH_YEU_GIA_DINH),
          { text: 'text-red-600 dark:text-red-400', border: 'border-red-200 dark:border-red-800/50', borderLight: 'border-red-100 dark:border-red-900/30 hover:border-red-300', bgBadge: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' },
          <span className="text-xl">❤️</span>
        )}

        {/* Confirmation Modal */}
        {confirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-pop">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
              <h3 className="text-xl font-bold mb-2">Xác nhận đổi thưởng</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Bạn muốn dùng <strong className="text-amber-500">{confirmModal.points} điểm</strong> để đổi lấy: <br/>
                <strong className="text-lg text-gray-900 dark:text-white mt-2 inline-block">{confirmModal.title}</strong>?
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmModal(null)} className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 font-bold rounded-xl hover:bg-gray-200 transition">Hủy</button>
                <button onClick={confirmSpend} className="flex-1 py-3 bg-amber-500 text-white font-bold rounded-xl hover:bg-amber-600 transition">Đồng ý đổi</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderHistory = () => (
    <div className="space-y-6 animate-slide-up max-w-5xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><Clock size={20}/> Lịch sử giao dịch</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 text-sm">
                <th className="pb-3 px-4 font-medium">Thời gian</th>
                <th className="pb-3 px-4 font-medium">Hoạt động</th>
                <th className="pb-3 px-4 font-medium">Phân loại</th>
                <th className="pb-3 px-4 font-medium text-right">Điểm</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 && <tr><td colSpan="4" className="text-center py-8 text-gray-400">Chưa có giao dịch nào</td></tr>}
              {transactions.map(tx => {
                const dateObj = new Date(tx.date);
                const timeStr = `${dateObj.getHours().toString().padStart(2, '0')}:${dateObj.getMinutes().toString().padStart(2, '0')}`;
                const dateStr = `${dateObj.getDate().toString().padStart(2, '0')}/${(dateObj.getMonth()+1).toString().padStart(2, '0')}`;
                return (
                  <tr key={tx.id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                    <td className="py-4 px-4 text-sm text-gray-500 whitespace-nowrap">{timeStr} - {dateStr}</td>
                    <td className="py-4 px-4 font-medium">{tx.title}</td>
                    <td className="py-4 px-4 text-sm"><span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md">{tx.category}</span></td>
                    <td className={`py-4 px-4 text-right font-bold whitespace-nowrap ${tx.amount > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><BarChart size={20}/> Lịch sử các tháng</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
             <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-500 text-sm">
                <th className="pb-3 px-4 font-medium">Tháng</th>
                <th className="pb-3 px-4 font-medium text-emerald-500">Kiếm được</th>
                <th className="pb-3 px-4 font-medium text-orange-500">Đã tiêu</th>
                <th className="pb-3 px-4 font-medium text-blue-500">Số dư cuối tháng</th>
              </tr>
            </thead>
            <tbody>
              {monthlyHistory.length === 0 && <tr><td colSpan="4" className="text-center py-8 text-gray-400">Chưa có dữ liệu tháng cũ</td></tr>}
              {monthlyHistory.map(hist => (
                 <tr key={hist.id} className="border-b border-gray-50 dark:border-gray-700/50">
                    <td className="py-4 px-4 font-bold">{hist.month}</td>
                    <td className="py-4 px-4 font-medium text-emerald-500">+{hist.earned}</td>
                    <td className="py-4 px-4 font-medium text-orange-500">-{hist.spent}</td>
                    <td className="py-4 px-4 font-medium text-blue-500">{hist.balanceAtEnd}</td>
                 </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-300">
      
      {/* Toast Notification System */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-pop">
          <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-lg font-bold text-white
            ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
            {toast.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
            {toast.msg}
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex h-screen overflow-hidden">
        
        {/* Sidebar Desktop */}
        <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col">
          <div className="p-6">
            <h1 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-blue-500 flex items-center gap-2">
               <Award size={24} className="text-emerald-500" />
               THÀNH TỰU
            </h1>
          </div>
          
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            {[
              { id: 'dashboard', icon: <Home size={20} />, label: 'Tổng quan' },
              { id: 'tasks', icon: <CheckSquare size={20} />, label: 'Nhiệm vụ' },
              { id: 'earn', icon: <Plus size={20} />, label: 'Kho Thành Tựu' },
              { id: 'spend', icon: <ShoppingBag size={20} />, label: 'Kho Mong Muốn' },
              { id: 'history', icon: <Clock size={20} />, label: 'Lịch sử' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition
                  ${activeTab === item.id 
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'}`}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
             <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                {theme === 'light' ? <Moon size={20}/> : <Sun size={20}/>}
                Đổi giao diện
             </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
          
          {/* Header Mobile & Top Bar */}
          <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between sticky top-0 z-30">
            <div className="md:hidden flex items-center gap-2 font-black text-emerald-600">
               <Award size={24} /> THÀNH TỰU
            </div>
            
            <div className="hidden md:flex flex-col">
              <h2 className="text-xl font-bold capitalize">
                {activeTab === 'dashboard' ? 'Tổng quan' : 
                 activeTab === 'tasks' ? 'Quản lý nhiệm vụ' : 
                 activeTab === 'earn' ? 'Kiếm Điểm' : 
                 activeTab === 'spend' ? 'Tiêu Điểm' : 'Lịch sử'}
              </h2>
              <span className="text-sm text-gray-500">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-amber-100 dark:bg-amber-900/30 px-4 py-2 rounded-full flex items-center gap-2 font-bold text-amber-700 dark:text-amber-400">
                <Zap size={16} className="fill-amber-500 border-none"/>
                {profile.balance}
              </div>
              {/* Mobile theme toggle */}
              <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="md:hidden p-2 bg-gray-100 dark:bg-gray-700 rounded-full">
                {theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}
              </button>
            </div>
          </header>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'tasks' && renderTasks()}
            {activeTab === 'earn' && renderEarn()}
            {activeTab === 'spend' && renderSpend()}
            {activeTab === 'history' && renderHistory()}
          </div>
        </main>

        {/* Bottom Navigation Mobile */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pb-safe z-40">
          <div className="flex justify-around p-2">
            {[
              { id: 'dashboard', icon: <Home size={24} /> },
              { id: 'tasks', icon: <CheckSquare size={24} /> },
              { id: 'earn', icon: <Plus size={24} /> },
              { id: 'spend', icon: <ShoppingBag size={24} /> },
              { id: 'history', icon: <Clock size={24} /> },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`p-3 rounded-2xl transition ${activeTab === item.id ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600' : 'text-gray-400'}`}
              >
                {item.icon}
              </button>
            ))}
          </div>
        </nav>

      </div>
    </div>
  );
}