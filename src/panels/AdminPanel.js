import React, { useState, useRef } from 'react';
import { useData, DOCTOR_INFO } from '../context/DataContext';

const AdminPanel = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { patients, bills, birthRecords, transactions, getStats, USERS, approveDischarge, getPatientDues, complaints, incidents, staffCredentials, addComplaint, updateComplaint, addIncident, addStaffCredential, updateStaffCredential } = useData();
  const stats = getStats();

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'patients', label: 'Patients', icon: '👥' },
    { id: 'bills', label: 'Bills', icon: '🧾' },
    { id: 'finance', label: 'Income/Expense', icon: '💰' },
    { id: 'discharge', label: 'Discharge Approval', icon: '✅' },
    { id: 'births', label: 'Birth Certificates', icon: '👶' },
    { id: 'complaints', label: 'Complaints (PHC)', icon: '📝' },
    { id: 'incidents', label: 'Incidents (PHC)', icon: '⚠️' },
    { id: 'staff', label: 'Staff Credentials', icon: '🪪' },
    { id: 'passwords', label: 'Passwords', icon: '🔐' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Logo" className="w-10 h-10" />
            <div>
              <h1 className="font-bold text-gray-900">Admin Panel</h1>
              <p className="text-xs text-gray-500">Financial & Records Management</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">⚙️ {user.name}</span>
            <button onClick={onLogout} className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">Logout</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="stat-card bg-blue-50 border border-blue-200">
            <p className="text-blue-600 text-xs font-medium">Total Patients</p>
            <p className="text-2xl font-bold text-blue-700">{stats.totalPatients}</p>
          </div>
          <div className="stat-card bg-green-50 border border-green-200">
            <p className="text-green-600 text-xs font-medium">Total Income</p>
            <p className="text-2xl font-bold text-green-700">Rs. {stats.totalIncome.toLocaleString()}</p>
          </div>
          <div className="stat-card bg-red-50 border border-red-200">
            <p className="text-red-600 text-xs font-medium">Total Expenses</p>
            <p className="text-2xl font-bold text-red-700">Rs. {stats.totalExpenses.toLocaleString()}</p>
          </div>
          <div className="stat-card bg-yellow-50 border border-yellow-200">
            <p className="text-yellow-600 text-xs font-medium">Pending Bills</p>
            <p className="text-2xl font-bold text-yellow-700">Rs. {stats.pendingBills.toLocaleString()}</p>
          </div>
          <div className={`stat-card ${stats.netBalance >= 0 ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'}`}>
            <p className={`text-xs font-medium ${stats.netBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>Net Balance</p>
            <p className={`text-2xl font-bold ${stats.netBalance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>Rs. {stats.netBalance.toLocaleString()}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && <DashboardView stats={stats} transactions={transactions} bills={bills} />}
        {activeTab === 'patients' && <PatientRecords patients={patients} bills={bills} />}
        {activeTab === 'bills' && <BillsManagement />}
        {activeTab === 'finance' && <FinanceManagement />}
        {activeTab === 'discharge' && <DischargeApproval />}
        {activeTab === 'births' && <BirthCertificates birthRecords={birthRecords} />}
        {activeTab === 'complaints' && <ComplaintsManagement />}
        {activeTab === 'incidents' && <IncidentsManagement />}
        {activeTab === 'staff' && <StaffCredentials />}
        {activeTab === 'passwords' && <PasswordReset users={USERS} />}
      </div>
    </div>
  );
};

// Dashboard View
const DashboardView = ({ stats, transactions, bills }) => {
  const today = new Date().toISOString().split('T')[0];
  const todayTransactions = transactions.filter(t => t.date === today);
  const todayIncome = todayTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const todayExpense = todayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
  const unpaidBills = bills.filter(b => b.status !== 'paid');

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Today's Summary - {new Date().toLocaleDateString()}</h2>
      
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <p className="text-green-600 font-medium mb-2">Today's Income</p>
          <p className="text-3xl font-bold text-green-700">Rs. {todayIncome.toLocaleString()}</p>
        </div>
        <div className="card p-6 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <p className="text-red-600 font-medium mb-2">Today's Expenses</p>
          <p className="text-3xl font-bold text-red-700">Rs. {todayExpense.toLocaleString()}</p>
        </div>
        <div className={`card p-6 ${todayIncome - todayExpense >= 0 ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200' : 'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200'}`}>
          <p className={`font-medium mb-2 ${todayIncome - todayExpense >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>Today's Net</p>
          <p className={`text-3xl font-bold ${todayIncome - todayExpense >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>Rs. {(todayIncome - todayExpense).toLocaleString()}</p>
        </div>
      </div>

      {/* Pending Bills */}
      <div className="card p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span className="text-yellow-500">⚠️</span> Pending Bills ({unpaidBills.length})
        </h3>
        {unpaidBills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr><th>MR No</th><th>Patient</th><th>Total</th><th>Paid</th><th>Due</th><th>Status</th></tr>
              </thead>
              <tbody>
                {unpaidBills.slice(0, 5).map(bill => (
                  <tr key={bill.id}>
                    <td className="font-mono text-sm">{bill.mrNo}</td>
                    <td>{bill.patientName}</td>
                    <td>Rs. {Number(bill.totalAmount).toLocaleString()}</td>
                    <td className="text-green-600">Rs. {Number(bill.paidAmount || 0).toLocaleString()}</td>
                    <td className="text-red-600 font-bold">Rs. {(Number(bill.totalAmount) - Number(bill.paidAmount || 0)).toLocaleString()}</td>
                    <td><span className={`status-badge status-${bill.status}`}>{bill.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-green-600">✓ All bills are paid!</p>}
      </div>

      {/* Recent Transactions */}
      <div className="card p-6">
        <h3 className="font-bold text-gray-900 mb-4">Recent Transactions</h3>
        <div className="space-y-2">
          {transactions.slice(-5).reverse().map(t => (
            <div key={t.id} className="flex justify-between items-center py-2 border-b last:border-0">
              <div>
                <p className="font-medium text-gray-900">{t.description}</p>
                <p className="text-xs text-gray-500">{t.category} • {t.date}</p>
              </div>
              <span className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'income' ? '+' : '-'} Rs. {Number(t.amount).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Patient Records with View Full Record
const PatientRecords = ({ patients, bills }) => {
  const { medicalRecords, birthRecords } = useData();
  const [search, setSearch] = useState('');
  const [viewPatient, setViewPatient] = useState(null);

  const filteredPatients = patients.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.mrNo?.toLowerCase().includes(search.toLowerCase()) ||
    p.phone?.includes(search)
  );

  const getPatientBillInfo = (patientId) => {
    const patientBills = bills.filter(b => b.patientId === patientId);
    const totalBilled = patientBills.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const totalPaid = patientBills.reduce((sum, b) => sum + Number(b.paidAmount || 0), 0);
    return { totalBilled, totalPaid, due: totalBilled - totalPaid, bills: patientBills };
  };

  const getPatientMedicalRecords = (patientId) => medicalRecords.filter(r => r.patientId === patientId);
  const getPatientBaby = (patientId) => birthRecords.find(b => b.patientId === patientId);

  const printPatientRecord = (patient) => {
    const billInfo = getPatientBillInfo(patient.id);
    const records = getPatientMedicalRecords(patient.id);
    const baby = getPatientBaby(patient.id);

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Patient Record - ${patient.mrNo}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; font-size: 11px; }
          .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 10px; margin-bottom: 15px; }
          .clinic-name { font-size: 16px; font-weight: bold; color: #1e40af; }
          .title { font-size: 14px; font-weight: bold; color: #1e40af; text-align: center; margin: 10px 0; background: #e3f2fd; padding: 6px; }
          .section { margin-bottom: 12px; }
          .section-title { font-weight: bold; color: #1e40af; border-bottom: 1px solid #ccc; padding-bottom: 3px; margin-bottom: 6px; font-size: 12px; }
          .row { display: flex; margin-bottom: 3px; }
          .label { width: 120px; font-weight: bold; color: #555; }
          .value { flex: 1; }
          .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 10px; }
          th, td { border: 1px solid #ddd; padding: 4px; text-align: left; }
          th { background: #f5f5f5; }
          .baby-section { background: #fff3e0; padding: 8px; border-radius: 4px; margin-top: 8px; }
          .admission-record { background: #f3e8ff; padding: 8px; border-radius: 4px; margin: 8px 0; border: 1px solid #d8b4fe; }
          .totals { background: #e8f5e9; padding: 8px; border-radius: 4px; margin-top: 8px; }
          .due { color: #dc2626; font-weight: bold; }
          .paid { color: #16a34a; font-weight: bold; }
          @media print { body { padding: 10px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="clinic-name">${DOCTOR_INFO.clinicName}</div>
          <div style="font-size:9px;color:#666;">${DOCTOR_INFO.address} | Ph: ${DOCTOR_INFO.phone}</div>
        </div>
        
        <div class="title">COMPLETE PATIENT RECORD</div>
        
        <div class="grid-2">
          <div class="section">
            <div class="section-title">Patient Information</div>
            <div class="row"><span class="label">MR Number:</span><span class="value">${patient.mrNo}</span></div>
            <div class="row"><span class="label">Name:</span><span class="value">${patient.name}</span></div>
            <div class="row"><span class="label">CNIC:</span><span class="value">${patient.cnic || '-'}</span></div>
            <div class="row"><span class="label">Husband:</span><span class="value">${patient.husbandName || '-'}</span></div>
            <div class="row"><span class="label">Father:</span><span class="value">${patient.fatherName || '-'}</span></div>
            <div class="row"><span class="label">Age:</span><span class="value">${patient.age || '-'}</span></div>
            <div class="row"><span class="label">Blood Group:</span><span class="value">${patient.bloodGroup || '-'}</span></div>
            <div class="row"><span class="label">Phone:</span><span class="value">${patient.phone || '-'}</span></div>
            <div class="row"><span class="label">Address:</span><span class="value">${patient.address || '-'}</span></div>
          </div>
          <div class="section">
            <div class="section-title">Admission Details</div>
            <div class="row"><span class="label">Room:</span><span class="value">${patient.room || '-'}</span></div>
            <div class="row"><span class="label">Admission:</span><span class="value">${patient.admissionDate} ${patient.admissionTime || ''}</span></div>
            <div class="row"><span class="label">Discharge:</span><span class="value">${patient.dischargeDate || 'Still Admitted'}</span></div>
            <div class="row"><span class="label">Diagnosis:</span><span class="value">${patient.diseases || '-'}</span></div>
            <div class="row"><span class="label">Indication:</span><span class="value">${patient.indication || '-'}</span></div>
            <div class="row"><span class="label">POG:</span><span class="value">${patient.pog || '-'}</span></div>
            <div class="row"><span class="label">Procedure:</span><span class="value">${patient.procedure || '-'}</span></div>
            <div class="row"><span class="label">Doctor:</span><span class="value">${patient.doctorName || DOCTOR_INFO.name}</span></div>
            <div class="row"><span class="label">Consent:</span><span class="value">${patient.generalConsent ? 'Obtained' : 'Not Obtained'}</span></div>
          </div>
        </div>

        <div class="section" style="background:#fef9c3;padding:8px;border-radius:4px;margin-bottom:8px;">
          <div class="section-title" style="color:#854d0e;">PHC Required Information</div>
          <div class="grid-2">
            <div>
              <div class="row"><span class="label">Allergies:</span><span class="value">${patient.allergies || 'None reported'}</span></div>
              <div class="row"><span class="label">Previous History:</span><span class="value">${patient.previousHistory || 'None reported'}</span></div>
            </div>
            <div>
              <div class="row"><span class="label">Referral Source:</span><span class="value">${patient.referralSource || 'Self'}</span></div>
              <div class="row"><span class="label">Emergency Contact:</span><span class="value">${patient.emergencyContact || '-'} ${patient.emergencyPhone ? '(' + patient.emergencyPhone + ')' : ''}</span></div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Admission Record (By Doctor/Nurse)</div>
          <div class="admission-record">
            <div class="grid-2">
              <div>
                <div class="row"><span class="label">Weight:</span><span class="value">${patient.weight || '-'} ${patient.weight ? 'kg' : ''}</span></div>
                <div class="row"><span class="label">POG:</span><span class="value">${patient.pog || '-'}</span></div>
                <div class="row"><span class="label">Indication:</span><span class="value">${patient.indication || '-'}</span></div>
                <div class="row"><span class="label">Diagnosis:</span><span class="value">${patient.diseases || '-'}</span></div>
              </div>
              <div>
                <div class="row"><span class="label">Procedure:</span><span class="value">${patient.procedure || '-'}</span></div>
                <div class="row"><span class="label">Doctor:</span><span class="value">${patient.doctorName || DOCTOR_INFO.name}</span></div>
                <div class="row"><span class="label">Staff/Nurse:</span><span class="value">${patient.staffName || '-'}</span></div>
                <div class="row"><span class="label">Notes:</span><span class="value">${patient.notes || '-'}</span></div>
              </div>
            </div>
          </div>
        </div>

        ${records.length > 0 ? `
        <div class="section">
          <div class="section-title">Medical Records & Treatment</div>
          <table>
            <thead><tr><th>Date/Time</th><th>Type</th><th>Details</th><th>Medication/Notes</th></tr></thead>
            <tbody>
              ${records.map(r => `
                <tr>
                  <td>${r.date} ${r.time}</td>
                  <td>${r.type}</td>
                  <td>${r.description || r.operationName || r.deliveryType || '-'}</td>
                  <td>${r.medication ? r.medication + ' ' + (r.dosage || '') : (r.operationNotes || r.complications || '-')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ` : '<div class="section"><div class="section-title">Medical Records</div><p>No medical records found</p></div>'}

        ${baby ? `
        <div class="section">
          <div class="section-title">Baby Details (Delivery)</div>
          <div class="baby-section">
            <div class="row"><span class="label">Baby Name:</span><span class="value">${baby.babyName || 'Baby of ' + baby.motherName}</span></div>
            <div class="row"><span class="label">Sex:</span><span class="value">${baby.sex}</span></div>
            <div class="row"><span class="label">Date of Birth:</span><span class="value">${baby.dateOfBirth} at ${baby.timeOfBirth} ${baby.amPm}</span></div>
            <div class="row"><span class="label">Birth Weight:</span><span class="value">${baby.birthWeight} kg</span></div>
            <div class="row"><span class="label">Mode:</span><span class="value">${baby.modeOfDelivery}</span></div>
            <div class="row"><span class="label">Certificate No:</span><span class="value">${baby.certificateNo}</span></div>
          </div>
        </div>
        ` : ''}

        <div class="section">
          <div class="section-title">Billing History</div>
          ${billInfo.bills.length > 0 ? `
          <table>
            <thead><tr><th>Date</th><th>Items</th><th>Total</th><th>Paid</th><th>Status</th></tr></thead>
            <tbody>
              ${billInfo.bills.map(b => `
                <tr>
                  <td>${b.date}</td>
                  <td>${b.items?.map(i => i.description).join(', ') || '-'}</td>
                  <td>Rs. ${Number(b.totalAmount).toLocaleString()}</td>
                  <td>Rs. ${Number(b.paidAmount || 0).toLocaleString()}</td>
                  <td>${b.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ` : '<p>No bills found</p>'}
          <div class="totals">
            <div class="row"><span class="label">Total Billed:</span><span class="value">Rs. ${billInfo.totalBilled.toLocaleString()}</span></div>
            <div class="row"><span class="label">Total Paid:</span><span class="value paid">Rs. ${billInfo.totalPaid.toLocaleString()}</span></div>
            <div class="row"><span class="label">Balance Due:</span><span class="value ${billInfo.due > 0 ? 'due' : 'paid'}">Rs. ${billInfo.due.toLocaleString()}</span></div>
          </div>
        </div>

        <div style="margin-top:30px;display:flex;justify-content:space-between;">
          <div style="text-align:center;"><div style="border-top:1px solid #000;width:100px;margin-bottom:3px;"></div><div>Patient/Attendant</div></div>
          <div style="text-align:center;"><div style="border-top:1px solid #000;width:100px;margin-bottom:3px;"></div><div>Admin</div></div>
        </div>

        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Patient Records</h2>
        <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-xs" />
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>MR No</th><th>Name</th><th>Husband/Father</th><th>Phone</th><th>Status</th><th>Billed</th><th>Paid</th><th>Due</th><th>Actions</th></tr></thead>
            <tbody>
              {filteredPatients.map(patient => {
                const billInfo = getPatientBillInfo(patient.id);
                return (
                  <tr key={patient.id}>
                    <td className="font-mono text-sm">{patient.mrNo}</td>
                    <td className="font-medium">{patient.name}</td>
                    <td>{patient.husbandName || patient.fatherName}</td>
                    <td>{patient.phone}</td>
                    <td><span className={`status-badge ${patient.status === 'admitted' ? 'status-admitted' : 'status-discharged'}`}>{patient.status}</span></td>
                    <td>Rs. {billInfo.totalBilled.toLocaleString()}</td>
                    <td className="text-green-600">Rs. {billInfo.totalPaid.toLocaleString()}</td>
                    <td className={billInfo.due > 0 ? 'text-red-600 font-bold' : 'text-green-600'}>Rs. {billInfo.due.toLocaleString()}</td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => setViewPatient(patient)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200">View</button>
                        <button onClick={() => printPatientRecord(patient)} className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200">🖨️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Patient Modal */}
      {viewPatient && (
        <div className="modal-overlay" onClick={() => setViewPatient(null)}>
          <div className="modal-content p-6 max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Patient Record - {viewPatient.mrNo}</h3>
              <div className="flex gap-2">
                <button onClick={() => printPatientRecord(viewPatient)} className="btn-success text-sm">🖨️ Print</button>
                <button onClick={() => setViewPatient(null)} className="text-gray-500 text-xl">×</button>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-bold text-blue-800 mb-2">Patient Information</h4>
                <p><strong>Name:</strong> {viewPatient.name}</p>
                <p><strong>CNIC:</strong> {viewPatient.cnic || '-'}</p>
                <p><strong>Husband:</strong> {viewPatient.husbandName || '-'}</p>
                <p><strong>Father:</strong> {viewPatient.fatherName || '-'}</p>
                <p><strong>Age:</strong> {viewPatient.age || '-'}</p>
                <p><strong>Blood Group:</strong> {viewPatient.bloodGroup || '-'}</p>
                <p><strong>Phone:</strong> {viewPatient.phone || '-'}</p>
                <p><strong>Address:</strong> {viewPatient.address || '-'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-bold text-gray-800 mb-2">Admission Details</h4>
                <p><strong>Room:</strong> {viewPatient.room || '-'}</p>
                <p><strong>Admission:</strong> {viewPatient.admissionDate} {viewPatient.admissionTime}</p>
                <p><strong>Discharge:</strong> {viewPatient.dischargeDate || 'Still Admitted'}</p>
                <p><strong>Diagnosis:</strong> {viewPatient.diseases || '-'}</p>
                <p><strong>Procedure:</strong> {viewPatient.procedure || '-'}</p>
                <p><strong>Doctor:</strong> {viewPatient.doctorName || DOCTOR_INFO.name}</p>
                <p><strong>General Consent:</strong> {viewPatient.generalConsent ? '✅ Obtained' : '❌ Not Obtained'}</p>
              </div>
            </div>

            {/* PHC Required Fields */}
            <div className="mb-4 bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
              <h4 className="font-bold text-yellow-800 mb-2">🏥 PHC Required Information</h4>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>Allergies:</strong> {viewPatient.allergies || 'None reported'}</p>
                  <p><strong>Previous Medical History:</strong> {viewPatient.previousHistory || 'None reported'}</p>
                </div>
                <div>
                  <p><strong>Referral Source:</strong> {viewPatient.referralSource || 'Self'}</p>
                  <p><strong>Emergency Contact:</strong> {viewPatient.emergencyContact || '-'} {viewPatient.emergencyPhone ? `(${viewPatient.emergencyPhone})` : ''}</p>
                </div>
              </div>
            </div>

            {/* Admission Record (Taken by Doctor/Nurse) */}
            <div className="mb-4 bg-purple-50 border border-purple-200 p-4 rounded-lg">
              <h4 className="font-bold text-purple-800 mb-2">📋 Admission Record (By Doctor/Nurse)</h4>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>Weight:</strong> {viewPatient.weight || '-'} {viewPatient.weight ? 'kg' : ''}</p>
                  <p><strong>POG (Period of Gestation):</strong> {viewPatient.pog || '-'}</p>
                  <p><strong>Indication:</strong> {viewPatient.indication || '-'}</p>
                  <p><strong>Diseases/Diagnosis:</strong> {viewPatient.diseases || '-'}</p>
                </div>
                <div>
                  <p><strong>Planned Procedure:</strong> {viewPatient.procedure || '-'}</p>
                  <p><strong>Attending Doctor:</strong> {viewPatient.doctorName || DOCTOR_INFO.name}</p>
                  <p><strong>Staff/Nurse:</strong> {viewPatient.staffName || '-'}</p>
                  <p><strong>Notes:</strong> {viewPatient.notes || '-'}</p>
                </div>
              </div>
            </div>

            {/* Medical Records */}
            <div className="mb-4">
              <h4 className="font-bold text-gray-800 mb-2">Medical Records</h4>
              {getPatientMedicalRecords(viewPatient.id).length > 0 ? (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100"><tr><th className="p-2 text-left">Date</th><th className="p-2 text-left">Type</th><th className="p-2 text-left">Details</th><th className="p-2 text-left">Notes</th></tr></thead>
                    <tbody>
                      {getPatientMedicalRecords(viewPatient.id).map(r => (
                        <tr key={r.id} className="border-t">
                          <td className="p-2">{r.date} {r.time}</td>
                          <td className="p-2">{r.type}</td>
                          <td className="p-2">{r.description || r.operationName || r.deliveryType || '-'}</td>
                          <td className="p-2">{r.medication ? `${r.medication} ${r.dosage || ''}` : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="text-gray-500">No medical records</p>}
            </div>

            {/* Baby Details */}
            {getPatientBaby(viewPatient.id) && (
              <div className="mb-4 bg-orange-50 p-4 rounded-lg">
                <h4 className="font-bold text-orange-800 mb-2">👶 Baby Details</h4>
                {(() => { const baby = getPatientBaby(viewPatient.id); return (
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <p><strong>Name:</strong> {baby.babyName || 'Baby of ' + baby.motherName}</p>
                    <p><strong>Sex:</strong> {baby.sex}</p>
                    <p><strong>DOB:</strong> {baby.dateOfBirth} {baby.timeOfBirth} {baby.amPm}</p>
                    <p><strong>Weight:</strong> {baby.birthWeight} kg</p>
                    <p><strong>Mode:</strong> {baby.modeOfDelivery}</p>
                    <p><strong>Certificate:</strong> {baby.certificateNo}</p>
                  </div>
                );})()}
              </div>
            )}

            {/* Billing */}
            <div className="mb-4">
              <h4 className="font-bold text-gray-800 mb-2">Billing History</h4>
              {(() => { const billInfo = getPatientBillInfo(viewPatient.id); return (
                <>
                  {billInfo.bills.length > 0 ? (
                    <div className="border rounded-lg overflow-hidden mb-2">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-100"><tr><th className="p-2 text-left">Date</th><th className="p-2 text-left">Items</th><th className="p-2 text-right">Total</th><th className="p-2 text-right">Paid</th><th className="p-2">Status</th></tr></thead>
                        <tbody>
                          {billInfo.bills.map(b => (
                            <tr key={b.id} className="border-t">
                              <td className="p-2">{b.date}</td>
                              <td className="p-2">{b.items?.map(i => i.description).join(', ')}</td>
                              <td className="p-2 text-right">Rs. {Number(b.totalAmount).toLocaleString()}</td>
                              <td className="p-2 text-right text-green-600">Rs. {Number(b.paidAmount || 0).toLocaleString()}</td>
                              <td className="p-2"><span className={`status-badge status-${b.status}`}>{b.status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-gray-500 mb-2">No bills</p>}
                  <div className="bg-green-50 p-3 rounded-lg grid grid-cols-3 gap-4">
                    <div><span className="text-gray-600">Total Billed:</span><p className="font-bold">Rs. {billInfo.totalBilled.toLocaleString()}</p></div>
                    <div><span className="text-gray-600">Total Paid:</span><p className="font-bold text-green-600">Rs. {billInfo.totalPaid.toLocaleString()}</p></div>
                    <div><span className="text-gray-600">Balance Due:</span><p className={`font-bold ${billInfo.due > 0 ? 'text-red-600' : 'text-green-600'}`}>Rs. {billInfo.due.toLocaleString()}</p></div>
                  </div>
                </>
              );})()}
            </div>

            <button onClick={() => setViewPatient(null)} className="btn-secondary w-full">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

// Bills Management with Create Bill
const BillsManagement = () => {
  const { patients, bills, addBill, updateBill, addTransaction } = useData();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [viewBill, setViewBill] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [manualItems, setManualItems] = useState([]);
  const [newManualItem, setNewManualItem] = useState({ name: '', amount: '' });
  
  // Predefined bill items matching the clinic's paper form
  const predefinedItems = [
    { id: 1, name: 'Operation (C/Sec)', category: 'operation' },
    { id: 2, name: 'Operation (TAH)', category: 'operation' },
    { id: 3, name: 'Operation (Vag Hyst)', category: 'operation' },
    { id: 4, name: 'Operation (Myomectomy)', category: 'operation' },
    { id: 5, name: 'Operation (Ap Repair & Laprotomy)', category: 'operation' },
    { id: 6, name: 'Operation (NVD/IUD)', category: 'operation' },
    { id: 7, name: 'Operation Fee', category: 'fee' },
    { id: 8, name: 'Anesthesia Fee', category: 'fee' },
    { id: 9, name: 'O.T / Labor Room Charges', category: 'room' },
    { id: 10, name: 'N.V.D / I.U.D Charges', category: 'procedure' },
    { id: 11, name: 'D & C Charges', category: 'procedure' },
    { id: 12, name: 'Room Rent @ Rs: 5000/- per day', category: 'room' },
    { id: 13, name: 'Child Specialist Fee', category: 'fee' },
    { id: 14, name: 'Medicine Bill', category: 'medicine' },
    { id: 15, name: 'Admission in N.I.C.U', category: 'nicu' },
    { id: 16, name: 'Daycare in N.I.C.U', category: 'nicu' },
    { id: 17, name: 'Lab Test Charges', category: 'lab' },
  ];

  const [form, setForm] = useState({ 
    patientId: '', 
    room: '',
    operation: '',
    items: predefinedItems.map(item => ({ ...item, amount: '', selected: false })),
    advance: '',
    discount: '',
    returnAmount: ''
  });

  const handleItemAmountChange = (id, amount) => {
    setForm({
      ...form,
      items: form.items.map(item => 
        item.id === id ? { ...item, amount, selected: amount !== '' && Number(amount) > 0 } : item
      )
    });
  };

  const addManualItem = () => {
    if (newManualItem.name && newManualItem.amount) {
      setManualItems([...manualItems, { ...newManualItem, id: Date.now() }]);
      setNewManualItem({ name: '', amount: '' });
    }
  };

  const removeManualItem = (id) => {
    setManualItems(manualItems.filter(item => item.id !== id));
  };

  const calculateTotals = () => {
    const predefinedTotal = form.items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const manualTotal = manualItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalAmount = predefinedTotal + manualTotal;
    const advance = Number(form.advance || 0);
    const discount = Number(form.discount || 0);
    const returnAmt = Number(form.returnAmount || 0);
    const balance = totalAmount - advance - discount - returnAmt;
    return { totalAmount, advance, discount, returnAmt, balance };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === form.patientId);
    const selectedItems = form.items.filter(item => item.selected && Number(item.amount) > 0);
    const allItems = [
      ...selectedItems.map(item => ({ description: item.name, amount: item.amount })),
      ...manualItems.map(item => ({ description: item.name, amount: item.amount }))
    ];
    const totals = calculateTotals();
    
    if (allItems.length === 0) {
      alert('Please add at least one item with amount');
      return;
    }

    addBill({
      patientId: form.patientId,
      patientName: patient?.name,
      mrNo: patient?.mrNo,
      room: form.room,
      operation: form.operation,
      items: allItems,
      totalAmount: totals.totalAmount,
      advance: totals.advance,
      discount: totals.discount,
      returnAmount: totals.returnAmt,
      balance: totals.balance,
      paidAmount: totals.advance,
      status: totals.balance <= 0 ? 'paid' : 'unpaid'
    });

    // Reset form
    setForm({ 
      patientId: '', 
      room: '',
      operation: '',
      items: predefinedItems.map(item => ({ ...item, amount: '', selected: false })),
      advance: '',
      discount: '',
      returnAmount: ''
    });
    setManualItems([]);
    setShowForm(false);
  };

  const handlePayment = () => {
    if (!viewBill || !paymentAmount) return;
    const amount = Number(paymentAmount);
    const newPaid = Number(viewBill.paidAmount || 0) + amount;
    const due = Number(viewBill.totalAmount) - Number(viewBill.discount || 0) - Number(viewBill.returnAmount || 0);
    const newStatus = newPaid >= due ? 'paid' : 'partial';
    updateBill(viewBill.id, { paidAmount: newPaid, status: newStatus });
    addTransaction({ type: 'income', category: 'Patient Bill', description: `Payment from ${viewBill.patientName}`, amount });
    setPaymentAmount('');
    setViewBill(null);
  };

  const filteredBills = bills.filter(b => b.patientName?.toLowerCase().includes(search.toLowerCase()) || b.mrNo?.toLowerCase().includes(search.toLowerCase()));

  const totals = calculateTotals();

  // Print Bill Function
  const printBill = (bill) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bill - ${bill.mrNo}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; font-size: 12px; }
          .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 10px; margin-bottom: 15px; }
          .clinic-name { font-size: 18px; font-weight: bold; color: #1e40af; }
          .address { font-size: 10px; color: #666; }
          .invoice-info { display: flex; justify-content: space-between; margin-bottom: 15px; padding: 10px; background: #f5f5f5; }
          .title { font-size: 16px; font-weight: bold; text-align: center; margin: 10px 0; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background: #1e40af; color: white; }
          .amount { text-align: right; }
          .total-row { font-weight: bold; background: #e3f2fd; }
          .summary { background: #f5f5f5; padding: 15px; margin-top: 15px; }
          .summary-row { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #ddd; }
          .summary-row:last-child { border-bottom: none; }
          .balance { font-size: 16px; font-weight: bold; color: ${(Number(bill.totalAmount) - Number(bill.paidAmount || 0)) > 0 ? '#dc2626' : '#16a34a'}; }
          .signature { display: flex; justify-content: space-between; margin-top: 50px; }
          .sig-box { text-align: center; }
          .sig-line { border-top: 1px solid #000; width: 120px; margin-bottom: 5px; }
          @media print { body { padding: 10px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="clinic-name">${DOCTOR_INFO.clinicName}</div>
          <div class="address">${DOCTOR_INFO.address}</div>
          <div class="address">Phone: ${DOCTOR_INFO.phone}</div>
        </div>

        <div class="title">INVOICE / BILL</div>

        <div class="invoice-info">
          <div>
            <p><strong>Patient:</strong> ${bill.patientName}</p>
            <p><strong>MR No:</strong> ${bill.mrNo}</p>
            ${bill.room ? `<p><strong>Room:</strong> ${bill.room}</p>` : ''}
          </div>
          <div style="text-align:right;">
            <p><strong>Date:</strong> ${bill.date}</p>
            <p><strong>Status:</strong> ${bill.status.toUpperCase()}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:50px;">S.No</th>
              <th>Particulars</th>
              <th style="width:120px;" class="amount">Amount (Rs.)</th>
            </tr>
          </thead>
          <tbody>
            ${bill.items?.map((item, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${item.description}</td>
                <td class="amount">${Number(item.amount).toLocaleString()}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="2"><strong>Total Amount</strong></td>
              <td class="amount"><strong>Rs. ${Number(bill.totalAmount).toLocaleString()}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="summary">
          <div class="summary-row">
            <span>Total Amount:</span>
            <span>Rs. ${Number(bill.totalAmount).toLocaleString()}</span>
          </div>
          ${bill.advance ? `<div class="summary-row"><span>Advance:</span><span>Rs. ${Number(bill.advance).toLocaleString()}</span></div>` : ''}
          ${bill.discount ? `<div class="summary-row"><span>Discount:</span><span>Rs. ${Number(bill.discount).toLocaleString()}</span></div>` : ''}
          ${bill.returnAmount ? `<div class="summary-row"><span>Return:</span><span>Rs. ${Number(bill.returnAmount).toLocaleString()}</span></div>` : ''}
          <div class="summary-row">
            <span>Amount Paid:</span>
            <span style="color:#16a34a;">Rs. ${Number(bill.paidAmount || 0).toLocaleString()}</span>
          </div>
          <div class="summary-row">
            <span><strong>Balance Due:</strong></span>
            <span class="balance">Rs. ${(Number(bill.totalAmount) - Number(bill.paidAmount || 0)).toLocaleString()}</span>
          </div>
        </div>

        <div class="signature">
          <div class="sig-box"><div class="sig-line"></div><div>Patient/Attendant</div></div>
          <div class="sig-box"><div class="sig-line"></div><div>Cashier</div></div>
        </div>

        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-bold text-gray-900">Bills Management</h2>
        <div className="flex gap-2">
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-xs" />
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Create Bill</button>
        </div>
      </div>

      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4 text-center text-lg border-b pb-2">Create New Bill - Dr. Ruqqia Sultana Clinic & Maternity Home</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Patient Selection */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Select Patient *</label>
                <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} className="input-field" required>
                  <option value="">-- Select Patient --</option>
                  {patients.filter(p => p.status === 'admitted').map(p => <option key={p.id} value={p.id}>{p.name} ({p.mrNo})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Room #</label>
                <input type="text" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input type="text" value={new Date().toLocaleDateString()} className="input-field bg-gray-50" readOnly />
              </div>
            </div>

            {/* Bill Items Table */}
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="px-3 py-2 text-left border-b w-12">S.No</th>
                    <th className="px-3 py-2 text-left border-b">Particulars</th>
                    <th className="px-3 py-2 text-right border-b w-32">Rupees</th>
                  </tr>
                </thead>
                <tbody>
                  {form.items.map((item, index) => (
                    <tr key={item.id} className={item.selected ? 'bg-green-50' : ''}>
                      <td className="px-3 py-2 border-b text-gray-500">{index + 1}</td>
                      <td className="px-3 py-2 border-b">{item.name}</td>
                      <td className="px-3 py-2 border-b">
                        <input 
                          type="number" 
                          placeholder="0"
                          value={item.amount} 
                          onChange={(e) => handleItemAmountChange(item.id, e.target.value)} 
                          className="input-field text-right w-full"
                        />
                      </td>
                    </tr>
                  ))}
                  {/* Manual Items */}
                  {manualItems.map((item, index) => (
                    <tr key={item.id} className="bg-yellow-50">
                      <td className="px-3 py-2 border-b text-gray-500">{form.items.length + index + 1}</td>
                      <td className="px-3 py-2 border-b">{item.name} <span className="text-xs text-yellow-600">(Custom)</span></td>
                      <td className="px-3 py-2 border-b flex items-center gap-1">
                        <span className="text-right flex-1">Rs. {Number(item.amount).toLocaleString()}</span>
                        <button type="button" onClick={() => removeManualItem(item.id)} className="text-red-500 hover:text-red-700">×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add Manual Item */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-800 mb-2">➕ Add Custom Item (Not in list)</h4>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Item name..." 
                  value={newManualItem.name} 
                  onChange={(e) => setNewManualItem({ ...newManualItem, name: e.target.value })} 
                  className="input-field flex-1"
                />
                <input 
                  type="number" 
                  placeholder="Amount" 
                  value={newManualItem.amount} 
                  onChange={(e) => setNewManualItem({ ...newManualItem, amount: e.target.value })} 
                  className="input-field w-32"
                />
                <button type="button" onClick={addManualItem} className="btn-success text-sm">Add</button>
              </div>
            </div>

            {/* Totals Section */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-bold">Total Amount</span>
                <span className="font-bold text-lg">Rs. {totals.totalAmount.toLocaleString()}</span>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Advance</label>
                  <input type="number" placeholder="0" value={form.advance} onChange={(e) => setForm({ ...form, advance: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Discount</label>
                  <input type="number" placeholder="0" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Return</label>
                  <input type="number" placeholder="0" value={form.returnAmount} onChange={(e) => setForm({ ...form, returnAmount: e.target.value })} className="input-field" />
                </div>
              </div>
              <div className="flex justify-between items-center py-2 border-t mt-2">
                <span className="font-bold text-lg">Balance Due</span>
                <span className={`font-bold text-xl ${totals.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>Rs. {totals.balance.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">Create Bill</button>
              <button type="button" onClick={() => { setShowForm(false); setManualItems([]); setForm({ patientId: '', room: '', operation: '', items: predefinedItems.map(item => ({ ...item, amount: '', selected: false })), advance: '', discount: '', returnAmount: '' }); }} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Date</th><th>MR No</th><th>Patient</th><th>Total</th><th>Paid</th><th>Due</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filteredBills.map(bill => (
                <tr key={bill.id}>
                  <td>{bill.date}</td>
                  <td className="font-mono text-sm">{bill.mrNo}</td>
                  <td className="font-medium">{bill.patientName}</td>
                  <td>Rs. {Number(bill.totalAmount).toLocaleString()}</td>
                  <td className="text-green-600">Rs. {Number(bill.paidAmount || 0).toLocaleString()}</td>
                  <td className={Number(bill.totalAmount) - Number(bill.paidAmount || 0) > 0 ? 'text-red-600 font-bold' : ''}>
                    Rs. {(Number(bill.totalAmount) - Number(bill.paidAmount || 0)).toLocaleString()}
                  </td>
                  <td><span className={`status-badge status-${bill.status}`}>{bill.status}</span></td>
                  <td>
                    <div className="flex gap-1">
                      <button onClick={() => setViewBill(bill)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200">View</button>
                      <button onClick={() => printBill(bill)} className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200">🖨️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Modal */}
      {viewBill && (
        <div className="modal-overlay" onClick={() => setViewBill(null)}>
          <div className="modal-content p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Bill Details - {viewBill.mrNo}</h3>
              <button onClick={() => printBill(viewBill)} className="btn-success text-sm">🖨️ Print</button>
            </div>
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Items</h4>
                {viewBill.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm py-1 border-b last:border-0">
                    <span>{item.description}</span>
                    <span>Rs. {Number(item.amount).toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold mt-2 pt-2 border-t">
                  <span>Total</span>
                  <span>Rs. {Number(viewBill.totalAmount).toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
                <div><span className="text-sm text-gray-500">Total</span><p className="font-bold">Rs. {Number(viewBill.totalAmount).toLocaleString()}</p></div>
                <div><span className="text-sm text-gray-500">Paid</span><p className="font-bold text-green-600">Rs. {Number(viewBill.paidAmount || 0).toLocaleString()}</p></div>
                <div><span className="text-sm text-gray-500">Due</span><p className="font-bold text-red-600">Rs. {(Number(viewBill.totalAmount) - Number(viewBill.paidAmount || 0)).toLocaleString()}</p></div>
              </div>

              {viewBill.status !== 'paid' && (
                <div className="flex gap-2">
                  <input type="number" placeholder="Payment amount" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)}
                    max={Number(viewBill.totalAmount) - Number(viewBill.paidAmount || 0)} className="input-field flex-1" />
                  <button onClick={handlePayment} className="btn-success text-sm">Record Payment</button>
                </div>
              )}
              <button onClick={() => setViewBill(null)} className="btn-secondary w-full text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Finance Management - Income & Expense
const FinanceManagement = () => {
  const { transactions, addTransaction, getStats } = useData();
  const [showForm, setShowForm] = useState(false);
  const [transactionType, setTransactionType] = useState('expense');
  const [filterType, setFilterType] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [form, setForm] = useState({ category: '', description: '', amount: '', date: new Date().toISOString().split('T')[0] });

  const incomeCategories = ['Patient Bill', 'Consultation Fee', 'Lab Tests', 'Procedure Fee', 'Other Income'];
  const expenseCategories = ['Salary', 'Medicine/Supplies', 'Utilities (Electricity)', 'Utilities (Gas)', 'Utilities (Water)', 'Rent', 'Maintenance', 'Equipment', 'Cleaning', 'Food/Tea', 'Stationery', 'Other Expense'];

  const handleSubmit = (e) => {
    e.preventDefault();
    addTransaction({ type: transactionType, ...form });
    setForm({ category: '', description: '', amount: '', date: new Date().toISOString().split('T')[0] });
    setShowForm(false);
  };

  // Filter transactions
  const today = new Date().toISOString().split('T')[0];
  const thisMonth = new Date().toISOString().slice(0, 7);
  
  let filteredTransactions = transactions;
  if (filterType !== 'all') filteredTransactions = filteredTransactions.filter(t => t.type === filterType);
  if (filterPeriod === 'today') filteredTransactions = filteredTransactions.filter(t => t.date === today);
  else if (filterPeriod === 'month') filteredTransactions = filteredTransactions.filter(t => t.date?.startsWith(thisMonth));

  const filteredIncome = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
  const filteredExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);

  // Group by category
  const incomeByCategory = {};
  const expenseByCategory = {};
  filteredTransactions.forEach(t => {
    if (t.type === 'income') {
      incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + Number(t.amount);
    } else {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + Number(t.amount);
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-bold text-gray-900">Income & Expense Management</h2>
        <div className="flex gap-2">
          <select value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)} className="input-field">
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="month">This Month</option>
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="input-field">
            <option value="all">All Types</option>
            <option value="income">Income Only</option>
            <option value="expense">Expense Only</option>
          </select>
          <button onClick={() => { setShowForm(true); setTransactionType('income'); }} className="btn-success text-sm">+ Income</button>
          <button onClick={() => { setShowForm(true); setTransactionType('expense'); }} className="btn-danger text-sm">+ Expense</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-6 bg-green-50 border-green-200">
          <p className="text-green-600 font-medium">Total Income</p>
          <p className="text-3xl font-bold text-green-700">Rs. {filteredIncome.toLocaleString()}</p>
        </div>
        <div className="card p-6 bg-red-50 border-red-200">
          <p className="text-red-600 font-medium">Total Expenses</p>
          <p className="text-3xl font-bold text-red-700">Rs. {filteredExpense.toLocaleString()}</p>
        </div>
        <div className={`card p-6 ${filteredIncome - filteredExpense >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}>
          <p className={`font-medium ${filteredIncome - filteredExpense >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>Net Balance</p>
          <p className={`text-3xl font-bold ${filteredIncome - filteredExpense >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
            Rs. {(filteredIncome - filteredExpense).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Add Transaction Form */}
      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            {transactionType === 'income' ? '💰 Add Income' : '💸 Add Expense'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" required>
                  <option value="">Select Category</option>
                  {(transactionType === 'income' ? incomeCategories : expenseCategories).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Amount (Rs.) *</label>
                <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="input-field" required />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" placeholder="Optional details" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date *</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input-field" required />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" className={transactionType === 'income' ? 'btn-success text-sm' : 'btn-danger text-sm'}>
                Add {transactionType === 'income' ? 'Income' : 'Expense'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Category Breakdown */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-bold text-green-700 mb-4">💰 Income by Category</h3>
          {Object.keys(incomeByCategory).length > 0 ? (
            <div className="space-y-2">
              {Object.entries(incomeByCategory).sort((a, b) => b[1] - a[1]).map(([cat, amount]) => (
                <div key={cat} className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">{cat}</span>
                  <span className="font-bold text-green-600">Rs. {amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-500">No income records</p>}
        </div>
        <div className="card p-6">
          <h3 className="font-bold text-red-700 mb-4">💸 Expenses by Category</h3>
          {Object.keys(expenseByCategory).length > 0 ? (
            <div className="space-y-2">
              {Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]).map(([cat, amount]) => (
                <div key={cat} className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-700">{cat}</span>
                  <span className="font-bold text-red-600">Rs. {amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-500">No expense records</p>}
        </div>
      </div>

      {/* Transaction List */}
      <div className="card p-6">
        <h3 className="font-bold text-gray-900 mb-4">All Transactions</h3>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead>
            <tbody>
              {filteredTransactions.slice().reverse().map(t => (
                <tr key={t.id}>
                  <td>{t.date}</td>
                  <td>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${t.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {t.type}
                    </span>
                  </td>
                  <td>{t.category}</td>
                  <td>{t.description || '-'}</td>
                  <td className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {t.type === 'income' ? '+' : '-'} Rs. {Number(t.amount).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Discharge Approval - Admin clears dues and approves discharge
const DischargeApproval = () => {
  const { patients, bills, medicalRecords, birthRecords, approveDischarge, cancelDischargeRequest, getPatientDues } = useData();
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  // Get patients with discharge requests
  const pendingDischargePatients = patients.filter(p => p.status === 'admitted' && p.dischargeRequested);
  const admittedPatients = patients.filter(p => p.status === 'admitted' && !p.dischargeRequested);
  
  const getPatientBillInfo = (patientId) => {
    const patientBills = bills.filter(b => b.patientId === patientId);
    const totalBilled = patientBills.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const totalPaid = patientBills.reduce((sum, b) => sum + Number(b.paidAmount || 0), 0);
    return { totalBilled, totalPaid, due: totalBilled - totalPaid, bills: patientBills };
  };

  const getPatientMedicalRecords = (patientId) => medicalRecords.filter(r => r.patientId === patientId);
  const getPatientBaby = (patientId) => birthRecords.find(b => b.patientId === patientId);

  const handleApprove = (patient) => {
    const dues = getPatientDues(patient.id);
    if (dues > 0) {
      alert(`Cannot approve discharge! Patient still has pending dues of Rs. ${dues.toLocaleString()}.\n\nPlease clear all bills first.`);
      return;
    }
    if (window.confirm(`Approve discharge for ${patient.name}?\n\nPatient Condition: ${patient.dischargePatientCondition || 'Not specified'}\n\nThis will discharge the patient.`)) {
      approveDischarge(patient.id);
      setSelectedPatient(null);
      alert('Patient discharged successfully!');
    }
  };

  const handleReject = (patientId) => {
    if (window.confirm('Reject this discharge request? The patient will remain admitted.')) {
      cancelDischargeRequest(patientId);
    }
  };

  const printDischargeSummary = (patient) => {
    const records = getPatientMedicalRecords(patient.id);
    const baby = getPatientBaby(patient.id);
    const billInfo = getPatientBillInfo(patient.id);

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Discharge Summary - ${patient.mrNo}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 30px; background: white; font-size: 12px; }
          .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 15px; margin-bottom: 20px; }
          .clinic-name { font-size: 18px; font-weight: bold; color: #1e40af; }
          .title { font-size: 16px; font-weight: bold; color: #1e40af; text-align: center; margin: 15px 0; background: #e3f2fd; padding: 8px; }
          .section { margin-bottom: 15px; }
          .section-title { font-weight: bold; color: #1e40af; border-bottom: 1px solid #ccc; padding-bottom: 3px; margin-bottom: 8px; }
          .row { display: flex; margin-bottom: 5px; }
          .label { width: 150px; font-weight: bold; color: #555; }
          .value { flex: 1; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
          th, td { border: 1px solid #ddd; padding: 6px; text-align: left; }
          th { background: #f5f5f5; }
          .condition-box { background: #e8f5e9; padding: 10px; border-radius: 5px; margin: 10px 0; border: 2px solid #4caf50; }
          .signatures { display: flex; justify-content: space-between; margin-top: 40px; }
          .sig-box { text-align: center; }
          .sig-line { border-top: 1px solid #000; width: 120px; margin-bottom: 5px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="clinic-name">${DOCTOR_INFO.clinicName}</div>
          <div style="font-size:10px;color:#666;">${DOCTOR_INFO.address} | Ph: ${DOCTOR_INFO.phone}</div>
        </div>
        
        <div class="title">DISCHARGE SUMMARY</div>
        
        <div class="section">
          <div class="row"><span class="label">MR Number:</span><span class="value">${patient.mrNo}</span></div>
          <div class="row"><span class="label">Patient Name:</span><span class="value">${patient.name}</span></div>
          <div class="row"><span class="label">CNIC:</span><span class="value">${patient.cnic || '-'}</span></div>
          <div class="row"><span class="label">Age:</span><span class="value">${patient.age || '-'}</span></div>
          <div class="row"><span class="label">Admission Date:</span><span class="value">${patient.admissionDate} ${patient.admissionTime || ''}</span></div>
          <div class="row"><span class="label">Discharge Date:</span><span class="value">${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</span></div>
          <div class="row"><span class="label">Diagnosis:</span><span class="value">${patient.diseases || '-'}</span></div>
          <div class="row"><span class="label">Procedure:</span><span class="value">${patient.procedure || '-'}</span></div>
        </div>

        <div class="condition-box">
          <div class="row"><span class="label">Patient Condition:</span><span class="value" style="font-weight:bold;color:#2e7d32;">${patient.dischargePatientCondition || 'Not specified'}</span></div>
          ${patient.dischargeBabyCondition ? `<div class="row"><span class="label">Baby Condition:</span><span class="value" style="font-weight:bold;color:#2e7d32;">${patient.dischargeBabyCondition}</span></div>` : ''}
        </div>

        ${records.length > 0 ? `
        <div class="section">
          <div class="section-title">Medical Records</div>
          <table>
            <thead><tr><th>Date/Time</th><th>Type</th><th>Description</th><th>Medication</th></tr></thead>
            <tbody>
              ${records.map(r => `
                <tr>
                  <td>${r.date} ${r.time}</td>
                  <td>${r.type}</td>
                  <td>${r.description || r.operationName || '-'}</td>
                  <td>${r.medication ? r.medication + ' ' + (r.dosage || '') : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ` : ''}

        ${baby ? `
        <div class="section">
          <div class="section-title">Baby Details</div>
          <div class="row"><span class="label">Baby Name:</span><span class="value">${baby.babyName || 'Baby of ' + baby.motherName}</span></div>
          <div class="row"><span class="label">Sex:</span><span class="value">${baby.sex}</span></div>
          <div class="row"><span class="label">Date of Birth:</span><span class="value">${baby.dateOfBirth} at ${baby.timeOfBirth} ${baby.amPm}</span></div>
          <div class="row"><span class="label">Birth Weight:</span><span class="value">${baby.birthWeight} kg</span></div>
        </div>
        ` : ''}

        <div class="section">
          <div class="section-title">Billing Summary</div>
          <div class="row"><span class="label">Total Billed:</span><span class="value">Rs. ${billInfo.totalBilled.toLocaleString()}</span></div>
          <div class="row"><span class="label">Total Paid:</span><span class="value">Rs. ${billInfo.totalPaid.toLocaleString()}</span></div>
          <div class="row"><span class="label">Balance:</span><span class="value" style="color: ${billInfo.due > 0 ? 'red' : 'green'}; font-weight: bold;">Rs. ${billInfo.due.toLocaleString()}</span></div>
        </div>

        <div class="signatures">
          <div class="sig-box"><div class="sig-line"></div><div>Patient/Attendant</div></div>
          <div class="sig-box"><div class="sig-line"></div><div>Nurse</div></div>
          <div class="sig-box"><div class="sig-line"></div><div>Doctor</div></div>
        </div>

        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">✅ Discharge Approval</h2>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <h3 className="font-bold text-blue-800 mb-2">ℹ️ New Discharge Process:</h3>
        <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
          <li>Doctor requests discharge and enters patient condition</li>
          <li>Request appears here for Admin approval</li>
          <li>Admin reviews medical records and creates bills</li>
          <li>Admin clears all dues and approves discharge</li>
          <li>Discharge summary is printed automatically</li>
        </ol>
      </div>

      {/* Pending Discharge Requests */}
      {pendingDischargePatients.length > 0 && (
        <div className="card p-4 border-2 border-yellow-400">
          <h3 className="font-bold text-yellow-800 mb-4 flex items-center gap-2">
            <span className="animate-pulse">⚠️</span> Pending Discharge Requests ({pendingDischargePatients.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>MR No</th>
                  <th>Patient</th>
                  <th>Admission</th>
                  <th>Condition</th>
                  <th>Dues</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingDischargePatients.map(patient => {
                  const billInfo = getPatientBillInfo(patient.id);
                  const canApprove = billInfo.due === 0;
                  return (
                    <tr key={patient.id} className="bg-yellow-50">
                      <td className="font-mono text-sm">{patient.mrNo}</td>
                      <td className="font-medium">{patient.name}</td>
                      <td>{patient.admissionDate}</td>
                      <td>
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                          {patient.dischargePatientCondition || 'Not specified'}
                        </span>
                      </td>
                      <td className={billInfo.due > 0 ? 'text-red-600 font-bold' : 'text-green-600 font-bold'}>
                        Rs. {billInfo.due.toLocaleString()}
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => setSelectedPatient(patient)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded">
                            Review
                          </button>
                          <button 
                            onClick={() => handleApprove(patient)}
                            disabled={!canApprove}
                            className={`text-xs px-2 py-1 rounded ${canApprove ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                          >
                            {canApprove ? '✓ Approve' : 'Clear Dues'}
                          </button>
                          <button onClick={() => handleReject(patient.id)} className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200">
                            ✕ Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review Patient Modal */}
      {selectedPatient && (
        <div className="modal-overlay" onClick={() => setSelectedPatient(null)}>
          <div className="modal-content p-6 max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Review Patient: {selectedPatient.name}</h3>
              <button onClick={() => setSelectedPatient(null)} className="text-gray-500 text-xl">×</button>
            </div>

            {/* Patient Info */}
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-bold text-blue-800 mb-2">Patient Information</h4>
                <p><strong>MR No:</strong> {selectedPatient.mrNo}</p>
                <p><strong>Name:</strong> {selectedPatient.name}</p>
                <p><strong>CNIC:</strong> {selectedPatient.cnic || '-'}</p>
                <p><strong>Age:</strong> {selectedPatient.age}</p>
                <p><strong>Admission:</strong> {selectedPatient.admissionDate}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-bold text-green-800 mb-2">Discharge Condition</h4>
                <p><strong>Patient:</strong> <span className="text-green-700 font-bold">{selectedPatient.dischargePatientCondition || 'Not specified'}</span></p>
                {selectedPatient.dischargeBabyCondition && (
                  <p><strong>Baby:</strong> <span className="text-green-700 font-bold">{selectedPatient.dischargeBabyCondition}</span></p>
                )}
                <p><strong>Requested By:</strong> {selectedPatient.dischargeRequestedBy || 'Doctor'}</p>
              </div>
            </div>

            {/* Medical Records - For Billing */}
            <div className="mb-4">
              <h4 className="font-bold text-gray-800 mb-2">📋 Medical Records (For Billing)</h4>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                {getPatientMedicalRecords(selectedPatient.id).length > 0 ? (
                  <table className="data-table text-sm">
                    <thead><tr><th>Date</th><th>Type</th><th>Description</th><th>Medication/Details</th></tr></thead>
                    <tbody>
                      {getPatientMedicalRecords(selectedPatient.id).map((r, i) => (
                        <tr key={i}>
                          <td>{r.date} {r.time}</td>
                          <td><span className={`px-2 py-1 rounded text-xs ${r.type === 'medication' ? 'bg-blue-100 text-blue-700' : r.type === 'operation' ? 'bg-red-100 text-red-700' : 'bg-gray-100'}`}>{r.type}</span></td>
                          <td>{r.description || r.operationName || '-'}</td>
                          <td>{r.medication ? `${r.medication} ${r.dosage || ''}` : r.operationNotes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 text-center py-4">No medical records</p>
                )}
              </div>
            </div>

            {/* Billing Status */}
            <div className="mb-4">
              <h4 className="font-bold text-gray-800 mb-2">💰 Billing Status</h4>
              {(() => {
                const billInfo = getPatientBillInfo(selectedPatient.id);
                return (
                  <div className={`p-4 rounded-lg ${billInfo.due > 0 ? 'bg-red-50 border-2 border-red-300' : 'bg-green-50 border-2 border-green-300'}`}>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-gray-600 text-sm">Total Billed</p>
                        <p className="text-xl font-bold">Rs. {billInfo.totalBilled.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Total Paid</p>
                        <p className="text-xl font-bold text-green-600">Rs. {billInfo.totalPaid.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Due</p>
                        <p className={`text-xl font-bold ${billInfo.due > 0 ? 'text-red-600' : 'text-green-600'}`}>Rs. {billInfo.due.toLocaleString()}</p>
                      </div>
                    </div>
                    {billInfo.due > 0 && (
                      <p className="text-red-600 text-center mt-3 font-medium">⚠️ Please clear dues before approving discharge. Go to Bills tab to add payments.</p>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-4">
              {(() => {
                const billInfo = getPatientBillInfo(selectedPatient.id);
                const canApprove = billInfo.due === 0;
                return (
                  <>
                    <button 
                      onClick={() => { handleApprove(selectedPatient); }}
                      disabled={!canApprove}
                      className={`flex-1 py-2 rounded-lg font-medium ${canApprove ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                    >
                      {canApprove ? '✓ Approve & Discharge' : 'Clear Dues First'}
                    </button>
                    <button 
                      onClick={() => printDischargeSummary(selectedPatient)}
                      className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                    >
                      🖨️ Preview Summary
                    </button>
                    <button onClick={() => handleReject(selectedPatient.id)} className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">
                      ✕ Reject
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* All Admitted Patients */}
      <div className="card p-4">
        <h3 className="font-bold text-gray-900 mb-4">All Admitted Patients ({admittedPatients.length})</h3>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>MR No</th>
                <th>Patient Name</th>
                <th>Admission</th>
                <th>Total Billed</th>
                <th>Total Paid</th>
                <th>Dues</th>
              </tr>
            </thead>
            <tbody>
              {admittedPatients.map(patient => {
                const billInfo = getPatientBillInfo(patient.id);
                return (
                  <tr key={patient.id}>
                    <td className="font-mono text-sm">{patient.mrNo}</td>
                    <td className="font-medium">{patient.name}</td>
                    <td>{patient.admissionDate}</td>
                    <td>Rs. {billInfo.totalBilled.toLocaleString()}</td>
                    <td className="text-green-600">Rs. {billInfo.totalPaid.toLocaleString()}</td>
                    <td className={billInfo.due > 0 ? 'text-red-600 font-bold' : 'text-green-600 font-bold'}>
                      Rs. {billInfo.due.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {admittedPatients.length === 0 && pendingDischargePatients.length === 0 && (
          <p className="text-center py-8 text-gray-500">No admitted patients</p>
        )}
      </div>
    </div>
  );
};

// Birth Certificates
const BirthCertificates = ({ birthRecords }) => {
  const [search, setSearch] = useState('');

  const filteredRecords = birthRecords.filter(b =>
    b.babyName?.toLowerCase().includes(search.toLowerCase()) ||
    b.certificateNo?.toLowerCase().includes(search.toLowerCase()) ||
    b.fatherName?.toLowerCase().includes(search.toLowerCase())
  );

  const handlePrint = (record) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Birth Certificate - ${record.certificateNo}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Times New Roman', serif; padding: 40px; background: white; }
          .certificate { max-width: 700px; margin: 0 auto; border: 4px solid #1e40af; padding: 40px; }
          .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 20px; margin-bottom: 30px; }
          .logo { width: 80px; height: 80px; margin: 0 auto 10px; }
          .clinic-name { font-size: 24px; font-weight: bold; color: #1e40af; font-style: italic; margin-bottom: 5px; }
          .address { font-size: 12px; color: #666; }
          .title { font-size: 22px; font-weight: bold; color: #1e40af; text-align: center; margin: 30px 0; }
          .cert-no { text-align: center; margin-bottom: 30px; font-size: 14px; }
          .details { margin-bottom: 30px; }
          .details p { margin: 12px 0; font-size: 14px; }
          .details strong { display: inline-block; width: 150px; }
          .signatures { display: flex; justify-content: space-between; margin-top: 60px; }
          .sig-box { text-align: center; }
          .sig-line { border-top: 1px solid #000; width: 150px; margin-bottom: 5px; }
          .sig-label { font-size: 12px; }
          @media print { body { padding: 20px; } .certificate { border-width: 3px; } }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="header">
            <img src="/logo.svg" alt="Logo" class="logo" onerror="this.style.display='none'"/>
            <div class="clinic-name">${DOCTOR_INFO.clinicName}</div>
            <div class="address">${DOCTOR_INFO.address}</div>
            <div class="address">Phone: ${DOCTOR_INFO.phone}</div>
          </div>
          
          <div class="title">BIRTH CERTIFICATE</div>
          <div class="cert-no">Certificate No: <strong>${record.certificateNo}</strong></div>
          
          <div class="details">
            <p><strong>Name:</strong> ${record.babyName || 'Baby of ' + record.motherName}</p>
            <p><strong>Sex:</strong> ${record.sex}</p>
            <p><strong>Father's Name:</strong> ${record.fatherName}</p>
            <p><strong>Mother's Name:</strong> ${record.motherName}</p>
            <p><strong>Date of Birth:</strong> ${record.dateOfBirth}</p>
            <p><strong>Time of Birth:</strong> ${record.timeOfBirth} ${record.amPm}</p>
            <p><strong>Birth Weight:</strong> ${record.birthWeight} kg</p>
            <p><strong>Mode of Delivery:</strong> ${record.modeOfDelivery}</p>
            <p><strong>Address:</strong> ${record.address || '-'}</p>
          </div>
          
          <div class="signatures">
            <div class="sig-box">
              <div class="sig-line"></div>
              <div class="sig-label">Date</div>
            </div>
            <div class="sig-box">
              <div class="sig-line"></div>
              <div class="sig-label">Authorized Signature</div>
            </div>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Birth Certificates</h2>
        <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-xs" />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRecords.map(record => (
          <div key={record.id} className="card p-4">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-3xl">{record.sex === 'Male' ? '👶' : '👶'}</span>
              <div>
                <p className="font-bold text-gray-900">{record.babyName || `Baby of ${record.motherName}`}</p>
                <p className="text-xs text-blue-600">{record.certificateNo}</p>
              </div>
            </div>
            <div className="text-sm space-y-1 text-gray-600">
              <p><span className="text-gray-400">Father:</span> {record.fatherName}</p>
              <p><span className="text-gray-400">Mother:</span> {record.motherName}</p>
              <p><span className="text-gray-400">DOB:</span> {record.dateOfBirth} at {record.timeOfBirth} {record.amPm}</p>
              <p><span className="text-gray-400">Sex:</span> {record.sex} | <span className="text-gray-400">Weight:</span> {record.birthWeight} kg</p>
            </div>
            <button onClick={() => handlePrint(record)} className="mt-3 w-full btn-primary text-sm py-2">🖨️ Print Certificate</button>
          </div>
        ))}
      </div>

      {filteredRecords.length === 0 && <div className="text-center py-12 text-gray-500">No birth records found.</div>}
    </div>
  );
};

// Password Reset
const PasswordReset = ({ users }) => {
  const [selectedUser, setSelectedUser] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const { resetPassword } = useData();

  const handleReset = (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    if (!selectedUser) { setMessage({ type: 'error', text: 'Select a user' }); return; }
    if (newPassword.length < 6) { setMessage({ type: 'error', text: 'Password must be 6+ characters' }); return; }
    if (newPassword !== confirmPassword) { setMessage({ type: 'error', text: 'Passwords do not match' }); return; }
    const success = resetPassword(selectedUser, newPassword);
    if (success) {
      setMessage({ type: 'success', text: `Password for "${selectedUser}" reset successfully!` });
      setNewPassword(''); setConfirmPassword(''); setSelectedUser('');
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">🔐 Reset User Passwords</h2>
        {message.text && <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message.text}</div>}
        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Select User</label>
            <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)} className="input-field">
              <option value="">-- Select --</option>
              {users.map(u => <option key={u.username} value={u.username}>{u.name} ({u.username})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Confirm Password</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="input-field" />
          </div>
          <button type="submit" className="btn-primary w-full">Reset Password</button>
        </form>
      </div>
    </div>
  );
};

// PHC Complaints Management (PRE-3)
const ComplaintsManagement = () => {
  const { complaints, addComplaint, updateComplaint } = useData();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ complainantName: '', complainantPhone: '', complainantCNIC: '', patientName: '', mrNo: '', complaintType: '', description: '', status: 'pending' });

  const complaintTypes = ['Medical Care', 'Staff Behavior', 'Billing Issue', 'Cleanliness', 'Waiting Time', 'Communication', 'Other'];

  const handleSubmit = (e) => {
    e.preventDefault();
    addComplaint({ ...form, date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString() });
    setForm({ complainantName: '', complainantPhone: '', complainantCNIC: '', patientName: '', mrNo: '', complaintType: '', description: '', status: 'pending' });
    setShowForm(false);
  };

  const handleStatusChange = (id, status, resolution) => {
    updateComplaint(id, { status, resolution, resolvedDate: status === 'resolved' ? new Date().toISOString().split('T')[0] : null });
  };

  const printComplaint = (complaint) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html><html><head><title>Complaint Report</title>
      <style>
        body { font-family: Arial; padding: 20px; font-size: 12px; }
        .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 10px; margin-bottom: 15px; }
        .title { font-size: 16px; font-weight: bold; color: #1e40af; }
        .row { display: flex; margin-bottom: 8px; }
        .label { width: 150px; font-weight: bold; }
        .section { margin-bottom: 15px; padding: 10px; background: #f5f5f5; border-radius: 5px; }
      </style></head><body>
        <div class="header"><div class="title">${DOCTOR_INFO.clinicName}</div><div>Complaint Report (PHC Compliance)</div></div>
        <div class="section">
          <div class="row"><span class="label">Complaint ID:</span><span>${complaint.id}</span></div>
          <div class="row"><span class="label">Date:</span><span>${complaint.date} ${complaint.time}</span></div>
          <div class="row"><span class="label">Status:</span><span>${complaint.status.toUpperCase()}</span></div>
        </div>
        <div class="section">
          <div class="row"><span class="label">Complainant:</span><span>${complaint.complainantName}</span></div>
          <div class="row"><span class="label">CNIC:</span><span>${complaint.complainantCNIC || '-'}</span></div>
          <div class="row"><span class="label">Phone:</span><span>${complaint.complainantPhone}</span></div>
          <div class="row"><span class="label">Patient Name:</span><span>${complaint.patientName || '-'}</span></div>
          <div class="row"><span class="label">MR No:</span><span>${complaint.mrNo || '-'}</span></div>
        </div>
        <div class="section">
          <div class="row"><span class="label">Type:</span><span>${complaint.complaintType}</span></div>
          <div class="row"><span class="label">Description:</span></div>
          <p style="margin-top:5px;">${complaint.description}</p>
        </div>
        ${complaint.resolution ? `<div class="section"><div class="row"><span class="label">Resolution:</span></div><p>${complaint.resolution}</p><div class="row"><span class="label">Resolved On:</span><span>${complaint.resolvedDate}</span></div></div>` : ''}
        <div style="margin-top:40px;display:flex;justify-content:space-between;">
          <div style="text-align:center;"><div style="border-top:1px solid #000;width:120px;"></div><div>Complainant</div></div>
          <div style="text-align:center;"><div style="border-top:1px solid #000;width:120px;"></div><div>Admin</div></div>
        </div>
        <script>window.onload=function(){window.print();}</script>
      </body></html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">📝 Complaints Management</h2>
          <p className="text-sm text-gray-500">PHC Standard PRE-3: Patient Rights for Appeals and Complaints</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Register Complaint</button>
      </div>

      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">Register New Complaint</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Complainant Name *</label><input type="text" value={form.complainantName} onChange={(e) => setForm({...form, complainantName: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Phone *</label><input type="tel" value={form.complainantPhone} onChange={(e) => setForm({...form, complainantPhone: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">CNIC</label><input type="text" value={form.complainantCNIC} onChange={(e) => setForm({...form, complainantCNIC: e.target.value})} className="input-field" /></div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Patient Name (if applicable)</label><input type="text" value={form.patientName} onChange={(e) => setForm({...form, patientName: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">MR No (if applicable)</label><input type="text" value={form.mrNo} onChange={(e) => setForm({...form, mrNo: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Complaint Type *</label><select value={form.complaintType} onChange={(e) => setForm({...form, complaintType: e.target.value})} className="input-field" required><option value="">Select</option>{complaintTypes.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Description *</label><textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="input-field" rows="3" required /></div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">Register Complaint</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Date</th><th>Complainant</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {complaints.map(c => (
                <tr key={c.id}>
                  <td className="font-mono text-sm">{c.id}</td>
                  <td>{c.date}</td>
                  <td>{c.complainantName}</td>
                  <td>{c.complaintType}</td>
                  <td><span className={`status-badge ${c.status === 'resolved' ? 'status-discharged' : c.status === 'investigating' ? 'status-partial' : 'status-unpaid'}`}>{c.status}</span></td>
                  <td>
                    <div className="flex gap-1">
                      {c.status !== 'resolved' && (
                        <>
                          <button onClick={() => handleStatusChange(c.id, 'investigating')} className="text-xs px-2 py-1 bg-yellow-100 text-yellow-600 rounded">Investigate</button>
                          <button onClick={() => { const res = prompt('Enter resolution:'); if(res) handleStatusChange(c.id, 'resolved', res); }} className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded">Resolve</button>
                        </>
                      )}
                      <button onClick={() => printComplaint(c)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded">🖨️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {complaints.length === 0 && <div className="text-center py-8 text-gray-500">No complaints registered</div>}
      </div>
    </div>
  );
};

// PHC Incidents/Sentinel Events Management (CQI-3)
const IncidentsManagement = () => {
  const { incidents, addIncident } = useData();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ incidentType: '', patientName: '', mrNo: '', location: '', description: '', immediateAction: '', reportedBy: '', witnesses: '' });

  const incidentTypes = ['Medication Error', 'Patient Fall', 'Surgical Complication', 'Transfusion Reaction', 'Adverse Drug Reaction', 'Equipment Failure', 'Infection', 'Near Miss', 'Other'];

  const handleSubmit = (e) => {
    e.preventDefault();
    addIncident({ ...form, date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString(), status: 'reported' });
    setForm({ incidentType: '', patientName: '', mrNo: '', location: '', description: '', immediateAction: '', reportedBy: '', witnesses: '' });
    setShowForm(false);
  };

  const printIncident = (incident) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html><html><head><title>Incident Report</title>
      <style>
        body { font-family: Arial; padding: 20px; font-size: 12px; }
        .header { text-align: center; border-bottom: 2px solid #dc2626; padding-bottom: 10px; margin-bottom: 15px; }
        .title { font-size: 16px; font-weight: bold; color: #dc2626; }
        .row { display: flex; margin-bottom: 8px; }
        .label { width: 150px; font-weight: bold; }
        .section { margin-bottom: 15px; padding: 10px; background: #fef2f2; border-radius: 5px; border: 1px solid #fecaca; }
      </style></head><body>
        <div class="header"><div class="title">${DOCTOR_INFO.clinicName}</div><div>INCIDENT / SENTINEL EVENT REPORT (PHC Compliance)</div></div>
        <div class="section">
          <div class="row"><span class="label">Incident ID:</span><span>${incident.id}</span></div>
          <div class="row"><span class="label">Date/Time:</span><span>${incident.date} ${incident.time}</span></div>
          <div class="row"><span class="label">Type:</span><span style="color:#dc2626;font-weight:bold;">${incident.incidentType}</span></div>
          <div class="row"><span class="label">Location:</span><span>${incident.location}</span></div>
        </div>
        <div class="section">
          <div class="row"><span class="label">Patient Name:</span><span>${incident.patientName || 'N/A'}</span></div>
          <div class="row"><span class="label">MR No:</span><span>${incident.mrNo || 'N/A'}</span></div>
        </div>
        <div class="section">
          <div class="row"><span class="label">Description:</span></div>
          <p style="margin-top:5px;">${incident.description}</p>
        </div>
        <div class="section">
          <div class="row"><span class="label">Immediate Action:</span></div>
          <p style="margin-top:5px;">${incident.immediateAction || 'None documented'}</p>
        </div>
        <div class="section">
          <div class="row"><span class="label">Reported By:</span><span>${incident.reportedBy}</span></div>
          <div class="row"><span class="label">Witnesses:</span><span>${incident.witnesses || 'None'}</span></div>
        </div>
        <div style="margin-top:40px;display:flex;justify-content:space-between;">
          <div style="text-align:center;"><div style="border-top:1px solid #000;width:120px;"></div><div>Reporter</div></div>
          <div style="text-align:center;"><div style="border-top:1px solid #000;width:120px;"></div><div>Head of Department</div></div>
          <div style="text-align:center;"><div style="border-top:1px solid #000;width:120px;"></div><div>Medical Superintendent</div></div>
        </div>
        <script>window.onload=function(){window.print();}</script>
      </body></html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">⚠️ Incident / Sentinel Events</h2>
          <p className="text-sm text-gray-500">PHC Standard CQI-3: Sentinel events are intensively analyzed</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Report Incident</button>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h4 className="font-medium text-red-800 mb-2">Sentinel Events Include:</h4>
        <p className="text-sm text-red-700">Unexpected death, major surgery on wrong patient/site, infant abduction, rape, suicide, transfusion reaction, medication error causing harm, any event causing serious patient harm.</p>
      </div>

      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">Report Incident</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Incident Type *</label><select value={form.incidentType} onChange={(e) => setForm({...form, incidentType: e.target.value})} className="input-field" required><option value="">Select</option>{incidentTypes.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Location *</label><input type="text" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} className="input-field" required placeholder="e.g., OT, Ward, Labor Room" /></div>
              <div><label className="block text-sm font-medium mb-1">Reported By *</label><input type="text" value={form.reportedBy} onChange={(e) => setForm({...form, reportedBy: e.target.value})} className="input-field" required /></div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Patient Name (if applicable)</label><input type="text" value={form.patientName} onChange={(e) => setForm({...form, patientName: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">MR No (if applicable)</label><input type="text" value={form.mrNo} onChange={(e) => setForm({...form, mrNo: e.target.value})} className="input-field" /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Description of Incident *</label><textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="input-field" rows="3" required /></div>
            <div><label className="block text-sm font-medium mb-1">Immediate Action Taken</label><textarea value={form.immediateAction} onChange={(e) => setForm({...form, immediateAction: e.target.value})} className="input-field" rows="2" /></div>
            <div><label className="block text-sm font-medium mb-1">Witnesses</label><input type="text" value={form.witnesses} onChange={(e) => setForm({...form, witnesses: e.target.value})} className="input-field" placeholder="Names of witnesses" /></div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">Submit Report</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>ID</th><th>Date</th><th>Type</th><th>Location</th><th>Patient</th><th>Reported By</th><th>Actions</th></tr></thead>
            <tbody>
              {incidents.map(i => (
                <tr key={i.id}>
                  <td className="font-mono text-sm">{i.id}</td>
                  <td>{i.date}<br/><span className="text-xs text-gray-400">{i.time}</span></td>
                  <td><span className="text-red-600 font-medium">{i.incidentType}</span></td>
                  <td>{i.location}</td>
                  <td>{i.patientName || '-'}</td>
                  <td>{i.reportedBy}</td>
                  <td><button onClick={() => printIncident(i)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded">🖨️ Print</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {incidents.length === 0 && <div className="text-center py-8 text-gray-500">No incidents reported</div>}
      </div>
    </div>
  );
};

// PHC Staff Credentials (HRM-4)
const StaffCredentials = () => {
  const { staffCredentials, addStaffCredential, updateStaffCredential } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewDocs, setViewDocs] = useState(null);
  const [form, setForm] = useState({ name: '', designation: '', qualification: '', registrationNo: '', registrationBody: '', registrationExpiry: '', cnic: '', phone: '', joiningDate: '', specialization: '', idCardDoc: '', certificateDoc: '', registrationDoc: '', otherDocs: [] });

  const designations = ['Doctor', 'Nurse', 'Lady Health Visitor (LHV)', 'Midwife', 'Pharmacist', 'Lab Technician', 'X-Ray Technician', 'Anesthetist', 'OT Technician', 'Receptionist', 'Other'];
  const registrationBodies = ['PMC (Pakistan Medical Commission)', 'PNC (Pakistan Nursing Council)', 'Pharmacy Council', 'PMDC', 'Other'];

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (event) => setForm({ ...form, [field]: event.target.result });
      reader.readAsDataURL(file);
    } else if (file) {
      alert('Please upload PDF files only');
    }
  };

  const handleOtherDocsChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const docName = prompt('Enter document name (e.g., Experience Letter, Training Certificate):');
        if (docName) {
          setForm({ ...form, otherDocs: [...(form.otherDocs || []), { name: docName, data: event.target.result }] });
        }
      };
      reader.readAsDataURL(file);
    } else if (file) {
      alert('Please upload PDF files only');
    }
  };

  const removeOtherDoc = (index) => {
    const newDocs = [...(form.otherDocs || [])];
    newDocs.splice(index, 1);
    setForm({ ...form, otherDocs: newDocs });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.idCardDoc && !editingId) {
      alert('ID Card document is mandatory! Please upload ID Card PDF.');
      return;
    }
    if (editingId) {
      updateStaffCredential(editingId, form);
    } else {
      addStaffCredential(form);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ name: '', designation: '', qualification: '', registrationNo: '', registrationBody: '', registrationExpiry: '', cnic: '', phone: '', joiningDate: '', specialization: '', idCardDoc: '', certificateDoc: '', registrationDoc: '', otherDocs: [] });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (staff) => {
    setForm(staff);
    setEditingId(staff.id);
    setShowForm(true);
  };

  const printCredential = (staff) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html><html><head><title>Staff Credential</title>
      <style>
        body { font-family: Arial; padding: 20px; font-size: 12px; }
        .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 10px; margin-bottom: 15px; }
        .title { font-size: 16px; font-weight: bold; color: #1e40af; }
        .row { display: flex; margin-bottom: 8px; }
        .label { width: 180px; font-weight: bold; }
        .section { margin-bottom: 15px; padding: 10px; background: #f0f9ff; border-radius: 5px; border: 1px solid #bae6fd; }
      </style></head><body>
        <div class="header"><div class="title">${DOCTOR_INFO.clinicName}</div><div>STAFF CREDENTIAL RECORD (PHC Compliance - HRM-4)</div></div>
        <div class="section">
          <div class="row"><span class="label">Name:</span><span>${staff.name}</span></div>
          <div class="row"><span class="label">CNIC:</span><span>${staff.cnic}</span></div>
          <div class="row"><span class="label">Phone:</span><span>${staff.phone}</span></div>
          <div class="row"><span class="label">Designation:</span><span>${staff.designation}</span></div>
          <div class="row"><span class="label">Specialization:</span><span>${staff.specialization || '-'}</span></div>
        </div>
        <div class="section">
          <div class="row"><span class="label">Qualification:</span><span>${staff.qualification}</span></div>
          <div class="row"><span class="label">Registration Body:</span><span>${staff.registrationBody}</span></div>
          <div class="row"><span class="label">Registration No:</span><span>${staff.registrationNo}</span></div>
          <div class="row"><span class="label">Registration Expiry:</span><span>${staff.registrationExpiry}</span></div>
        </div>
        <div class="section">
          <div class="row"><span class="label">Joining Date:</span><span>${staff.joiningDate}</span></div>
          <div class="row"><span class="label">Documents on File:</span><span>${staff.idCardDoc ? 'ID Card ✓' : ''} ${staff.certificateDoc ? 'Certificate ✓' : ''} ${staff.registrationDoc ? 'Registration ✓' : ''} ${staff.otherDocs?.length ? `+ ${staff.otherDocs.length} other(s)` : ''}</span></div>
        </div>
        <div style="margin-top:40px;text-align:right;">
          <div style="display:inline-block;text-align:center;"><div style="border-top:1px solid #000;width:150px;"></div><div>Administrator</div></div>
        </div>
        <script>window.onload=function(){window.print();}</script>
      </body></html>
    `);
    printWindow.document.close();
  };

  const isExpiringSoon = (date) => {
    if (!date) return false;
    const expiry = new Date(date);
    const today = new Date();
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  const isExpired = (date) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  const countDocs = (staff) => {
    let count = 0;
    if (staff.idCardDoc) count++;
    if (staff.certificateDoc) count++;
    if (staff.registrationDoc) count++;
    count += (staff.otherDocs?.length || 0);
    return count;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">🪪 Staff Credentials</h2>
          <p className="text-sm text-gray-500">PHC Standard HRM-4: Credential verification for medical professionals</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Add Staff</button>
      </div>

      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">{editingId ? 'Edit' : 'Add'} Staff Credential</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Full Name *</label><input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">CNIC *</label><input type="text" value={form.cnic} onChange={(e) => setForm({...form, cnic: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Phone</label><input type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="input-field" /></div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Designation *</label><select value={form.designation} onChange={(e) => setForm({...form, designation: e.target.value})} className="input-field" required><option value="">Select</option>{designations.map(d => <option key={d} value={d}>{d}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Qualification *</label><input type="text" value={form.qualification} onChange={(e) => setForm({...form, qualification: e.target.value})} className="input-field" required placeholder="e.g., MBBS, BSN, Diploma" /></div>
              <div><label className="block text-sm font-medium mb-1">Specialization</label><input type="text" value={form.specialization} onChange={(e) => setForm({...form, specialization: e.target.value})} className="input-field" /></div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Registration Body</label><select value={form.registrationBody} onChange={(e) => setForm({...form, registrationBody: e.target.value})} className="input-field"><option value="">Select</option>{registrationBodies.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Registration No</label><input type="text" value={form.registrationNo} onChange={(e) => setForm({...form, registrationNo: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Registration Expiry</label><input type="date" value={form.registrationExpiry} onChange={(e) => setForm({...form, registrationExpiry: e.target.value})} className="input-field" /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Joining Date</label><input type="date" value={form.joiningDate} onChange={(e) => setForm({...form, joiningDate: e.target.value})} className="input-field" /></div>
            
            {/* Document Uploads */}
            <div className="border-t pt-4 mt-4">
              <h4 className="font-medium text-gray-800 mb-3">📄 Document Uploads (PDF Only)</h4>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">ID Card (CNIC) * {form.idCardDoc && <span className="text-green-600">✓ Uploaded</span>}</label>
                  <input type="file" accept="application/pdf" onChange={(e) => handleFileChange(e, 'idCardDoc')} className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Degree/Certificate {form.certificateDoc && <span className="text-green-600">✓ Uploaded</span>}</label>
                  <input type="file" accept="application/pdf" onChange={(e) => handleFileChange(e, 'certificateDoc')} className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Registration Card {form.registrationDoc && <span className="text-green-600">✓ Uploaded</span>}</label>
                  <input type="file" accept="application/pdf" onChange={(e) => handleFileChange(e, 'registrationDoc')} className="input-field text-sm" />
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-sm font-medium mb-1">Other Documents (Experience Letters, Training Certificates, etc.)</label>
                <input type="file" accept="application/pdf" onChange={handleOtherDocsChange} className="input-field text-sm" />
                {form.otherDocs?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.otherDocs.map((doc, i) => (
                      <span key={i} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs flex items-center gap-1">
                        {doc.name}
                        <button type="button" onClick={() => removeOtherDoc(i)} className="text-red-500 hover:text-red-700">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">{editingId ? 'Update' : 'Add'} Staff</button>
              <button type="button" onClick={resetForm} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* View Documents Modal */}
      {viewDocs && (
        <div className="modal-overlay" onClick={() => setViewDocs(null)}>
          <div className="modal-content p-6 max-w-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Documents: {viewDocs.name}</h3>
              <button onClick={() => setViewDocs(null)} className="text-gray-500 text-xl">×</button>
            </div>
            <div className="space-y-3">
              {viewDocs.idCardDoc && (
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                  <span>📄 ID Card (CNIC)</span>
                  <a href={viewDocs.idCardDoc} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View PDF</a>
                </div>
              )}
              {viewDocs.certificateDoc && (
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                  <span>📄 Degree/Certificate</span>
                  <a href={viewDocs.certificateDoc} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View PDF</a>
                </div>
              )}
              {viewDocs.registrationDoc && (
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                  <span>📄 Registration Card</span>
                  <a href={viewDocs.registrationDoc} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View PDF</a>
                </div>
              )}
              {viewDocs.otherDocs?.map((doc, i) => (
                <div key={i} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                  <span>📄 {doc.name}</span>
                  <a href={doc.data} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View PDF</a>
                </div>
              ))}
              {countDocs(viewDocs) === 0 && <p className="text-gray-500 text-center py-4">No documents uploaded</p>}
            </div>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Designation</th><th>Qualification</th><th>Reg. No</th><th>Reg. Expiry</th><th>Docs</th><th>Actions</th></tr></thead>
            <tbody>
              {staffCredentials.map(s => (
                <tr key={s.id}>
                  <td className="font-medium">{s.name}</td>
                  <td>{s.designation}</td>
                  <td>{s.qualification}</td>
                  <td className="font-mono text-sm">{s.registrationNo || '-'}</td>
                  <td>
                    {s.registrationExpiry ? (
                      <span className={`px-2 py-1 rounded text-xs ${isExpired(s.registrationExpiry) ? 'bg-red-100 text-red-700' : isExpiringSoon(s.registrationExpiry) ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                        {s.registrationExpiry} {isExpired(s.registrationExpiry) ? '(EXPIRED)' : isExpiringSoon(s.registrationExpiry) ? '(Expiring Soon)' : ''}
                      </span>
                    ) : '-'}
                  </td>
                  <td>
                    <span className={`px-2 py-1 rounded text-xs ${countDocs(s) > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {countDocs(s)} doc(s)
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(s)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded">Edit</button>
                      <button onClick={() => setViewDocs(s)} className="text-xs px-2 py-1 bg-purple-100 text-purple-600 rounded">📄 Docs</button>
                      <button onClick={() => printCredential(s)} className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded">🖨️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {staffCredentials.length === 0 && <div className="text-center py-8 text-gray-500">No staff credentials added</div>}
      </div>
    </div>
  );
};

export default AdminPanel;
