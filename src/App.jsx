import React, { useState, useEffect, useMemo } from 'react';
import {
  Ticket,
  Users,
  Clock,
  CheckCircle2,
  BellRing,
  LogIn,
  LogOut,
  RotateCcw,
  ArrowRight,
  Plus,
  Minus,
  Coffee,
  ShieldCheck,
  History,
  ListOrdered,
  AlertCircle,
  UserCheck,
  User,
  Lock,
  Mail,
  Volume2,
  Megaphone,
  ShoppingBag,
  Utensils,
  Receipt,
  UserPlus,
  Trash2,
  Banknote,
  QrCode,
  Search,
  CheckSquare,
  Square,
  ClipboardCheck,
  Eye,
  Printer,
  FileText,
  X,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Wallet,
  PackagePlus,
  CalendarDays,
  CalendarRange,
  Sparkles,
  UserCog,
  CalendarClock,
  CheckCircle
} from 'lucide-react';

// Konstanta warna & konfigurasi sesuai dokumen konsep CaféQ
const AVERAGE_SERVICE_MINUTES = 3;
const STORAGE_KEY_QUEUES = 'cafeq_idn_queues_v5';
const STORAGE_KEY_STAFF_AUTH = 'cafeq_idn_staff_auth_v5';
const STORAGE_KEY_ACK_CALLS = 'cafeq_idn_ack_calls_v5';
const STORAGE_KEY_ACTIVE_TICKET_ID = 'cafeq_idn_active_ticket_v5';
const STORAGE_KEY_RECEIPTS = 'cafeq_idn_receipts_v5';
const STORAGE_KEY_CAPITAL_EXPENSES = 'cafeq_idn_capital_expenses_v5';
const STORAGE_KEY_STAFF_ATTENDANCE = 'cafeq_idn_staff_attendance_v5';
const STORAGE_KEY_DAY_OFF_SCHEDULES = 'cafeq_idn_day_off_schedules_v5';
const STORAGE_KEY_PENALTY_WEEKS = 'cafeq_idn_penalty_weeks_v5';
const STORAGE_KEY_CAFE_SCHEDULE = 'cafeq_idn_cafe_schedule_v5';

// Jadwal default buka/tutup IDN Cafetaria (dapat diubah langsung oleh pegawai)
const DEFAULT_CAFE_SCHEDULE = {
  isOpenNow: true,
  statusNote: 'Melayani pembelian sarapan, makan siang, dan minuman segar.',
  days: [
    { dayKey: 'Senin', isOpen: true, openTime: '06:30', closeTime: '16:30', note: 'Jam Operasional Normal' },
    { dayKey: 'Selasa', isOpen: true, openTime: '06:30', closeTime: '16:30', note: 'Jam Operasional Normal' },
    { dayKey: 'Rabu', isOpen: true, openTime: '06:30', closeTime: '16:30', note: 'Jam Operasional Normal' },
    { dayKey: 'Kamis', isOpen: true, openTime: '06:30', closeTime: '16:30', note: 'Jam Operasional Normal' },
    { dayKey: 'Jumat', isOpen: true, openTime: '06:30', closeTime: '15:30', note: 'Jeda Sholat Jumat (11:30 – 13:00)' },
    { dayKey: 'Sabtu', isOpen: true, openTime: '07:00', closeTime: '14:00', note: 'Jadwal Akhir Pekan / Ekskul' },
    { dayKey: 'Minggu', isOpen: false, openTime: '08:00', closeTime: '12:00', note: 'Libur Rutin Kantin' },
  ],
};

// Data 3 Pekerja / Pegawai IDN Cafetaria (Mas Angga, Mas Tonny, Pak Giyarto)
const CAFETERIA_EMPLOYEES = [
  {
    id: 'emp-angga',
    name: 'Mas Angga',
    shortName: 'Angga',
    position: 'Koordinator & Kasir Utama',
    shift: 'Shift Pagi (06:30 – 13:30)',
    workDays: 'Senin – Sabtu',
  },
  {
    id: 'emp-tonny',
    name: 'Mas Tonny',
    shortName: 'Tonny',
    position: 'Barista & Penyajian Menu',
    shift: 'Shift Siang (09:30 – 16:30)',
    workDays: 'Senin – Sabtu',
  },
  {
    id: 'emp-giyarto',
    name: 'Pak Giyarto',
    shortName: 'Giyarto',
    position: 'Dapur & Logistik Bahan',
    shift: 'Shift Full / Pagi-Siang (06:00 – 15:00)',
    workDays: 'Senin – Jumat',
  },
];

// Data awal barang modal mingguan IDN Cafetaria (kosong saat awal)
const createInitialCapitalExpenses = () => [];

// Riwayat analisa minggu sebelum-sebelumnya (arsip historis mingguan IDN Cafetaria)
const PREVIOUS_WEEKLY_ARCHIVES = [
  {
    id: 'wk-2026-w49',
    week_label: 'Minggu Lalu (30 Nov – 6 Des 2026)',
    period_short: '30 Nov – 6 Des 2026',
    total_orders: 84,
    total_portions: 142,
    gross_revenue: 1845000,
    capital_outlay: 985000,
    top_sold_items: [
      { name: 'Ayam Geprek Sambal Bawang', qty: 48, revenue: 768000 },
      { name: 'Nasi Goreng Spesial', qty: 41, revenue: 615000 },
      { name: 'Es Teh Manis', qty: 53, revenue: 212000 },
    ],
    capital_items_summary:
      'Beras 25kg, Ayam 14kg, Telur 6kg, Teh & Gula, Kemasan & Minyak Goreng',
  },
  {
    id: 'wk-2026-w48',
    week_label: '2 Minggu Lalu (23 Nov – 29 Nov 2026)',
    period_short: '23 Nov – 29 Nov 2026',
    total_orders: 79,
    total_portions: 131,
    gross_revenue: 1690000,
    capital_outlay: 920000,
    top_sold_items: [
      { name: 'Nasi Goreng Spesial', qty: 45, revenue: 675000 },
      { name: 'Mie Ayam Bakso', qty: 36, revenue: 504000 },
      { name: 'Es Jeruk Segar', qty: 50, revenue: 250000 },
    ],
    capital_items_summary:
      'Beras 20kg, Ayam 12kg, Mie Basah & Bakso, Jeruk Peras, Kemasan',
  },
  {
    id: 'wk-2026-w47',
    week_label: '3 Minggu Lalu (16 Nov – 22 Nov 2026)',
    period_short: '16 Nov – 22 Nov 2026',
    total_orders: 91,
    total_portions: 158,
    gross_revenue: 2040000,
    capital_outlay: 1080000,
    top_sold_items: [
      { name: 'Ayam Geprek Sambal Bawang', qty: 55, revenue: 880000 },
      { name: 'Soto Ayam Lamongan', qty: 42, revenue: 588000 },
      { name: 'Kopi Susu Gula Aren', qty: 32, revenue: 320000 },
    ],
    capital_items_summary:
      'Beras 25kg, Ayam 16kg, Biji Kopi & Susu UHT, Bumbu Soto, Kemasan',
  },
  {
    id: 'wk-2026-w46',
    week_label: '4 Minggu Lalu (9 Nov – 15 Nov 2026)',
    period_short: '9 Nov – 15 Nov 2026',
    total_orders: 74,
    total_portions: 120,
    gross_revenue: 1540000,
    capital_outlay: 860000,
    top_sold_items: [
      { name: 'Mie Ayam Bakso', qty: 40, revenue: 560000 },
      { name: 'Nasi Goreng Spesial', qty: 38, revenue: 570000 },
      { name: 'Risol Mayo', qty: 55, revenue: 220000 },
    ],
    capital_items_summary:
      'Beras 20kg, Mie & Bakso, Smoked Beef & Mayo, Teh Melati, Kemasan',
  },
];

// Riwayat analisa bulanan IDN Cafetaria
const MONTHLY_ARCHIVES = [
  {
    id: 'mo-2026-11',
    month_label: 'November 2026',
    active_days: 22,
    total_orders: 328,
    total_portions: 551,
    gross_revenue: 7115000,
    capital_outlay: 3845000,
    best_seller_menu: 'Ayam Geprek Sambal Bawang (186 porsi)',
    main_capital_notes: 'Bahan Pokok, Lauk Ayam & Telur, Minuman, Kemasan',
  },
  {
    id: 'mo-2026-10',
    month_label: 'Oktober 2026',
    active_days: 23,
    total_orders: 345,
    total_portions: 589,
    gross_revenue: 7580000,
    capital_outlay: 4050000,
    best_seller_menu: 'Nasi Goreng Spesial (204 porsi)',
    main_capital_notes: 'Beras 100kg, Ayam 54kg, Minyak & Bumbu, Kopi Susu, Kemasan',
  },
  {
    id: 'mo-2026-09',
    month_label: 'September 2026',
    active_days: 21,
    total_orders: 298,
    total_portions: 492,
    gross_revenue: 6340000,
    capital_outlay: 3490000,
    best_seller_menu: 'Mie Ayam Bakso (165 porsi)',
    main_capital_notes: 'Beras 85kg, Mie & Bakso, Ayam Fillet, Bahan Minuman, Kemasan',
  },
];

// Akun Petugas Kantin (Mas Angga)
const STAFF_USER = {
  id: 'staff-angga',
  name: 'Angga',
  email: 'angga@idncafetaria.id',
  password: 'angga123',
  role: 'staff',
  roleLabel: 'Petugas Kantin',
};

// Katalog Menu IDN Cafetaria
const CAFE_MENU = [
  {
    id: 'menu-1',
    name: 'Nasi Goreng Spesial',
    category: 'Makanan Berat',
    price: 15000,
    desc: 'Nasi goreng kampung dengan telur mata sapi, ayam suwir, dan kerupuk.',
  },
  {
    id: 'menu-2',
    name: 'Ayam Geprek Sambal Bawang',
    category: 'Makanan Berat',
    price: 16000,
    desc: 'Nasi hangat dengan ayam krispi geprek sambal bawang pedas gurih.',
  },
  {
    id: 'menu-3',
    name: 'Mie Ayam Bakso',
    category: 'Makanan Berat',
    price: 14000,
    desc: 'Mie kenyal dengan topping ayam kecap, sawi hijau, dan 2 bakso sapi.',
  },
  {
    id: 'menu-4',
    name: 'Soto Ayam Lamongan',
    category: 'Makanan Berat',
    price: 14000,
    desc: 'Soto kuah kuning gurih lengkap dengan suwiran ayam, koya, dan nasi.',
  },
  {
    id: 'menu-5',
    name: 'Risol Mayo',
    category: 'Snack',
    price: 4000,
    desc: 'Risol renyah isi smoked beef, telur rebus, dan saus mayones.',
  },
  {
    id: 'menu-6',
    name: 'Tahu Crispy',
    category: 'Snack',
    price: 5000,
    desc: 'Potongan tahu goreng tepung renyah dengan taburan bumbu gurih.',
  },
  {
    id: 'menu-7',
    name: 'Es Teh Manis',
    category: 'Minuman',
    price: 4000,
    desc: 'Teh seduh melati segar dengan gula asli dan es batu.',
  },
  {
    id: 'menu-8',
    name: 'Es Jeruk Segar',
    category: 'Minuman',
    price: 5000,
    desc: 'Perasan jeruk manis alami disajikan dingin menyegarkan.',
  },
  {
    id: 'menu-9',
    name: 'Kopi Susu Gula Aren',
    category: 'Minuman',
    price: 10000,
    desc: 'Perpaduan espresso, susu segar, dan manis legit gula aren.',
  },
];

const MENU_CATEGORIES = ['Semua', 'Makanan Berat', 'Snack', 'Minuman'];

// Daftar 20 Nama Siswa Terdaftar (5 Inisial A, 5 Inisial T, 5 Inisial B, 5 Inisial O)
const STUDENT_NAME_LIST = [
  // Inisial A (5 orang)
  'Abdul',
  'Ahmad Fauzi',
  'Alya Putri',
  'Arkan Pratama',
  'Aulia Rahman',
  // Inisial T (5 orang)
  'Tariq Ramadhan',
  'Taufik Hidayat',
  'Tiara Maharani',
  'Tito Saputra',
  'Tsabita Zahra',
  // Inisial B (5 orang)
  'Bagas Setiawan',
  'Bima Sakti',
  'Bintang Nugraha',
  'Budi Santoso',
  'Bilqis Khairunnisa',
  // Inisial O (5 orang)
  'Oki Kurniawan',
  'Olivia Anggraini',
  'Omar Faruq',
  'Opan Maulana',
  'Ozil Permana',
];

// Format mata uang Rupiah
const formatRupiah = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

// Format ringkasan menu singkat untuk tabel/kartu (misal: "2x Nasi Goreng Spesial, 1x Es Teh Manis")
const formatOrderSummary = (items = []) => {
  if (!items || items.length === 0) return 'Tanpa rincian menu';
  return items.map((i) => `${i.qty}x ${i.name}`).join(', ');
};

// Helper Web Audio API: memainkan nada lonceng lembut saat nomor pelanggan dipanggil
const playCallChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880.0]; // Nada D5 -> A5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.18);

      gain.gain.setValueAtTime(0.001, now + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.18 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.18);
      osc.stop(now + idx * 0.18 + 0.48);
    });
  } catch {
    // Abaikan jika browser memblokir autoplay audio sebelum interaksi pengguna
  }
};

// Helper menghasilkan timestamp ISO beberapa menit yang lalu
const minutesAgoISO = (mins) => new Date(Date.now() - mins * 60000).toISOString();

// Data awal antrean BENAR-BENAR KOSONG (tidak ada pelanggan dummy)
const createInitialQueues = () => [];

// Format jam lokal HH:MM
const formatTime = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Hitung durasi pelayanan dalam menit
const calculateDurationMinutes = (startISO, endISO) => {
  if (!startISO || !endISO) return '—';
  const diffMs = new Date(endISO).getTime() - new Date(startISO).getTime();
  const mins = Math.max(1, Math.round(diffMs / 60000));
  return `${mins} mnt`;
};

// Generate nomor antrean berikutnya dengan format A-XXX
const generateNextQueueNumber = (queues) => {
  if (!queues || queues.length === 0) return 'A-001';
  const maxNum = queues.reduce((max, item) => {
    const match = item.queue_number.match(/A-(\d+)/);
    const num = match ? parseInt(match[1], 10) : 0;
    return num > max ? num : max;
  }, 0);
  const next = maxNum + 1;
  return `A-${String(next).padStart(3, '0')}`;
};

// Komponen pembungkus animasi saat elemen masuk viewport ketika di-scroll
function ScrollReveal({ children, delay = 0, className = '' }) {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = React.useRef(null);

  useEffect(() => {
    const el = domRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={domRef}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-500 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function App() {
  // Mode tampilan aktif:
  // 'login' = Halaman Login Awal (Default saat pertama kali dibuka)
  // 'public' = Layanan Pelanggan Umum
  // 'staff-dashboard' = Dashboard Petugas (Mas Angga)
  // 'staff-preview-public' = Pratinjau Layar Pelanggan (Mode Lihat Saja dari Dashboard Mas Angga)
  const [staffUser, setStaffUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STAFF_AUTH);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STAFF_AUTH);
      return saved ? 'staff-dashboard' : 'login';
    } catch {
      return 'login';
    }
  });

  // State utama tabel queues (kosong di awal jika belum ada pesanan tersimpan)
  const [queues, setQueues] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUEUES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Gagal membaca data antrean:', e);
    }
    return createInitialQueues();
  });

  // ID tiket antrean yang sedang dipantau secara aktif di layar Pelanggan
  const [selectedTicketId, setSelectedTicketId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_ACTIVE_TICKET_ID) || null;
    } catch {
      return null;
    }
  });

  // State daftar struk digital yang telah dibuat
  const [receipts, setReceipts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RECEIPTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Gagal membaca data struk:', e);
    }
    return [];
  });

  // State struk yang sedang dibuka di modal pratinjau
  const [activeReceiptModal, setActiveReceiptModal] = useState(null);

  // State data barang modal & pengeluaran harian caffe
  const [capitalExpenses, setCapitalExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CAPITAL_EXPENSES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Gagal membaca data pengeluaran modal:', e);
    }
    return createInitialCapitalExpenses();
  });

  // State data absensi & jadwal shift pegawai (Mas Angga, Mas Tonny, Pak Giyarto)
  const [staffAttendance, setStaffAttendance] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STAFF_ATTENDANCE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Gagal membaca data absensi pegawai:', e);
    }
    return [];
  });

  // State jadwal hari libur yang diatur sendiri oleh masing-masing pegawai ({ [employeeId]: ['2026-12-16', ...] })
  const [employeeDayOffs, setEmployeeDayOffs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DAY_OFF_SCHEDULES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      console.error('Gagal membaca jadwal libur pegawai:', e);
    }
    return {
      'emp-angga': [],
      'emp-tonny': [],
      'emp-giyarto': [],
    };
  });

  // State catatan pelanggaran akibat libur > 2 hari dalam 1 pekan ({ [employeeId]: [{ id, weekLabel, excessWeekKey, penaltyWeekKey, penaltyWeekLabel, recordedAt }] })
  const [employeePenalties, setEmployeePenalties] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PENALTY_WEEKS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      console.error('Gagal membaca data pelanggaran pegawai:', e);
    }
    return {
      'emp-angga': [],
      'emp-tonny': [],
      'emp-giyarto': [],
    };
  });

  // State custom shift pegawai jika diubah pada halaman absensi
  const [employeeShifts, setEmployeeShifts] = useState(() => {
    const initial = {};
    CAFETERIA_EMPLOYEES.forEach((emp) => {
      initial[emp.id] = emp.shift;
    });
    return initial;
  });

  // State jadwal buka/tutup IDN Cafetaria (sinkron langsung ke tampilan Pelanggan)
  const [cafeSchedule, setCafeSchedule] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CAFE_SCHEDULE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.days)) return parsed;
      }
    } catch (e) {
      console.error('Gagal membaca jadwal cafe:', e);
    }
    return DEFAULT_CAFE_SCHEDULE;
  });

  // State kunci panggilan (ticketId:call-N) yang sudah dikonfirmasi oleh pelanggan
  const [acknowledgedCallKeys, setAcknowledgedCallKeys] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACK_CALLS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // State notifikasi toast
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Sinkronisasi queues ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_QUEUES, JSON.stringify(queues));
    } catch (e) {
      console.error('Gagal menyimpan antrean:', e);
    }
  }, [queues]);

  // Sinkronisasi daftar struk ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(receipts));
    } catch (e) {
      console.error('Gagal menyimpan data struk:', e);
    }
  }, [receipts]);

  // Sinkronisasi data pengeluaran modal ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CAPITAL_EXPENSES,
        JSON.stringify(capitalExpenses)
      );
    } catch (e) {
      console.error('Gagal menyimpan data pengeluaran modal:', e);
    }
  }, [capitalExpenses]);

  // Sinkronisasi data absensi pegawai ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_STAFF_ATTENDANCE,
        JSON.stringify(staffAttendance)
      );
    } catch (e) {
      console.error('Gagal menyimpan data absensi pegawai:', e);
    }
  }, [staffAttendance]);

  // Sinkronisasi jadwal libur pegawai ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_DAY_OFF_SCHEDULES,
        JSON.stringify(employeeDayOffs)
      );
    } catch (e) {
      console.error('Gagal menyimpan jadwal libur pegawai:', e);
    }
  }, [employeeDayOffs]);

  // Sinkronisasi pelanggaran libur pegawai ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_PENALTY_WEEKS,
        JSON.stringify(employeePenalties)
      );
    } catch (e) {
      console.error('Gagal menyimpan data pelanggaran pegawai:', e);
    }
  }, [employeePenalties]);

  // Sinkronisasi jadwal buka/tutup cafe ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_CAFE_SCHEDULE,
        JSON.stringify(cafeSchedule)
      );
    } catch (e) {
      console.error('Gagal menyimpan jadwal cafe:', e);
    }
  }, [cafeSchedule]);

  // Sinkronisasi status konfirmasi panggilan ke localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACK_CALLS, JSON.stringify(acknowledgedCallKeys));
    } catch (e) {
      console.error('Gagal menyimpan status konfirmasi panggilan:', e);
    }
  }, [acknowledgedCallKeys]);

  // Sinkronisasi tiket terpilih ke localStorage
  useEffect(() => {
    try {
      if (selectedTicketId) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_TICKET_ID, selectedTicketId);
      } else {
        localStorage.removeItem(STORAGE_KEY_ACTIVE_TICKET_ID);
      }
    } catch (e) {
      console.error(e);
    }
  }, [selectedTicketId]);

  // Sinkronisasi sesi petugas ke localStorage
  useEffect(() => {
    try {
      if (staffUser) {
        localStorage.setItem(STORAGE_KEY_STAFF_AUTH, JSON.stringify(staffUser));
      } else {
        localStorage.removeItem(STORAGE_KEY_STAFF_AUTH);
      }
    } catch (e) {
      console.error('Gagal menyimpan sesi petugas:', e);
    }
  }, [staffUser]);

  // Dengarkan perubahan storage lintas tab browser secara real-time
  useEffect(() => {
    const handleStorageSync = (event) => {
      if (event.key === STORAGE_KEY_QUEUES && event.newValue) {
        try {
          setQueues(JSON.parse(event.newValue));
        } catch (e) {
          console.error(e);
        }
      }
      if (event.key === STORAGE_KEY_ACK_CALLS && event.newValue) {
        try {
          setAcknowledgedCallKeys(JSON.parse(event.newValue));
        } catch (e) {
          console.error(e);
        }
      }
      if (event.key === STORAGE_KEY_RECEIPTS && event.newValue) {
        try {
          setReceipts(JSON.parse(event.newValue));
        } catch (e) {
          console.error(e);
        }
      }
      if (event.key === STORAGE_KEY_CAPITAL_EXPENSES && event.newValue) {
        try {
          setCapitalExpenses(JSON.parse(event.newValue));
        } catch (e) {
          console.error(e);
        }
      }
      if (event.key === STORAGE_KEY_CAFE_SCHEDULE && event.newValue) {
        try {
          setCafeSchedule(JSON.parse(event.newValue));
        } catch (e) {
          console.error(e);
        }
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Derivasi data antrean
  const servingQueue = useMemo(
    () => queues.find((q) => q.status === 'Serving') || null,
    [queues]
  );

  const waitingQueues = useMemo(
    () => queues.filter((q) => q.status === 'Waiting'),
    [queues]
  );

  const completedQueues = useMemo(
    () =>
      queues
        .filter((q) => q.status === 'Completed')
        .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at)),
    [queues]
  );

  // Tiket pelanggan yang sedang dipantau di mode Pelanggan
  const monitoredCustomerTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    return queues.find((q) => q.id === selectedTicketId) || null;
  }, [queues, selectedTicketId]);

  // Cek apakah ada tiket yang sedang dipanggil (Serving) di layar pelanggan
  // Cek apakah ada tiket yang sedang dipanggil (Serving) di layar pelanggan umum atau pratinjau petugas
  const calledTicketForPopup = useMemo(() => {
    if (viewMode !== 'public' && viewMode !== 'staff-preview-public') return null;
    if (monitoredCustomerTicket && monitoredCustomerTicket.status === 'Serving') {
      return monitoredCustomerTicket;
    }
    return servingQueue;
  }, [viewMode, monitoredCustomerTicket, servingQueue]);

  // Kunci unik pemanggilan saat ini (mendukung Panggil Ulang)
  const currentCallKey = useMemo(() => {
    if (!calledTicketForPopup) return null;
    return `${calledTicketForPopup.id}:call-${calledTicketForPopup.call_count || 1}`;
  }, [calledTicketForPopup]);

  // Apakah Pop-Up Peringatan Pemanggilan harus muncul di layar Pelanggan?
  const isCallPopupOpen = useMemo(() => {
    if (!currentCallKey) return false;
    return !acknowledgedCallKeys.includes(currentCallKey);
  }, [currentCallKey, acknowledgedCallKeys]);

  // Mainkan nada lonceng otomatis saat Pop-Up Peringatan Pemanggilan muncul
  useEffect(() => {
    if (isCallPopupOpen) {
      playCallChime();
    }
  }, [isCallPopupOpen, currentCallKey]);

  // Konfirmasi pelanggan telah melihat Pop-Up Peringatan Pemanggilan
  const handleAcknowledgeCall = () => {
    if (!currentCallKey) return;
    setAcknowledgedCallKeys((prev) =>
      prev.includes(currentCallKey) ? prev : [...prev, currentCallKey]
    );
  };

  // Handler Login Petugas (Mas Angga)
  const handleStaffLoginSuccess = (authenticatedStaff) => {
    setStaffUser(authenticatedStaff);
    setViewMode('staff-dashboard');
    showToast(
      `Selamat bertugas, Mas ${authenticatedStaff.name}!`,
      'success'
    );
  };

  // Handler Logout Petugas -> kembali ke halaman Login Awal
  const handleStaffLogout = () => {
    const prevName = staffUser?.name || 'Angga';
    setStaffUser(null);
    setViewMode('login');
    showToast(`Mas ${prevName} keluar ke halaman Login.`, 'info');
  };

  // Aksi Pelanggan Umum: Buat Pesanan & Ambil Nomor Antrean Baru (Mendukung Sistem Kasbon)
  const handleCreateCustomerOrder = ({
    customerName,
    items,
    totalPrice,
    paymentMethod,
    cashPaid,
    changeAmount,
    kasbonAmount,
  }) => {
    const cleanName = customerName.trim();
    if (!cleanName) {
      showToast('Mohon masukkan nama siswa/pelanggan terlebih dahulu.', 'warning');
      return null;
    }
    if (!items || items.length === 0) {
      showToast('Pilih minimal 1 menu sebelum mengambil nomor antrean.', 'warning');
      return null;
    }

    const finalKasbon = paymentMethod === 'QRIS' ? 0 : Math.max(0, kasbonAmount || 0);
    const isKasbonOrder = finalKasbon > 0;

    const nextNumber = generateNextQueueNumber(queues);
    const newId = `q-${Date.now()}`;
    const newEntry = {
      id: newId,
      queue_number: nextNumber,
      customer_name: cleanName,
      items,
      total_price: totalPrice,
      payment_method: isKasbonOrder ? 'Kasbon' : paymentMethod,
      cash_paid: paymentMethod === 'QRIS' ? totalPrice : Math.max(0, cashPaid || 0),
      change_amount: isKasbonOrder || paymentMethod === 'QRIS' ? 0 : changeAmount,
      kasbon_amount: finalKasbon,
      kasbon_settled: !isKasbonOrder,
      kasbon_settled_at: null,
      verified_by_staff: false,
      status: 'Waiting',
      created_at: new Date().toISOString(),
      called_at: null,
      completed_at: null,
      called_by: null,
      call_count: 0,
    };

    setQueues((prev) => [...prev, newEntry]);
    setSelectedTicketId(newId);

    if (isKasbonOrder) {
      showToast(
        `Antrean ${nextNumber} (${cleanName}) dicatat dengan KASBON sebesar ${formatRupiah(
          finalKasbon
        )}.`,
        'warning'
      );
    } else {
      showToast(
        `Antrean ${nextNumber} atas nama ${cleanName} berhasil ditambahkan!`,
        'success'
      );
    }
    return newEntry;
  };

  // Aksi Pelunasan Kasbon (bisa dilunasi via Petugas Mas Angga maupun konfirmasi di Layanan Pelanggan)
  const handleSettleKasbon = (orderId, settledByLabel = 'Petugas Angga') => {
    const targetOrder = queues.find((q) => q.id === orderId);
    if (!targetOrder) return;

    const nowISO = new Date().toISOString();
    setQueues((prev) =>
      prev.map((q) =>
        q.id === orderId
          ? {
              ...q,
              cash_paid: q.total_price,
              kasbon_settled: true,
              kasbon_settled_at: nowISO,
              kasbon_settled_by: settledByLabel,
            }
          : q
      )
    );

    showToast(
      `Kasbon ${targetOrder.queue_number} atas nama ${
        targetOrder.customer_name
      } sebesar ${formatRupiah(targetOrder.kasbon_amount)} telah LUNAS!`,
      'success'
    );
  };

  // Aksi Pembuatan Struk Digital berdasarkan ID antrean/pesanan
  const handleGenerateReceipt = (orderId, issuerLabel = 'Sistem CaféQ') => {
    const targetOrder = queues.find((q) => q.id === orderId);
    if (!targetOrder) {
      showToast('Pilih pesanan terlebih dahulu untuk dibuatkan struk.', 'warning');
      return;
    }

    const receiptCode = `STR-${targetOrder.queue_number.replace('-', '')}-${String(
      receipts.length + 1
    ).padStart(3, '0')}`;

    const newReceipt = {
      receipt_id: `rcp-${Date.now()}`,
      receipt_code: receiptCode,
      order_id: targetOrder.id,
      queue_number: targetOrder.queue_number,
      customer_name: targetOrder.customer_name,
      items: targetOrder.items || [],
      total_price: targetOrder.total_price || 0,
      payment_method: targetOrder.payment_method || 'Tunai',
      cash_paid: targetOrder.cash_paid ?? targetOrder.total_price ?? 0,
      change_amount: targetOrder.change_amount || 0,
      kasbon_amount: targetOrder.kasbon_amount || 0,
      kasbon_settled: Boolean(targetOrder.kasbon_settled),
      order_status: targetOrder.status,
      issued_at: new Date().toISOString(),
      issued_by: issuerLabel,
    };

    setReceipts((prev) => [newReceipt, ...prev]);
    setActiveReceiptModal(newReceipt);
    showToast(
      `Struk ${receiptCode} untuk ${targetOrder.queue_number} (${targetOrder.customer_name}) berhasil dibuat!`,
      'success'
    );
  };

  // Aksi Petugas: Tambah pembelian barang sebagai modal harian caffe
  const handleAddCapitalExpense = ({ itemName, category, qty, unit, unitCost }) => {
    const cleanName = itemName.trim();
    const numericQty = Math.max(1, Number(qty) || 1);
    const numericUnitCost = Math.max(0, Number(unitCost) || 0);
    if (!cleanName || numericUnitCost <= 0) {
      showToast('Lengkapi nama barang modal dan harga beli dengan benar.', 'warning');
      return false;
    }

    const newExpense = {
      id: `cap-${Date.now()}`,
      item_name: cleanName,
      category: category || 'Bahan Pokok',
      qty: numericQty,
      unit: unit.trim() || 'pcs',
      unit_cost: numericUnitCost,
      total_cost: numericQty * numericUnitCost,
      purchased_at: new Date().toISOString(),
    };

    setCapitalExpenses((prev) => [newExpense, ...prev]);
    showToast(
      `Barang modal "${cleanName}" (${formatRupiah(
        newExpense.total_cost
      )}) ditambahkan ke pengeluaran.`,
      'success'
    );
    return true;
  };

  // Aksi Petugas: Hapus item pembelian modal
  const handleDeleteCapitalExpense = (expenseId) => {
    setCapitalExpenses((prev) => prev.filter((item) => item.id !== expenseId));
    showToast('Item pengeluaran modal dihapus.', 'info');
  };

  // Aksi Pegawai: Simpan data absensi (Masuk / Terlambat / Tidak Masuk) & shift
  const handleSubmitAttendance = ({
    employeeId,
    status,
    reason,
    shift,
    dateStr,
  }) => {
    const emp = CAFETERIA_EMPLOYEES.find((e) => e.id === employeeId);
    if (!emp) return false;

    if ((status === 'Tidak Masuk' || status === 'Terlambat') && !reason.trim()) {
      showToast(
        `Mohon isi alasan ${status.toLowerCase()} untuk ${emp.name}.`,
        'warning'
      );
      return false;
    }

    const newRecord = {
      id: `att-${Date.now()}`,
      employee_id: emp.id,
      employee_name: emp.name,
      position: emp.position,
      date: dateStr || new Date().toISOString().slice(0, 10),
      shift: shift || employeeShifts[emp.id] || emp.shift,
      status, // 'Masuk' | 'Terlambat' | 'Tidak Masuk'
      reason: status === 'Masuk' ? (reason.trim() || 'Hadir tepat waktu') : reason.trim(),
      recorded_at: new Date().toISOString(),
    };

    setStaffAttendance((prev) => [newRecord, ...prev]);
    if (shift) {
      setEmployeeShifts((prev) => ({ ...prev, [emp.id]: shift }));
    }
    showToast(
      `Absensi ${emp.name} (${status}) berhasil dicatat!`,
      status === 'Tidak Masuk' ? 'warning' : 'success'
    );
    return true;
  };

  // Aksi Pegawai: Hapus riwayat absensi tertentu
  const handleDeleteAttendance = (attId) => {
    setStaffAttendance((prev) => prev.filter((item) => item.id !== attId));
    showToast('Catatan absensi dihapus.', 'info');
  };

  // Helper mendapatkan Senin awal pekan (YYYY-MM-DD) dari suatu tanggal YYYY-MM-DD
  const getWeekMondayKey = (dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dayOfWeek = dt.getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    dt.setDate(dt.getDate() + diffToMonday);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  };

  // Helper format rentang pekan dari Monday key
  const formatWeekRangeFromMonday = (mondayKey) => {
    const [y, m, d] = mondayKey.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    const end = new Date(y, m - 1, d + 6);
    const fmt = (dateObj) =>
      dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    return `${fmt(start)} – ${fmt(end)} ${end.getFullYear()}`;
  };

  // Helper mendapatkan Monday key pekan berikutnya (untuk sanksi bekerja 1 pekan full)
  const getNextWeekMondayKey = (mondayKey) => {
    const [y, m, d] = mondayKey.split('-').map(Number);
    const nextMon = new Date(y, m - 1, d + 7);
    const yy = nextMon.getFullYear();
    const mm = String(nextMon.getMonth() + 1).padStart(2, '0');
    const dd = String(nextMon.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  };

  // Aksi Pegawai: Toggle / atur tanggal hari libur sendiri pada kalender
  const handleToggleEmployeeDayOff = (employeeId, dateStr, forceViolation = false) => {
    const emp = CAFETERIA_EMPLOYEES.find((e) => e.id === employeeId);
    if (!emp) return;

    const currentDays = employeeDayOffs[employeeId] || [];
    const weekKey = getWeekMondayKey(dateStr);

    // Cek apakah tanggal yang diklik masuk dalam pekan sanksi (wajib kerja 1 pekan full tanpa libur)
    const activePenalties = employeePenalties[employeeId] || [];
    const isLockedByPenalty = activePenalties.some(
      (p) => p.penaltyWeekKey === weekKey
    );

    // Jika sudah terdaftar libur -> batalkan hari libur tersebut
    if (currentDays.includes(dateStr)) {
      const updated = currentDays.filter((d) => d !== dateStr);
      setEmployeeDayOffs((prev) => ({
        ...prev,
        [employeeId]: updated,
      }));
      showToast(
        `Jadwal libur ${emp.name} pada ${dateStr} dibatalkan (kembali masuk kerja).`,
        'info'
      );
      return;
    }

    // Jika pekan ini sedang menjalani sanksi bekerja 1 pekan full tanpa libur
    if (isLockedByPenalty) {
      showToast(
        `DITOLAK: ${emp.name} sedang menjalani SANKSI bekerja 1 pekan full tanpa hari libur pada pekan ${formatWeekRangeFromMonday(
          weekKey
        )}!`,
        'warning'
      );
      return;
    }

    // Hitung jumlah hari libur yang sudah diambil pada pekan yang sama
    const daysOffInSameWeek = currentDays.filter(
      (d) => getWeekMondayKey(d) === weekKey
    );

    // Jika sudah 2 hari libur dalam 1 pekan dan tidak memaksa pelanggaran -> kembalikan status 'limit_reached'
    if (daysOffInSameWeek.length >= 2 && !forceViolation) {
      return 'limit_reached';
    }

    // Tambahkan tanggal libur
    const updatedDays = [...currentDays, dateStr].sort();
    setEmployeeDayOffs((prev) => ({
      ...prev,
      [employeeId]: updatedDays,
    }));

    // Jika total libur dalam 1 pekan melebihi 2 hari -> catat PELANGGARAN (sanksi bekerja 1 pekan full tanpa libur)
    if (daysOffInSameWeek.length + 1 > 2) {
      const nextWeekKey = getNextWeekMondayKey(weekKey);
      const newPenalty = {
        id: `pen-${Date.now()}`,
        excessWeekKey: weekKey,
        excessWeekLabel: formatWeekRangeFromMonday(weekKey),
        penaltyWeekKey: nextWeekKey,
        penaltyWeekLabel: formatWeekRangeFromMonday(nextWeekKey),
        daysTakenCount: daysOffInSameWeek.length + 1,
        recordedAt: new Date().toISOString(),
      };

      setEmployeePenalties((prev) => {
        const existing = prev[employeeId] || [];
        // Hindari duplikasi sanksi untuk pekan yang sama
        const filtered = existing.filter((p) => p.excessWeekKey !== weekKey);
        return {
          ...prev,
          [employeeId]: [newPenalty, ...filtered],
        };
      });

      showToast(
        `PELANGGARAN ${emp.name}: Libur melebihi 2 hari/pekan! Terkena sanksi bekerja 1 PEKAN FULL tanpa hari libur pada ${formatWeekRangeFromMonday(
          nextWeekKey
        )}.`,
        'warning'
      );
    } else {
      showToast(
        `Hari libur ${emp.name} dijadwalkan pada ${dateStr} (${
          daysOffInSameWeek.length + 1
        }/2 hari libur pekan ini).`,
        'success'
      );
    }
    return 'ok';
  };

  // Aksi Reset Sanksi Pelanggaran (jika diperlukan pengurus)
  const handleClearEmployeePenalty = (employeeId, penaltyId) => {
    setEmployeePenalties((prev) => ({
      ...prev,
      [employeeId]: (prev[employeeId] || []).filter((p) => p.id !== penaltyId),
    }));
    showToast('Catatan sanksi pelanggaran telah dihapus.', 'info');
  };

  // Aksi Pegawai: Perbarui status buka/tutup cafe & jadwal operasional mingguan
  const handleUpdateCafeSchedule = (updatedSchedule, toastMsg) => {
    setCafeSchedule(updatedSchedule);
    if (toastMsg) {
      showToast(toastMsg, 'success');
    }
  };

  // Aksi Petugas (Angga): Panggil nomor berikutnya
  const handleCallNext = () => {
    if (waitingQueues.length === 0) {
      showToast('Tidak ada antrean yang sedang menunggu.', 'warning');
      return;
    }

    const nextInLine = waitingQueues[0];
    const nowISO = new Date().toISOString();
    const staffName = staffUser?.name || 'Angga';

    setQueues((prev) =>
      prev.map((q) => {
        if (q.status === 'Serving') {
          return {
            ...q,
            status: 'Completed',
            completed_at: nowISO,
          };
        }
        if (q.id === nextInLine.id) {
          return {
            ...q,
            status: 'Serving',
            called_at: nowISO,
            called_by: staffName,
            call_count: (q.call_count || 0) + 1,
          };
        }
        return q;
      })
    );

    showToast(
      `Memanggil ${nextInLine.queue_number} (${nextInLine.customer_name})! Pop-up peringatan dikirim ke layar pelanggan.`,
      'success'
    );
  };

  // Aksi Petugas (Angga): Panggil Ulang antrean yang sedang dilayani
  const handleRecallCurrent = () => {
    if (!servingQueue) {
      showToast('Tidak ada antrean yang sedang dilayani.', 'warning');
      return;
    }

    const nowISO = new Date().toISOString();
    const staffName = staffUser?.name || 'Angga';

    setQueues((prev) =>
      prev.map((q) =>
        q.id === servingQueue.id
          ? {
              ...q,
              called_at: nowISO,
              called_by: staffName,
              call_count: (q.call_count || 0) + 1,
            }
          : q
      )
    );

    showToast(
      `Panggilan ulang dikirim untuk ${servingQueue.queue_number} (${servingQueue.customer_name})!`,
      'info'
    );
  };

  // Aksi Petugas (Angga): Selesaikan pelayanan saat ini
  const handleCompleteCurrent = () => {
    if (!servingQueue) {
      showToast('Tidak ada antrean yang sedang dilayani.', 'warning');
      return;
    }

    const nowISO = new Date().toISOString();
    const completedLabel = `${servingQueue.queue_number} (${servingQueue.customer_name})`;

    setQueues((prev) =>
      prev.map((q) =>
        q.id === servingQueue.id
          ? {
              ...q,
              status: 'Completed',
              completed_at: nowISO,
            }
          : q
      )
    );

    showToast(
      `Pelayanan ${completedLabel} selesai dan tercatat di riwayat untuk pengecekan.`,
      'success'
    );
  };

  // Aksi Petugas (Angga): Verifikasi kesesuaian pesanan & kembalian pada riwayat
  const handleToggleVerifyOrder = (orderId) => {
    setQueues((prev) =>
      prev.map((q) =>
        q.id === orderId ? { ...q, verified_by_staff: !q.verified_by_staff } : q
      )
    );
  };

  // Reset Data Simulasi ke keadaan kosong bersih
  const handleResetDemo = () => {
    const freshQueues = createInitialQueues();
    setQueues(freshQueues);
    setReceipts([]);
    setCapitalExpenses(createInitialCapitalExpenses());
    setStaffAttendance([]);
    setEmployeeDayOffs({
      'emp-angga': [],
      'emp-tonny': [],
      'emp-giyarto': [],
    });
    setEmployeePenalties({
      'emp-angga': [],
      'emp-tonny': [],
      'emp-giyarto': [],
    });
    setCafeSchedule(DEFAULT_CAFE_SCHEDULE);
    setActiveReceiptModal(null);
    setAcknowledgedCallKeys([]);
    setSelectedTicketId(null);
    showToast('Semua data antrean, jadwal cafe, libur & absensi berhasil dikosongkan.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-900 font-sans flex flex-col relative overflow-x-hidden selection:bg-[#3186DC] selection:text-white">
      {/* Latar Belakang Dekoratif Modern dengan Cahaya Ambient Halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-[#3186DC]/10 blur-3xl animate-cafeq-float" />
        <div
          className="absolute top-1/3 -right-28 w-[28rem] h-[28rem] rounded-full bg-[#20A477]/10 blur-3xl animate-cafeq-float"
          style={{ animationDelay: '2.5s' }}
        />
        <div
          className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-[#102B50]/8 blur-3xl animate-cafeq-float"
          style={{ animationDelay: '4s' }}
        />
      </div>

      {/* Custom Keyframes & Utility Kelas Animasi Premium */}
      <style>{`
        @keyframes cafeqFadeSlideIn {
          0% { opacity: 0; transform: translateY(18px) scale(0.99); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes cafeqPopScale {
          0% { opacity: 0; transform: scale(0.9) translateY(14px); }
          65% { opacity: 1; transform: scale(1.015) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes cafeqFloatSlow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-16px) translateX(10px); }
        }
        @keyframes cafeqShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes cafeqPulseRing {
          0% { box-shadow: 0 0 0 0 rgba(32, 164, 119, 0.45); }
          70% { box-shadow: 0 0 0 12px rgba(32, 164, 119, 0); }
          100% { box-shadow: 0 0 0 0 rgba(32, 164, 119, 0); }
        }
        .animate-cafeq-enter {
          animation: cafeqFadeSlideIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .animate-cafeq-pop {
          animation: cafeqPopScale 0.42s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .animate-cafeq-float {
          animation: cafeqFloatSlow 9s ease-in-out infinite;
        }
        .animate-cafeq-pulse-ring {
          animation: cafeqPulseRing 2.2s infinite;
        }
        .cafeq-card-lift {
          transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                      border-color 0.28s ease;
        }
        .cafeq-card-lift:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 30px -10px rgba(16, 43, 80, 0.14);
        }
        .cafeq-btn-sheen {
          position: relative;
          overflow: hidden;
          transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, background-color 0.2s ease;
        }
        .cafeq-btn-sheen:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 10px 22px -6px rgba(49, 134, 220, 0.45);
        }
        .cafeq-btn-sheen:active:not(:disabled) {
          transform: scale(0.98);
        }
        .cafeq-btn-sheen::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.26) 50%, transparent 75%);
          transform: translateX(-100%);
        }
        .cafeq-btn-sheen:hover:not(:disabled)::after {
          animation: cafeqShimmer 0.85s ease forwards;
        }
      `}</style>

      {/* Top Navbar Glassmorphism Premium */}
      <header className="bg-[#102B50]/95 backdrop-blur-md text-white border-b border-white/10 sticky top-0 z-30 shadow-lg shadow-[#102B50]/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-3">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => {
              if (viewMode === 'staff-dashboard' || viewMode === 'staff-preview-public') {
                setViewMode('staff-dashboard');
              } else {
                setViewMode('login');
              }
            }}
            className="flex items-center gap-3.5 text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3186DC] to-[#1e64ad] shadow-md shadow-[#3186DC]/35 group-hover:scale-105 group-hover:rotate-3 transition-all duration-300 flex items-center justify-center shrink-0">
              <Coffee className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg sm:text-xl tracking-tight leading-none bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                  CAFÉQ
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/12 border border-white/15 text-blue-100">
                  IDN Cafetaria
                </span>
              </div>
              <p className="text-[11px] text-blue-200/80 hidden sm:block mt-0.5 tracking-wide">
                Less Waiting, Better Serving.
              </p>
            </div>
          </button>

          {/* Navigasi Mode: Login Awal vs Layanan Pelanggan vs Dashboard Petugas */}
          <div className="flex items-center gap-2 sm:gap-3">
            {viewMode === 'login' && (
              <button
                type="button"
                onClick={() => setViewMode('public')}
                className="cafeq-btn-sheen px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#3186DC] hover:bg-[#256eb8] text-white inline-flex items-center gap-2 cursor-pointer"
              >
                <Utensils className="w-4 h-4" />
                <span>Masuk Layanan Pelanggan</span>
              </button>
            )}

            {viewMode === 'public' && (
              <button
                type="button"
                onClick={() => setViewMode('login')}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all hover:scale-[1.02] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-blue-200" />
                <span>Halaman Login</span>
              </button>
            )}

            {(viewMode === 'staff-dashboard' || viewMode === 'staff-preview-public') &&
              staffUser && (
                <>
                  {viewMode === 'staff-dashboard' ? (
                    <button
                      type="button"
                      onClick={() => setViewMode('staff-preview-public')}
                      className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all hover:scale-[1.02] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-4 h-4 text-blue-200" />
                      <span className="hidden sm:inline">Layar Pelanggan (Lihat)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setViewMode('staff-dashboard')}
                      className="cafeq-btn-sheen px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#20A477] hover:bg-[#198a63] text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Kembali ke Dashboard {staffUser.name}</span>
                    </button>
                  )}

                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs">
                    <span className="w-2 h-2 rounded-full bg-[#20A477] animate-pulse" />
                    <ShieldCheck className="w-4 h-4 text-[#20A477] shrink-0" />
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {staffUser.name}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleStaffLogout}
                    className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-red-500/90 hover:bg-red-600 text-white transition-all hover:scale-[1.02] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar</span>
                  </button>
                </>
              )}
          </div>
        </div>
      </header>

      {/* Notifikasi Toast Floating dengan Animasi Pop */}
      {toast && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 relative z-20 animate-cafeq-pop">
          <div
            role="status"
            className={`px-4 py-3.5 rounded-2xl border backdrop-blur-md text-sm font-semibold flex items-center justify-between gap-3 shadow-lg ${
              toast.type === 'success'
                ? 'bg-emerald-50/95 border-[#20A477] text-[#102B50] shadow-[#20A477]/15'
                : toast.type === 'warning'
                ? 'bg-amber-50/95 border-amber-400 text-amber-950 shadow-amber-500/15'
                : 'bg-blue-50/95 border-[#3186DC] text-[#102B50] shadow-[#3186DC]/15'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  toast.type === 'success'
                    ? 'bg-[#20A477] text-white'
                    : toast.type === 'warning'
                    ? 'bg-amber-500 text-white'
                    : 'bg-[#3186DC] text-white'
                }`}
              >
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
              </div>
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="px-2.5 py-1 rounded-lg text-xs font-bold opacity-70 hover:opacity-100 hover:bg-black/5 transition-all cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Konten Utama Berdasarkan ViewMode */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 relative z-10">
        {viewMode === 'login' && (
          <MainLoginPage
            staffUser={STAFF_USER}
            onLoginStaff={handleStaffLoginSuccess}
            onEnterPublicCustomer={() => setViewMode('public')}
          />
        )}

        {(viewMode === 'public' || viewMode === 'staff-preview-public') && (
          <PublicCustomerPortalPage
            queues={queues}
            servingQueue={servingQueue}
            waitingQueues={waitingQueues}
            completedQueues={completedQueues}
            selectedTicketId={selectedTicketId}
            onSelectTicketId={setSelectedTicketId}
            onCreateOrder={handleCreateCustomerOrder}
            onSettleKasbon={(id) =>
              handleSettleKasbon(id, 'Konfirmasi Layanan Pelanggan')
            }
            receipts={receipts}
            onGenerateReceipt={(orderId) =>
              handleGenerateReceipt(orderId, 'Layanan Pelanggan CaféQ')
            }
            onOpenReceiptModal={(rcp) => setActiveReceiptModal(rcp)}
            isCallPopupOpen={isCallPopupOpen}
            calledTicket={calledTicketForPopup}
            onAcknowledgeCall={handleAcknowledgeCall}
            isReadOnlyPreview={viewMode === 'staff-preview-public'}
            onBackToStaffDashboard={() => setViewMode('staff-dashboard')}
            cafeSchedule={cafeSchedule}
            employees={CAFETERIA_EMPLOYEES}
            employeeShifts={employeeShifts}
            employeeDayOffs={employeeDayOffs}
            getWeekMondayKey={getWeekMondayKey}
            formatWeekRangeFromMonday={formatWeekRangeFromMonday}
          />
        )}

        {viewMode === 'staff-dashboard' && staffUser && (
          <StaffDashboardPage
            user={staffUser}
            queues={queues}
            servingQueue={servingQueue}
            waitingQueues={waitingQueues}
            completedQueues={completedQueues}
            onCallNext={handleCallNext}
            onRecallCurrent={handleRecallCurrent}
            onCompleteCurrent={handleCompleteCurrent}
            onToggleVerifyOrder={handleToggleVerifyOrder}
            onSettleKasbon={(id) =>
              handleSettleKasbon(id, `Mas ${staffUser.name}`)
            }
            receipts={receipts}
            onGenerateReceipt={(orderId) =>
              handleGenerateReceipt(orderId, `Mas ${staffUser.name}`)
            }
            onOpenReceiptModal={(rcp) => setActiveReceiptModal(rcp)}
            capitalExpenses={capitalExpenses}
            onAddCapitalExpense={handleAddCapitalExpense}
            onDeleteCapitalExpense={handleDeleteCapitalExpense}
            employees={CAFETERIA_EMPLOYEES}
            employeeShifts={employeeShifts}
            onUpdateEmployeeShift={(empId, nextShift) =>
              setEmployeeShifts((prev) => ({ ...prev, [empId]: nextShift }))
            }
            staffAttendance={staffAttendance}
            onSubmitAttendance={handleSubmitAttendance}
            onDeleteAttendance={handleDeleteAttendance}
            employeeDayOffs={employeeDayOffs}
            employeePenalties={employeePenalties}
            onToggleEmployeeDayOff={handleToggleEmployeeDayOff}
            onClearEmployeePenalty={handleClearEmployeePenalty}
            getWeekMondayKey={getWeekMondayKey}
            formatWeekRangeFromMonday={formatWeekRangeFromMonday}
            cafeSchedule={cafeSchedule}
            onUpdateCafeSchedule={handleUpdateCafeSchedule}
          />
        )}
      </main>

      {/* Modal Pratinjau & Cetak Struk Digital */}
      {activeReceiptModal && (
        <ReceiptPreviewModal
          receipt={activeReceiptModal}
          onClose={() => setActiveReceiptModal(null)}
        />
      )}

      {/* Footer Minimalis Elegan */}
      <footer className="border-t border-slate-200/80 bg-white/80 backdrop-blur-md mt-auto relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#20A477]" />
            <span>
              <strong className="text-[#102B50]">CAFÉQ</strong> — IDN Cafetaria •{' '}
              <em>Less Waiting, Better Serving.</em>
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 font-semibold transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kosongkan Semua Data</span>
          </button>
        </div>
      </footer>
    </div>
  );
}

/* ============================================================================
   HALAMAN UTAMA LOGIN (TAMPILAN AWAL WEBSITE — MODERN, ELEGAN & INTERAKTIF)
   ============================================================================ */
function MainLoginPage({ staffUser, onLoginStaff, onEnterPublicCustomer }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (
      trimmedEmail === staffUser.email.toLowerCase() &&
      password === staffUser.password
    ) {
      onLoginStaff(staffUser);
      return;
    }

    setErrorMsg('Email atau kata sandi petugas salah.');
  };

  const handleQuickFillStaff = () => {
    setEmail(staffUser.email);
    setPassword(staffUser.password);
    setErrorMsg('');
  };

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-8 space-y-6 animate-cafeq-enter">
      {/* Mini Hero Banner Pembuka */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200/90 shadow-xs text-xs font-bold text-[#102B50]">
          <Sparkles className="w-3.5 h-3.5 text-[#3186DC]" />
          <span>Sistem Antrean Digital IDN Cafetaria</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-[#102B50] tracking-tight">
          Pesan Cepat, Antre Tertib
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Pilih akses masuk di bawah ini sesuai peran Anda di IDN Cafetaria.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Kartu Kiri (6 kolom): Akses Pelanggan Umum */}
        <div className="md:col-span-6 cafeq-card-lift bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-lg shadow-slate-200/50 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#3186DC]/10 pointer-events-none" />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#3186DC] text-xs font-extrabold mb-4">
              <Users className="w-3.5 h-3.5" />
              <span>Area Siswa / Pelanggan</span>
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-[#102B50] tracking-tight">
              Layanan Pelanggan
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Pesan menu kantin dan ambil nomor antrean otomatis tanpa perlu membuat
              akun.
            </p>

            <div className="mt-6 space-y-3 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-[#20A477]/15 text-[#20A477] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="font-medium">Pilih nama siswa & menu favorit</span>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-[#20A477]/15 text-[#20A477] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="font-medium">Pantau nomor antrean & jadwal cafe</span>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                <div className="w-6 h-6 rounded-lg bg-[#20A477]/15 text-[#20A477] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="font-medium">Pop-up peringatan otomatis saat dipanggil</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={onEnterPublicCustomer}
              className="cafeq-btn-sheen w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#3186DC] to-[#236bb4] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Utensils className="w-4 h-4" />
              <span>Masuk Sebagai Pelanggan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Kartu Kanan (6 kolom): Login Petugas Kantin (Mas Angga) */}
        <div className="md:col-span-6 cafeq-card-lift bg-white/95 backdrop-blur-xs border-2 border-[#102B50] rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl shadow-[#102B50]/10 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#102B50]/5 pointer-events-none" />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#102B50] text-white text-xs font-extrabold mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-[#20A477]" />
              <span>Area Petugas Kantin</span>
            </span>

            <h2 className="text-2xl font-black text-[#102B50] tracking-tight">
              Login Petugas
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Masuk untuk mengelola antrean, kasbon, struk, absensi & jadwal.
            </p>

            {errorMsg && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold flex items-center gap-2 animate-cafeq-pop">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-staff-email"
                  className="block text-xs font-bold text-[#102B50] mb-1.5"
                >
                  Email Petugas
                </label>
                <div className="relative group">
                  <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#3186DC] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-staff-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="angga@idncafetaria.id"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm transition-all focus:outline-none focus:border-[#3186DC] focus:ring-4 focus:ring-[#3186DC]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-staff-password"
                  className="block text-xs font-bold text-[#102B50] mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative group">
                  <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#3186DC] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-staff-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm transition-all focus:outline-none focus:border-[#3186DC] focus:ring-4 focus:ring-[#3186DC]/15"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="cafeq-btn-sheen w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#102B50] to-[#1a3f73] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk Dashboard Petugas</span>
              </button>
            </form>
          </div>

          {/* Akses Cepat Akun Petugas Mas Angga */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="text-xs">
              <span className="font-bold text-[#102B50] block">
                Akun: Mas {staffUser.name}
              </span>
              <span className="text-slate-400 font-mono text-[11px]">
                {staffUser.email}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleQuickFillStaff}
                className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Isi
              </button>
              <button
                type="button"
                onClick={() => onLoginStaff(staffUser)}
                className="cafeq-btn-sheen px-3.5 py-1.5 rounded-lg bg-[#20A477] hover:bg-[#198a63] text-xs font-bold text-white cursor-pointer"
              >
                Masuk Cepat
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   HALAMAN LAYANAN PELANGGAN UMUM (RINGKAS, BERSIH & ANIMASI SCROLL)
   ============================================================================ */
function PublicCustomerPortalPage({
  queues,
  servingQueue,
  waitingQueues,
  completedQueues,
  selectedTicketId,
  onSelectTicketId,
  onCreateOrder,
  onSettleKasbon,
  receipts,
  onGenerateReceipt,
  onOpenReceiptModal,
  isCallPopupOpen,
  calledTicket,
  onAcknowledgeCall,
  isReadOnlyPreview = false,
  onBackToStaffDashboard,
  cafeSchedule,
  employees,
  employeeShifts,
  employeeDayOffs,
  getWeekMondayKey,
  formatWeekRangeFromMonday,
}) {
  // Tab navigasi halaman umum:
  // 'order' = Pesan & Antrean Aktif
  // 'history' = Status & Riwayat Pesanan Selesai
  // 'schedule' = Jadwal Buka Cafe & Shift Pegawai
  const [activeTab, setActiveTab] = useState('order');

  // State form pemesanan baru
  const [customerName, setCustomerName] = useState('');
  const [isNameDropdownOpen, setIsNameDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [cart, setCart] = useState({});

  // State pembayaran untuk akurasi kembalian & kasbon otomatis
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [cashPaidInput, setCashPaidInput] = useState('');

  // State pencarian pada tab Riwayat Pesanan
  const [historySearch, setHistorySearch] = useState('');

  // Daftar seluruh catatan kasbon (belum lunas & sudah lunas)
  const kasbonRecords = useMemo(
    () =>
      queues
        .filter((q) => (q.kasbon_amount || 0) > 0)
        .sort((a, b) => {
          if (Boolean(a.kasbon_settled) !== Boolean(b.kasbon_settled)) {
            return a.kasbon_settled ? 1 : -1;
          }
          return new Date(b.created_at) - new Date(a.created_at);
        }),
    [queues]
  );

  // Daftar kasbon yang masih belum lunas (aktif)
  const unpaidKasbonList = useMemo(
    () => kasbonRecords.filter((q) => !q.kasbon_settled),
    [kasbonRecords]
  );

  // Cek apakah nama pelanggan yang sedang diketik mempunyai tunggakan kasbon aktif
  const matchingUnpaidKasbons = useMemo(() => {
    const clean = customerName.trim().toLowerCase();
    if (!clean) return [];
    return unpaidKasbonList.filter(
      (q) => q.customer_name.trim().toLowerCase() === clean
    );
  }, [customerName, unpaidKasbonList]);

  const totalMatchingKasbon = useMemo(
    () =>
      matchingUnpaidKasbons.reduce(
        (sum, item) => sum + (item.kasbon_amount || 0),
        0
      ),
    [matchingUnpaidKasbons]
  );

  // Filter daftar nama siswa berdasarkan inisial atau ketikan nama
  const filteredStudentNames = useMemo(() => {
    const query = customerName.trim().toLowerCase();
    if (!query) return STUDENT_NAME_LIST;
    // Prioritaskan nama yang diawali huruf/inisial yang diketik, diikuti yang mengandung kata tersebut
    const startsWithMatches = STUDENT_NAME_LIST.filter((name) =>
      name.toLowerCase().startsWith(query)
    );
    const includesMatches = STUDENT_NAME_LIST.filter(
      (name) =>
        !name.toLowerCase().startsWith(query) && name.toLowerCase().includes(query)
    );
    return [...startsWithMatches, ...includesMatches];
  }, [customerName]);

  // Filter menu berdasarkan kategori
  const filteredMenu = useMemo(() => {
    if (selectedCategory === 'Semua') return CAFE_MENU;
    return CAFE_MENU.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  // Daftar item di keranjang
  const cartItems = useMemo(() => {
    return CAFE_MENU.filter((menu) => (cart[menu.id] || 0) > 0).map((menu) => ({
      id: menu.id,
      name: menu.name,
      price: menu.price,
      qty: cart[menu.id],
      subtotal: menu.price * cart[menu.id],
    }));
  }, [cart]);

  const totalQty = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems]
  );

  const totalPrice = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.subtotal, 0),
    [cartItems]
  );

  // Perhitungan uang tunai, kembalian, dan selisih kasbon jika kurang bayar
  const numericCashPaid = useMemo(() => {
    if (paymentMethod === 'QRIS') return totalPrice;
    const parsed = parseInt(String(cashPaidInput).replace(/\D/g, ''), 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  }, [paymentMethod, cashPaidInput, totalPrice]);

  const changeAmount = useMemo(() => {
    if (paymentMethod === 'QRIS') return 0;
    return Math.max(0, numericCashPaid - totalPrice);
  }, [paymentMethod, numericCashPaid, totalPrice]);

  const kasbonAmount = useMemo(() => {
    if (paymentMethod === 'QRIS' || totalPrice <= 0) return 0;
    return Math.max(0, totalPrice - numericCashPaid);
  }, [paymentMethod, numericCashPaid, totalPrice]);

  // Jika tunai kurang dari total biaya, otomatis masuk sistem Kasbon sehingga tetap valid dipesan
  const isPaymentValid = totalPrice > 0;

  // Semua antrean aktif (Serving + Waiting)
  const activeTickets = useMemo(
    () => queues.filter((q) => q.status === 'Serving' || q.status === 'Waiting'),
    [queues]
  );

  // Tiket yang sedang dipantau detailnya
  const monitoredTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    return queues.find((q) => q.id === selectedTicketId) || null;
  }, [queues, selectedTicketId]);

  const peopleAhead = useMemo(() => {
    if (!monitoredTicket) return 0;
    if (monitoredTicket.status === 'Serving' || monitoredTicket.status === 'Completed') {
      return 0;
    }
    const idx = waitingQueues.findIndex((q) => q.id === monitoredTicket.id);
    if (idx === -1) return 0;
    return idx + (servingQueue ? 1 : 0);
  }, [monitoredTicket, waitingQueues, servingQueue]);

  const estimatedMinutes = peopleAhead * AVERAGE_SERVICE_MINUTES;

  // Filter riwayat pesanan selesai untuk tab publik
  const filteredCompletedOrders = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return completedQueues;
    return completedQueues.filter(
      (item) =>
        item.customer_name.toLowerCase().includes(q) ||
        item.queue_number.toLowerCase().includes(q) ||
        formatOrderSummary(item.items).toLowerCase().includes(q)
    );
  }, [completedQueues, historySearch]);

  const handleUpdateQty = (menuId, delta) => {
    setCart((prev) => {
      const current = prev[menuId] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[menuId];
        return copy;
      }
      return { ...prev, [menuId]: next };
    });
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (isReadOnlyPreview) return;
    const created = onCreateOrder({
      customerName,
      items: cartItems.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      totalPrice,
      paymentMethod,
      cashPaid: numericCashPaid,
      changeAmount,
      kasbonAmount,
    });

    if (created) {
      setCart({});
      setCustomerName('');
      setIsNameDropdownOpen(false);
      setCashPaidInput('');
      setPaymentMethod('Tunai');
    }
  };

  return (
    <div className="space-y-6 animate-cafeq-enter">
      {/* BANNER KHUSUS MODE PRATINJAU PETUGAS (LIHAT SAJA) */}
      {isReadOnlyPreview && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900 block">
                Mode Pantau Layar Pelanggan (Lihat Saja)
              </span>
              <p className="text-xs sm:text-sm text-amber-950 mt-0.5">
                Anda sedang melihat tampilan layar pelanggan untuk memastikan daftar
                antrean dan notifikasi panggilan tampil dengan benar. Fitur pemesanan
                dinonaktifkan pada mode ini.
              </p>
            </div>
          </div>

          {onBackToStaffDashboard && (
            <button
              type="button"
              onClick={onBackToStaffDashboard}
              className="px-4 py-2.5 rounded-xl bg-[#102B50] hover:bg-[#193d6e] text-white text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
            >
              Kembali ke Dashboard
            </button>
          )}
        </div>
      )}

      {/* POP-UP MODAL PERINGATAN PEMANGGILAN PETUGAS */}
      {isCallPopupOpen && calledTicket && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="call-alert-title"
          className="fixed inset-0 z-50 overflow-y-auto bg-[#102B50]/65 backdrop-blur-xs"
        >
          <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
            <div className="w-full max-w-md bg-white border-4 border-[#3186DC] rounded-2xl p-5 sm:p-6 shadow-2xl text-center animate-cafeq-pop my-auto max-h-[90vh] overflow-y-auto">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-red-600 text-white text-xs font-extrabold tracking-wide uppercase mb-3">
                <Megaphone className="w-4 h-4" />
                <span>GILIRAN ANDA DIPANGGIL!</span>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-[#3186DC]/15 text-[#3186DC] flex items-center justify-center mx-auto mb-2.5">
                <BellRing className="w-6 h-6" />
              </div>

              <h2
                id="call-alert-title"
                className="text-lg sm:text-xl font-extrabold text-[#102B50] tracking-tight"
              >
                Halo {calledTicket.customer_name}, Pesanan Anda Dipanggil!
              </h2>

              {/* Nomor Antrean & Rincian Pesanan */}
              <div className="my-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border-2 border-[#20A477] text-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Nomor Antrean
                </span>
                <div className="text-4xl sm:text-5xl font-black text-[#102B50] tracking-tight my-1">
                  {calledTicket.queue_number}
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#20A477]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Dipanggil pukul {formatTime(calledTicket.called_at)}</span>
                  {calledTicket.call_count > 1 && (
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                      Panggilan ke-{calledTicket.call_count}
                    </span>
                  )}
                </div>

                {/* Rincian Menu & Pembayaran */}
                {calledTicket.items && calledTicket.items.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200 text-left">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Rincian Menu Dipesan:
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700 max-h-28 overflow-y-auto pr-1">
                      {calledTicket.items.map((item) => (
                        <li key={item.id} className="flex justify-between">
                          <span>
                            <strong>{item.qty}x</strong> {item.name}
                          </span>
                          <span className="font-medium">
                            {formatRupiah(item.price * item.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 pt-2 border-t border-slate-200 space-y-1 text-xs">
                      <div className="flex justify-between font-bold text-[#102B50]">
                        <span>Total Belanja</span>
                        <span>{formatRupiah(calledTicket.total_price)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Metode Bayar ({calledTicket.payment_method || 'Tunai'})</span>
                        <span>{formatRupiah(calledTicket.cash_paid ?? calledTicket.total_price)}</span>
                      </div>
                      {(calledTicket.kasbon_amount || 0) > 0 && !calledTicket.kasbon_settled && (
                        <div className="flex justify-between font-bold text-amber-700">
                          <span>Sisa Kasbon Belum Lunas</span>
                          <span>{formatRupiah(calledTicket.kasbon_amount)}</span>
                        </div>
                      )}
                      {(calledTicket.change_amount || 0) > 0 && (
                        <div className="flex justify-between font-bold text-[#20A477]">
                          <span>Kembalian Anda</span>
                          <span>{formatRupiah(calledTicket.change_amount)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                Petugas{' '}
                <strong className="text-[#102B50]">{calledTicket.called_by || 'Angga'}</strong>{' '}
                memanggil pesanan atas nama{' '}
                <strong className="text-[#102B50]">{calledTicket.customer_name}</strong>.
                {isReadOnlyPreview
                  ? ' Notifikasi panggilan telah tampil di layar pelanggan.'
                  : ' Silakan menuju meja pelayanan IDN Cafetaria.'}
              </p>

              {isReadOnlyPreview ? (
                <div className="space-y-2">
                  <div className="w-full py-3 px-4 rounded-xl bg-emerald-50 border border-[#20A477] text-[#102B50] text-xs sm:text-sm font-bold flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#20A477] shrink-0" />
                    <span>Notifikasi Terkirim ke Layar Pelanggan</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Hanya pelanggan ({calledTicket.customer_name}) yang dapat menekan
                    tombol konfirmasi pada pop-up ini.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={onAcknowledgeCall}
                    className="w-full py-3 px-5 rounded-xl bg-[#20A477] hover:bg-[#198a63] text-white font-bold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Saya Menuju Meja Pelayanan</span>
                  </button>

                  <button
                    type="button"
                    onClick={playCallChime}
                    className="w-full py-1.5 px-4 rounded-lg text-xs font-semibold text-slate-500 hover:text-[#102B50] hover:bg-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Putar Ulang Nada Panggilan</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* HEADER RINGKAS + NAVIGASI TAB */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200/80 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-black text-[#102B50] tracking-tight">
            Layanan Pelanggan
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wide ${
              cafeSchedule?.isOpenNow
                ? 'bg-[#20A477]/15 text-[#20A477] animate-cafeq-pulse-ring'
                : 'bg-red-100 text-red-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                cafeSchedule?.isOpenNow ? 'bg-[#20A477] animate-pulse' : 'bg-red-600'
              }`}
            />
            <span>{cafeSchedule?.isOpenNow ? 'BUKA' : 'TUTUP'}</span>
          </span>
        </div>

        {/* Switcher Tab Minimalis */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F7FB] p-1.5 rounded-2xl border border-slate-200/70 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('order')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'order'
                ? 'bg-[#102B50] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102B50]'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>
              {isReadOnlyPreview
                ? `Antrean (${activeTickets.length})`
                : `Pesan (${activeTickets.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-[#20A477] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102B50]'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Riwayat ({completedQueues.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'schedule'
                ? 'bg-[#3186DC] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102B50]'
            }`}
          >
            <CalendarClock className="w-4 h-4" />
            <span>Jadwal & Shift</span>
          </button>
        </div>
      </div>

      {/* BANNER PEMBERITAHUAN JIKA CAFE SEDANG TUTUP */}
      {cafeSchedule && !cafeSchedule.isOpenNow && (
        <div className="px-5 py-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-center gap-3 text-xs sm:text-sm font-semibold">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>
            Cafe Tutup{cafeSchedule.statusNote ? ` — ${cafeSchedule.statusNote}` : ''}
          </span>
        </div>
      )}

      {/* ========================================================================
          TAB 1: PESAN MENU & TUMPUKAN STATUS NOMOR ANTREAN AKTIF
         ======================================================================== */}
      {activeTab === 'order' && (
        <>
          {/* PAPAN STATUS NOMOR ANTREAN BERJALAN */}
          <ScrollReveal>
            <div className="bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[#102B50] flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#3186DC]/15 text-[#3186DC] flex items-center justify-center">
                    <Ticket className="w-4 h-4" />
                  </div>
                  <span>Status Antrean Saat Ini</span>
                </h2>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 text-[#102B50]">
                  Aktif: <strong>{activeTickets.length}</strong>
                </span>
              </div>

              {/* Grid 2 Kolom: Sedang Dilayani & Antrean Menunggu */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Sedang Dilayani */}
                <div className="lg:col-span-4 rounded-2xl border-2 border-[#20A477] bg-gradient-to-br from-emerald-50/70 to-white p-5 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#20A477] text-white">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                        <span>Sedang Dilayani</span>
                      </span>
                      {servingQueue && (
                        <span className="text-xs font-semibold text-slate-500">
                          {formatTime(servingQueue.called_at)}
                        </span>
                      )}
                    </div>

                    {servingQueue ? (
                      <div className="mt-4 animate-cafeq-pop">
                        <div className="text-4xl sm:text-5xl font-black text-[#102B50] tracking-tight">
                          {servingQueue.queue_number}
                        </div>
                        <div className="text-base font-extrabold text-[#20A477] mt-1">
                          {servingQueue.customer_name}
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5">
                          {formatOrderSummary(servingQueue.items)}
                        </p>
                      </div>
                    ) : (
                      <div className="my-6 text-center text-xs sm:text-sm text-slate-400">
                        Belum ada nomor dipanggil
                      </div>
                    )}
                  </div>

                  {servingQueue && (
                    <div className="mt-4 pt-3 border-t border-[#20A477]/20 flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-semibold">
                        {formatRupiah(servingQueue.total_price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectTicketId(servingQueue.id)}
                        className="font-bold text-[#102B50] hover:underline cursor-pointer"
                      >
                        Detail →
                      </button>
                    </div>
                  )}
                </div>

                {/* Daftar Antrean Menunggu */}
                <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#102B50] flex items-center gap-1.5">
                        <ListOrdered className="w-4 h-4 text-[#3186DC]" />
                        <span>Antrean Menunggu ({waitingQueues.length})</span>
                      </span>
                      <span className="text-[11px] text-slate-400">
                        ±{AVERAGE_SERVICE_MINUTES} mnt / orang
                      </span>
                    </div>

                    {waitingQueues.length === 0 ? (
                      <div className="py-8 text-center bg-white rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                        Antrean masih kosong. Jadilah yang pertama memesan!
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                        {waitingQueues.map((item, idx) => {
                          const aheadCount = idx + (servingQueue ? 1 : 0);
                          const waitMins = aheadCount * AVERAGE_SERVICE_MINUTES;
                          const isSelected = monitoredTicket?.id === item.id;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectTicketId(item.id)}
                              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#102B50] text-white border-[#102B50]'
                                  : 'bg-white text-slate-800 border-slate-200 hover:border-[#3186DC]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-sm font-black px-2 py-0.5 rounded ${
                                      isSelected
                                        ? 'bg-[#3186DC] text-white'
                                        : 'bg-blue-50 text-[#102B50]'
                                    }`}
                                  >
                                    {item.queue_number}
                                  </span>
                                  <span className="font-bold text-sm truncate">
                                    {item.customer_name}
                                  </span>
                                </div>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    isSelected ? 'text-blue-200' : 'text-[#3186DC]'
                                  }`}
                                >
                                  ±{waitMins} mnt
                                </span>
                              </div>

                              <p
                                className={`text-xs mt-1.5 line-clamp-1 ${
                                  isSelected ? 'text-slate-200' : 'text-slate-500'
                                }`}
                              >
                                {formatOrderSummary(item.items)}
                              </p>

                              <div
                                className={`mt-2 pt-1.5 border-t flex items-center justify-between text-[11px] ${
                                  isSelected
                                    ? 'border-white/15 text-blue-100'
                                    : 'border-slate-100 text-slate-500'
                                }`}
                              >
                                <span>Urutan #{idx + 1}</span>
                                <span className="font-bold">
                                  {formatRupiah(item.total_price)}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Kartu Detail Tiket Dipantau */}
              {monitoredTicket && (
                <div className="border-2 border-[#102B50] rounded-2xl p-5 bg-[#F8FAFC] animate-cafeq-enter">
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                    <span className="text-sm font-bold text-[#102B50]">
                      Tiket {monitoredTicket.queue_number} — {monitoredTicket.customer_name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTicketId(null)}
                      className="text-xs font-semibold text-slate-500 hover:text-[#102B50] cursor-pointer"
                    >
                      Tutup ×
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                    <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 text-center">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Nomor Anda
                      </span>
                      <div className="text-4xl sm:text-5xl font-black text-[#102B50] my-1.5">
                        {monitoredTicket.queue_number}
                      </div>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          monitoredTicket.status === 'Serving'
                            ? 'bg-[#20A477]/15 text-[#20A477]'
                            : monitoredTicket.status === 'Completed'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-[#3186DC]/15 text-[#3186DC]'
                        }`}
                      >
                        {monitoredTicket.status === 'Serving'
                          ? 'Sedang Dilayani'
                          : monitoredTicket.status === 'Completed'
                          ? 'Selesai'
                          : `Menunggu (${peopleAhead} di depan • ±${estimatedMinutes} mnt)`}
                      </span>
                    </div>

                    <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {(monitoredTicket.items || []).map((item) => (
                          <span
                            key={item.id}
                            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700"
                          >
                            <strong>{item.qty}x</strong> {item.name}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-slate-400 block">Total</span>
                          <strong className="text-sm text-[#102B50]">
                            {formatRupiah(monitoredTicket.total_price)}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Dibayar</span>
                          <strong className="text-sm text-[#102B50]">
                            {formatRupiah(
                              monitoredTicket.cash_paid ?? monitoredTicket.total_price
                            )}
                          </strong>
                        </div>
                        <div>
                          {(monitoredTicket.kasbon_amount || 0) > 0 &&
                          !monitoredTicket.kasbon_settled ? (
                            <>
                              <span className="text-amber-700 font-semibold block">
                                Kasbon
                              </span>
                              <strong className="text-sm text-amber-700">
                                {formatRupiah(monitoredTicket.kasbon_amount)}
                              </strong>
                            </>
                          ) : (
                            <>
                              <span className="text-slate-400 block">Kembalian</span>
                              <strong className="text-sm text-[#20A477]">
                                {formatRupiah(monitoredTicket.change_amount || 0)}
                              </strong>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollReveal>

          {/* FORM PEMESANAN: HANYA TAMPIL UNTUK PELANGGAN (DISEMBUNYIKAN PADA MODE LIHAT PETUGAS) */}
          {!isReadOnlyPreview && (
            <ScrollReveal delay={80}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Kolom Kiri (7 kolom): Katalog Daftar Menu */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <h2 className="text-lg font-bold text-[#102B50] flex items-center gap-2">
                      <Utensils className="w-5 h-5 text-[#3186DC]" />
                      <span>Pilih Menu</span>
                    </h2>

                    {/* Filter Kategori */}
                    <div className="flex flex-wrap gap-1.5">
                      {MENU_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            selectedCategory === cat
                              ? 'bg-[#102B50] text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Grid Menu */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {filteredMenu.map((menu) => {
                      const qty = cart[menu.id] || 0;
                      return (
                        <div
                          key={menu.id}
                          className={`cafeq-card-lift p-4 rounded-2xl border flex flex-col justify-between ${
                            qty > 0
                              ? 'border-[#3186DC] bg-gradient-to-br from-blue-50/50 to-white shadow-sm'
                              : 'border-slate-200/90 bg-white hover:border-[#3186DC]/50'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                {menu.category}
                              </span>
                              <span className="text-sm font-black text-[#102B50]">
                                {formatRupiah(menu.price)}
                              </span>
                            </div>
                            <h3 className="font-extrabold text-[#102B50] text-sm sm:text-base mt-2.5">
                              {menu.name}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                              {menu.desc}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => handleUpdateQty(menu.id, 1)}
                                className="cafeq-btn-sheen w-full py-2.5 px-3 rounded-xl bg-[#3186DC] hover:bg-[#256eb8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Tambah ke Pesanan</span>
                              </button>
                            ) : (
                              <div className="w-full flex items-center justify-between bg-white border-2 border-[#3186DC] rounded-xl p-1 shadow-xs animate-cafeq-pop">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(menu.id, -1)}
                                  aria-label={`Kurangi ${menu.name}`}
                                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#102B50] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="text-sm font-black text-[#102B50]">
                                  {qty}x
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQty(menu.id, 1)}
                                  aria-label={`Tambah ${menu.name}`}
                                  className="w-8 h-8 rounded-lg bg-[#3186DC] hover:bg-[#256eb8] text-white flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Kolom Kanan (5 kolom): Form Nama Siswa, Keranjang & Pembayaran */}
                <div className="lg:col-span-5 bg-white border-2 border-[#102B50] rounded-2xl p-5 sm:p-6 sticky top-20">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-[#102B50] flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-[#3186DC]" />
                      <span>Pesanan Anda</span>
                    </h2>
                    {cartItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCart({});
                          setCashPaidInput('');
                        }}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSubmitOrder} className="space-y-4">
                    <div>
                      {/* Input Nama Siswa / Pelanggan + Autocomplete Inisial */}
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="student-name-input"
                          type="text"
                          required
                          autoComplete="off"
                          value={customerName}
                          onFocus={() => setIsNameDropdownOpen(true)}
                          onBlur={() => {
                            setTimeout(() => setIsNameDropdownOpen(false), 160);
                          }}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            setIsNameDropdownOpen(true);
                          }}
                          placeholder="Ketik inisial (A, T, B, O) atau nama..."
                          className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none ${
                            matchingUnpaidKasbons.length > 0
                              ? 'border-amber-500 bg-amber-50/40 focus:border-amber-600'
                              : 'border-slate-300 focus:border-[#3186DC]'
                          }`}
                        />
                      </div>

                      {/* Chip Filter Cepat Inisial A, T, B, O */}
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="text-[11px] text-slate-400">Inisial:</span>
                        {['A', 'T', 'B', 'O'].map((initial) => (
                          <button
                            key={initial}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setCustomerName(initial);
                              setIsNameDropdownOpen(true);
                            }}
                            className={`w-6 h-6 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
                              customerName.trim().toUpperCase().startsWith(initial)
                                ? 'bg-[#102B50] text-white border-[#102B50]'
                                : 'bg-slate-50 text-[#102B50] border-slate-200 hover:border-[#3186DC]'
                            }`}
                          >
                            {initial}
                          </button>
                        ))}
                        {customerName && (
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setCustomerName('');
                              setIsNameDropdownOpen(true);
                            }}
                            className="ml-auto text-[11px] font-semibold text-slate-500 hover:text-[#102B50] cursor-pointer"
                          >
                            Semua
                          </button>
                        )}
                      </div>

                      {/* Dropdown List Nama Siswa */}
                      {isNameDropdownOpen && (
                        <div className="mt-1.5 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden z-20">
                          {filteredStudentNames.length === 0 ? (
                            <div className="px-3.5 py-2.5 text-xs text-slate-500">
                              Pesan sebagai <strong>"{customerName.trim()}"</strong>
                            </div>
                          ) : (
                            <ul className="max-h-40 overflow-y-auto divide-y divide-slate-100">
                              {filteredStudentNames.map((name) => {
                                const hasDebt = unpaidKasbonList.some(
                                  (kb) =>
                                    kb.customer_name.trim().toLowerCase() ===
                                    name.toLowerCase()
                                );
                                return (
                                  <li key={name}>
                                    <button
                                      type="button"
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        setCustomerName(name);
                                        setIsNameDropdownOpen(false);
                                      }}
                                      className="w-full px-3.5 py-2 text-left text-xs sm:text-sm hover:bg-blue-50 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                                    >
                                      <span className="font-semibold text-[#102B50]">
                                        {name}
                                      </span>
                                      {hasDebt && (
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                                          Kasbon
                                        </span>
                                      )}
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      )}

                      {/* Peringatan Kasbon Aktif */}
                      {matchingUnpaidKasbons.length > 0 && (
                        <div
                          role="alert"
                          className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-400 text-amber-950 space-y-2"
                        >
                          <div className="flex items-start gap-2 text-xs">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <span>
                              <strong>{customerName.trim()}</strong> masih punya kasbon{' '}
                              <strong className="text-red-700">
                                {formatRupiah(totalMatchingKasbon)}
                              </strong>
                              . Segera lunasi ya!
                            </span>
                          </div>

                          {matchingUnpaidKasbons.map((kb) => (
                            <div
                              key={kb.id}
                              className="flex items-center justify-between gap-2 text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-amber-200"
                            >
                              <span>
                                {kb.queue_number} •{' '}
                                <strong className="text-red-700">
                                  {formatRupiah(kb.kasbon_amount)}
                                </strong>
                              </span>
                              <span className="text-[10px] font-bold text-amber-800">
                                Bayar ke Petugas
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Ringkasan Item Dipilih */}
                    {cartItems.length > 0 && (
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                        {cartItems.map((item) => (
                          <div
                            key={item.id}
                            className="px-3 py-2 flex items-center justify-between text-xs bg-white"
                          >
                            <span>
                              <strong>{item.qty}x</strong> {item.name}
                            </span>
                            <span className="font-bold text-[#102B50]">
                              {formatRupiah(item.subtotal)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Metode Pembayaran & Nominal Uang */}
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between text-base font-extrabold text-[#102B50]">
                        <span>Total ({totalQty} item)</span>
                        <span className="text-[#20A477]">{formatRupiah(totalPrice)}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('Tunai')}
                          className={`py-2 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                            paymentMethod === 'Tunai'
                              ? 'bg-[#102B50] text-white border-[#102B50]'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          <Banknote className="w-4 h-4" />
                          <span>Tunai</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('QRIS')}
                          className={`py-2 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                            paymentMethod === 'QRIS'
                              ? 'bg-[#102B50] text-white border-[#102B50]'
                              : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          <QrCode className="w-4 h-4" />
                          <span>QRIS</span>
                        </button>
                      </div>

                      {paymentMethod === 'Tunai' && (
                        <div className="space-y-2 pt-1">
                          <input
                            id="cash-paid-input"
                            type="number"
                            min={0}
                            step={500}
                            value={cashPaidInput}
                            onChange={(e) => setCashPaidInput(e.target.value)}
                            placeholder="Nominal uang dibayar (Rp)"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-[#102B50] focus:outline-none focus:border-[#3186DC]"
                          />

                          {totalPrice > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => setCashPaidInput('0')}
                                className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-300 hover:bg-amber-100 text-[11px] font-bold text-amber-900 cursor-pointer"
                              >
                                Kasbon (Rp 0)
                              </button>
                              <button
                                type="button"
                                onClick={() => setCashPaidInput(String(totalPrice))}
                                className="px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:border-[#3186DC] text-[11px] font-semibold text-[#102B50] cursor-pointer"
                              >
                                Pas ({formatRupiah(totalPrice)})
                              </button>
                              {[10000, 20000, 50000]
                                .filter((nom) => nom >= totalPrice)
                                .map((nom) => (
                                  <button
                                    key={nom}
                                    type="button"
                                    onClick={() => setCashPaidInput(String(nom))}
                                    className="px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:border-[#3186DC] text-[11px] font-semibold text-[#102B50] cursor-pointer"
                                  >
                                    {formatRupiah(nom)}
                                  </button>
                                ))}
                            </div>
                          )}

                          {totalPrice > 0 && kasbonAmount > 0 && (
                            <div className="p-2 rounded-lg bg-amber-50 border border-amber-300 flex items-center justify-between text-xs">
                              <span className="font-bold text-amber-900">
                                Masuk Kasbon:
                              </span>
                              <span className="font-extrabold text-red-700">
                                {formatRupiah(kasbonAmount)}
                              </span>
                            </div>
                          )}

                          {totalPrice > 0 && kasbonAmount === 0 && (
                            <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between text-xs">
                              <span className="text-slate-500">Kembalian:</span>
                              <span className="text-sm font-extrabold text-[#20A477]">
                                {formatRupiah(changeAmount)}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Tombol Submit */}
                    <button
                      type="submit"
                      disabled={!customerName.trim() || !isPaymentValid}
                      className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 ${
                        customerName.trim() && isPaymentValid
                          ? kasbonAmount > 0
                            ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
                            : 'bg-[#3186DC] hover:bg-[#256eb8] text-white cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Ticket className="w-5 h-5" />
                      <span>
                        {kasbonAmount > 0
                          ? `Pesan Kasbon (${formatRupiah(kasbonAmount)})`
                          : 'Pesan & Ambil Antrean'}
                      </span>
                    </button>
                  </form>
                </div>
              </div>
            </ScrollReveal>
          )}
        </>
      )}

      {/* ========================================================================
          TAB 2: STATUS RIWAYAT PESANAN SELESAI
         ======================================================================== */}
      {activeTab === 'history' && (
        <ScrollReveal>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-[#102B50] flex items-center gap-2">
                <History className="w-5 h-5 text-[#20A477]" />
                <span>Riwayat Pesanan Selesai</span>
              </h2>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Cari nama / nomor..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#3186DC]"
                />
              </div>
            </div>

            {filteredCompletedOrders.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl text-sm text-slate-400">
                Belum ada riwayat pesanan selesai.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCompletedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 sm:p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-[#102B50] text-white text-xs font-extrabold">
                            {order.queue_number}
                          </span>
                          <div>
                            <div className="font-bold text-[#102B50] text-sm sm:text-base">
                              {order.customer_name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Selesai {formatTime(order.completed_at)}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                            order.verified_by_staff
                              ? 'bg-[#20A477]/15 text-[#20A477]'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {order.verified_by_staff ? 'Terverifikasi' : 'Selesai'}
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-200 space-y-1 text-xs text-slate-700">
                        {(order.items || []).map((item) => (
                          <div key={item.id} className="flex justify-between">
                            <span>
                              <strong>{item.qty}x</strong> {item.name}
                            </span>
                            <span className="font-medium">
                              {formatRupiah(item.price * item.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-500">Total: </span>
                        <strong className="text-[#102B50]">
                          {formatRupiah(order.total_price)}
                        </strong>
                      </div>
                      {(order.kasbon_amount || 0) > 0 && !order.kasbon_settled ? (
                        <div className="font-bold text-amber-700">
                          Kasbon: {formatRupiah(order.kasbon_amount)}
                        </div>
                      ) : (
                        <div className="font-bold text-[#20A477]">
                          {(order.kasbon_amount || 0) > 0
                            ? 'Kasbon Lunas'
                            : `Kembali: ${formatRupiah(order.change_amount || 0)}`}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>
      )}

      {/* ========================================================================
          TAB 3: JADWAL BUKA CAFE & SHIFT PEGAWAI (SINKRON REAL-TIME DARI PETUGAS)
         ======================================================================== */}
      {activeTab === 'schedule' && cafeSchedule && (
        <CustomerScheduleAndShiftSection
          cafeSchedule={cafeSchedule}
          employees={employees}
          employeeShifts={employeeShifts}
          employeeDayOffs={employeeDayOffs}
          getWeekMondayKey={getWeekMondayKey}
          formatWeekRangeFromMonday={formatWeekRangeFromMonday}
        />
      )}

      {/* BAGIAN PALING BAWAH HALAMAN PELANGGAN: DAFTAR CATATAN KASBON SISWA */}
      <ScrollReveal delay={100}>
        <KasbonLedgerSection
          kasbonRecords={kasbonRecords}
          onSettleKasbon={onSettleKasbon}
          viewerRole="customer"
        />
      </ScrollReveal>

      {/* BAGIAN DI BAWAH KASBON: PEMBUATAN & DAFTAR STRUK DIGITAL */}
      <ScrollReveal delay={140}>
        <ReceiptLedgerSection
          queues={queues}
          receipts={receipts}
          onGenerateReceipt={onGenerateReceipt}
          onOpenReceiptModal={onOpenReceiptModal}
          viewerRole="customer"
        />
      </ScrollReveal>
    </div>
  );
}

/* ============================================================================
   HALAMAN TAB PELANGGAN: JADWAL BUKA CAFE & JADWAL SHIFT PEGAWAI (CLEAN BENTO)
   ============================================================================ */
function CustomerScheduleAndShiftSection({
  cafeSchedule,
  employees,
  employeeShifts,
  employeeDayOffs,
  getWeekMondayKey,
  formatWeekRangeFromMonday,
}) {
  const todayISO = '2026-12-14';
  const currentWeekKey = getWeekMondayKey(todayISO);

  const formatShortDayAndDate = (dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <ScrollReveal>
      <div className="space-y-6">
        {/* KARTU STATUS BUKA/TUTUP CAFE + JADWAL MINGGUAN */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-[#102B50]">Jadwal Buka Cafe</h2>
              {cafeSchedule.statusNote && (
                <p className="text-xs text-slate-500 mt-0.5">{cafeSchedule.statusNote}</p>
              )}
            </div>

            <span
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold self-start sm:self-center ${
                cafeSchedule.isOpenNow
                  ? 'bg-[#20A477]/15 text-[#20A477]'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {cafeSchedule.isOpenNow ? '● BUKA SEKARANG' : '● SEDANG TUTUP'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {(cafeSchedule.days || []).map((dayItem) => {
              const isToday = dayItem.dayKey === 'Senin';
              return (
                <div
                  key={dayItem.dayKey}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${
                    dayItem.isOpen
                      ? 'bg-[#F8FAFC] border-slate-200/90'
                      : 'bg-red-50/40 border-red-200/80'
                  } ${isToday ? 'ring-2 ring-[#3186DC] bg-white' : ''}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-extrabold text-xs text-[#102B50]">
                      {dayItem.dayKey}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        dayItem.isOpen ? 'bg-[#20A477]' : 'bg-red-500'
                      }`}
                    />
                  </div>

                  <div>
                    <div className="text-xs font-black text-[#102B50]">
                      {dayItem.isOpen
                        ? `${dayItem.openTime}–${dayItem.closeTime}`
                        : 'Tutup'}
                    </div>
                    {dayItem.note && (
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                        {dayItem.note}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* KARTU JADWAL SHIFT PEGAWAI */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-black text-[#102B50]">Shift Pegawai</h2>
            <span className="text-xs font-semibold text-slate-500">
              {formatWeekRangeFromMonday(currentWeekKey)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(employees || []).map((emp) => {
              const currentShift = employeeShifts?.[emp.id] || emp.shift;
              const allOffs = employeeDayOffs?.[emp.id] || [];
              const thisWeekOffs = allOffs
                .filter((d) => getWeekMondayKey(d) === currentWeekKey)
                .sort();
              const isTodayOff = allOffs.includes(todayISO);

              return (
                <div
                  key={emp.id}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-[#F8FAFC] flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#102B50] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                        {emp.shortName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-[#102B50] text-sm">
                          {emp.name}
                        </h3>
                        <p className="text-[11px] text-slate-500">{emp.position}</p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        isTodayOff
                          ? 'bg-red-100 text-red-700'
                          : 'bg-[#20A477]/15 text-[#20A477]'
                      }`}
                    >
                      {isTodayOff ? 'Libur' : 'Aktif'}
                    </span>
                  </div>

                  <div className="px-3 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-bold text-[#102B50]">
                    {currentShift}
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Libur:</span>
                    {thisWeekOffs.length === 0 ? (
                      <span className="font-bold text-[#20A477]">Masuk Penuh</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {thisWeekOffs.map((offDate) => (
                          <span
                            key={offDate}
                            className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[10px]"
                          >
                            {formatShortDayAndDate(offDate)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

/* ============================================================================
   HALAMAN KHUSUS DASHBOARD PETUGAS (MAS ANGGA) — CLEAN DRIBBBLE BENTO + DATA LIST
   ============================================================================ */
function StaffDashboardPage({
  user,
  queues,
  servingQueue,
  waitingQueues,
  completedQueues,
  onCallNext,
  onRecallCurrent,
  onCompleteCurrent,
  onToggleVerifyOrder,
  onSettleKasbon,
  receipts,
  onGenerateReceipt,
  onOpenReceiptModal,
  capitalExpenses,
  onAddCapitalExpense,
  onDeleteCapitalExpense,
  employees,
  employeeShifts,
  onUpdateEmployeeShift,
  staffAttendance,
  onSubmitAttendance,
  onDeleteAttendance,
  employeeDayOffs,
  employeePenalties,
  onToggleEmployeeDayOff,
  onClearEmployeePenalty,
  getWeekMondayKey,
  formatWeekRangeFromMonday,
  cafeSchedule,
  onUpdateCafeSchedule,
}) {
  const [staffSubPage, setStaffSubPage] = useState('orders');
  const [auditSearch, setAuditSearch] = useState('');

  const kasbonRecords = useMemo(
    () =>
      queues
        .filter((q) => (q.kasbon_amount || 0) > 0)
        .sort((a, b) => {
          if (Boolean(a.kasbon_settled) !== Boolean(b.kasbon_settled)) {
            return a.kasbon_settled ? 1 : -1;
          }
          return new Date(b.created_at) - new Date(a.created_at);
        }),
    [queues]
  );

  const filteredCompletedForAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return completedQueues;
    return completedQueues.filter(
      (item) =>
        item.customer_name.toLowerCase().includes(q) ||
        item.queue_number.toLowerCase().includes(q)
    );
  }, [completedQueues, auditSearch]);

  return (
    <div className="space-y-6 animate-cafeq-enter">
      {/* Header Clean & Navigasi 4 Tab Minimalis */}
      <div className="bg-white/95 backdrop-blur-xs border border-slate-200/80 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#102B50] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#20A477]" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Petugas • Mas {user.name}
            </span>
            <h1 className="text-lg sm:text-xl font-black text-[#102B50] tracking-tight">
              {staffSubPage === 'orders'
                ? 'Pesanan Pelanggan'
                : staffSubPage === 'analytics'
                ? 'Analisa Keuangan'
                : staffSubPage === 'attendance'
                ? 'Data & Absensi Pegawai'
                : 'Jadwal Cafe Buka'}
            </h1>
          </div>
        </div>

        {/* Switcher 4 Halaman */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F7FB] p-1.5 rounded-2xl border border-slate-200/70 shrink-0">
          <button
            type="button"
            onClick={() => setStaffSubPage('orders')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              staffSubPage === 'orders'
                ? 'bg-[#102B50] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102B50]'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Pesanan</span>
          </button>

          <button
            type="button"
            onClick={() => setStaffSubPage('analytics')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              staffSubPage === 'analytics'
                ? 'bg-[#20A477] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102B50]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analisa</span>
          </button>

          <button
            type="button"
            onClick={() => setStaffSubPage('attendance')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              staffSubPage === 'attendance'
                ? 'bg-[#3186DC] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102B50]'
            }`}
          >
            <UserCog className="w-3.5 h-3.5" />
            <span>Pegawai</span>
          </button>

          <button
            type="button"
            onClick={() => setStaffSubPage('cafe-schedule')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              staffSubPage === 'cafe-schedule'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-[#102B50]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Jadwal Buka</span>
          </button>
        </div>
      </div>

      {/* ========================================================================
          HALAMAN 1 DASHBOARD PETUGAS: DATA LIST PESANAN PELANGGAN
         ======================================================================== */}
      {staffSubPage === 'orders' && (
        <>
          {/* Bento Bar Statistik Ringkas */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Total Antrean
              </span>
              <div className="text-2xl sm:text-3xl font-black text-[#102B50] mt-1">
                {queues.length}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Dilayani
              </span>
              <div className="text-2xl sm:text-3xl font-black text-[#3186DC] mt-1">
                {servingQueue ? servingQueue.queue_number : '—'}
              </div>
              {servingQueue?.customer_name && (
                <span className="text-xs font-semibold text-slate-500 block mt-0.5 truncate">
                  {servingQueue.customer_name}
                </span>
              )}
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Menunggu
              </span>
              <div className="text-2xl sm:text-3xl font-black text-amber-600 mt-1">
                {waitingQueues.length}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Selesai
              </span>
              <div className="text-2xl sm:text-3xl font-black text-[#20A477] mt-1">
                {completedQueues.length}
              </div>
            </div>
          </div>

          {/* Kartu Kontrol Pelayanan Aktif */}
          <div className="bg-white border-2 border-[#102B50] rounded-3xl p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-[#102B50] text-white flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9px] uppercase tracking-wider text-blue-200">
                    Aktif
                  </span>
                  <span className="text-base font-black leading-tight">
                    {servingQueue ? servingQueue.queue_number : '—'}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-base sm:text-lg font-extrabold text-[#102B50]">
                    {servingQueue
                      ? `${servingQueue.queue_number} — ${servingQueue.customer_name}`
                      : 'Siap Memanggil Antrean'}
                  </h2>

                  {servingQueue ? (
                    <div className="mt-2 space-y-2">
                      <p className="text-xs sm:text-sm text-slate-600">
                        {formatOrderSummary(servingQueue.items)}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="font-bold text-[#102B50]">
                          Total: {formatRupiah(servingQueue.total_price)}
                        </span>
                        <span className="text-slate-500">
                          Bayar ({servingQueue.payment_method || 'Tunai'}):{' '}
                          {formatRupiah(
                            servingQueue.cash_paid ?? servingQueue.total_price
                          )}
                        </span>
                        {(servingQueue.kasbon_amount || 0) > 0 &&
                        !servingQueue.kasbon_settled ? (
                          <span className="font-bold text-red-700 bg-amber-100 px-2 py-0.5 rounded-md">
                            Kasbon {formatRupiah(servingQueue.kasbon_amount)}
                          </span>
                        ) : (
                          <span className="font-bold text-[#20A477]">
                            Kembali {formatRupiah(servingQueue.change_amount || 0)}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 mt-0.5">
                      {waitingQueues.length > 0
                        ? `Berikutnya: ${waitingQueues[0].queue_number} (${waitingQueues[0].customer_name})`
                        : 'Antrean kosong'}
                    </p>
                  )}
                </div>
              </div>

              {/* Tombol Aksi */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onCallNext}
                  disabled={waitingQueues.length === 0}
                  className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors ${
                    waitingQueues.length > 0
                      ? 'bg-[#3186DC] hover:bg-[#256eb8] text-white cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <BellRing className="w-4 h-4" />
                  <span>
                    Panggil
                    {waitingQueues.length > 0
                      ? ` (${waitingQueues[0].queue_number})`
                      : ''}
                  </span>
                </button>

                {servingQueue && (
                  <button
                    type="button"
                    onClick={onRecallCurrent}
                    className="px-3.5 py-3 rounded-xl font-bold text-xs sm:text-sm border border-[#3186DC] text-[#3186DC] hover:bg-blue-50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>Ulang</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onCompleteCurrent}
                  disabled={!servingQueue}
                  className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors ${
                    servingQueue
                      ? 'bg-[#20A477] hover:bg-[#198a63] text-white cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesai</span>
                </button>
              </div>
            </div>
          </div>

          {/* DATA LIST 1: ANTREAN MENUNGGU */}
          <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-[#3186DC]" />
                <h3 className="font-extrabold text-[#102B50] text-sm sm:text-base">
                  Antrean Menunggu
                </h3>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3186DC]">
                {waitingQueues.length}
              </span>
            </div>

            {waitingQueues.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Belum ada antrean menunggu.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {waitingQueues.map((item, idx) => (
                  <li
                    key={item.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-[#102B50] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-[#102B50] text-sm">
                            {item.queue_number}
                          </span>
                          <span className="font-bold text-slate-800 text-sm">
                            {item.customer_name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {formatOrderSummary(item.items)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 text-xs shrink-0">
                      <div className="text-right">
                        <div className="font-extrabold text-[#102B50]">
                          {formatRupiah(item.total_price)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.payment_method || 'Tunai'} • Kembali{' '}
                          {formatRupiah(item.change_amount || 0)}
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          idx === 0
                            ? 'bg-blue-100 text-[#3186DC]'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {idx === 0 ? 'Berikutnya' : 'Menunggu'}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* DATA LIST 2: RIWAYAT PELAYANAN SELESAI */}
          <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#20A477]" />
                <h3 className="font-extrabold text-[#102B50] text-sm sm:text-base">
                  Riwayat Selesai ({completedQueues.length})
                </h3>
              </div>

              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Cari nama / nomor..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#3186DC]"
                />
              </div>
            </div>

            {filteredCompletedForAudit.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Belum ada riwayat pesanan selesai.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filteredCompletedForAudit.map((item) => {
                  const isVerified = Boolean(item.verified_by_staff);
                  return (
                    <li
                      key={item.id}
                      className={`p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${
                        isVerified ? 'bg-emerald-50/20' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="px-2.5 py-1 rounded-lg bg-[#102B50] text-white text-xs font-extrabold shrink-0">
                          {item.queue_number}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-[#102B50] text-sm">
                              {item.customer_name}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              • {formatTime(item.completed_at)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {formatOrderSummary(item.items)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 text-xs shrink-0">
                        <div>
                          <span className="text-slate-400 block text-[11px]">Total</span>
                          <strong className="text-[#102B50]">
                            {formatRupiah(item.total_price)}
                          </strong>
                        </div>

                        <div>
                          <span className="text-slate-400 block text-[11px]">
                            Status Bayar
                          </span>
                          {(item.kasbon_amount || 0) > 0 && !item.kasbon_settled ? (
                            <strong className="text-amber-700">
                              Kasbon {formatRupiah(item.kasbon_amount)}
                            </strong>
                          ) : (
                            <strong className="text-[#20A477]">
                              {(item.kasbon_amount || 0) > 0
                                ? 'Lunas'
                                : `Kembali ${formatRupiah(item.change_amount || 0)}`}
                            </strong>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleVerifyOrder(item.id)}
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                            isVerified
                              ? 'bg-[#20A477] text-white border-[#20A477]'
                              : 'bg-white text-[#102B50] border-slate-200 hover:border-[#20A477]'
                          }`}
                        >
                          {isVerified ? (
                            <>
                              <CheckSquare className="w-3.5 h-3.5" />
                              <span>Sesuai</span>
                            </>
                          ) : (
                            <>
                              <Square className="w-3.5 h-3.5 text-slate-400" />
                              <span>Verifikasi</span>
                            </>
                          )}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* DATA LIST 3: CATATAN & PELUNASAN KASBON */}
          <KasbonLedgerSection
            kasbonRecords={kasbonRecords}
            onSettleKasbon={onSettleKasbon}
            viewerRole="staff"
          />

          {/* DATA LIST 4: DAFTAR STRUK DIGITAL */}
          <ReceiptLedgerSection
            queues={queues}
            receipts={receipts}
            onGenerateReceipt={onGenerateReceipt}
            onOpenReceiptModal={onOpenReceiptModal}
            viewerRole="staff"
          />
        </>
      )}

      {/* ========================================================================
          HALAMAN 2 DASHBOARD PETUGAS: ANALISA PENDAPATAN, MODAL & KEUNTUNGAN CAFFE
         ======================================================================== */}
      {staffSubPage === 'analytics' && (
        <StaffCaffeAnalyticsPage
          queues={queues}
          capitalExpenses={capitalExpenses}
          onAddCapitalExpense={onAddCapitalExpense}
          onDeleteCapitalExpense={onDeleteCapitalExpense}
        />
      )}

      {/* ========================================================================
          HALAMAN 3 DASHBOARD PETUGAS: DATA & ABSENSI PEGAWAI
         ======================================================================== */}
      {staffSubPage === 'attendance' && (
        <StaffAttendancePage
          employees={employees}
          employeeShifts={employeeShifts}
          onUpdateEmployeeShift={onUpdateEmployeeShift}
          staffAttendance={staffAttendance}
          onSubmitAttendance={onSubmitAttendance}
          onDeleteAttendance={onDeleteAttendance}
          employeeDayOffs={employeeDayOffs}
          employeePenalties={employeePenalties}
          onToggleEmployeeDayOff={onToggleEmployeeDayOff}
          onClearEmployeePenalty={onClearEmployeePenalty}
          getWeekMondayKey={getWeekMondayKey}
          formatWeekRangeFromMonday={formatWeekRangeFromMonday}
        />
      )}

      {/* ========================================================================
          HALAMAN 4 DASHBOARD PETUGAS: PENGATURAN JADWAL CAFE BUKA
         ======================================================================== */}
      {staffSubPage === 'cafe-schedule' && (
        <StaffCafeScheduleManagerPage
          cafeSchedule={cafeSchedule}
          onUpdateCafeSchedule={onUpdateCafeSchedule}
        />
      )}
    </div>
  );
}

/* ============================================================================
   HALAMAN 4 DASHBOARD PETUGAS: JADWAL CAFE BUKA (BISA DIUBAH SENDIRI OLEH PEGAWAI)
   ============================================================================ */
function StaffCafeScheduleManagerPage({ cafeSchedule, onUpdateCafeSchedule }) {
  const [draftSchedule, setDraftSchedule] = useState(cafeSchedule);

  useEffect(() => {
    setDraftSchedule(cafeSchedule);
  }, [cafeSchedule]);

  // Toggle cepat status BUKA / TUTUP saat ini (langsung tersimpan & tampil di halaman Pelanggan)
  const handleQuickToggleOpenNow = (nextOpenState) => {
    const updated = {
      ...draftSchedule,
      isOpenNow: nextOpenState,
    };
    setDraftSchedule(updated);
    onUpdateCafeSchedule(
      updated,
      nextOpenState
        ? 'Status IDN Cafetaria diubah menjadi BUKA dan langsung tampil di halaman Pelanggan!'
        : 'Status IDN Cafetaria diubah menjadi TUTUP dan langsung tampil di halaman Pelanggan.'
    );
  };

  // Ubah pengaturan per hari (Buka/Tutup, jam buka, jam tutup, keterangan)
  const handleDayFieldChange = (dayIndex, field, value) => {
    setDraftSchedule((prev) => ({
      ...prev,
      days: prev.days.map((d, idx) =>
        idx === dayIndex ? { ...d, [field]: value } : d
      ),
    }));
  };

  const handleSaveAllSchedule = (e) => {
    e.preventDefault();
    onUpdateCafeSchedule(
      draftSchedule,
      'Jadwal buka IDN Cafetaria berhasil diperbarui & otomatis tampil di halaman Pelanggan!'
    );
  };

  return (
    <div className="space-y-6 animate-cafeq-enter">
      {/* KARTU KONTROL CEPAT STATUS BUKA / TUTUP CAFE SAAT INI */}
      <div className="bg-white border-2 border-[#102B50] rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3186DC] text-[11px] font-bold uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5" />
              <span>Status Operasional Real-Time</span>
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                draftSchedule.isOpenNow
                  ? 'bg-[#20A477] text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              {draftSchedule.isOpenNow ? 'SAAT INI BUKA' : 'SAAT INI TUTUP'}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#102B50]">
            Kontrol Status Buka / Tutup IDN Cafetaria
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Perubahan status dan jam operasional di halaman ini otomatis tampil dan
            diperbarui pada halaman <strong>Jadwal Buka & Shift</strong> di layar Pelanggan.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleQuickToggleOpenNow(true)}
            className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              draftSchedule.isOpenNow
                ? 'bg-[#20A477] text-white shadow-xs ring-2 ring-[#20A477]/30'
                : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-[#20A477]'
            }`}
          >
            ✓ Buka Cafe
          </button>

          <button
            type="button"
            onClick={() => handleQuickToggleOpenNow(false)}
            className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              !draftSchedule.isOpenNow
                ? 'bg-red-600 text-white shadow-xs ring-2 ring-red-600/30'
                : 'bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600'
            }`}
          >
            ✕ Tutup Cafe
          </button>
        </div>
      </div>

      {/* FORM PENGATURAN JADWAL OPERASIONAL SENIN – MINGGU */}
      <form
        onSubmit={handleSaveAllSchedule}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#102B50]">
              Jadwal Buka Mingguan (Senin – Minggu)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pegawai dapat mengubah jam buka, jam tutup, maupun meliburkan hari tertentu.
            </p>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#3186DC] hover:bg-[#256eb8] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Simpan & Update ke Pelanggan</span>
          </button>
        </div>

        {/* Pengumuman / Catatan Operasional Singkat */}
        <div>
          <label className="block text-xs font-bold text-[#102B50] mb-1.5">
            Catatan / Info Operasional untuk Pelanggan
          </label>
          <input
            type="text"
            value={draftSchedule.statusNote || ''}
            onChange={(e) =>
              setDraftSchedule((prev) => ({ ...prev, statusNote: e.target.value }))
            }
            placeholder="Misal: Melayani sarapan & makan siang. Istirahat pukul 12.00 - 12.30."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#3186DC]"
          />
        </div>

        {/* Tabel Pengaturan Hari Senin - Minggu */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Hari</th>
                <th className="py-3 px-4 font-bold">Status Hari</th>
                <th className="py-3 px-4 font-bold">Jam Buka</th>
                <th className="py-3 px-4 font-bold">Jam Tutup</th>
                <th className="py-3 px-4 font-bold">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(draftSchedule.days || []).map((dayItem, idx) => (
                <tr
                  key={dayItem.dayKey}
                  className={dayItem.isOpen ? 'bg-white' : 'bg-red-50/25'}
                >
                  <td className="py-3 px-4 font-extrabold text-[#102B50] whitespace-nowrap">
                    {dayItem.dayKey}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        handleDayFieldChange(idx, 'isOpen', !dayItem.isOpen)
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        dayItem.isOpen
                          ? 'bg-[#20A477] text-white'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {dayItem.isOpen ? 'Buka' : 'Tutup'}
                    </button>
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <input
                      type="time"
                      disabled={!dayItem.isOpen}
                      value={dayItem.openTime}
                      onChange={(e) =>
                        handleDayFieldChange(idx, 'openTime', e.target.value)
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-[#102B50] disabled:opacity-40"
                    />
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <input
                      type="time"
                      disabled={!dayItem.isOpen}
                      value={dayItem.closeTime}
                      onChange={(e) =>
                        handleDayFieldChange(idx, 'closeTime', e.target.value)
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-[#102B50] disabled:opacity-40"
                    />
                  </td>

                  <td className="py-3 px-4 min-w-[200px]">
                    <input
                      type="text"
                      value={dayItem.note || ''}
                      onChange={(e) =>
                        handleDayFieldChange(idx, 'note', e.target.value)
                      }
                      placeholder="Keterangan jam operasional..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-700 focus:outline-none focus:border-[#3186DC]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
   HALAMAN 3 DASHBOARD PETUGAS: DATA & ABSENSI PEGAWAI + JADWAL LIBUR & KALENDER
   ============================================================================ */
function StaffAttendancePage({
  employees,
  employeeShifts,
  onUpdateEmployeeShift,
  staffAttendance,
  onSubmitAttendance,
  onDeleteAttendance,
  employeeDayOffs,
  employeePenalties,
  onToggleEmployeeDayOff,
  onClearEmployeePenalty,
  getWeekMondayKey,
  formatWeekRangeFromMonday,
}) {
  const todayISO = '2026-12-14';

  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || 'emp-angga');
  const [attendanceDate, setAttendanceDate] = useState(todayISO);
  const [status, setStatus] = useState('Masuk');
  const [reason, setReason] = useState('');
  const [selectedShift, setSelectedShift] = useState(
    employeeShifts[employees[0]?.id] || employees[0]?.shift || 'Shift Pagi (06:30 – 13:30)'
  );
  const [filterEmpId, setFilterEmpId] = useState('ALL');

  // State Kalender Pengaturan Jadwal Hari Libur Mandiri Pegawai
  const [calendarEmpId, setCalendarEmpId] = useState(employees[0]?.id || 'emp-angga');
  const [calendarYear, setCalendarYear] = useState(2026);
  const [calendarMonth, setCalendarMonth] = useState(11); // 0-indexed: 11 = Desember 2026
  const [pendingViolationConfirm, setPendingViolationConfirm] = useState(null);

  const SHIFT_OPTIONS = [
    'Shift Pagi (06:30 – 13:30)',
    'Shift Siang (09:30 – 16:30)',
    'Shift Full / Pagi-Siang (06:00 – 15:00)',
    'Libur / Off Duty',
  ];

  // Sinkronkan default shift saat pegawai dipilih pada form
  const handleSelectEmployee = (empId) => {
    setSelectedEmpId(empId);
    const emp = employees.find((e) => e.id === empId);
    if (emp) {
      setSelectedShift(employeeShifts[empId] || emp.shift);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const ok = onSubmitAttendance({
      employeeId: selectedEmpId,
      status,
      reason,
      shift: selectedShift,
      dateStr: attendanceDate,
    });
    if (ok) {
      setReason('');
      setStatus('Masuk');
    }
  };

  // Status kehadiran terbaru per masing-masing dari 3 pegawai pada hari yang dipilih
  const latestStatusByEmployee = useMemo(() => {
    const map = {};
    employees.forEach((emp) => {
      const record = staffAttendance.find(
        (att) => att.employee_id === emp.id && att.date === attendanceDate
      );
      map[emp.id] = record || null;
    });
    return map;
  }, [employees, staffAttendance, attendanceDate]);

  // Filter riwayat absensi berdasarkan pegawai
  const filteredAttendanceHistory = useMemo(() => {
    if (filterEmpId === 'ALL') return staffAttendance;
    return staffAttendance.filter((att) => att.employee_id === filterEmpId);
  }, [staffAttendance, filterEmpId]);

  // Data kalender bulanan untuk pengaturan jadwal hari libur
  const calendarDaysGrid = useMemo(() => {
    const firstDay = new Date(calendarYear, calendarMonth, 1);
    const totalDaysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    // Konversi getDay() (0=Minggu..6=Sabtu) ke kolom mulai Senin (0=Senin..6=Minggu)
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

    const cells = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= totalDaysInMonth; day += 1) {
      const mm = String(calendarMonth + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      cells.push(`${calendarYear}-${mm}-${dd}`);
    }
    return cells;
  }, [calendarYear, calendarMonth]);

  const calendarMonthLabel = useMemo(() => {
    return new Date(calendarYear, calendarMonth, 1).toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });
  }, [calendarYear, calendarMonth]);

  const activeCalendarEmployee = useMemo(
    () => employees.find((e) => e.id === calendarEmpId) || employees[0],
    [employees, calendarEmpId]
  );

  const activeCalendarDaysOff = employeeDayOffs[calendarEmpId] || [];
  const activeCalendarPenalties = employeePenalties[calendarEmpId] || [];

  // Hitung kuota libur pada pekan berjalan (Senin 14 Des – Minggu 20 Des 2026)
  const currentWeekKey = getWeekMondayKey(todayISO);
  const currentWeekDaysOffCount = useMemo(
    () =>
      activeCalendarDaysOff.filter((d) => getWeekMondayKey(d) === currentWeekKey)
        .length,
    [activeCalendarDaysOff, getWeekMondayKey, currentWeekKey]
  );

  // Format singkat nama hari + tanggal (misal: "Rab, 16 Des")
  const formatShortDayAndDate = (dateStr) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  // Ringkasan keseluruhan jadwal libur & total hari bekerja minggu ini untuk ke-3 pegawai (Mas Angga, Mas Tonny, Pak Giyarto)
  const weeklyAllEmployeesOffSummary = useMemo(() => {
    return employees.map((emp) => {
      const allOffs = employeeDayOffs[emp.id] || [];
      const thisWeekOffs = allOffs
        .filter((d) => getWeekMondayKey(d) === currentWeekKey)
        .sort();
      const totalWorkDaysThisWeek = Math.max(0, 7 - thisWeekOffs.length);
      return {
        ...emp,
        thisWeekOffs,
        totalWorkDaysThisWeek,
      };
    });
  }, [employees, employeeDayOffs, getWeekMondayKey, currentWeekKey]);

  const handleCalendarDayClick = (dateStr) => {
    const result = onToggleEmployeeDayOff(calendarEmpId, dateStr, false);
    if (result === 'limit_reached') {
      const wkKey = getWeekMondayKey(dateStr);
      setPendingViolationConfirm({
        employeeId: calendarEmpId,
        employeeName: activeCalendarEmployee?.name || 'Pegawai',
        dateStr,
        weekLabel: formatWeekRangeFromMonday(wkKey),
      });
    }
  };

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarYear((y) => y - 1);
      setCalendarMonth(11);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarYear((y) => y + 1);
      setCalendarMonth(0);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6 animate-cafeq-enter">
      {/* BAGIAN 1: KARTU PROFIL & JADWAL SHIFT 3 PEGAWAI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {employees.map((emp) => {
          const todayRecord = latestStatusByEmployee[emp.id];
          const currentShift = employeeShifts[emp.id] || emp.shift;
          const empDaysOff = employeeDayOffs[emp.id] || [];
          const isScheduledOffToday = empDaysOff.includes(attendanceDate);
          const empWeekOffCount = empDaysOff.filter(
            (d) => getWeekMondayKey(d) === currentWeekKey
          ).length;
          const empPenalties = employeePenalties[emp.id] || [];
          const hasActivePenalty = empPenalties.some(
            (p) => p.penaltyWeekKey === currentWeekKey
          );

          return (
            <div
              key={emp.id}
              className="cafeq-card-lift bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#102B50] to-[#1e467c] text-white font-extrabold text-base flex items-center justify-center shrink-0">
                      {emp.shortName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[#102B50] text-base">
                        {emp.name}
                      </h3>
                      <p className="text-xs text-slate-500">{emp.position}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      todayRecord
                        ? todayRecord.status === 'Masuk'
                          ? 'bg-[#20A477]/15 text-[#20A477]'
                          : todayRecord.status === 'Terlambat'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-red-100 text-red-700'
                        : isScheduledOffToday
                        ? 'bg-blue-100 text-[#3186DC]'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {todayRecord
                      ? todayRecord.status
                      : isScheduledOffToday
                      ? 'Jadwal Libur'
                      : 'Belum Absen'}
                  </span>
                </div>

                {/* Indikator Kuota Libur Pekanan & Status Sanksi */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                      empWeekOffCount > 2
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-50 text-[#3186DC]'
                    }`}
                  >
                    Libur Pekan Ini: {empWeekOffCount}/2 hari
                  </span>
                  {hasActivePenalty && (
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-md bg-red-600 text-white">
                      Sanksi: 1 Pekan Full Kerja
                    </span>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>Hari Kerja:</span>
                    <strong className="text-[#102B50]">{emp.workDays}</strong>
                  </div>
                  <div>
                    <label className="text-slate-500 block mb-1">
                      Jadwal Shift Aktif:
                    </label>
                    <select
                      value={currentShift}
                      onChange={(e) =>
                        onUpdateEmployeeShift(emp.id, e.target.value)
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-[#F8FAFC] text-xs font-bold text-[#102B50] focus:outline-none focus:border-[#3186DC]"
                    >
                      {SHIFT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {todayRecord && (
                <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 text-[11px] text-slate-600">
                  <strong className="text-[#102B50]">Catatan ({attendanceDate}):</strong>{' '}
                  {todayRecord.reason}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* BAGIAN 2: KALENDER & PENGATURAN JADWAL HARI LIBUR MANDIRI PEGAWAI */}
      <div className="bg-white border-2 border-[#3186DC] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3186DC] text-[11px] font-bold uppercase tracking-wider mb-1">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Jadwal Libur Mandiri & Kalender Kerja</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#102B50]">
              Atur Jadwal Hari Libur Pegawai (Maksimal 2 Hari / Pekan)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik tanggal pada kalender untuk menetapkan atau membatalkan jadwal libur.
              Jika libur lebih dari 2 hari dalam 1 pekan, terkena sanksi bekerja 1 pekan
              full tanpa libur.
            </p>
          </div>

          {/* Tab Pemilih Pegawai untuk Kalender */}
          <div className="flex items-center gap-1.5 bg-[#F8FAFC] p-1.5 rounded-xl border border-slate-200 shrink-0">
            {employees.map((emp) => (
              <button
                key={emp.id}
                type="button"
                onClick={() => {
                  setCalendarEmpId(emp.id);
                  setPendingViolationConfirm(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  calendarEmpId === emp.id
                    ? 'bg-[#102B50] text-white'
                    : 'text-slate-600 hover:text-[#102B50]'
                }`}
              >
                {emp.name}
              </button>
            ))}
          </div>
        </div>

        {/* RINGKASAN KESELURUHAN JADWAL LIBUR & TOTAL HARI BEKERJA MINGGU INI */}
        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#102B50]">
              Ringkasan Masuk & Libur Pekan Ini ({formatWeekRangeFromMonday(currentWeekKey)})
            </span>
            <span className="text-[11px] text-slate-500">
              Hijau = Hari Masuk Kerja • Merah = Jadwal Libur
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {weeklyAllEmployeesOffSummary.map((empSum) => (
              <div
                key={empSum.id}
                className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-sm text-[#102B50]">
                    {empSum.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#20A477]/15 text-[#20A477]">
                      Kerja {empSum.totalWorkDaysThisWeek} Hari
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        empSum.thisWeekOffs.length > 0
                          ? 'bg-red-100 text-red-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Libur {empSum.thisWeekOffs.length} Hari
                    </span>
                  </div>
                </div>

                {empSum.thisWeekOffs.length === 0 ? (
                  <p className="text-xs font-semibold text-[#20A477]">
                    Masuk Full 7 Hari (Belum ada jadwal libur pekan ini)
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500">Libur pada:</span>
                    {empSum.thisWeekOffs.map((offDate) => (
                      <span
                        key={offDate}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 text-white text-[11px] font-bold"
                      >
                        {formatShortDayAndDate(offDate)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Konfirmasi Peringatan Pelanggaran Jika Pegawai Memilih Libur ke-3 dalam 1 Pekan */}
        {pendingViolationConfirm && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border-2 border-red-500 text-red-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-cafeq-pop"
          >
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="font-extrabold text-red-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  PERINGATAN PELANGGARAN: Batas Libur Maksimal 2 Hari / Pekan Terlampaui!
                </span>
              </div>
              <p>
                <strong>{pendingViolationConfirm.employeeName}</strong> sudah mengambil 2
                hari libur pada pekan{' '}
                <strong>{pendingViolationConfirm.weekLabel}</strong>. Jika tetap
                mengambil libur pada{' '}
                <strong>{pendingViolationConfirm.dateStr}</strong>, Anda akan terkena
                sanksi <strong>bekerja 1 pekan full tanpa hari libur</strong> pada pekan
                berikutnya.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPendingViolationConfirm(null)}
                className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleEmployeeDayOff(
                    pendingViolationConfirm.employeeId,
                    pendingViolationConfirm.dateStr,
                    true
                  );
                  setPendingViolationConfirm(null);
                }}
                className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Tetap Libur (Terima Sanksi)
              </button>
            </div>
          </div>
        )}

        {/* Grid Kalender Interaktif (7 Kolom) + Panel Status Libur & Pelanggaran (5 Kolom) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kalender Bulanan (7 kolom) */}
          <div className="lg:col-span-7 border border-slate-200 rounded-2xl p-4 sm:p-5 bg-[#F8FAFC]">
            {/* Navigasi Bulan Kalender */}
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-[#3186DC] text-xs font-bold text-[#102B50] cursor-pointer"
              >
                ← Bulan Lalu
              </button>
              <div className="text-sm sm:text-base font-extrabold text-[#102B50] capitalize">
                {calendarMonthLabel}
              </div>
              <button
                type="button"
                onClick={handleNextMonth}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-[#3186DC] text-xs font-bold text-[#102B50] cursor-pointer"
              >
                Bulan Depan →
              </button>
            </div>

            {/* Nama Hari (Sen - Min) */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500 mb-2">
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Sel Tanggal Kalender */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDaysGrid.map((dateStr, idx) => {
                if (!dateStr) {
                  return <div key={`empty-${idx}`} className="h-24 rounded-xl" />;
                }

                const dayNumber = parseInt(dateStr.split('-')[2], 10);
                const weekKey = getWeekMondayKey(dateStr);
                const isSelectedEmployeeOff = activeCalendarDaysOff.includes(dateStr);

                // Pegawai yang terjadwal LIBUR (Merah) vs MASUK KERJA (Hijau) pada tanggal ini
                const employeesOffOnDate = employees.filter((emp) =>
                  (employeeDayOffs[emp.id] || []).includes(dateStr)
                );
                const employeesWorkingOnDate = employees.filter(
                  (emp) => !(employeeDayOffs[emp.id] || []).includes(dateStr)
                );
                const hasAnyEmployeeOff = employeesOffOnDate.length > 0;

                const isPenaltyWeek = activeCalendarPenalties.some(
                  (p) => p.penaltyWeekKey === weekKey
                );
                const isToday = dateStr === todayISO;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => handleCalendarDayClick(dateStr)}
                    title={
                      isPenaltyWeek
                        ? 'Pekan Sanksi: Wajib Kerja 1 Pekan Full Tanpa Libur'
                        : `Klik untuk atur libur ${activeCalendarEmployee?.name} pada ${dateStr}`
                    }
                    className={`min-h-[96px] rounded-xl border p-1.5 flex flex-col items-start justify-between text-left transition-all cursor-pointer ${
                      isPenaltyWeek
                        ? 'bg-red-50/70 border-red-300 text-red-700'
                        : isSelectedEmployeeOff
                        ? 'bg-red-50 border-red-500 ring-2 ring-red-500/25'
                        : hasAnyEmployeeOff
                        ? 'bg-white border-slate-300 hover:border-[#3186DC]'
                        : 'bg-emerald-50/35 border-[#20A477]/45 hover:border-[#20A477]'
                    } ${isToday ? 'ring-2 ring-[#102B50]' : ''}`}
                  >
                    <div className="w-full flex items-center justify-between">
                      <span
                        className={`text-xs font-extrabold ${
                          hasAnyEmployeeOff || isPenaltyWeek
                            ? 'text-red-700'
                            : 'text-[#20A477]'
                        }`}
                      >
                        {dayNumber}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          hasAnyEmployeeOff ? 'bg-red-600' : 'bg-[#20A477]'
                        }`}
                        title={
                          hasAnyEmployeeOff
                            ? 'Ada pegawai libur'
                            : 'Semua pegawai masuk kerja'
                        }
                      />
                    </div>

                    {/* Daftar Nama Pegawai Masuk (Hijau) & Libur (Merah) di Sel Kalender */}
                    <div className="w-full space-y-0.5 mt-1 overflow-hidden">
                      {isPenaltyWeek ? (
                        <span className="block text-[9px] font-extrabold text-red-700 leading-tight">
                          SANKSI FULL
                        </span>
                      ) : (
                        <>
                          {employeesWorkingOnDate.map((empWork) => (
                            <span
                              key={empWork.id}
                              className="block w-full truncate px-1 py-0.5 rounded bg-[#20A477] text-white text-[9px] font-bold leading-none"
                            >
                              ✓ {empWork.shortName}
                            </span>
                          ))}
                          {employeesOffOnDate.map((empOff) => (
                            <span
                              key={empOff.id}
                              className="block w-full truncate px-1 py-0.5 rounded bg-red-600 text-white text-[9px] font-bold leading-none"
                            >
                              ✕ {empOff.shortName}
                            </span>
                          ))}
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legenda Kalender */}
            <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#20A477]">
                <span className="w-3 h-3 rounded bg-[#20A477]" />
                <span>Jadwal Masuk Kerja (Hijau)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
                <span className="w-3 h-3 rounded bg-red-600" />
                <span>Jadwal Libur Pegawai (Merah)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-100 border border-red-400" />
                <span>Pekan Sanksi (Wajib Masuk Full)</span>
              </span>
            </div>
          </div>

          {/* Panel Status Kuota Libur & Daftar Pelanggaran (5 kolom) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Kartu Status Kuota Libur Pegawai Terpilih */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Pegawai Terpilih
                  </span>
                  <h3 className="text-base font-extrabold text-[#102B50]">
                    {activeCalendarEmployee?.name}
                  </h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                    currentWeekDaysOffCount > 2
                      ? 'bg-red-100 text-red-700'
                      : currentWeekDaysOffCount === 2
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-[#20A477]/15 text-[#20A477]'
                  }`}
                >
                  Pekan Ini: {currentWeekDaysOffCount} / 2 Libur
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 space-y-1">
                <div className="font-bold text-[#102B50]">Aturan Libur Pegawai:</div>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li>
                    Setiap pegawai bebas memilih jadwal liburnya sendiri (maksimal{' '}
                    <strong>2 hari</strong> dalam 1 pekan).
                  </li>
                  <li>
                    Jika mengambil libur <strong>lebih dari 2 hari</strong> dalam 1 pekan,
                    otomatis terkena pelanggaran berupa{' '}
                    <strong className="text-red-600">
                      bekerja 1 pekan full tanpa hari libur
                    </strong>{' '}
                    di pekan berikutnya.
                  </li>
                </ul>
              </div>

              {/* Daftar Tanggal Libur Terjadwal */}
              <div>
                <div className="text-xs font-bold text-[#102B50] mb-1.5">
                  Daftar Tanggal Libur ({activeCalendarDaysOff.length} hari):
                </div>
                {activeCalendarDaysOff.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Belum ada tanggal libur dipilih. Klik tanggal di kalender untuk
                    menambah.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {activeCalendarDaysOff.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleCalendarDayClick(d)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 border border-[#3186DC]/40 text-[#102B50] text-xs font-bold hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors cursor-pointer"
                        title="Klik untuk hapus hari libur ini"
                      >
                        {d} ×
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Kartu Riwayat Pelanggaran & Sanksi Bekerja 1 Pekan Full */}
            <div className="p-4 sm:p-5 rounded-2xl border-2 border-red-200 bg-red-50/30 space-y-3">
              <div className="flex items-center gap-2 text-red-700 font-extrabold text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Catatan Pelanggaran & Sanksi ({activeCalendarPenalties.length})
                </span>
              </div>

              {activeCalendarPenalties.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Bersih — {activeCalendarEmployee?.name} belum pernah melanggar batas
                  libur maksimal 2 hari/pekan.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {activeCalendarPenalties.map((pen) => (
                    <div
                      key={pen.id}
                      className="p-3 rounded-xl bg-white border border-red-300 text-xs space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-extrabold text-red-700">
                          Pelanggaran Libur ({pen.daysTakenCount} hari/pekan)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onClearEmployeePenalty(calendarEmpId, pen.id)
                          }
                          className="text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          Hapus Sanksi
                        </button>
                      </div>
                      <p className="text-slate-600">
                        Melebihi kuota pada pekan{' '}
                        <strong>{pen.excessWeekLabel}</strong>.
                      </p>
                      <div className="p-2 rounded-lg bg-red-50 text-red-800 font-bold">
                        Sanksi: Wajib bekerja 1 pekan full tanpa hari libur pada{' '}
                        <u>{pen.penaltyWeekLabel}</u>.
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* BAGIAN 3: FORM PENGISIAN ABSENSI PEGAWAI & RIWAYAT KEHADIRAN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Isi Absensi (5 kolom) */}
        <div className="lg:col-span-5 bg-white border-2 border-[#102B50] rounded-2xl p-5 sm:p-6">
          <h3 className="text-base sm:text-lg font-bold text-[#102B50] flex items-center gap-2 mb-4">
            <UserCheck className="w-5 h-5 text-[#3186DC]" />
            <span>Isi Absensi Pegawai</span>
          </h3>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            {/* Pilih Nama Pegawai */}
            <div>
              <label className="block text-xs font-bold text-[#102B50] mb-1.5">
                Pilih Nama Pegawai
              </label>
              <div className="grid grid-cols-3 gap-2">
                {employees.map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => handleSelectEmployee(emp.id)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      selectedEmpId === emp.id
                        ? 'bg-[#102B50] text-white border-[#102B50]'
                        : 'bg-[#F8FAFC] text-[#102B50] border-slate-200 hover:border-[#3186DC]'
                    }`}
                  >
                    {emp.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Tanggal & Shift */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#102B50] mb-1">
                  Tanggal
                </label>
                <input
                  type="date"
                  required
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-[#102B50] focus:outline-none focus:border-[#3186DC]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#102B50] mb-1">
                  Jadwal Shift
                </label>
                <select
                  value={selectedShift}
                  onChange={(e) => setSelectedShift(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#102B50] focus:outline-none focus:border-[#3186DC]"
                >
                  {SHIFT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pilihan Status Kehadiran: Masuk / Terlambat / Tidak Masuk */}
            <div>
              <label className="block text-xs font-bold text-[#102B50] mb-1.5">
                Status Kehadiran
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  {
                    value: 'Masuk',
                    activeClass: 'bg-[#20A477] text-white border-[#20A477]',
                  },
                  {
                    value: 'Terlambat',
                    activeClass: 'bg-amber-500 text-white border-amber-500',
                  },
                  {
                    value: 'Tidak Masuk',
                    activeClass: 'bg-red-600 text-white border-red-600',
                  },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      status === opt.value
                        ? opt.activeClass
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {opt.value}
                  </button>
                ))}
              </div>
            </div>

            {/* Alasan Tidak Masuk / Terlambat / Catatan Kehadiran */}
            <div>
              <label className="block text-xs font-bold text-[#102B50] mb-1">
                {status === 'Masuk'
                  ? 'Catatan Kehadiran (Opsional)'
                  : `Alasan ${status} *`}
              </label>
              <textarea
                rows={3}
                required={status !== 'Masuk'}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  status === 'Masuk'
                    ? 'Contoh: Hadir tepat waktu sesuai jadwal shift...'
                    : status === 'Terlambat'
                    ? 'Tuliskan alasan terlambat (misal: ban bocor, mengantar keluarga)...'
                    : 'Tuliskan alasan tidak masuk (misal: sakit, izin acara keluarga)...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#3186DC]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-[#3186DC] hover:bg-[#256eb8] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Data Absensi</span>
            </button>
          </form>
        </div>

        {/* Tabel Riwayat Absensi Pegawai (7 kolom) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base sm:text-lg font-bold text-[#102B50] flex items-center gap-2">
              <History className="w-5 h-5 text-[#20A477]" />
              <span>Riwayat Absensi & Shift Pegawai ({filteredAttendanceHistory.length})</span>
            </h3>

            {/* Filter Pegawai */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setFilterEmpId('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  filterEmpId === 'ALL'
                    ? 'bg-[#102B50] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Semua
              </button>
              {employees.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => setFilterEmpId(emp.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    filterEmpId === emp.id
                      ? 'bg-[#102B50] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {emp.shortName}
                </button>
              ))}
            </div>
          </div>

          {filteredAttendanceHistory.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl text-xs sm:text-sm text-slate-400">
              Belum ada data absensi pegawai yang tercatat.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[11px] uppercase border-b border-slate-200">
                    <th className="py-3 px-3.5 font-bold">Pegawai</th>
                    <th className="py-3 px-3.5 font-bold">Tanggal & Shift</th>
                    <th className="py-3 px-3.5 font-bold">Status</th>
                    <th className="py-3 px-3.5 font-bold">Alasan / Keterangan</th>
                    <th className="py-3 px-3.5 font-bold text-right">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAttendanceHistory.map((att) => (
                    <tr key={att.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3.5 align-top whitespace-nowrap">
                        <div className="font-bold text-[#102B50]">{att.employee_name}</div>
                        <div className="text-[11px] text-slate-400">
                          Input {formatTime(att.recorded_at)}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 align-top whitespace-nowrap text-xs">
                        <div className="font-semibold text-slate-700">{att.date}</div>
                        <div className="text-[11px] text-slate-500">{att.shift}</div>
                      </td>
                      <td className="py-3 px-3.5 align-top whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            att.status === 'Masuk'
                              ? 'bg-[#20A477]/15 text-[#20A477]'
                              : att.status === 'Terlambat'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {att.status}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 align-top text-xs text-slate-700">
                        {att.reason}
                      </td>
                      <td className="py-3 px-3.5 align-top text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteAttendance(att.id)}
                          aria-label="Hapus catatan absensi"
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   HALAMAN 2 DASHBOARD PETUGAS: ANALISA MINGGUAN, RIWAYAT MINGGU LALU & BULANAN
   ============================================================================ */
function StaffCaffeAnalyticsPage({
  queues,
  capitalExpenses,
  onAddCapitalExpense,
  onDeleteCapitalExpense,
}) {
  // State form input barang yang dibeli sebagai modal minggu ini
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Bahan Pokok');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('kg');
  const [unitCost, setUnitCost] = useState('');

  // State modal/panel detail untuk melihat rincian menu terjual pada minggu lalu terpilih
  const [selectedPastWeekId, setSelectedPastWeekId] = useState(
    PREVIOUS_WEEKLY_ARCHIVES[0]?.id || null
  );

  // Hitung total pendapatan kotor, kas diterima, pengeluaran modal & keuntungan MINGGU INI
  const weeklySummary = useMemo(() => {
    let totalGrossRevenue = 0;
    let totalCashReceived = 0;
    let totalUnpaidKasbon = 0;
    let totalOrdersCount = queues.length;
    let completedOrdersCount = 0;

    queues.forEach((q) => {
      const orderTotal = q.total_price || 0;
      totalGrossRevenue += orderTotal;
      if (q.status === 'Completed') completedOrdersCount += 1;

      const unpaidKasbon =
        (q.kasbon_amount || 0) > 0 && !q.kasbon_settled ? q.kasbon_amount : 0;
      totalUnpaidKasbon += unpaidKasbon;
      totalCashReceived += Math.max(0, orderTotal - unpaidKasbon);
    });

    const totalCapitalOutlay = capitalExpenses.reduce(
      (sum, exp) => sum + (exp.total_cost || 0),
      0
    );

    const netWeeklyProfit = totalGrossRevenue - totalCapitalOutlay;
    const profitMarginPct =
      totalGrossRevenue > 0
        ? Math.round((netWeeklyProfit / totalGrossRevenue) * 100)
        : 0;

    return {
      totalGrossRevenue,
      totalCashReceived,
      totalUnpaidKasbon,
      totalOrdersCount,
      completedOrdersCount,
      totalCapitalOutlay,
      netWeeklyProfit,
      profitMarginPct,
    };
  }, [queues, capitalExpenses]);

  // Agregasi data menu apa saja yang terjual pada MINGGU INI
  const soldMenuBreakdown = useMemo(() => {
    const map = {};
    queues.forEach((order) => {
      (order.items || []).forEach((item) => {
        if (!map[item.id]) {
          const catalogInfo = CAFE_MENU.find((m) => m.id === item.id);
          map[item.id] = {
            id: item.id,
            name: item.name,
            category: catalogInfo?.category || 'Menu Kantin',
            unitPrice: item.price,
            totalQtySold: 0,
            totalRevenue: 0,
            orderCount: 0,
          };
        }
        map[item.id].totalQtySold += item.qty;
        map[item.id].totalRevenue += item.price * item.qty;
        map[item.id].orderCount += 1;
      });
    });

    return Object.values(map).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }, [queues]);

  const totalPortionsSold = useMemo(
    () => soldMenuBreakdown.reduce((sum, item) => sum + item.totalQtySold, 0),
    [soldMenuBreakdown]
  );

  // Agregasi pengeluaran modal minggu ini per kategori
  const capitalByCategory = useMemo(() => {
    const catMap = {};
    capitalExpenses.forEach((exp) => {
      const key = exp.category || 'Lainnya';
      catMap[key] = (catMap[key] || 0) + (exp.total_cost || 0);
    });
    return Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  }, [capitalExpenses]);

  // Gabungkan bulan berjalan (Desember 2026 = Minggu ini + Minggu Lalu) dengan arsip bulanan sebelumnya
  const monthlyRecapList = useMemo(() => {
    const decWeek1 = PREVIOUS_WEEKLY_ARCHIVES[0]; // 30 Nov - 6 Des 2026
    const currentMonthOrders =
      weeklySummary.totalOrdersCount + (decWeek1?.total_orders || 0);
    const currentMonthPortions =
      totalPortionsSold + (decWeek1?.total_portions || 0);
    const currentMonthRevenue =
      weeklySummary.totalGrossRevenue + (decWeek1?.gross_revenue || 0);
    const currentMonthCapital =
      weeklySummary.totalCapitalOutlay + (decWeek1?.capital_outlay || 0);

    const topMenuNow =
      soldMenuBreakdown.length > 0
        ? `${soldMenuBreakdown[0].name} (${soldMenuBreakdown[0].totalQtySold} porsi minggu ini)`
        : 'Ayam Geprek Sambal Bawang';

    const currentMonthEntry = {
      id: 'mo-2026-12',
      month_label: 'Desember 2026 (Bulan Berjalan)',
      isCurrent: true,
      active_days: 10,
      total_orders: currentMonthOrders,
      total_portions: currentMonthPortions,
      gross_revenue: currentMonthRevenue,
      capital_outlay: currentMonthCapital,
      best_seller_menu: topMenuNow,
      main_capital_notes: 'Beras, Ayam Fillet, Telur, Teh & Jeruk, Kemasan',
    };

    return [currentMonthEntry, ...MONTHLY_ARCHIVES];
  }, [weeklySummary, totalPortionsSold, soldMenuBreakdown]);

  const selectedPastWeek = useMemo(
    () =>
      PREVIOUS_WEEKLY_ARCHIVES.find((w) => w.id === selectedPastWeekId) ||
      PREVIOUS_WEEKLY_ARCHIVES[0],
    [selectedPastWeekId]
  );

  const handleSubmitCapital = (e) => {
    e.preventDefault();
    const ok = onAddCapitalExpense({
      itemName,
      category,
      qty,
      unit,
      unitCost,
    });
    if (ok) {
      setItemName('');
      setQty('1');
      setUnitCost('');
    }
  };

  const isProfitPositive = weeklySummary.netWeeklyProfit >= 0;

  return (
    <div className="space-y-6">
      {/* BANNER PERIODE ANALISA MINGGU BERJALAN */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#102B50] text-white flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#3186DC] block">
              Periode Analisa Aktif (Mingguan)
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#102B50]">
              Minggu Ini (7 Des – 14 Des 2026)
            </h2>
          </div>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-[#20A477] border border-[#20A477]/30 self-start sm:self-center">
          Terhubung Otomatis dengan Transaksi & Modal Minggu Ini
        </span>
      </div>

      {/* 4 KARTU KPI UTAMA MINGGUAN: PENDAPATAN TOTAL, PENGELUARAN MODAL, KEUNTUNGAN MINGGUAN, MENU TERJUAL */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Pendapatan Total Mingguan */}
        <div className="bg-white border-2 border-[#3186DC] rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pendapatan Total Mingguan
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#3186DC] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#102B50] mt-2">
            {formatRupiah(weeklySummary.totalGrossRevenue)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5 space-y-0.5">
            <div>
              Kas Diterima:{' '}
              <strong className="text-[#20A477]">
                {formatRupiah(weeklySummary.totalCashReceived)}
              </strong>
            </div>
            {weeklySummary.totalUnpaidKasbon > 0 && (
              <div>
                Piutang Kasbon:{' '}
                <strong className="text-amber-700">
                  {formatRupiah(weeklySummary.totalUnpaidKasbon)}
                </strong>
              </div>
            )}
          </div>
        </div>

        {/* 2. Pengeluaran Modal Mingguan */}
        <div className="bg-white border-2 border-amber-400 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pengeluaran Modal Mingguan
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-800 mt-2">
            {formatRupiah(weeklySummary.totalCapitalOutlay)}
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Dari <strong>{capitalExpenses.length} item</strong> pembelian bahan baku &
            perlengkapan modal minggu ini.
          </p>
        </div>

        {/* 3. Total Keuntungan Mingguan */}
        <div
          className={`bg-white border-2 rounded-2xl p-5 ${
            isProfitPositive ? 'border-[#20A477]' : 'border-red-500'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Keuntungan Mingguan
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isProfitPositive
                  ? 'bg-emerald-50 text-[#20A477]'
                  : 'bg-red-50 text-red-600'
              }`}
            >
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black mt-2 ${
              isProfitPositive ? 'text-[#20A477]' : 'text-red-600'
            }`}
          >
            {isProfitPositive ? '+' : ''}
            {formatRupiah(weeklySummary.netWeeklyProfit)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1.5">
            Margin Mingguan:{' '}
            <strong className={isProfitPositive ? 'text-[#20A477]' : 'text-red-600'}>
              {weeklySummary.profitMarginPct}%
            </strong>{' '}
            (Pendapatan − Modal)
          </div>
        </div>

        {/* 4. Total Menu Terjual Minggu Ini */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Menu Terjual Minggu Ini
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#102B50]/10 text-[#102B50] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#102B50] mt-2">
            {totalPortionsSold} <span className="text-base font-bold">Porsi</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Dari <strong>{weeklySummary.totalOrdersCount} pesanan</strong> (
            {weeklySummary.completedOrdersCount} selesai dilayani).
          </p>
        </div>
      </div>

      {/* BARIS RINGKASAN KALKULASI LABA RUGI MINGGUAN */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h3 className="text-base sm:text-lg font-bold text-[#102B50] mb-3">
          Ringkasan Kalkulasi Keuntungan Minggu Ini (7 Des – 14 Des 2026)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-[#F8FAFC] p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-xs text-slate-500 block">
              A. Pendapatan Total Mingguan
            </span>
            <strong className="text-lg font-extrabold text-[#102B50]">
              {formatRupiah(weeklySummary.totalGrossRevenue)}
            </strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">
              B. Pengeluaran Pembelian Modal
            </span>
            <strong className="text-lg font-extrabold text-amber-800">
              − {formatRupiah(weeklySummary.totalCapitalOutlay)}
            </strong>
          </div>
          <div className="md:border-l md:border-slate-200 md:pl-4">
            <span className="text-xs font-bold text-slate-600 block">
              C. Hasil Keuntungan Bersih Mingguan (A − B)
            </span>
            <strong
              className={`text-xl font-black ${
                isProfitPositive ? 'text-[#20A477]' : 'text-red-600'
              }`}
            >
              {formatRupiah(weeklySummary.netWeeklyProfit)}
            </strong>
          </div>
        </div>
      </div>

      {/* GRID 2 KOLOM: BARANG MODAL MINGGU INI (KIRI) & DATA MENU TERJUAL MINGGU INI (KANAN) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* KOLOM KIRI (6 kolom): BARANG YANG DIBELI SEBAGAI MODAL & PENGELUARAN MINGGU INI */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold uppercase tracking-wider mb-1.5">
              <PackagePlus className="w-3.5 h-3.5" />
              <span>Belanja Modal Mingguan</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#102B50]">
              Barang yang Dibeli Sebagai Modal (Minggu Ini)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Catat seluruh pembelian bahan baku, minuman, dan kemasan sebagai modal
              operasional mingguan kantin.
            </p>
          </div>

          {/* Form Tambah Barang Modal */}
          <form
            onSubmit={handleSubmitCapital}
            className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3"
          >
            <div className="text-xs font-bold text-[#102B50] uppercase tracking-wider">
              + Catat Pembelian Barang Modal Baru
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Nama Barang Modal *
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Misal: Minyak Goreng 2L"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#3186DC]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Kategori Modal
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#3186DC]"
                >
                  <option value="Bahan Pokok">Bahan Pokok</option>
                  <option value="Lauk & Protein">Lauk & Protein</option>
                  <option value="Bahan Minuman">Bahan Minuman</option>
                  <option value="Bumbu & Sayur">Bumbu & Sayur</option>
                  <option value="Kemasan">Kemasan</option>
                  <option value="Operasional Lainnya">Operasional Lainnya</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Jumlah
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-bold focus:outline-none focus:border-[#3186DC]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Satuan
                </label>
                <input
                  type="text"
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="kg / pcs / pak"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#3186DC]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Harga Satuan (Rp) *
                </label>
                <input
                  type="number"
                  min={500}
                  step={500}
                  required
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  placeholder="35000"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-bold focus:outline-none focus:border-[#3186DC]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#102B50] hover:bg-[#193d6e] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Simpan Pengeluaran Modal</span>
            </button>
          </form>

          {/* Ringkasan Modal per Kategori */}
          {capitalByCategory.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {capitalByCategory.map(([catName, catTotal]) => (
                <span
                  key={catName}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold"
                >
                  {catName}: <strong>{formatRupiah(catTotal)}</strong>
                </span>
              ))}
            </div>
          )}

          {/* Tabel Daftar Barang yang Dibeli Sebagai Modal */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase border-b border-slate-200">
                  <th className="py-2.5 px-3 font-bold">Barang Modal</th>
                  <th className="py-2.5 px-3 font-bold">Qty</th>
                  <th className="py-2.5 px-3 font-bold text-right">Total Biaya</th>
                  <th className="py-2.5 px-3 font-bold text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {capitalExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-xs text-slate-500">
                      Belum ada barang modal yang dicatat minggu ini.
                    </td>
                  </tr>
                ) : (
                  capitalExpenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-[#102B50] text-xs">
                          {exp.item_name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {exp.category} • @{formatRupiah(exp.unit_cost)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-xs text-slate-700">
                        {exp.qty} {exp.unit}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-right text-xs font-extrabold text-amber-800">
                        {formatRupiah(exp.total_cost)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteCapitalExpense(exp.id)}
                          aria-label={`Hapus ${exp.item_name}`}
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {capitalExpenses.length > 0 && (
                <tfoot>
                  <tr className="bg-amber-50/70 border-t border-slate-200">
                    <td colSpan={2} className="py-2.5 px-3 text-xs font-bold text-[#102B50]">
                      Total Pengeluaran Modal Minggu Ini
                    </td>
                    <td
                      colSpan={2}
                      className="py-2.5 px-3 text-right text-xs sm:text-sm font-black text-amber-900"
                    >
                      {formatRupiah(weeklySummary.totalCapitalOutlay)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* KOLOM KANAN (6 kolom): DATA APA SAJA YANG TERJUAL MINGGU INI */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#20A477] text-[11px] font-bold uppercase tracking-wider mb-1.5">
              <Utensils className="w-3.5 h-3.5" />
              <span>Rekap Penjualan Minggu Ini</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#102B50]">
              Data Menu yang Terjual (Minggu Ini)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Rincian seluruh makanan dan minuman yang terjual pada minggu berjalan
              beserta jumlah porsi dan kontribusi pendapatannya.
            </p>
          </div>

          {soldMenuBreakdown.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl text-xs sm:text-sm text-slate-500">
              Belum ada menu yang terjual minggu ini.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {soldMenuBreakdown.map((menuItem, idx) => {
                  const revenueSharePct =
                    weeklySummary.totalGrossRevenue > 0
                      ? Math.round(
                          (menuItem.totalRevenue / weeklySummary.totalGrossRevenue) * 100
                        )
                      : 0;
                  return (
                    <div
                      key={menuItem.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded bg-[#102B50] text-white text-[10px] font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-[#102B50]">
                              {menuItem.name}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 pl-7">
                            {menuItem.category} • Harga {formatRupiah(menuItem.unitPrice)} •{' '}
                            {menuItem.orderCount} transaksi
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-xs sm:text-sm font-extrabold text-[#20A477]">
                            {formatRupiah(menuItem.totalRevenue)}
                          </div>
                          <div className="text-[11px] font-bold text-[#102B50]">
                            Terjual {menuItem.totalQtySold} porsi ({revenueSharePct}%)
                          </div>
                        </div>
                      </div>

                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-[#3186DC] rounded-full"
                          style={{ width: `${Math.max(4, revenueSharePct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/70 border border-[#20A477]/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#102B50] block">
                    Total Seluruh Menu Terjual ({totalPortionsSold} porsi)
                  </span>
                  <span className="text-[11px] text-slate-600">
                    Mencakup {soldMenuBreakdown.length} jenis menu aktif terjual minggu ini
                  </span>
                </div>
                <strong className="text-base sm:text-lg font-black text-[#20A477]">
                  {formatRupiah(weeklySummary.totalGrossRevenue)}
                </strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================
          BAGIAN RIWAYAT ANALISA MINGGU SEBELUM-SEBELUMNYA
         ======================================================================== */}
      <section className="bg-white border-2 border-[#3186DC] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3186DC] text-[11px] font-bold uppercase tracking-wider mb-1.5">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Arsip Kinerja Pekanan</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#102B50]">
              Riwayat Analisa Minggu Sebelum-Sebelumnya
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Perbandingan pendapatan, belanja modal, keuntungan bersih, dan menu terlaris
              pada pekan-pekan sebelumnya.
            </p>
          </div>
        </div>

        {/* Tabel Riwayat Mingguan */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-blue-50/70 text-[#102B50] text-[11px] uppercase border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Periode Minggu</th>
                <th className="py-3 px-4 font-bold">Transaksi & Porsi</th>
                <th className="py-3 px-4 font-bold">Barang Modal Dibeli</th>
                <th className="py-3 px-4 font-bold text-right">Pendapatan</th>
                <th className="py-3 px-4 font-bold text-right">Pengeluaran Modal</th>
                <th className="py-3 px-4 font-bold text-right">Keuntungan Bersih</th>
                <th className="py-3 px-4 font-bold text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PREVIOUS_WEEKLY_ARCHIVES.map((wk) => {
                const wkProfit = wk.gross_revenue - wk.capital_outlay;
                const isSelected = selectedPastWeek?.id === wk.id;
                return (
                  <tr
                    key={wk.id}
                    className={isSelected ? 'bg-blue-50/40' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="font-bold text-[#102B50] text-xs sm:text-sm">
                        {wk.week_label}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap text-xs text-slate-700">
                      <div>
                        <strong>{wk.total_orders}</strong> pesanan
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {wk.total_portions} porsi terjual
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top text-xs text-slate-600 max-w-xs">
                      {wk.capital_items_summary}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap text-right text-xs font-bold text-[#102B50]">
                      {formatRupiah(wk.gross_revenue)}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap text-right text-xs font-bold text-amber-800">
                      − {formatRupiah(wk.capital_outlay)}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap text-right text-xs font-extrabold text-[#20A477]">
                      +{formatRupiah(wkProfit)}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPastWeekId(wk.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#102B50] text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-[#102B50]'
                        }`}
                      >
                        {isSelected ? 'Ditampilkan' : 'Rincian Menu'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Kartu Rincian Menu Terjual pada Minggu Sebelumnya yang Dipilih */}
        {selectedPastWeek && (
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-[#102B50]">
                Rincian Menu Terlaris pada {selectedPastWeek.week_label}:
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Modal: {selectedPastWeek.capital_items_summary}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {selectedPastWeek.top_sold_items.map((item, idx) => (
                <div
                  key={item.name}
                  className="p-3 rounded-lg bg-white border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-bold text-[#3186DC] uppercase block">
                      Peringkat #{idx + 1}
                    </span>
                    <div className="text-xs font-bold text-[#102B50]">{item.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Terjual {item.qty} porsi
                    </div>
                  </div>
                  <div className="text-xs font-extrabold text-[#20A477] shrink-0">
                    {formatRupiah(item.revenue)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ========================================================================
          BAGIAN RIWAYAT ANALISA BULANAN CAFFE
         ======================================================================== */}
      <section className="bg-white border-2 border-[#102B50] rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#102B50]/10 text-[#102B50] text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Rekapitulasi Keuangan Bulanan</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#102B50]">
            Riwayat Analisa Bulanan IDN Cafetaria
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Ringkasan kinerja pendapatan, belanja modal, keuntungan bersih, serta menu
            terlaris setiap bulan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {monthlyRecapList.map((mo) => {
            const moProfit = mo.gross_revenue - mo.capital_outlay;
            const moMargin =
              mo.gross_revenue > 0
                ? Math.round((moProfit / mo.gross_revenue) * 100)
                : 0;
            const isMoPositive = moProfit >= 0;

            return (
              <div
                key={mo.id}
                className={`p-4 sm:p-5 rounded-xl border-2 flex flex-col justify-between space-y-3 ${
                  mo.isCurrent
                    ? 'border-[#20A477] bg-emerald-50/20'
                    : 'border-slate-200 bg-[#F8FAFC]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-extrabold text-[#102B50] text-sm sm:text-base">
                      {mo.month_label}
                    </h4>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        mo.isCurrent
                          ? 'bg-[#20A477] text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {mo.active_days} Hari Operasional
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 mt-1">
                    <strong>{mo.total_orders}</strong> pesanan •{' '}
                    <strong>{mo.total_portions}</strong> porsi terjual
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block">Pendapatan</span>
                      <strong className="text-[#102B50]">
                        {formatRupiah(mo.gross_revenue)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Modal</span>
                      <strong className="text-amber-800">
                        {formatRupiah(mo.capital_outlay)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Keuntungan</span>
                      <strong
                        className={isMoPositive ? 'text-[#20A477]' : 'text-red-600'}
                      >
                        {isMoPositive ? '+' : ''}
                        {formatRupiah(moProfit)} ({moMargin}%)
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-200 text-[11px] text-slate-600 space-y-0.5">
                  <div>
                    <span className="text-slate-400">Menu Terlaris: </span>
                    <strong className="text-[#102B50]">{mo.best_seller_menu}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Belanja Modal: </span>
                    <span>{mo.main_capital_notes}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
   KOMPONEN BERSAMA: DATA LIST CATATAN & PELUNASAN KASBON
   ============================================================================ */
function KasbonLedgerSection({ kasbonRecords, onSettleKasbon, viewerRole }) {
  const totalUnpaidAmount = useMemo(
    () =>
      kasbonRecords
        .filter((q) => !q.kasbon_settled)
        .reduce((sum, q) => sum + (q.kasbon_amount || 0), 0),
    [kasbonRecords]
  );

  const unpaidCount = useMemo(
    () => kasbonRecords.filter((q) => !q.kasbon_settled).length,
    [kasbonRecords]
  );

  return (
    <section
      aria-labelledby={`kasbon-section-title-${viewerRole}`}
      className="bg-white border-2 border-amber-400 rounded-2xl overflow-hidden"
    >
      <div className="px-5 py-4 bg-amber-50/70 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <h3
              id={`kasbon-section-title-${viewerRole}`}
              className="font-bold text-[#102B50] text-sm sm:text-base"
            >
              Data List Catatan Kasbon Kantin ({kasbonRecords.length})
            </h3>
            <p className="text-[11px] text-slate-600">
              {viewerRole === 'staff'
                ? 'Daftar siswa yang memiliki kekurangan bayar / kasbon beserta tombol pelunasan.'
                : 'Daftar catatan kasbon kantin. Silakan lunasi langsung ke petugas kantin.'}
            </p>
          </div>
        </div>

        <span className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 self-start sm:self-center">
          Belum Lunas ({unpaidCount}):{' '}
          <strong className="text-red-700">{formatRupiah(totalUnpaidAmount)}</strong>
        </span>
      </div>

      {kasbonRecords.length === 0 ? (
        <div className="p-8 text-center text-xs sm:text-sm text-slate-400">
          Tidak ada catatan kasbon saat ini. Semua transaksi lunas.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {kasbonRecords.map((item) => {
            const isSettled = Boolean(item.kasbon_settled);
            return (
              <li
                key={item.id}
                className={`p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                  isSettled ? 'bg-emerald-50/20' : 'bg-amber-50/20'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="px-2.5 py-1 rounded-lg bg-[#102B50] text-white text-xs font-extrabold shrink-0">
                    {item.queue_number}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#102B50] text-sm">
                        {item.customer_name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        • {formatTime(item.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {formatOrderSummary(item.items)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 text-xs shrink-0">
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      Total / Dibayar
                    </span>
                    <strong className="text-[#102B50]">
                      {formatRupiah(item.total_price)} /{' '}
                      {formatRupiah(item.cash_paid || 0)}
                    </strong>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      Nominal Kasbon
                    </span>
                    <strong
                      className={isSettled ? 'text-[#20A477]' : 'text-red-700'}
                    >
                      {formatRupiah(item.kasbon_amount)}
                    </strong>
                  </div>

                  {isSettled ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#20A477]/15 text-[#20A477] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Lunas</span>
                    </span>
                  ) : viewerRole === 'staff' ? (
                    <button
                      type="button"
                      onClick={() => onSettleKasbon(item.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#20A477] hover:bg-[#198a63] text-white font-bold transition-colors cursor-pointer"
                    >
                      Tandai Lunas
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 font-bold">
                      Lunasi ke Petugas
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ============================================================================
   KOMPONEN BERSAMA: SISTEM STRUK DIGITAL (DI BAWAH KASBON)
   ============================================================================ */
function ReceiptLedgerSection({
  queues,
  receipts,
  onGenerateReceipt,
  onOpenReceiptModal,
  viewerRole,
}) {
  // Urutkan pesanan dari yang terbaru agar mudah dipilih untuk dibuatkan struk
  const orderedQueues = useMemo(
    () =>
      [...queues].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [queues]
  );

  const [selectedOrderId, setSelectedOrderId] = useState('');

  // Pastikan default pilihan mengarah ke pesanan terbaru yang tersedia
  useEffect(() => {
    if (orderedQueues.length === 0) {
      setSelectedOrderId('');
      return;
    }
    const stillExists = orderedQueues.some((q) => q.id === selectedOrderId);
    if (!stillExists) {
      setSelectedOrderId(orderedQueues[0].id);
    }
  }, [orderedQueues, selectedOrderId]);

  const handleCreateClick = () => {
    if (!selectedOrderId) return;
    onGenerateReceipt(selectedOrderId);
  };

  return (
    <section
      aria-labelledby={`receipt-section-title-${viewerRole}`}
      className="bg-white border-2 border-[#3186DC] rounded-2xl p-5 sm:p-6 space-y-5"
    >
      {/* Header & Tombol "Buatkan Struk" */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3186DC] text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <Receipt className="w-3.5 h-3.5" />
            <span>Sistem Struk Digital IDN Cafetaria</span>
          </div>
          <h3
            id={`receipt-section-title-${viewerRole}`}
            className="text-base sm:text-lg font-bold text-[#102B50]"
          >
            Daftar Struk Pembelian & Bukti Transaksi
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih nomor antrean/pesanan pelanggan lalu tekan tombol{' '}
            <strong>Buatkan Struk</strong> untuk menerbitkan dan menyimpan bukti struk.
          </p>
        </div>

        {/* Kontrol Pilih Pesanan & Tombol "Buatkan Struk" */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <select
            aria-label="Pilih pesanan untuk dibuatkan struk"
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAFC] text-xs sm:text-sm font-semibold text-[#102B50] focus:outline-none focus:border-[#3186DC] min-w-[230px]"
          >
            {orderedQueues.length === 0 ? (
              <option value="">Belum ada pesanan</option>
            ) : (
              orderedQueues.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.queue_number} — {q.customer_name} ({formatRupiah(q.total_price)})
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={handleCreateClick}
            disabled={!selectedOrderId}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
              selectedOrderId
                ? 'bg-[#3186DC] hover:bg-[#256eb8] text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Buatkan Struk</span>
          </button>
        </div>
      </div>

      {/* Tabel Data Daftar Struk yang Telah Dibuat */}
      {receipts.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl text-xs sm:text-sm text-slate-500 bg-[#F8FAFC]">
          Belum ada data struk yang dibuat. Pilih pesanan di atas lalu klik{' '}
          <strong className="text-[#102B50]">Buatkan Struk</strong>.
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-blue-50/70 text-[#102B50] text-xs uppercase border-b border-slate-200">
                <th className="py-3 px-4 font-bold">Kode Struk & Antrean</th>
                <th className="py-3 px-4 font-bold">Nama Pelanggan</th>
                <th className="py-3 px-4 font-bold">Rincian Menu</th>
                <th className="py-3 px-4 font-bold">Total & Pembayaran</th>
                <th className="py-3 px-4 font-bold">Kembalian / Kasbon</th>
                <th className="py-3 px-4 font-bold">Waktu Terbit</th>
                <th className="py-3 px-4 font-bold text-right">Bukti Struk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {receipts.map((rcp) => {
                const hasUnpaidKasbon =
                  (rcp.kasbon_amount || 0) > 0 && !rcp.kasbon_settled;
                return (
                  <tr key={rcp.receipt_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="font-mono text-xs font-extrabold text-[#3186DC]">
                        {rcp.receipt_code}
                      </div>
                      <div className="text-xs font-bold text-[#102B50] mt-0.5">
                        Antrean {rcp.queue_number}
                      </div>
                    </td>

                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="text-xs sm:text-sm font-bold text-[#102B50]">
                        {rcp.customer_name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Oleh: {rcp.issued_by}
                      </div>
                    </td>

                    <td className="py-3 px-4 align-top text-xs text-slate-700">
                      {formatOrderSummary(rcp.items)}
                    </td>

                    <td className="py-3 px-4 align-top whitespace-nowrap text-xs">
                      <div className="font-extrabold text-[#102B50]">
                        {formatRupiah(rcp.total_price)}
                      </div>
                      <div className="text-slate-500">
                        {rcp.payment_method} ({formatRupiah(rcp.cash_paid)})
                      </div>
                    </td>

                    <td className="py-3 px-4 align-top whitespace-nowrap text-xs">
                      {hasUnpaidKasbon ? (
                        <span className="font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          Kasbon {formatRupiah(rcp.kasbon_amount)}
                        </span>
                      ) : (
                        <span className="font-bold text-[#20A477]">
                          {(rcp.kasbon_amount || 0) > 0
                            ? 'Kasbon Lunas'
                            : `Kembali ${formatRupiah(rcp.change_amount)}`}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 align-top whitespace-nowrap text-xs text-slate-600">
                      {formatTime(rcp.issued_at)}
                    </td>

                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenReceiptModal(rcp)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102B50] hover:bg-[#193d6e] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Lihat Struk</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ============================================================================
   MODAL PRATINJAU & CETAK STRUK DIGITAL (GAYA STRUK KASIR MINIMALIS)
   ============================================================================ */
function ReceiptPreviewModal({ receipt, onClose }) {
  const handlePrint = () => {
    try {
      window.print();
    } catch {
      // Abaikan jika lingkungan iframe membatasi dialog print
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102B50]/65 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white border-2 border-[#102B50] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header Modal */}
        <div className="px-5 py-3.5 bg-[#102B50] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#3186DC]" />
            <span id="receipt-modal-title" className="text-sm font-bold">
              Struk Digital • {receipt.receipt_code}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk"
            className="p-1 rounded-lg hover:bg-white/10 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Struk */}
        <div className="p-5 font-mono text-xs text-slate-800 space-y-3 bg-[#F8FAFC]">
          <div className="text-center border-b border-dashed border-slate-300 pb-3">
            <div className="text-base font-black text-[#102B50] tracking-wide">
              CAFÉQ — IDN CAFETARIA
            </div>
            <div className="text-[11px] text-slate-500">
              Less Waiting, Better Serving.
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {new Date(receipt.issued_at).toLocaleString('id-ID')}
            </div>
          </div>

          <div className="space-y-1 border-b border-dashed border-slate-300 pb-3">
            <div className="flex justify-between">
              <span className="text-slate-500">No. Struk</span>
              <span className="font-bold text-[#102B50]">{receipt.receipt_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">No. Antrean</span>
              <span className="font-bold text-[#102B50]">{receipt.queue_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pelanggan</span>
              <span className="font-bold text-[#102B50]">{receipt.customer_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Diterbitkan</span>
              <span>{receipt.issued_by}</span>
            </div>
          </div>

          {/* Item Menu */}
          <div className="space-y-1.5 border-b border-dashed border-slate-300 pb-3">
            <div className="font-bold text-[#102B50] uppercase text-[11px]">
              Rincian Pesanan:
            </div>
            {(receipt.items || []).map((item) => (
              <div key={item.id} className="flex justify-between gap-2">
                <span>
                  {item.qty}x {item.name}
                </span>
                <span className="font-semibold">
                  {formatRupiah(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          {/* Total & Pembayaran */}
          <div className="space-y-1">
            <div className="flex justify-between text-sm font-black text-[#102B50]">
              <span>TOTAL</span>
              <span>{formatRupiah(receipt.total_price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Bayar ({receipt.payment_method})</span>
              <span>{formatRupiah(receipt.cash_paid)}</span>
            </div>
            {(receipt.kasbon_amount || 0) > 0 && !receipt.kasbon_settled ? (
              <div className="flex justify-between font-bold text-red-700">
                <span>SISA KASBON</span>
                <span>{formatRupiah(receipt.kasbon_amount)}</span>
              </div>
            ) : (
              <div className="flex justify-between font-bold text-[#20A477]">
                <span>KEMBALIAN</span>
                <span>{formatRupiah(receipt.change_amount)}</span>
              </div>
            )}
          </div>

          <div className="text-center text-[11px] text-slate-500 pt-2 border-t border-dashed border-slate-300">
            Terima kasih telah berbelanja di IDN Cafetaria!
          </div>
        </div>

        {/* Tombol Aksi Modal */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#3186DC] hover:bg-[#256eb8] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Struk</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-[#102B50] transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}