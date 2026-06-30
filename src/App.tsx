import { useState, useMemo, useRef } from 'react';
import {
  Upload,
  Download,
  RefreshCw,
  Search,
  AlertTriangle,
  CheckCircle2,
  Users,
  BookOpen,
  GraduationCap,
  CalendarDays,
  Plus,
  Trash2,
  Filter,
  Clock,
  Info,
  X,
  AlertCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { DEFAULT_CSV_DATA, parseCSV, CSVRow } from './defaultData';

// Color Palette for Stacked Charts
const COLOR_PALETTE = [
  '#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1',
  '#06b6d4', '#22c55e', '#eab308', '#d946ef', '#a855f7',
  '#3b82f6', '#10b981', '#f43f5e', '#84cc16', '#0284c7'
];

export default function App() {
  // Load initial assignments from the default CSV data
  const [assignments, setAssignments] = useState<CSVRow[]>(() => parseCSV(DEFAULT_CSV_DATA));
  const [fileName, setFileName] = useState<string>("du_lieu_mac_dinh.csv");
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Custom added lecturers
  const [customLecturers, setCustomLecturers] = useState<string[]>([]);
  const [newLecturerName, setNewLecturerName] = useState<string>("");
  const [showAddTeacherModal, setShowAddTeacherModal] = useState<boolean>(false);

  // Form for adding custom teaching assignment
  const [showAddAssignmentForm, setShowAddAssignmentForm] = useState<boolean>(false);
  const [newAssignment, setNewAssignment] = useState({
    mon: "",
    tenMon: "",
    lop: "",
    chuyenNganh: "",
    soSinhVien: 20,
    part: "2 Part",
    giangVien: "Chưa phân công",
    soGioAP: 48
  });

  // Filters state
  const [activeTab, setActiveTab] = useState<'assignment' | 'lecturer' | 'course' | 'class'>('assignment');
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [classFilter, setClassFilter] = useState<string>("all");
  const [lecturerFilter, setLecturerFilter] = useState<string>("all");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // List of all lecturers (extracted from current data + custom added)
  const lecturersList = useMemo(() => {
    const listFromData = Array.from(new Set(assignments.map(a => a.giangVien))).filter(Boolean);
    const combined = Array.from(new Set([...listFromData, ...customLecturers]));
    // Put "Chưa phân công" or empty ones handled specifically
    return combined.filter(name => name !== "Chưa phân công").sort();
  }, [assignments, customLecturers]);

  // Unique Classes list for dropdown
  const classesList = useMemo(() => {
    return Array.from(new Set(assignments.map(a => a.lop))).filter(Boolean).sort();
  }, [assignments]);

  // Unique specializations
  const specializationsList = useMemo(() => {
    return Array.from(new Set(assignments.map(a => a.chuyenNganh))).filter(Boolean).sort();
  }, [assignments]);

  // Reset to default data
  const handleResetData = () => {
    setAssignments(parseCSV(DEFAULT_CSV_DATA));
    setFileName("du_lieu_mac_dinh.csv");
    setCustomLecturers([]);
    setUploadError(null);
  };

  // Handle uploading CSV
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      try {
        const parsed = parseCSV(text);
        if (parsed.length > 0) {
          setAssignments(parsed);
          setCustomLecturers([]); // Reset custom additions
          setUploadError(null);
          setFileName(file.name);
        } else {
          setUploadError("Không thể tìm thấy dòng dữ liệu nào hợp lệ trong file. Vui lòng sử dụng dấu chấm phẩy (;) và cấu trúc đúng.");
        }
      } catch (err) {
        setUploadError("Đã xảy ra lỗi khi đọc file CSV. Vui lòng kiểm tra lại định dạng.");
      }
    };
    reader.readAsText(file);
  };

  // Export current state to CSV
  const handleExportCSV = () => {
    const headers = ["Môn", "Tên môn", "Lớp", "Chuyên ngành", "Số sinh viên cần học", "Part", "Giảng viên", "Số giờ AP"];
    const csvRows = [
      headers.join(";"),
      ...assignments.map(a => [
        a.mon,
        `"${a.tenMon.replace(/"/g, '""')}"`,
        a.lop,
        a.chuyenNganh,
        a.soSinhVien,
        a.part,
        a.giangVien,
        a.soGioAP
      ].join(";"))
    ];

    const csvContent = "\ufeff" + csvRows.join("\n"); // UTF-8 BOM for Excel Vietnamese compatibility
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `phan_cong_giang_day_${fileName.replace(".csv", "")}_updated.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Add custom teacher
  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newLecturerName.trim();
    if (!cleanName) return;
    if (lecturersList.includes(cleanName) || cleanName === "Chưa phân công") {
      alert("Tên giảng viên đã tồn tại!");
      return;
    }
    setCustomLecturers(prev => [...prev, cleanName]);
    setNewLecturerName("");
    setShowAddTeacherModal(false);
  };

  // Add custom assignment row
  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssignment.mon || !newAssignment.tenMon || !newAssignment.lop) {
      alert("Vui lòng nhập đầy đủ Môn, Tên môn và Lớp!");
      return;
    }

    const row: CSVRow = {
      id: `custom-row-${Date.now()}`,
      mon: newAssignment.mon.trim(),
      tenMon: newAssignment.tenMon.trim(),
      lop: newAssignment.lop.trim(),
      chuyenNganh: newAssignment.chuyenNganh.trim(),
      soSinhVien: Number(newAssignment.soSinhVien) || 0,
      part: newAssignment.part.trim(),
      giangVien: newAssignment.giangVien,
      soGioAP: Number(newAssignment.soGioAP) || 0
    };

    setAssignments(prev => [row, ...prev]);
    // Reset form
    setNewAssignment({
      mon: "",
      tenMon: "",
      lop: "",
      chuyenNganh: "",
      soSinhVien: 20,
      part: "2 Part",
      giangVien: "Chưa phân công",
      soGioAP: 48
    });
    setShowAddAssignmentForm(false);
  };

  // Handle teacher dropdown change in assignment table
  const handleTeacherChange = (id: string, newTeacher: string) => {
    setAssignments(prev =>
      prev.map(a => a.id === id ? { ...a, giangVien: newTeacher } : a)
    );
  };

  // Delete an assignment row
  const handleDeleteAssignment = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xoá mục phân công này không?")) {
      setAssignments(prev => prev.filter(a => a.id !== id));
    }
  };

  // ---- FILTER ASSIGNMENTS FOR TABLE ----
  const filteredAssignments = useMemo(() => {
    return assignments.filter(a => {
      const matchesSearch =
        a.mon.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.tenMon.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.lop.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.giangVien.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesClass = classFilter === "all" || a.lop === classFilter;
      const matchesLecturer = lecturerFilter === "all" || a.giangVien === lecturerFilter;

      return matchesSearch && matchesClass && matchesLecturer;
    });
  }, [assignments, searchQuery, classFilter, lecturerFilter]);

  // ---- DYNAMIC DATA FOR TAB 1 CHART (Total hours per teacher) ----
  const teacherHoursChartData = useMemo(() => {
    const dataMap: { [name: string]: number } = {};
    // Ensure we count teachers with 0 hours too or initialized properly
    lecturersList.forEach(l => { dataMap[l] = 0; });
    dataMap["Chưa phân công"] = 0;

    assignments.forEach(a => {
      const gv = a.giangVien || "Chưa phân công";
      dataMap[gv] = (dataMap[gv] || 0) + a.soGioAP;
    });

    // Convert to array and sort descending
    return Object.entries(dataMap)
      .map(([name, hours]) => ({ name, hours }))
      .sort((a, b) => b.hours - a.hours);
  }, [assignments, lecturersList]);

  // ---- DYNAMIC DATA FOR TAB 2: FACULTY ANALYTICS (Stacked Charts) ----
  const facultyAnalyticsData = useMemo(() => {
    // 1. Total hours stacked by class (Lớp)
    // We group by teacher, then find how many hours they teach for each class
    const hoursByClass = lecturersList.map(teacher => {
      const teacherAss = assignments.filter(a => a.giangVien === teacher);
      const row: any = { name: teacher };
      classesList.forEach(cls => {
        const sum = teacherAss.filter(a => a.lop === cls).reduce((total, a) => total + a.soGioAP, 0);
        if (sum > 0) row[cls] = sum;
      });
      return row;
    });

    // 2. Total classes (số lớp) stacked by Course code (môn)
    const classesByCourse = lecturersList.map(teacher => {
      const teacherAss = assignments.filter(a => a.giangVien === teacher);
      const row: any = { name: teacher };
      
      // All unique courses
      const uniqueCourses = Array.from(new Set(assignments.map(a => a.mon)));
      uniqueCourses.forEach(crs => {
        const count = teacherAss.filter(a => a.mon === crs).length;
        if (count > 0) row[crs] = count;
      });
      return row;
    });

    // 3. Total unique courses stacked by class (lớp)
    const coursesByClass = lecturersList.map(teacher => {
      const teacherAss = assignments.filter(a => a.giangVien === teacher);
      const row: any = { name: teacher };
      
      classesList.forEach(cls => {
        const clsAss = teacherAss.filter(a => a.lop === cls);
        const uniqueCoursesInClass = Array.from(new Set(clsAss.map(a => a.mon))).length;
        if (uniqueCoursesInClass > 0) {
          row[cls] = uniqueCoursesInClass;
        }
      });
      return row;
    });

    return {
      hoursByClass,
      classesByCourse,
      coursesByClass
    };
  }, [assignments, lecturersList, classesList]);

  // ---- DYNAMIC DATA FOR TAB 3: COURSE ANALYTICS ----
  const courseAnalyticsData = useMemo(() => {
    const uniqueCourses = Array.from(new Set(assignments.map(a => a.mon))).filter(Boolean);
    
    const courseStats = uniqueCourses.map(mon => {
      const courseAss = assignments.filter(a => a.mon === mon);
      const name = courseAss[0]?.tenMon || mon;
      const totalStudents = courseAss.reduce((sum, a) => sum + a.soSinhVien, 0);
      const uniqueTeachers = Array.from(new Set(courseAss.map(a => a.giangVien).filter(gv => gv && gv !== "Chưa phân công")));
      
      return {
        code: mon,
        name: name,
        totalStudents,
        teacherCount: uniqueTeachers.length,
        teachers: uniqueTeachers
      };
    }).sort((a, b) => b.totalStudents - a.totalStudents);

    // Find course(s) with MOST and FEWEST teachers (excluding "Chưa phân công" from counts)
    const coursesWithTeachers = courseStats.filter(c => c.teacherCount > 0);
    
    let mostTeachersCourses: typeof courseStats = [];
    let fewestTeachersCourses: typeof courseStats = [];

    if (coursesWithTeachers.length > 0) {
      const sortedByTeacherCount = [...coursesWithTeachers].sort((a, b) => b.teacherCount - a.teacherCount);
      const maxCount = sortedByTeacherCount[0].teacherCount;
      const minCount = sortedByTeacherCount[sortedByTeacherCount.length - 1].teacherCount;

      mostTeachersCourses = sortedByTeacherCount.filter(c => c.teacherCount === maxCount);
      fewestTeachersCourses = sortedByTeacherCount.filter(c => c.teacherCount === minCount);
    }

    return {
      courseStats,
      mostTeachersCourses,
      fewestTeachersCourses
    };
  }, [assignments]);

  // ---- DYNAMIC DATA FOR TAB 4: CLASS ANALYTICS & REPEATED TEACHERS ----
  const classAnalyticsData = useMemo(() => {
    return classesList.map(cls => {
      const classAss = assignments.filter(a => a.lop === cls);
      
      // Map each teacher to their courses in this class
      const teacherCoursesMap: { [teacher: string]: string[] } = {};
      classAss.forEach(ass => {
        const gv = ass.giangVien;
        if (gv && gv !== "Chưa phân công") {
          if (!teacherCoursesMap[gv]) {
            teacherCoursesMap[gv] = [];
          }
          if (!teacherCoursesMap[gv].includes(ass.mon)) {
            teacherCoursesMap[gv].push(ass.mon);
          }
        }
      });

      // Find teachers repeated in this class
      const repeatedTeachers = Object.entries(teacherCoursesMap)
        .filter(([_, courses]) => courses.length > 1)
        .map(([teacher, courses]) => ({
          teacher,
          coursesCount: courses.length,
          courses
        }));

      return {
        className: cls,
        specialization: classAss[0]?.chuyenNganh || "N/A",
        assignmentsCount: classAss.length,
        totalStudents: classAss.reduce((sum, a) => sum + a.soSinhVien, 0),
        assignments: classAss,
        repeatedTeachers,
        hasConflict: repeatedTeachers.length > 0
      };
    });
  }, [assignments, classesList]);

  // Global KPI figures
  const globalKpis = useMemo(() => {
    const totalStudents = assignments.reduce((sum, a) => sum + a.soSinhVien, 0);
    const totalCourses = Array.from(new Set(assignments.map(a => a.mon))).length;
    const totalClasses = classesList.length;
    const totalLecturers = lecturersList.length;
    
    // Count how many classes have repeated teachers
    const classesWithConflicts = classAnalyticsData.filter(c => c.hasConflict).length;

    return {
      totalStudents,
      totalCourses,
      totalClasses,
      totalLecturers,
      classesWithConflicts
    };
  }, [assignments, classesList, lecturersList, classAnalyticsData]);

  // Color mapper helper for static classes/courses list
  const uniqueCoursesAll = useMemo(() => {
    return Array.from(new Set(assignments.map(a => a.mon))).sort();
  }, [assignments]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="app_root">
      
      {/* 1. Elegant Global Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm" id="main_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-100 flex items-center justify-center">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Hệ Thống Phân Công Lịch Dạy &amp; Phân Tích Trực Quan</h1>
              <p className="text-xs text-slate-500 mt-0.5">Dành cho Trưởng Bộ Môn Công Nghệ Thông Tin</p>
            </div>
          </div>
          
          {/* File management & Preset buttons in Header */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-indigo-100"
              title="Tải tệp dữ liệu CSV (.csv phân tách bằng dấu chấm phẩy)"
              id="btn_upload_csv"
            >
              <Upload className="h-4 w-4" />
              Tải CSV Mới
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".csv"
              className="hidden"
            />
            
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
              title="Tải xuống tệp CSV đã chỉnh sửa"
              id="btn_export_csv"
            >
              <Download className="h-4 w-4" />
              Xuất File Phân Công
            </button>

            <button
              onClick={handleResetData}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              title="Khôi phục lại dữ liệu mẫu ban đầu"
              id="btn_reset_data"
            >
              <RefreshCw className="h-4 w-4" />
              Dữ Liệu Mẫu
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Status bar showing current file and upload error */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl text-xs text-slate-600 border border-slate-200">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Tệp hiện tại:</span>
            <span className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-mono font-medium">{fileName}</span>
            <span className="text-slate-400">|</span>
            <span>Phân tách bằng dấu chấm phẩy (;)</span>
          </div>
          <div className="text-slate-500">
            Tổng cộng <span className="font-semibold text-slate-800">{assignments.length}</span> dòng phân công
          </div>
        </div>

        {uploadError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-start gap-3 shadow-sm">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Lỗi tải file CSV</p>
              <p className="text-xs mt-0.5 text-rose-700">{uploadError}</p>
            </div>
            <button onClick={() => setUploadError(null)} className="ml-auto text-rose-400 hover:text-rose-600">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* 2. Visual KPI Dash Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4" id="kpi_ribbon">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Tổng số môn</p>
              <h3 className="text-xl font-bold text-slate-950 mt-0.5">{globalKpis.totalCourses}</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="bg-sky-50 text-sky-600 p-3 rounded-xl">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Tổng số lớp</p>
              <h3 className="text-xl font-bold text-slate-950 mt-0.5">{globalKpis.totalClasses}</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Tổng giảng viên</p>
              <h3 className="text-xl font-bold text-slate-950 mt-0.5">{globalKpis.totalLecturers}</h3>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="bg-amber-50 text-amber-600 p-3 rounded-xl">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Tổng SV cần học</p>
              <h3 className="text-xl font-bold text-slate-950 mt-0.5">{globalKpis.totalStudents.toLocaleString()}</h3>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border shadow-sm flex items-center gap-4 col-span-2 md:col-span-1 transition-all ${globalKpis.classesWithConflicts > 0 ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-white border-slate-200'}`}>
            <div className={`p-3 rounded-xl ${globalKpis.classesWithConflicts > 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
              {globalKpis.classesWithConflicts > 0 ? <AlertTriangle className="h-6 w-6 animate-pulse" /> : <CheckCircle2 className="h-6 w-6" />}
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Lớp bị lặp GV</p>
              <h3 className={`text-xl font-bold mt-0.5 ${globalKpis.classesWithConflicts > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                {globalKpis.classesWithConflicts} {globalKpis.classesWithConflicts > 0 ? 'Lớp ⚠️' : 'An toàn'}
              </h3>
            </div>
          </div>
        </div>

        {/* 3. Tab Management Section */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" id="tabs_container">
          
          {/* Tab Headers */}
          <div className="border-b border-slate-200 bg-slate-50/50 p-2 flex flex-wrap gap-1">
            <button
              onClick={() => setActiveTab('assignment')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'assignment' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
              id="tab_header_assignment"
            >
              <CalendarDays className="h-4.5 w-4.5 text-indigo-600" />
              Tab Phân Công
            </button>
            <button
              onClick={() => setActiveTab('lecturer')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'lecturer' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
              id="tab_header_lecturer"
            >
              <Users className="h-4.5 w-4.5 text-indigo-600" />
              Phân Tích Giảng Viên (Xếp Chồng)
            </button>
            <button
              onClick={() => setActiveTab('course')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'course' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
              id="tab_header_course"
            >
              <BookOpen className="h-4.5 w-4.5 text-indigo-600" />
              Phân Tích Môn Học
            </button>
            <button
              onClick={() => setActiveTab('class')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${activeTab === 'class' ? 'bg-white text-indigo-700 shadow-sm border border-slate-200' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}
              id="tab_header_class"
            >
              <GraduationCap className="h-4.5 w-4.5 text-indigo-600" />
              Phân Tích Lớp Học &amp; Cảnh Báo
            </button>
          </div>

          {/* Tab Content Body */}
          <div className="p-4 sm:p-6" id="tab_content_wrapper">
            
            {/* TAB 1: ASSIGNMENT TAB */}
            {activeTab === 'assignment' && (
              <div className="space-y-6" id="view_assignment_tab">
                
                {/* Intro / Context Banner */}
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex items-start gap-3">
                  <Info className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-indigo-950">
                    <span className="font-semibold">Hướng dẫn sử dụng:</span> Tại đây bạn có thể xem lại bảng phân công giảng dạy chi tiết. Sử dụng dropdown tại cột <strong className="font-semibold text-indigo-900">"Giảng viên"</strong> để gán lại giảng viên khác. Biểu đồ tổng số giờ dạy bên tay phải sẽ tự động cập nhật động theo thời gian thực! Bạn cũng có thể lọc theo Lớp hoặc Giảng viên, hoặc thêm giảng viên mới.
                  </div>
                </div>

                {/* Sub-actions toolbar */}
                <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
                  
                  {/* Search and filter inputs */}
                  <div className="flex flex-col sm:flex-row gap-2 flex-1">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Tìm theo môn, lớp, giảng viên..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                      />
                    </div>
                    
                    <div className="flex gap-2">
                      <div className="relative">
                        <select
                          value={classFilter}
                          onChange={(e) => setClassFilter(e.target.value)}
                          className="pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer appearance-none min-w-[120px]"
                        >
                          <option value="all">Tất cả Lớp</option>
                          {classesList.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        <Filter className="absolute right-2.5 top-3 h-3 w-3 text-slate-400 pointer-events-none" />
                      </div>

                      <div className="relative">
                        <select
                          value={lecturerFilter}
                          onChange={(e) => setLecturerFilter(e.target.value)}
                          className="pl-3 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer appearance-none min-w-[140px]"
                        >
                          <option value="all">Tất cả GV</option>
                          <option value="Chưa phân công">Chưa phân công</option>
                          {lecturersList.map(l => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                        <Filter className="absolute right-2.5 top-3 h-3 w-3 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Add Buttons */}
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => setShowAddTeacherModal(true)}
                      className="inline-flex items-center gap-1 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Thêm Giảng Viên Mới
                    </button>
                    
                    <button
                      onClick={() => setShowAddAssignmentForm(!showAddAssignmentForm)}
                      className={`inline-flex items-center gap-1 px-3 py-2 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer ${showAddAssignmentForm ? 'bg-slate-700 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    >
                      {showAddAssignmentForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      {showAddAssignmentForm ? 'Hủy' : 'Thêm Phân Công'}
                    </button>
                  </div>
                </div>

                {/* Add Assignment Form Panel (if toggled) */}
                {showAddAssignmentForm && (
                  <form onSubmit={handleAddAssignment} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4 animate-fadeIn">
                    <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                      <Plus className="h-4 w-4 text-indigo-600" />
                      Nhập thông tin phân công giảng dạy mới
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Mã Môn *</label>
                        <input
                          type="text"
                          required
                          placeholder="ví dụ: COMP1845"
                          value={newAssignment.mon}
                          onChange={(e) => setNewAssignment(prev => ({ ...prev, mon: e.target.value }))}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                      
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Tên Môn Học *</label>
                        <input
                          type="text"
                          required
                          placeholder="ví dụ: Systems Development"
                          value={newAssignment.tenMon}
                          onChange={(e) => setNewAssignment(prev => ({ ...prev, tenMon: e.target.value }))}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Lớp Học *</label>
                        <input
                          type="text"
                          required
                          placeholder="ví dụ: CO1404"
                          value={newAssignment.lop}
                          onChange={(e) => setNewAssignment(prev => ({ ...prev, lop: e.target.value }))}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Chuyên Ngành</label>
                        <input
                          type="text"
                          placeholder="ví dụ: 3+0 COMP&AI"
                          value={newAssignment.chuyenNganh}
                          onChange={(e) => setNewAssignment(prev => ({ ...prev, chuyenNganh: e.target.value }))}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Số Sinh Viên</label>
                        <input
                          type="number"
                          value={newAssignment.soSinhVien}
                          onChange={(e) => setNewAssignment(prev => ({ ...prev, soSinhVien: parseInt(e.target.value) || 0 }))}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Giờ AP (Số Giờ)</label>
                        <input
                          type="number"
                          value={newAssignment.soGioAP}
                          onChange={(e) => setNewAssignment(prev => ({ ...prev, soGioAP: parseFloat(e.target.value) || 0 }))}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Giảng Viên Phân Công</label>
                        <select
                          value={newAssignment.giangVien}
                          onChange={(e) => setNewAssignment(prev => ({ ...prev, giangVien: e.target.value }))}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer"
                        >
                          <option value="Chưa phân công">Chưa phân công</option>
                          {lecturersList.map(l => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={() => setShowAddAssignmentForm(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        Huỷ bỏ
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm cursor-pointer"
                      >
                        Lưu Phân Công Mới
                      </button>
                    </div>
                  </form>
                )}

                {/* Add Teacher Dialog Overlay (Simple Inline Form) */}
                {showAddTeacherModal && (
                  <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-xl animate-zoomIn">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-base font-bold text-slate-950">Thêm Giảng Viên Mới</h4>
                        <button onClick={() => setShowAddTeacherModal(false)} className="text-slate-400 hover:text-slate-600">
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                      
                      <form onSubmit={handleAddTeacher} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1">Tên viết tắt / Email ID *</label>
                          <input
                            type="text"
                            required
                            placeholder="ví dụ: hiepnd12, thuannt5"
                            value={newLecturerName}
                            onChange={(e) => setNewLecturerName(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:outline-none"
                            autoFocus
                          />
                          <p className="text-[10px] text-slate-400 mt-1">Giảng viên mới sẽ xuất hiện trong tất cả các dropdown phân công.</p>
                        </div>
                        
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-150">
                          <button
                            type="button"
                            onClick={() => setShowAddTeacherModal(false)}
                            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
                          >
                            Huỷ
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm"
                          >
                            Thêm Giảng Viên
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* Main Tab 1 Grid (Table vs. Chart) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left Column: Assignments Table (7 cols) */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="border-b border-slate-150 bg-slate-50/50 px-4 py-3.5 flex justify-between items-center">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-indigo-600" />
                        Bảng danh sách phân công ({filteredAssignments.length} / {assignments.length})
                      </h4>
                      {searchQuery || classFilter !== "all" || lecturerFilter !== "all" ? (
                        <button
                          onClick={() => {
                            setSearchQuery("");
                            setClassFilter("all");
                            setLecturerFilter("all");
                          }}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                        >
                          Xoá bộ lọc
                        </button>
                      ) : null}
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-slate-150 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            <th className="px-4 py-3">Môn học</th>
                            <th className="px-4 py-3">Lớp &amp; Ngành</th>
                            <th className="px-4 py-3">Giảng viên phân công</th>
                            <th className="px-4 py-3 text-center">Giờ AP</th>
                            <th className="px-4 py-3 text-center">Hành động</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredAssignments.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-4 py-12 text-center text-slate-400 text-xs">
                                <AlertTriangle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                                Không tìm thấy kết quả phù hợp với bộ lọc hiện tại.
                              </td>
                            </tr>
                          ) : (
                            filteredAssignments.map((row) => (
                              <tr key={row.id} className="hover:bg-slate-50/50 transition-colors group">
                                
                                {/* Mon & Ten Mon column */}
                                <td className="px-4 py-3">
                                  <div className="font-bold text-slate-900">{row.mon}</div>
                                  <div className="text-[11px] text-slate-500 line-clamp-1 max-w-[180px] sm:max-w-[240px]" title={row.tenMon}>
                                    {row.tenMon}
                                  </div>
                                </td>

                                {/* Lop & Chuyen nganh */}
                                <td className="px-4 py-3">
                                  <div className="font-semibold text-slate-800">{row.lop}</div>
                                  {row.chuyenNganh ? (
                                    <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 mt-0.5">
                                      {row.chuyenNganh}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-slate-400 italic">Đại trà</span>
                                  )}
                                </td>

                                {/* Lecturer Select Dropdown */}
                                <td className="px-4 py-3">
                                  <div className="relative">
                                    <select
                                      value={row.giangVien}
                                      onChange={(e) => handleTeacherChange(row.id, e.target.value)}
                                      className={`w-full pl-2.5 pr-8 py-1.5 border rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer appearance-none transition-all ${
                                        row.giangVien === 'Chưa phân công'
                                          ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                                      }`}
                                    >
                                      <option value="Chưa phân công" className="text-amber-800 font-semibold bg-amber-50">⚠️ Chưa phân công</option>
                                      {lecturersList.map((teacher) => (
                                        <option key={teacher} value={teacher} className="text-slate-800">
                                          👤 {teacher}
                                        </option>
                                      ))}
                                    </select>
                                    <Filter className="absolute right-2 top-2.5 h-3 w-3 text-slate-400 pointer-events-none" />
                                  </div>
                                </td>

                                {/* Hours AP */}
                                <td className="px-4 py-3 text-center font-mono text-xs font-bold text-slate-700">
                                  {row.soGioAP}h
                                </td>

                                {/* Delete row action */}
                                <td className="px-4 py-3 text-center">
                                  <button
                                    onClick={() => handleDeleteAssignment(row.id)}
                                    className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                    title="Xoá mục phân công này"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </td>

                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Right Column: Interactive Hours BarChart (5 cols) */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col">
                    <div className="mb-4">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Clock className="h-4.5 w-4.5 text-indigo-600" />
                        Biểu đồ tổng giờ giảng của giảng viên (AP)
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">Biểu đồ sắp xếp từ cao đến thấp và cập nhật động khi bạn thay đổi phân công.</p>
                    </div>

                    <div className="flex-1 min-h-[350px] w-full" id="teacher_hours_chart_container">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={teacherHoursChartData}
                          layout="vertical"
                          margin={{ top: 10, right: 20, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                          <XAxis type="number" stroke="#94a3b8" fontSize={10} unit="h" />
                          <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                            itemStyle={{ color: '#38bdf8' }}
                            formatter={(value: any) => [`${value} giờ dạy`, 'Tổng số giờ AP']}
                          />
                          <Bar dataKey="hours" radius={[0, 4, 4, 0]}>
                            {teacherHoursChartData.map((entry, index) => {
                              // Highlight "Chưa phân công" or teachers with high loads
                              let barColor = '#4f46e5'; // standard indigo
                              if (entry.name === 'Chưa phân công') barColor = '#f59e0b'; // warning amber
                              else if (entry.hours > 120) barColor = '#ef4444'; // critical red (>120h)
                              else if (entry.hours > 80) barColor = '#8b5cf6'; // moderate purple
                              
                              return <Cell key={`cell-${index}`} fill={barColor} />;
                            })}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="border-t border-slate-100 pt-3 mt-3 flex flex-wrap gap-4 text-[10px] justify-center">
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-rose-500 rounded-sm"></span> Cực cao (&gt;120h)</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-purple-500 rounded-sm"></span> Cao (80h-120h)</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-indigo-600 rounded-sm"></span> Bình thường (&lt;80h)</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-500 rounded-sm"></span> Chưa phân công</span>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB 2: FACULTY ANALYTICS (STACKED CHARTS) */}
            {activeTab === 'lecturer' && (
              <div className="space-y-8 animate-fadeIn" id="view_faculty_analytics_tab">
                
                {/* Intro Banner */}
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex items-start gap-3">
                  <Info className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-indigo-950">
                    <span className="font-semibold">Chi tiết biểu đồ xếp chồng:</span> Dưới đây là phân tích chi tiết cho từng giảng viên. Các biểu đồ xếp chồng cho phép bạn so sánh không chỉ tổng số lượng mà còn cơ cấu phân phối (theo Lớp hoặc Môn học) của từng thầy cô, giúp cân đối tải trọng công việc một cách tối đa.
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8">
                  
                  {/* Chart 1: Stacked hours by class */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-3 h-3 bg-indigo-600 rounded-full inline-block"></span>
                        1. Biểu đồ xếp chồng: Tổng số giờ giảng dạy (Phân rã theo Lớp)
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Mỗi cột biểu diễn tổng số giờ AP của giảng viên đó. Các đoạn màu khác nhau biểu diễn các Lớp khác nhau mà thầy cô đứng lớp.
                      </p>
                    </div>

                    <div className="h-[400px] w-full" id="stacked_hours_by_class_chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={facultyAnalyticsData.hoursByClass}
                          margin={{ top: 20, right: 30, left: 10, bottom: 40 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={11} angle={-30} textAnchor="end" interval={0} height={60} />
                          <YAxis stroke="#64748b" fontSize={11} unit="h" label={{ value: 'Số giờ AP', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#64748b', fontSize: 11 } }} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                            formatter={(value: any, name: any) => [`${value} giờ`, `Lớp: ${name}`]}
                          />
                          <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '15px' }} />
                          {classesList.map((cls, idx) => (
                            <Bar
                              key={cls}
                              dataKey={cls}
                              stackId="hoursStack"
                              fill={getColor(cls, classesList)}
                            />
                          ))}
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Grid for Chart 2 & 3 */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    
                    {/* Chart 2: Stacked classes count by course */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <span className="w-3 h-3 bg-sky-500 rounded-full inline-block"></span>
                          2. Biểu đồ xếp chồng: Tổng số lớp giảng dạy (Phân rã theo Môn)
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Tổng số lớp mà từng giảng viên đang đứng. Màu sắc phân biệt các Môn học khác nhau.
                        </p>
                      </div>

                      <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={facultyAnalyticsData.classesByCourse}
                            margin={{ top: 20, right: 10, left: 0, bottom: 40 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={11} angle={-30} textAnchor="end" interval={0} height={60} />
                            <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} label={{ value: 'Số lượng lớp', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#64748b', fontSize: 11 } }} />
                            <Tooltip
                              contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                              formatter={(value: any, name: any) => [`${value} lớp`, `Môn: ${name}`]}
                            />
                            {uniqueCoursesAll.map((crs, idx) => (
                              <Bar
                                key={crs}
                                dataKey={crs}
                                stackId="classStack"
                                fill={getColor(crs, uniqueCoursesAll)}
                              />
                            ))}
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Chart 3: Stacked unique courses count by class */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <span className="w-3 h-3 bg-emerald-500 rounded-full inline-block"></span>
                          3. Biểu đồ xếp chồng: Tổng số môn học (Phân rã theo Lớp)
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Số lượng môn học giảng dạy của từng giáo viên. Màu sắc phân biệt các lớp học mà giảng viên giảng dạy.
                        </p>
                      </div>

                      <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={facultyAnalyticsData.coursesByClass}
                            margin={{ top: 20, right: 10, left: 0, bottom: 40 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={11} angle={-30} textAnchor="end" interval={0} height={60} />
                            <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} label={{ value: 'Số lượng môn học', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#64748b', fontSize: 11 } }} />
                            <Tooltip
                              contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                              formatter={(value: any, name: any) => [`${value} môn`, `Lớp: ${name}`]}
                            />
                            {classesList.map((cls, idx) => (
                              <Bar
                                key={cls}
                                dataKey={cls}
                                stackId="courseStack"
                                fill={getColor(cls, classesList)}
                              />
                            ))}
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* TAB 3: COURSE ANALYTICS */}
            {activeTab === 'course' && (
              <div className="space-y-6 animate-fadeIn" id="view_course_analytics_tab">
                
                {/* Highlights section: Most and Least teachers */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Card: Most Teachers */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider bg-emerald-100 px-2.5 py-1 rounded-full">
                      Môn được nhiều giảng viên tham gia dạy nhất
                    </span>
                    <div className="mt-3 space-y-3">
                      {courseAnalyticsData.mostTeachersCourses.map(crs => (
                        <div key={crs.code} className="flex justify-between items-start">
                          <div>
                            <h5 className="font-bold text-slate-900 text-sm">{crs.code} - {crs.name}</h5>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Giảng viên giảng dạy: <span className="font-semibold text-slate-700">{crs.teachers.join(', ')}</span>
                            </p>
                          </div>
                          <div className="bg-emerald-600 text-white font-extrabold text-xs px-2.5 py-1 rounded-lg shrink-0">
                            {crs.teacherCount} GV đứng lớp
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card: Least Teachers */}
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-xs">
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider bg-amber-100 px-2.5 py-1 rounded-full">
                      Môn có ít giảng viên giảng dạy nhất
                    </span>
                    <div className="mt-3 space-y-3">
                      {courseAnalyticsData.fewestTeachersCourses.map(crs => (
                        <div key={crs.code} className="flex justify-between items-start">
                          <div>
                            <h5 className="font-bold text-slate-900 text-sm">{crs.code} - {crs.name}</h5>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Giảng viên giảng dạy: <span className="font-semibold text-slate-700">{crs.teachers.join(', ') || 'Chưa phân công'}</span>
                            </p>
                          </div>
                          <div className="bg-amber-600 text-white font-extrabold text-xs px-2.5 py-1 rounded-lg shrink-0">
                            {crs.teacherCount} GV đứng lớp
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Subject Visual Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Students count chart */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Users className="h-4.5 w-4.5 text-indigo-600" />
                        Tổng số lượng sinh viên cần học theo từng môn
                      </h4>
                      <p className="text-xs text-slate-400">Thể hiện nhu cầu số lượng sinh viên cần đào tạo cho từng môn học học kỳ này.</p>
                    </div>

                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={courseAnalyticsData.courseStats}
                          margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis dataKey="code" stroke="#64748b" fontSize={9} />
                          <YAxis stroke="#64748b" fontSize={9} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                            formatter={(value: any, name: any) => [`${value} sinh viên`, 'Tổng sinh viên học']}
                          />
                          <Bar dataKey="totalStudents" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Lecturer count per course chart */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Users className="h-4.5 w-4.5 text-indigo-600" />
                        Số lượng giáo viên tham gia đứng lớp theo môn
                      </h4>
                      <p className="text-xs text-slate-400">Các môn có nhiều thầy cô tham gia dạy giúp linh động điều chuyển lịch dễ dàng hơn.</p>
                    </div>

                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={courseAnalyticsData.courseStats}
                          margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis dataKey="code" stroke="#64748b" fontSize={9} />
                          <YAxis stroke="#64748b" fontSize={9} allowDecimals={false} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                            formatter={(value: any, name: any) => [`${value} giảng viên`, 'Số giáo viên dạy']}
                          />
                          <Bar dataKey="teacherCount" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                </div>

                {/* Complete table list of Courses */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-150">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Bảng Thống Kê Tổng Hợp Theo Môn Học</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-150 bg-slate-100 text-slate-500 font-bold uppercase">
                          <th className="px-4 py-2.5">Mã môn</th>
                          <th className="px-4 py-2.5">Tên môn</th>
                          <th className="px-4 py-2.5 text-center">Tổng sinh viên</th>
                          <th className="px-4 py-2.5 text-center">Số giảng viên dạy</th>
                          <th className="px-4 py-2.5">Danh sách giảng viên đã phân công</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {courseAnalyticsData.courseStats.map(crs => (
                          <tr key={crs.code} className="hover:bg-slate-50/50">
                            <td className="px-4 py-3 font-bold text-indigo-700">{crs.code}</td>
                            <td className="px-4 py-3 text-slate-800 font-medium">{crs.name}</td>
                            <td className="px-4 py-3 text-center font-mono font-bold text-slate-700">{crs.totalStudents}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] ${crs.teacherCount > 1 ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-700'}`}>
                                {crs.teacherCount} GV
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {crs.teachers.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {crs.teachers.map(t => (
                                    <span key={t} className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono text-[10px] font-semibold">
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-rose-500 font-semibold italic text-[10px]">⚠️ Chưa phân công cho ai!</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 4: CLASS ANALYTICS & CONFLICT ALERT */}
            {activeTab === 'class' && (
              <div className="space-y-6 animate-fadeIn" id="view_class_analytics_tab">
                
                {/* Big Warning Alert Card at top if any conflicts exist */}
                {globalKpis.classesWithConflicts > 0 ? (
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start gap-4 shadow-sm animate-pulse-subtle">
                    <div className="bg-rose-100 text-rose-700 p-3 rounded-xl shrink-0">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-rose-950">Phát hiện lặp lại giảng viên giảng dạy!</h4>
                      <p className="text-sm text-rose-800">
                        Có <strong className="font-extrabold">{globalKpis.classesWithConflicts} lớp học</strong> đang bị trùng lặp giảng viên (cùng một thầy cô đứng lớp dạy từ 2 môn trở lên cho cùng một lớp). Điều này có thể dẫn đến quá tải khối lượng tiếp thu cho học sinh hoặc lịch trùng lặp cục bộ của giảng viên.
                      </p>
                      <div className="text-xs text-rose-700 font-medium pt-1.5">
                        👉 Vui lòng kéo xuống các lớp có đánh dấu <span className="bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded font-bold">LẶP GIẢNG VIÊN ⚠️</span> bên dưới để tiến hành điều chuyển ở Tab Phân Công.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-start gap-4 shadow-sm">
                    <div className="bg-emerald-100 text-emerald-700 p-3 rounded-xl shrink-0">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-emerald-950 font-sans">Mọi lớp học đều an toàn!</h4>
                      <p className="text-sm text-emerald-800">
                        Tuyệt vời! Không phát hiện bất cứ trường hợp nào lặp lại giảng viên trong một lớp học. Tất cả các giáo viên đứng lớp của từng lớp đều là duy nhất cho từng môn.
                      </p>
                    </div>
                  </div>
                )}

                {/* Compact grid of Class Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="class_cards_grid">
                  {classAnalyticsData.map(clsData => (
                    <div
                      key={clsData.className}
                      className={`rounded-2xl border bg-white shadow-sm overflow-hidden flex flex-col transition-all ${
                        clsData.hasConflict
                          ? 'border-rose-200 ring-2 ring-rose-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {/* Class Header info */}
                      <div className={`px-4 py-3.5 flex justify-between items-center border-b ${
                        clsData.hasConflict ? 'bg-rose-50/50 border-rose-100' : 'bg-slate-50/50 border-slate-100'
                      }`}>
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">{clsData.className}</h4>
                          <span className="text-[10px] text-slate-500 font-semibold">{clsData.specialization}</span>
                        </div>
                        
                        {/* Status Badge */}
                        {clsData.hasConflict ? (
                          <span className="inline-flex items-center gap-0.5 bg-rose-100 text-rose-800 font-bold text-[9px] px-2 py-1 rounded-full border border-rose-200 uppercase tracking-wider animate-bounce-subtle">
                            <AlertTriangle className="h-3 w-3" />
                            Lặp GV ({clsData.repeatedTeachers.length})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 bg-emerald-100 text-emerald-800 font-bold text-[9px] px-2 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
                            <CheckCircle2 className="h-3 w-3" />
                            An toàn
                          </span>
                        )}
                      </div>

                      {/* Class course table / breakdown */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Môn học học kỳ này ({clsData.assignmentsCount}):</p>
                          <div className="space-y-2">
                            {clsData.assignments.map(ass => {
                              // Check if teacher for this assignment is one of the repeated teachers
                              const isRepeated = clsData.repeatedTeachers.some(r => r.teacher === ass.giangVien);
                              
                              return (
                                <div key={ass.id} className={`flex items-center justify-between p-2 rounded-lg text-xs border ${
                                  isRepeated
                                    ? 'bg-rose-50/30 border-rose-100'
                                    : 'bg-slate-50 border-slate-100'
                                }`}>
                                  <div className="truncate pr-2">
                                    <span className="font-bold text-slate-800 font-mono">{ass.mon}</span>
                                    <span className="text-[10px] text-slate-400 block truncate" title={ass.tenMon}>{ass.tenMon}</span>
                                  </div>
                                  <div className={`font-mono font-bold text-[11px] shrink-0 px-2 py-0.5 rounded ${
                                    isRepeated
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-indigo-50 text-indigo-800'
                                  }`}>
                                    👤 {ass.giangVien || 'Chưa phân'}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Repeated teacher details block */}
                        {clsData.hasConflict && (
                          <div className="bg-rose-50 border border-rose-150 rounded-xl p-3 space-y-1.5">
                            <p className="text-[10px] font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Chi tiết trùng lặp giảng viên:
                            </p>
                            <div className="space-y-1">
                              {clsData.repeatedTeachers.map(rep => (
                                <p key={rep.teacher} className="text-[11px] text-rose-950 font-medium">
                                  Giảng viên <strong className="font-bold text-rose-700 font-mono">"{rep.teacher}"</strong> đang dạy cùng lúc <strong className="font-bold text-rose-700">{rep.coursesCount} môn</strong> ({rep.courses.join(', ')}) cho lớp này.
                                </p>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="text-[10px] text-slate-400 flex justify-between pt-2 border-t border-slate-100">
                          <span>Sĩ số học sinh: <strong className="font-semibold text-slate-700">{clsData.totalStudents} SV</strong></span>
                          <span className="italic font-mono">Dữ liệu phân công</span>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>

              </div>
            )}

          </div>

        </div>

      </main>

      {/* Footer footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 mt-12 text-center text-xs space-y-2">
        <p className="text-slate-300 font-medium">Hệ Thống Quản Lý Giáo Trình &amp; Phân Công Lịch Giảng Dạy - AI Studio Build</p>
        <p>© 2026 Khoa Công Nghệ Thông Tin. Thiết kế tối ưu hóa trực quan cho Trưởng Bộ Môn.</p>
      </footer>

    </div>
  );
}

// Color mapper helper based on unique values and palette
function getColor(item: string, itemsList: string[]) {
  const index = itemsList.indexOf(item);
  if (index === -1) return '#94a3b8';
  return COLOR_PALETTE[index % COLOR_PALETTE.length];
}
