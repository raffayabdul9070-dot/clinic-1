import React, { createContext, useContext, useState, useEffect } from 'react';

export const DOCTOR_INFO = {
  name: 'Prof. Dr. Ruqqia Sultana',
  nameUrdu: 'پروفیسر ڈاکٹر رقیہ سلطانہ',
  title: 'GYNAECOLOGIST',
  degrees: ['M.B.B.S', 'F.C.P.S (PAK)', 'M.R.C.O.G (U.K)', 'Master Certification Urogynae (U.K)'],
  pmdc: '6429-N',
  college: 'Ayub Medical College Abbottabad',
  clinicName: 'Dr. Ruqqia Sultana Clinic & Maternity Home',
  address: 'Behind Mubarik Plaza, Opp Muqaddas Tower, Mansehra Road, Mandian, Abbottabad, KPK',
  phone: '0992-412531',
  opdTiming: '3 PM to 8 PM (Mon-Sat)',
  emergency: '24/7 Available',
  holiday: 'Sunday (except emergency)'
};

const DataContext = createContext();

export const useData = () => useContext(DataContext);

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// Demo users with new role structure
const USERS = [
  { username: 'reception', password: 'reception123', role: 'receptionist', name: 'Receptionist' },
  { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
  { username: 'doctor', password: 'doctor123', role: 'doctor', name: 'Doctor/Nurse' },
  { username: 'lab', password: 'lab123', role: 'lab', name: 'Lab Technician' }
];

export const DataProvider = ({ children }) => {
  // State for all data
  const [patients, setPatients] = useState([]);
  const [birthRecords, setBirthRecords] = useState([]);
  const [bills, setBills] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [news, setNews] = useState([]);
  const [sliderImages, setSliderImages] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  // PHC Compliance Data
  const [complaints, setComplaints] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [staffCredentials, setStaffCredentials] = useState([]);
  // New: Baby Medical Records & Lab Reports
  const [babyMedicalRecords, setBabyMedicalRecords] = useState([]);
  const [labReports, setLabReports] = useState([]);

  // Load from localStorage
  useEffect(() => {
    const loadData = (key, setter, defaultVal = []) => {
      const data = localStorage.getItem(key);
      setter(data ? JSON.parse(data) : defaultVal);
    };
    loadData('clinic_patients_v3', setPatients, getDemoPatients());
    loadData('clinic_births_v3', setBirthRecords, getDemoBirths());
    loadData('clinic_bills_v3', setBills, getDemoBills());
    loadData('clinic_transactions_v3', setTransactions, getDemoTransactions());
    loadData('clinic_news_v3', setNews, getDemoNews());
    loadData('clinic_slider_v3', setSliderImages, getDemoSlider());
    loadData('clinic_medical_v3', setMedicalRecords, []);
    // PHC Data
    loadData('clinic_complaints_v3', setComplaints, []);
    loadData('clinic_incidents_v3', setIncidents, []);
    loadData('clinic_staff_v3', setStaffCredentials, getDemoStaff());
    // New Data
    loadData('clinic_baby_medical_v3', setBabyMedicalRecords, []);
    loadData('clinic_lab_reports_v3', setLabReports, []);
  }, []);

  // Save to localStorage
  useEffect(() => { localStorage.setItem('clinic_patients_v3', JSON.stringify(patients)); }, [patients]);
  useEffect(() => { localStorage.setItem('clinic_births_v3', JSON.stringify(birthRecords)); }, [birthRecords]);
  useEffect(() => { localStorage.setItem('clinic_bills_v3', JSON.stringify(bills)); }, [bills]);
  useEffect(() => { localStorage.setItem('clinic_transactions_v3', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('clinic_news_v3', JSON.stringify(news)); }, [news]);
  useEffect(() => { localStorage.setItem('clinic_slider_v3', JSON.stringify(sliderImages)); }, [sliderImages]);
  useEffect(() => { localStorage.setItem('clinic_medical_v3', JSON.stringify(medicalRecords)); }, [medicalRecords]);
  // PHC Data Save
  useEffect(() => { localStorage.setItem('clinic_complaints_v3', JSON.stringify(complaints)); }, [complaints]);
  useEffect(() => { localStorage.setItem('clinic_incidents_v3', JSON.stringify(incidents)); }, [incidents]);
  useEffect(() => { localStorage.setItem('clinic_staff_v3', JSON.stringify(staffCredentials)); }, [staffCredentials]);
  // New Data Save
  useEffect(() => { localStorage.setItem('clinic_baby_medical_v3', JSON.stringify(babyMedicalRecords)); }, [babyMedicalRecords]);
  useEffect(() => { localStorage.setItem('clinic_lab_reports_v3', JSON.stringify(labReports)); }, [labReports]);

  // Generate MR Number
  const generateMRNo = () => {
    const year = new Date().getFullYear();
    const count = patients.filter(p => p.mrNo?.includes(year.toString())).length + 1;
    return `MR-${year}-${count.toString().padStart(3, '0')}`;
  };

  // Generate Certificate Number
  const generateCertificateNo = () => {
    const year = new Date().getFullYear();
    const count = birthRecords.filter(b => b.certificateNo?.includes(year.toString())).length + 1;
    return `BC-${year}-${count.toString().padStart(3, '0')}`;
  };

  // Auth
  const authenticateUser = (username, password) => USERS.find(u => u.username === username && u.password === password);

  // Patient CRUD
  const addPatient = (patient) => {
    const newPatient = { ...patient, id: generateId(), mrNo: generateMRNo(), admissionDate: new Date().toISOString().split('T')[0], admissionTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), status: 'admitted', dischargeRequested: false, dischargeApproved: false };
    setPatients(prev => [...prev, newPatient]);
    return newPatient;
  };
  const updatePatient = (id, data) => setPatients(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  const dischargePatient = (id) => setPatients(prev => prev.map(p => p.id === id ? { ...p, status: 'discharged', dischargeDate: new Date().toISOString().split('T')[0], dischargeTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) } : p));
  
  // Request discharge (doctor requests, admin approves)
  const requestDischarge = (id, data = {}) => setPatients(prev => prev.map(p => p.id === id ? { ...p, ...data, dischargeRequested: true } : p));
  const approveDischarge = (id) => {
    // First update patient status
    setPatients(prev => prev.map(p => p.id === id ? { 
      ...p, 
      dischargeApproved: true, 
      status: 'discharged', 
      dischargeDate: new Date().toISOString().split('T')[0], 
      dischargeTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      dischargeApprovedAt: new Date().toISOString()
    } : p));
  };
  const cancelDischargeRequest = (id) => setPatients(prev => prev.map(p => p.id === id ? { ...p, dischargeRequested: false, dischargeApproved: false, dischargePatientCondition: '', dischargeBabyCondition: '' } : p));

  // Get patient dues
  const getPatientDues = (patientId) => {
    const patientBills = bills.filter(b => b.patientId === patientId);
    const totalBilled = patientBills.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const totalPaid = patientBills.reduce((sum, b) => sum + Number(b.paidAmount || 0), 0);
    return totalBilled - totalPaid;
  };

  // Birth Records CRUD
  const addBirthRecord = (record) => {
    const newRecord = { ...record, id: generateId(), certificateNo: generateCertificateNo() };
    setBirthRecords(prev => [...prev, newRecord]);
    return newRecord;
  };
  const updateBirthRecord = (id, data) => setBirthRecords(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));

  // Bills CRUD
  const addBill = (bill) => {
    const newBill = { ...bill, id: generateId(), date: new Date().toISOString().split('T')[0] };
    setBills(prev => [...prev, newBill]);
    return newBill;
  };
  const updateBill = (id, data) => setBills(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));

  // Transactions CRUD
  const addTransaction = (transaction) => {
    const newTransaction = { ...transaction, id: generateId(), date: transaction.date || new Date().toISOString().split('T')[0] };
    setTransactions(prev => [...prev, newTransaction]);
    return newTransaction;
  };

  // News CRUD
  const addNews = (item) => {
    const newItem = { ...item, id: generateId(), date: new Date().toISOString().split('T')[0] };
    setNews(prev => [...prev, newItem]);
    return newItem;
  };
  const updateNews = (id, data) => setNews(prev => prev.map(n => n.id === id ? { ...n, ...data } : n));
  const deleteNews = (id) => setNews(prev => prev.filter(n => n.id !== id));

  // Slider Images CRUD
  const addSliderImage = (image) => {
    const newImage = { ...image, id: generateId() };
    setSliderImages(prev => [...prev, newImage]);
    return newImage;
  };
  const updateSliderImage = (id, data) => setSliderImages(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
  const deleteSliderImage = (id) => setSliderImages(prev => prev.filter(s => s.id !== id));

  // Medical Records CRUD
  const addMedicalRecord = (record) => {
    const newRecord = { ...record, id: generateId(), date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) };
    setMedicalRecords(prev => [...prev, newRecord]);
    return newRecord;
  };
  const updateMedicalRecord = (id, data) => setMedicalRecords(prev => prev.map(m => m.id === id ? { ...m, ...data } : m));

  // Stats
  const getStats = () => {
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
    const pendingBills = bills.filter(b => b.status !== 'paid').reduce((sum, b) => sum + (Number(b.totalAmount) - Number(b.paidAmount || 0)), 0);
    return {
      totalPatients: patients.length,
      admittedPatients: patients.filter(p => p.status === 'admitted').length,
      totalDeliveries: birthRecords.length,
      totalIncome, totalExpenses,
      netBalance: totalIncome - totalExpenses,
      pendingBills
    };
  };

  // Reset Password (for admin)
  const resetPassword = (username, newPassword) => {
    const userIndex = USERS.findIndex(u => u.username === username);
    if (userIndex !== -1) {
      USERS[userIndex].password = newPassword;
      return true;
    }
    return false;
  };

  // PHC Complaints Management
  const generateComplaintId = () => {
    const year = new Date().getFullYear();
    const count = complaints.filter(c => c.id?.includes(year.toString())).length + 1;
    return `CMP-${year}-${count.toString().padStart(3, '0')}`;
  };

  const addComplaint = (complaint) => setComplaints([...complaints, { ...complaint, id: generateComplaintId() }]);
  const updateComplaint = (id, updates) => setComplaints(complaints.map(c => c.id === id ? { ...c, ...updates } : c));

  // PHC Incidents Management
  const generateIncidentId = () => {
    const year = new Date().getFullYear();
    const count = incidents.filter(i => i.id?.includes(year.toString())).length + 1;
    return `INC-${year}-${count.toString().padStart(3, '0')}`;
  };

  const addIncident = (incident) => setIncidents([...incidents, { ...incident, id: generateIncidentId() }]);

  // PHC Staff Credentials
  const addStaffCredential = (staff) => setStaffCredentials([...staffCredentials, { ...staff, id: generateId() }]);
  const updateStaffCredential = (id, updates) => setStaffCredentials(staffCredentials.map(s => s.id === id ? { ...s, ...updates } : s));

  // Baby Medical Records
  const addBabyMedicalRecord = (record) => setBabyMedicalRecords([...babyMedicalRecords, { ...record, id: generateId() }]);

  // Lab Reports
  const generateLabReportId = () => {
    const year = new Date().getFullYear();
    const count = labReports.filter(r => r.id?.includes(year.toString())).length + 1;
    return `LAB-${year}-${count.toString().padStart(4, '0')}`;
  };
  const addLabReport = (report) => setLabReports([...labReports, { ...report, id: generateLabReportId() }]);
  const deleteLabReport = (id) => setLabReports(labReports.filter(r => r.id !== id));

  // Clear all data
  const clearAllData = () => {
    setPatients([]);
    setBirthRecords([]);
    setBills([]);
    setTransactions([]);
    setNews([]);
    setSliderImages([]);
    setMedicalRecords([]);
    setComplaints([]);
    setIncidents([]);
    setStaffCredentials([]);
    setBabyMedicalRecords([]);
    setLabReports([]);
  };

  const value = {
    patients, birthRecords, bills, transactions, news, sliderImages, medicalRecords,
    complaints, incidents, staffCredentials, babyMedicalRecords, labReports,
    addPatient, updatePatient, dischargePatient, requestDischarge, approveDischarge, cancelDischargeRequest, getPatientDues,
    addBirthRecord, updateBirthRecord,
    addBill, updateBill,
    addTransaction,
    addNews, updateNews, deleteNews,
    addSliderImage, updateSliderImage, deleteSliderImage,
    addMedicalRecord, updateMedicalRecord,
    addComplaint, updateComplaint,
    addIncident,
    addStaffCredential, updateStaffCredential,
    addBabyMedicalRecord,
    addLabReport, deleteLabReport,
    authenticateUser, getStats, generateMRNo, generateCertificateNo,
    resetPassword, clearAllData, USERS
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

// Demo Data
function getDemoPatients() {
  return [
    { id: '1', mrNo: 'MR-2024-001', name: 'Ayesha Bibi', husbandName: 'Muhammad Ali', fatherName: 'Abdul Rehman', age: '28', phone: '03001234567', address: 'Mandian, Abbottabad', room: '101', admissionDate: '2024-12-10', admissionTime: '10:30 AM', status: 'admitted', diseases: 'Pregnancy', indication: 'Full Term', pog: '39 weeks', sex: '', weight: '', doctorName: 'Dr. Ruqqia Sultana', procedure: 'Delivery', payment: '25000', paymentStatus: 'partial', staffName: 'Nurse Fatima' },
    { id: '2', mrNo: 'MR-2024-002', name: 'Fatima Khan', husbandName: 'Imran Khan', fatherName: 'Zahid Khan', age: '32', phone: '03009876543', address: 'Mansehra Road, Abbottabad', room: '102', admissionDate: '2024-12-08', admissionTime: '02:15 PM', status: 'discharged', dischargeDate: '2024-12-11', diseases: 'Fibroid', indication: 'Large Fibroid', pog: '', sex: '', weight: '', doctorName: 'Dr. Ruqqia Sultana', procedure: 'Myomectomy', payment: '50000', paymentStatus: 'paid', staffName: 'Nurse Sara' }
  ];
}

function getDemoBirths() {
  return [
    { id: '1', certificateNo: 'BC-2024-001', babyName: 'Baby of Ayesha', motherName: 'Ayesha Bibi', fatherName: 'Muhammad Ali', sex: 'Male', birthWeight: '3.2', dateOfBirth: '2024-12-11', timeOfBirth: '08:45', amPm: 'AM', modeOfDelivery: 'NVD', cellNo: '03001234567', nicuStay: '0', address: 'Mandian, Abbottabad', patientId: '1' }
  ];
}

function getDemoBills() {
  return [
    { id: '1', patientId: '1', patientName: 'Ayesha Bibi', mrNo: 'MR-2024-001', items: [{ description: 'Room Charges (3 days)', amount: 9000 }, { description: 'Delivery Charges', amount: 15000 }, { description: 'Medicine', amount: 3000 }], totalAmount: 27000, paidAmount: 15000, status: 'partial', date: '2024-12-11' },
    { id: '2', patientId: '2', patientName: 'Fatima Khan', mrNo: 'MR-2024-002', items: [{ description: 'Room Charges (3 days)', amount: 9000 }, { description: 'Surgery Charges', amount: 40000 }, { description: 'Medicine', amount: 5000 }], totalAmount: 54000, paidAmount: 54000, status: 'paid', date: '2024-12-11' }
  ];
}

function getDemoTransactions() {
  return [
    { id: '1', type: 'income', category: 'Patient Bill', description: 'Payment from Fatima Khan', amount: 54000, date: '2024-12-11' },
    { id: '2', type: 'income', category: 'Patient Bill', description: 'Partial payment from Ayesha Bibi', amount: 15000, date: '2024-12-11' },
    { id: '3', type: 'expense', category: 'Supplies', description: 'Medical supplies', amount: 8000, date: '2024-12-10' },
    { id: '4', type: 'expense', category: 'Utilities', description: 'Electricity bill', amount: 5000, date: '2024-12-09' }
  ];
}

function getDemoNews() {
  return [
    { id: '1', title: 'Free Consultation Camp', content: 'We are organizing a free consultation camp on December 15th for all women. Register now to avail this offer. Limited slots available!', active: true, date: '2024-12-10' },
    { id: '2', title: 'Special Discount on Maternity Packages', content: 'Get 20% discount on all maternity packages this month. Contact us for more details.', active: true, date: '2024-12-08' }
  ];
}

function getDemoSlider() {
  return [
    { id: '1', imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800', title: 'Expert Maternity Care', description: 'Comprehensive care for mother and baby', active: true },
    { id: '2', imageUrl: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=800', title: 'Advanced Gynecology Services', description: 'Modern surgical procedures with care', active: true },
    { id: '3', imageUrl: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=800', title: '24/7 Emergency Services', description: 'Always here when you need us', active: true }
  ];
}

function getDemoStaff() {
  return [
    { id: '1', name: 'Prof. Dr. Ruqqia Sultana', designation: 'Doctor', qualification: 'MBBS, FCPS, MRCOG', registrationNo: '6429-N', registrationBody: 'PMC (Pakistan Medical Commission)', registrationExpiry: '2026-12-31', cnic: '13101-1234567-8', phone: '0992-412531', joiningDate: '2010-01-01', specialization: 'Gynecology & Obstetrics' },
    { id: '2', name: 'Nurse Fatima', designation: 'Nurse', qualification: 'BSN', registrationNo: 'PNC-12345', registrationBody: 'PNC (Pakistan Nursing Council)', registrationExpiry: '2025-06-30', cnic: '13101-2345678-9', phone: '0300-1234567', joiningDate: '2018-03-15', specialization: 'Labor & Delivery' },
    { id: '3', name: 'Nurse Sara', designation: 'Lady Health Visitor (LHV)', qualification: 'LHV Diploma', registrationNo: 'PNC-23456', registrationBody: 'PNC (Pakistan Nursing Council)', registrationExpiry: '2025-08-15', cnic: '13101-3456789-0', phone: '0300-9876543', joiningDate: '2019-07-01', specialization: 'Antenatal Care' }
  ];
}

export default DataContext;
