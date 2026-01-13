import React, { useState } from 'react';
import { useData, DOCTOR_INFO } from '../context/DataContext';

const DoctorPanel = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('patients');
  const { patients, birthRecords, medicalRecords, labReports, getStats } = useData();
  const stats = getStats();

  const tabs = [
    { id: 'patients', label: 'Patient Management', icon: '🏥' },
    { id: 'medical', label: 'Medical Records', icon: '📋' },
    { id: 'babies', label: 'Baby Records', icon: '👶' },
    { id: 'labreports', label: 'Lab Reports', icon: '🔬' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Logo" className="w-10 h-10" />
            <div>
              <h1 className="font-bold text-gray-900">Doctor / Nurse Panel</h1>
              <p className="text-xs text-gray-500">Patient Care & Medical Records</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">👩‍⚕️ {user.name}</span>
            <button onClick={onLogout} className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">Logout</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="stat-card"><p className="text-gray-500 text-sm">Admitted</p><p className="text-2xl font-bold text-blue-600">{stats.admittedPatients}</p></div>
          <div className="stat-card"><p className="text-gray-500 text-sm">Total Patients</p><p className="text-2xl font-bold text-gray-600">{stats.totalPatients}</p></div>
          <div className="stat-card"><p className="text-gray-500 text-sm">Deliveries</p><p className="text-2xl font-bold text-green-600">{stats.totalDeliveries}</p></div>
          <div className="stat-card"><p className="text-gray-500 text-sm">Today</p><p className="text-lg font-bold text-gray-600">{new Date().toLocaleDateString()}</p></div>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'patients' && <PatientManagement />}
        {activeTab === 'medical' && <MedicalRecordsTab />}
        {activeTab === 'babies' && <BabyRecordsTab />}
        {activeTab === 'labreports' && <LabReportsView />}
      </div>
    </div>
  );
};

const PatientManagement = () => {
  const { patients, bills, birthRecords, medicalRecords, addPatient, updatePatient, dischargePatient, requestDischarge, getPatientDues } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [dischargeModal, setDischargeModal] = useState(null);
  const [dischargeCondition, setDischargeCondition] = useState({ patientCondition: '', babyCondition: '' });
  const [form, setForm] = useState({ name: '', husbandName: '', fatherName: '', age: '', phone: '', address: '', room: '', diseases: '', indication: '', pog: '', weight: '', doctorName: DOCTOR_INFO.name, procedure: '', staffName: '', notes: '', cnic: '', bloodGroup: '', allergies: '', emergencyContact: '', emergencyPhone: '', referralSource: '', previousHistory: '', generalConsent: false, aspiScore: '' });

  const procedures = ['NVD', 'C-Section', 'Hysterectomy', 'Myomectomy', 'Laparoscopy', 'Hysteroscopy', 'D&C', 'Other'];
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSubmit = (e) => {
    e.preventDefault();
    editingId ? updatePatient(editingId, form) : addPatient(form);
    resetForm();
  };

  const resetForm = () => {
    setForm({ name: '', husbandName: '', fatherName: '', age: '', phone: '', address: '', room: '', diseases: '', indication: '', pog: '', weight: '', doctorName: DOCTOR_INFO.name, procedure: '', staffName: '', notes: '', cnic: '', bloodGroup: '', allergies: '', emergencyContact: '', emergencyPhone: '', referralSource: '', previousHistory: '', generalConsent: false, aspiScore: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (p) => { setForm(p); setEditingId(p.id); setShowForm(true); };
  
  const handleDischargeClick = (patient) => {
    if (patient.dischargeRequested) {
      alert('Discharge already requested. Waiting for Admin approval.');
      return;
    }
    setDischargeCondition({ patientCondition: '', babyCondition: '' });
    setDischargeModal(patient);
  };

  const getPatientMedicalRecords = (patientId) => medicalRecords.filter(r => r.patientId === patientId);
  const getPatientBaby = (patientId) => birthRecords.find(b => b.patientId === patientId);
  const getPatientBills = (patientId) => bills.filter(b => b.patientId === patientId);

  const printDischargeSummary = (patient) => {
    const records = getPatientMedicalRecords(patient.id);
    const baby = getPatientBaby(patient.id);
    const patientBills = getPatientBills(patient.id);
    const totalBilled = patientBills.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    const totalPaid = patientBills.reduce((sum, b) => sum + Number(b.paidAmount || 0), 0);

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
          .logo { width: 60px; height: 60px; margin: 0 auto 5px; }
          .clinic-name { font-size: 18px; font-weight: bold; color: #1e40af; }
          .address { font-size: 10px; color: #666; }
          .title { font-size: 16px; font-weight: bold; color: #1e40af; text-align: center; margin: 15px 0; background: #e3f2fd; padding: 8px; }
          .section { margin-bottom: 15px; }
          .section-title { font-weight: bold; color: #1e40af; border-bottom: 1px solid #ccc; padding-bottom: 3px; margin-bottom: 8px; font-size: 13px; }
          .row { display: flex; margin-bottom: 5px; }
          .label { width: 140px; font-weight: bold; color: #555; }
          .value { flex: 1; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
          th, td { border: 1px solid #ddd; padding: 6px; text-align: left; }
          th { background: #f5f5f5; font-weight: bold; }
          .baby-section { background: #fff3e0; padding: 10px; border-radius: 5px; margin-top: 10px; }
          .signatures { display: flex; justify-content: space-between; margin-top: 40px; }
          .sig-box { text-align: center; }
          .sig-line { border-top: 1px solid #000; width: 120px; margin-bottom: 3px; }
          .total-row { font-weight: bold; background: #e8f5e9; }
          @media print { body { padding: 15px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="clinic-name">${DOCTOR_INFO.clinicName}</div>
          <div class="address">${DOCTOR_INFO.address} | Phone: ${DOCTOR_INFO.phone}</div>
        </div>
        
        <div class="title">DISCHARGE SUMMARY</div>
        
        <div class="section">
          <div class="section-title">Patient Information</div>
          <div class="row"><span class="label">MR Number:</span><span class="value">${patient.mrNo}</span></div>
          <div class="row"><span class="label">Patient Name:</span><span class="value">${patient.name}</span></div>
          <div class="row"><span class="label">Husband/Father:</span><span class="value">${patient.husbandName || patient.fatherName || '-'}</span></div>
          <div class="row"><span class="label">Age:</span><span class="value">${patient.age || '-'}</span></div>
          <div class="row"><span class="label">Phone:</span><span class="value">${patient.phone || '-'}</span></div>
          <div class="row"><span class="label">Address:</span><span class="value">${patient.address || '-'}</span></div>
          <div class="row"><span class="label">Room:</span><span class="value">${patient.room || '-'}</span></div>
        </div>

        <div class="section">
          <div class="section-title">Admission Details</div>
          <div class="row"><span class="label">Admission Date:</span><span class="value">${patient.admissionDate} at ${patient.admissionTime}</span></div>
          <div class="row"><span class="label">Discharge Date:</span><span class="value">${new Date().toISOString().split('T')[0]} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span></div>
          <div class="row"><span class="label">Diagnosis:</span><span class="value">${patient.diseases || '-'}</span></div>
          <div class="row"><span class="label">Indication:</span><span class="value">${patient.indication || '-'}</span></div>
          <div class="row"><span class="label">POG:</span><span class="value">${patient.pog || '-'}</span></div>
          <div class="row"><span class="label">Procedure:</span><span class="value">${patient.procedure || '-'}</span></div>
          <div class="row"><span class="label">Doctor:</span><span class="value">${patient.doctorName || DOCTOR_INFO.name}</span></div>
        </div>

        ${records.length > 0 ? `
        <div class="section">
          <div class="section-title">Medical Records & Treatment</div>
          <table>
            <thead><tr><th>Date/Time</th><th>Type</th><th>Details</th><th>Medications</th></tr></thead>
            <tbody>
              ${records.map(r => `
                <tr>
                  <td>${r.date} ${r.time}</td>
                  <td>${r.type}</td>
                  <td>${r.description || r.operationName || r.deliveryType || '-'}</td>
                  <td>${r.medication ? r.medication + ' ' + (r.dosage || '') : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ` : ''}

        ${baby ? `
        <div class="section">
          <div class="section-title">Baby Details (Delivery)</div>
          <div class="baby-section">
            <div class="row"><span class="label">Baby Name:</span><span class="value">${baby.babyName || 'Baby of ' + baby.motherName}</span></div>
            <div class="row"><span class="label">Sex:</span><span class="value">${baby.sex}</span></div>
            <div class="row"><span class="label">Date of Birth:</span><span class="value">${baby.dateOfBirth} at ${baby.timeOfBirth} ${baby.amPm}</span></div>
            <div class="row"><span class="label">Birth Weight:</span><span class="value">${baby.birthWeight} kg</span></div>
            <div class="row"><span class="label">Mode of Delivery:</span><span class="value">${baby.modeOfDelivery}</span></div>
            <div class="row"><span class="label">NICU Stay:</span><span class="value">${baby.nicuStay || '0'}</span></div>
            <div class="row"><span class="label">Certificate No:</span><span class="value">${baby.certificateNo}</span></div>
          </div>
        </div>
        ` : ''}

        <div class="section">
          <div class="section-title">Billing Summary</div>
          <table>
            <thead><tr><th>Date</th><th>Description</th><th>Amount</th><th>Paid</th></tr></thead>
            <tbody>
              ${patientBills.map(b => `
                <tr>
                  <td>${b.date}</td>
                  <td>${b.items?.map(i => i.description).join(', ') || '-'}</td>
                  <td>Rs. ${Number(b.totalAmount).toLocaleString()}</td>
                  <td>Rs. ${Number(b.paidAmount || 0).toLocaleString()}</td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="2"><strong>TOTAL</strong></td>
                <td><strong>Rs. ${totalBilled.toLocaleString()}</strong></td>
                <td><strong>Rs. ${totalPaid.toLocaleString()}</strong></td>
              </tr>
            </tbody>
          </table>
          <div class="row" style="margin-top:10px;"><span class="label">Balance Due:</span><span class="value" style="color: ${totalBilled - totalPaid > 0 ? 'red' : 'green'}; font-weight: bold;">Rs. ${(totalBilled - totalPaid).toLocaleString()}</span></div>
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

  const confirmDischarge = () => {
    if (!dischargeCondition.patientCondition) {
      alert('Please enter patient condition at discharge');
      return;
    }
    // Request discharge - goes to Admin for approval
    requestDischarge(dischargeModal.id, {
      dischargePatientCondition: dischargeCondition.patientCondition,
      dischargeBabyCondition: dischargeCondition.babyCondition,
      dischargeRequestedBy: 'Doctor',
      dischargeRequestedAt: new Date().toISOString()
    });
    alert('Discharge request sent to Admin for approval.\n\nAdmin will review and approve the discharge after verifying all dues are cleared.');
    setDischargeModal(null);
    setDischargeCondition({ patientCondition: '', babyCondition: '' });
  };

  const admitted = patients.filter(p => p.status === 'admitted' && (p.name?.toLowerCase().includes(search.toLowerCase()) || p.mrNo?.toLowerCase().includes(search.toLowerCase())));
  const discharged = patients.filter(p => p.status === 'discharged').slice(0, 10);
  const pendingDischarge = patients.filter(p => p.status === 'admitted' && p.dischargeRequested);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-bold text-gray-900">Patient Management</h2>
        <div className="flex gap-2">
          <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field max-w-xs" />
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Admit Patient</button>
        </div>
      </div>

      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">{editingId ? 'Edit' : 'Admit'} Patient</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Patient Name *</label><input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Husband's Name</label><input type="text" value={form.husbandName} onChange={(e) => setForm({...form, husbandName: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Father's Name</label><input type="text" value={form.fatherName} onChange={(e) => setForm({...form, fatherName: e.target.value})} className="input-field" /></div>
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <div><label className="block text-sm font-medium mb-1">CNIC *</label><input type="text" value={form.cnic} onChange={(e) => setForm({...form, cnic: e.target.value})} className="input-field" placeholder="00000-0000000-0" required /></div>
              <div><label className="block text-sm font-medium mb-1">Age *</label><input type="text" value={form.age} onChange={(e) => setForm({...form, age: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Blood Group</label><select value={form.bloodGroup} onChange={(e) => setForm({...form, bloodGroup: e.target.value})} className="input-field"><option value="">Select</option>{bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Phone *</label><input type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="input-field" required /></div>
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <div><label className="block text-sm font-medium mb-1">Room</label><input type="text" value={form.room} onChange={(e) => setForm({...form, room: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Weight (kg)</label><input type="text" value={form.weight} onChange={(e) => setForm({...form, weight: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Emergency Contact</label><input type="text" value={form.emergencyContact} onChange={(e) => setForm({...form, emergencyContact: e.target.value})} className="input-field" placeholder="Name" /></div>
              <div><label className="block text-sm font-medium mb-1">Emergency Phone</label><input type="tel" value={form.emergencyPhone} onChange={(e) => setForm({...form, emergencyPhone: e.target.value})} className="input-field" /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Address</label><input type="text" value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="input-field" /></div>
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Allergies</label><input type="text" value={form.allergies} onChange={(e) => setForm({...form, allergies: e.target.value})} className="input-field" placeholder="Known allergies (if any)" /></div>
              <div><label className="block text-sm font-medium mb-1">Referral Source</label><input type="text" value={form.referralSource} onChange={(e) => setForm({...form, referralSource: e.target.value})} className="input-field" placeholder="Self / Referred by Dr..." /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Previous Medical History</label><textarea value={form.previousHistory} onChange={(e) => setForm({...form, previousHistory: e.target.value})} className="input-field" rows="2" placeholder="Any previous medical conditions, surgeries, medications..." /></div>
            <div className="grid md:grid-cols-4 gap-4">
              <div><label className="block text-sm font-medium mb-1">Diagnosis</label><input type="text" value={form.diseases} onChange={(e) => setForm({...form, diseases: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Indication</label><input type="text" value={form.indication} onChange={(e) => setForm({...form, indication: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">POG</label><input type="text" value={form.pog} onChange={(e) => setForm({...form, pog: e.target.value})} className="input-field" placeholder="e.g., 38 weeks" /></div>
              <div><label className="block text-sm font-medium mb-1">A/S (APGAR Score)</label><input type="text" value={form.aspiScore} onChange={(e) => setForm({...form, aspiScore: e.target.value})} className="input-field" placeholder="e.g., 9/10" /></div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Procedure</label><select value={form.procedure} onChange={(e) => setForm({...form, procedure: e.target.value})} className="input-field"><option value="">Select</option>{procedures.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Doctor</label><input type="text" value={form.doctorName} onChange={(e) => setForm({...form, doctorName: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Staff</label><input type="text" value={form.staffName} onChange={(e) => setForm({...form, staffName: e.target.value})} className="input-field" /></div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Notes</label><textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} className="input-field" rows="2" /></div>
            
            {/* PHC General Consent */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={form.generalConsent} onChange={(e) => setForm({...form, generalConsent: e.target.checked})} className="mt-1 w-5 h-5" required />
                <div>
                  <span className="font-medium text-yellow-800">General Consent for Treatment (PHC Required) *</span>
                  <p className="text-sm text-yellow-700 mt-1">I hereby consent to admission and treatment at Dr. Ruqqia Sultana Clinic & Maternity Home. I authorize the medical staff to perform necessary examinations, tests, and treatments. I understand the risks and benefits have been explained to me.</p>
                </div>
              </label>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">{editingId ? 'Update' : 'Admit'}</button>
              <button type="button" onClick={resetForm} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card p-4">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500"></span>Admitted ({admitted.length})</h3>
        {admitted.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>MR No</th><th>Name</th><th>Room</th><th>Admission</th><th>Diagnosis</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {admitted.map(p => {
                  const dues = getPatientDues(p.id);
                  return (
                    <tr key={p.id} className={p.dischargeRequested ? 'bg-yellow-50' : ''}>
                      <td className="font-mono text-sm">{p.mrNo}</td>
                      <td className="font-medium">{p.name}</td>
                      <td>{p.room || '-'}</td>
                      <td className="text-sm">{p.admissionDate}<br/><span className="text-gray-400">{p.admissionTime}</span></td>
                      <td>{p.diseases || '-'}</td>
                      <td>
                        {p.dischargeRequested ? (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs">⏳ Discharge Pending</span>
                        ) : (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">🏥 Admitted</span>
                        )}
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => handleEdit(p)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded">Edit</button>
                          {p.dischargeRequested ? (
                            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-500 rounded">Awaiting Admin</span>
                          ) : (
                            <button onClick={() => handleDischargeClick(p)} className="text-xs px-2 py-1 bg-orange-100 text-orange-600 rounded hover:bg-orange-200">
                              Request Discharge
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="text-gray-500 text-center py-8">No admitted patients</p>}
      </div>

      <div className="card p-4">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-gray-400"></span>Recently Discharged</h3>
        {discharged.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>MR No</th><th>Name</th><th>Admission</th><th>Discharge</th><th>Procedure</th></tr></thead>
              <tbody>
                {discharged.map(p => (
                  <tr key={p.id} className="opacity-70">
                    <td className="font-mono text-sm">{p.mrNo}</td>
                    <td>{p.name}</td>
                    <td>{p.admissionDate}</td>
                    <td>{p.dischargeDate}</td>
                    <td>{p.procedure || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-gray-500 text-center py-4">No discharged patients</p>}
      </div>

      {/* Discharge Confirmation Modal */}
      {dischargeModal && (
        <div className="modal-overlay" onClick={() => setDischargeModal(null)}>
          <div className="modal-content p-6 max-w-lg" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Discharge Patient</h3>
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
              <p><strong>Patient:</strong> {dischargeModal.name}</p>
              <p><strong>MR No:</strong> {dischargeModal.mrNo}</p>
              <p><strong>Admission:</strong> {dischargeModal.admissionDate}</p>
            </div>
            
            {/* Discharge Conditions */}
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1">Patient Condition at Discharge *</label>
                <select value={dischargeCondition.patientCondition} onChange={(e) => setDischargeCondition({...dischargeCondition, patientCondition: e.target.value})} className="input-field" required>
                  <option value="">Select Condition</option>
                  <option value="Stable">Stable</option>
                  <option value="Good">Good</option>
                  <option value="Satisfactory">Satisfactory</option>
                  <option value="Fair">Fair</option>
                  <option value="Critical">Critical</option>
                  <option value="Referred">Referred to Higher Center</option>
                  <option value="LAMA">Left Against Medical Advice (LAMA)</option>
                </select>
              </div>
              {getPatientBaby(dischargeModal.id) && (
                <div>
                  <label className="block text-sm font-medium mb-1">Baby Condition at Discharge</label>
                  <select value={dischargeCondition.babyCondition} onChange={(e) => setDischargeCondition({...dischargeCondition, babyCondition: e.target.value})} className="input-field">
                    <option value="">Select Condition</option>
                    <option value="Healthy">Healthy</option>
                    <option value="Stable">Stable</option>
                    <option value="Under Observation">Under Observation</option>
                    <option value="NICU Admitted">NICU Admitted</option>
                    <option value="Referred">Referred</option>
                  </select>
                </div>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-blue-800 text-sm">
                <strong>Note:</strong> This will send a discharge request to Admin. Admin will review the patient's records and billing before approving the discharge.
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={confirmDischarge} className="btn-primary flex-1">
                📤 Request Discharge Approval
              </button>
              <button onClick={() => setDischargeModal(null)} className="btn-secondary flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MedicalRecordsTab = () => {
  const { patients, medicalRecords, addMedicalRecord } = useData();
  const [selectedPatient, setSelectedPatient] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientId: '', type: 'medication', description: '', medication: '', dosage: '', operationName: '', operationNotes: '', deliveryType: '', babyWeight: '', babyGender: '', complications: '' });

  const admittedPatients = patients.filter(p => p.status === 'admitted');
  const recordTypes = [
    { id: 'medication', label: '💊 Medication Given' },
    { id: 'procedure', label: '🔧 Procedure/Treatment' },
    { id: 'operation', label: '🏥 Operation' },
    { id: 'delivery', label: '👶 Delivery' },
    { id: 'note', label: '📝 General Note' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === form.patientId);
    addMedicalRecord({ ...form, patientName: patient?.name, mrNo: patient?.mrNo });
    setForm({ patientId: '', type: 'medication', description: '', medication: '', dosage: '', operationName: '', operationNotes: '', deliveryType: '', babyWeight: '', babyGender: '', complications: '' });
    setShowForm(false);
  };

  const patientRecords = selectedPatient ? medicalRecords.filter(r => r.patientId === selectedPatient) : medicalRecords;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-bold text-gray-900">Medical Records</h2>
        <div className="flex gap-2">
          <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)} className="input-field">
            <option value="">All Patients</option>
            {admittedPatients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.mrNo})</option>)}
          </select>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Add Record</button>
        </div>
      </div>

      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">Add Medical Record</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Patient *</label>
                <select value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} className="input-field" required>
                  <option value="">Select Patient</option>
                  {admittedPatients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.mrNo})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Record Type *</label>
                <select value={form.type} onChange={(e) => setForm({...form, type: e.target.value})} className="input-field">
                  {recordTypes.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </div>
            </div>

            {form.type === 'medication' && (
              <div className="grid md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Medication</label><input type="text" value={form.medication} onChange={(e) => setForm({...form, medication: e.target.value})} className="input-field" /></div>
                <div><label className="block text-sm font-medium mb-1">Dosage</label><input type="text" value={form.dosage} onChange={(e) => setForm({...form, dosage: e.target.value})} className="input-field" /></div>
              </div>
            )}

            {form.type === 'operation' && (
              <div className="grid md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Operation Name</label><input type="text" value={form.operationName} onChange={(e) => setForm({...form, operationName: e.target.value})} className="input-field" /></div>
                <div><label className="block text-sm font-medium mb-1">Operation Notes</label><input type="text" value={form.operationNotes} onChange={(e) => setForm({...form, operationNotes: e.target.value})} className="input-field" /></div>
              </div>
            )}

            {form.type === 'delivery' && (
              <div className="grid md:grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium mb-1">Delivery Type</label><select value={form.deliveryType} onChange={(e) => setForm({...form, deliveryType: e.target.value})} className="input-field"><option value="">Select</option><option value="NVD">NVD</option><option value="LSCS">LSCS (C-Section)</option><option value="Assisted">Assisted</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Baby Weight (kg)</label><input type="text" value={form.babyWeight} onChange={(e) => setForm({...form, babyWeight: e.target.value})} className="input-field" /></div>
                <div><label className="block text-sm font-medium mb-1">Baby Gender</label><select value={form.babyGender} onChange={(e) => setForm({...form, babyGender: e.target.value})} className="input-field"><option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option></select></div>
              </div>
            )}

            <div><label className="block text-sm font-medium mb-1">Description/Notes</label><textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="input-field" rows="3" /></div>
            <div><label className="block text-sm font-medium mb-1">Complications (if any)</label><input type="text" value={form.complications} onChange={(e) => setForm({...form, complications: e.target.value})} className="input-field" /></div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">Save Record</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {patientRecords.length > 0 ? patientRecords.map(record => (
          <div key={record.id} className="card p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-lg mr-2">{recordTypes.find(t => t.id === record.type)?.label.split(' ')[0]}</span>
                <span className="font-bold text-gray-900">{record.patientName}</span>
                <span className="text-gray-500 text-sm ml-2">({record.mrNo})</span>
              </div>
              <span className="text-xs text-gray-400">{record.date} {record.time}</span>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              {record.medication && <p><strong>Medication:</strong> {record.medication} - {record.dosage}</p>}
              {record.operationName && <p><strong>Operation:</strong> {record.operationName}</p>}
              {record.deliveryType && <p><strong>Delivery:</strong> {record.deliveryType} | Baby: {record.babyGender}, {record.babyWeight}kg</p>}
              {record.description && <p>{record.description}</p>}
              {record.complications && <p className="text-red-600"><strong>Complications:</strong> {record.complications}</p>}
            </div>
          </div>
        )) : <div className="text-center py-12 text-gray-500">No medical records found</div>}
      </div>
    </div>
  );
};

const BabyRecordsTab = () => {
  const { patients, birthRecords, babyMedicalRecords, addBirthRecord, updateBirthRecord, addBabyMedicalRecord } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedBaby, setSelectedBaby] = useState(null);
  const [showMedicalForm, setShowMedicalForm] = useState(false);
  const [medicalForm, setMedicalForm] = useState({ babyId: '', type: 'observation', description: '', medication: '', dosage: '', notes: '' });
  const [form, setForm] = useState({ babyName: '', motherName: '', fatherName: '', sex: 'Male', birthWeight: '', dateOfBirth: new Date().toISOString().split('T')[0], timeOfBirth: '', amPm: 'AM', modeOfDelivery: 'NVD', cellNo: '', nicuStay: '0', address: '', patientId: '', nurseryStatus: 'observation', nurseryAdmitTime: '', apgarScore: '' });

  const admittedPatients = patients.filter(p => p.status === 'admitted');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      updateBirthRecord(editingId, form);
    } else {
      addBirthRecord({ ...form, nurseryAdmitTime: new Date().toLocaleTimeString() });
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({ babyName: '', motherName: '', fatherName: '', sex: 'Male', birthWeight: '', dateOfBirth: new Date().toISOString().split('T')[0], timeOfBirth: '', amPm: 'AM', modeOfDelivery: 'NVD', cellNo: '', nicuStay: '0', address: '', patientId: '', nurseryStatus: 'observation', nurseryAdmitTime: '', apgarScore: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (record) => { setForm(record); setEditingId(record.id); setShowForm(true); };

  const handlePatientSelect = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      setForm({ ...form, patientId, motherName: patient.name, fatherName: patient.husbandName || '', cellNo: patient.phone || '', address: patient.address || '' });
    }
  };

  const handleAddMedicalRecord = (e) => {
    e.preventDefault();
    addBabyMedicalRecord({ ...medicalForm, date: new Date().toISOString().split('T')[0], time: new Date().toLocaleTimeString() });
    setMedicalForm({ babyId: '', type: 'observation', description: '', medication: '', dosage: '', notes: '' });
    setShowMedicalForm(false);
  };

  const getBabyMedicalRecords = (babyId) => babyMedicalRecords?.filter(r => r.babyId === babyId) || [];

  const handleNurseryStatusChange = (babyId, status) => {
    const baby = birthRecords.find(b => b.id === babyId);
    if (baby) {
      updateBirthRecord(babyId, { ...baby, nurseryStatus: status, nurseryDischargeTime: status === 'discharged' ? new Date().toLocaleTimeString() : baby.nurseryDischargeTime });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">👶 Baby Records & Nursery</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Add Baby Record</button>
      </div>

      {/* Baby Birth Form */}
      {showForm && (
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">{editingId ? 'Edit' : 'Add'} Baby Record</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Select Mother (Patient)</label>
              <select value={form.patientId} onChange={(e) => handlePatientSelect(e.target.value)} className="input-field">
                <option value="">Select or enter manually</option>
                {admittedPatients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.mrNo})</option>)}
              </select>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Baby Name</label><input type="text" value={form.babyName} onChange={(e) => setForm({...form, babyName: e.target.value})} className="input-field" placeholder="Baby of [Mother]" /></div>
              <div>
                <label className="block text-sm font-medium mb-1">Gender *</label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2"><input type="radio" name="sex" value="Male" checked={form.sex === 'Male'} onChange={(e) => setForm({...form, sex: e.target.value})} /> Male</label>
                  <label className="flex items-center gap-2"><input type="radio" name="sex" value="Female" checked={form.sex === 'Female'} onChange={(e) => setForm({...form, sex: e.target.value})} /> Female</label>
                </div>
              </div>
              <div><label className="block text-sm font-medium mb-1">APGAR Score</label><input type="text" value={form.apgarScore} onChange={(e) => setForm({...form, apgarScore: e.target.value})} className="input-field" placeholder="e.g., 9/10" /></div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Mother's Name *</label><input type="text" value={form.motherName} onChange={(e) => setForm({...form, motherName: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Father's Name *</label><input type="text" value={form.fatherName} onChange={(e) => setForm({...form, fatherName: e.target.value})} className="input-field" required /></div>
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <div><label className="block text-sm font-medium mb-1">Date of Birth *</label><input type="date" value={form.dateOfBirth} onChange={(e) => setForm({...form, dateOfBirth: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">Time *</label><input type="time" value={form.timeOfBirth} onChange={(e) => setForm({...form, timeOfBirth: e.target.value})} className="input-field" required /></div>
              <div><label className="block text-sm font-medium mb-1">AM/PM</label><select value={form.amPm} onChange={(e) => setForm({...form, amPm: e.target.value})} className="input-field"><option>AM</option><option>PM</option></select></div>
              <div><label className="block text-sm font-medium mb-1">Weight (kg) *</label><input type="text" value={form.birthWeight} onChange={(e) => setForm({...form, birthWeight: e.target.value})} className="input-field" required /></div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div><label className="block text-sm font-medium mb-1">Mode of Delivery</label><select value={form.modeOfDelivery} onChange={(e) => setForm({...form, modeOfDelivery: e.target.value})} className="input-field"><option value="NVD">NVD</option><option value="LSCS">LSCS (C-Section)</option><option value="Assisted">Assisted</option></select></div>
              <div><label className="block text-sm font-medium mb-1">Cell No</label><input type="tel" value={form.cellNo} onChange={(e) => setForm({...form, cellNo: e.target.value})} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Nursery Status</label>
                <select value={form.nurseryStatus} onChange={(e) => setForm({...form, nurseryStatus: e.target.value})} className="input-field">
                  <option value="observation">Under Observation (3 hrs)</option>
                  <option value="admitted">Admitted to Nursery</option>
                  <option value="discharged">Discharged with Mother</option>
                </select>
              </div>
            </div>
            <div><label className="block text-sm font-medium mb-1">Address</label><input type="text" value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="input-field" /></div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">{editingId ? 'Update' : 'Save'} Record</button>
              <button type="button" onClick={resetForm} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Baby Medical Record Form */}
      {showMedicalForm && selectedBaby && (
        <div className="card p-6 border-2 border-pink-300">
          <h3 className="font-bold text-gray-900 mb-4">Add Medical Record for {selectedBaby.babyName || `Baby of ${selectedBaby.motherName}`}</h3>
          <form onSubmit={handleAddMedicalRecord} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Record Type *</label>
                <select value={medicalForm.type} onChange={(e) => setMedicalForm({...medicalForm, type: e.target.value})} className="input-field" required>
                  <option value="observation">Observation Note</option>
                  <option value="medication">Medication Given</option>
                  <option value="treatment">Treatment/Procedure</option>
                  <option value="feeding">Feeding Record</option>
                  <option value="vitals">Vitals Check</option>
                </select>
              </div>
              <div><label className="block text-sm font-medium mb-1">Description *</label><input type="text" value={medicalForm.description} onChange={(e) => setMedicalForm({...medicalForm, description: e.target.value})} className="input-field" required /></div>
            </div>
            {medicalForm.type === 'medication' && (
              <div className="grid md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Medication Name</label><input type="text" value={medicalForm.medication} onChange={(e) => setMedicalForm({...medicalForm, medication: e.target.value})} className="input-field" /></div>
                <div><label className="block text-sm font-medium mb-1">Dosage</label><input type="text" value={medicalForm.dosage} onChange={(e) => setMedicalForm({...medicalForm, dosage: e.target.value})} className="input-field" /></div>
              </div>
            )}
            <div><label className="block text-sm font-medium mb-1">Notes</label><textarea value={medicalForm.notes} onChange={(e) => setMedicalForm({...medicalForm, notes: e.target.value})} className="input-field" rows="2" /></div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-sm">Save Record</button>
              <button type="button" onClick={() => { setShowMedicalForm(false); setSelectedBaby(null); }} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Baby Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {birthRecords.map(record => {
          const medRecords = getBabyMedicalRecords(record.id);
          return (
            <div key={record.id} className={`card p-4 ${record.nurseryStatus === 'admitted' ? 'border-2 border-orange-400' : record.nurseryStatus === 'observation' ? 'border-2 border-yellow-400' : ''}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{record.sex === 'Male' ? '👶🏻' : '👶🏻'}</span>
                  <div>
                    <p className="font-bold text-gray-900">{record.babyName || `Baby of ${record.motherName}`}</p>
                    <p className="text-xs text-blue-600">{record.certificateNo}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${record.nurseryStatus === 'admitted' ? 'bg-orange-100 text-orange-700' : record.nurseryStatus === 'observation' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                  {record.nurseryStatus === 'admitted' ? '🏥 Nursery Admitted' : record.nurseryStatus === 'observation' ? '👁️ Under Observation' : '✅ Discharged'}
                </span>
              </div>
              <div className="text-sm space-y-1 text-gray-600">
                <p><span className="text-gray-400">Mother:</span> {record.motherName} | <span className="text-gray-400">Father:</span> {record.fatherName}</p>
                <p><span className="text-gray-400">DOB:</span> {record.dateOfBirth} at {record.timeOfBirth} {record.amPm}</p>
                <p><span className="text-gray-400">Sex:</span> {record.sex} | <span className="text-gray-400">Weight:</span> {record.birthWeight} kg | <span className="text-gray-400">APGAR:</span> {record.apgarScore || '-'}</p>
                <p><span className="text-gray-400">Delivery:</span> {record.modeOfDelivery}</p>
                {record.nurseryAdmitTime && <p><span className="text-gray-400">Nursery Admit:</span> {record.nurseryAdmitTime}</p>}
              </div>

              {/* Baby Medical Records */}
              {medRecords.length > 0 && (
                <div className="mt-3 border-t pt-3">
                  <p className="text-xs font-bold text-gray-700 mb-2">📋 Medical Records ({medRecords.length})</p>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {medRecords.map((r, i) => (
                      <div key={i} className="text-xs bg-gray-50 p-2 rounded">
                        <span className="font-medium">{r.date} {r.time}</span> - <span className="text-blue-600">{r.type}</span>: {r.description}
                        {r.medication && <span className="text-green-600"> | {r.medication} {r.dosage}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3 flex gap-2 flex-wrap">
                <button onClick={() => handleEdit(record)} className="text-xs px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200">Edit</button>
                {record.nurseryStatus !== 'discharged' && (
                  <button onClick={() => { setSelectedBaby(record); setMedicalForm({...medicalForm, babyId: record.id}); setShowMedicalForm(true); }} className="text-xs px-3 py-1 bg-pink-100 text-pink-600 rounded hover:bg-pink-200">+ Medical Record</button>
                )}
                {record.nurseryStatus === 'observation' && (
                  <>
                    <button onClick={() => handleNurseryStatusChange(record.id, 'admitted')} className="text-xs px-3 py-1 bg-orange-100 text-orange-600 rounded hover:bg-orange-200">Admit to Nursery</button>
                    <button onClick={() => handleNurseryStatusChange(record.id, 'discharged')} className="text-xs px-3 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200">Discharge</button>
                  </>
                )}
                {record.nurseryStatus === 'admitted' && (
                  <button onClick={() => handleNurseryStatusChange(record.id, 'discharged')} className="text-xs px-3 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200">Discharge from Nursery</button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {birthRecords.length === 0 && <div className="text-center py-12 text-gray-500">No baby records yet</div>}
    </div>
  );
};

// Lab Reports View for Doctor
const LabReportsView = () => {
  const { patients, labReports } = useData();
  const [selectedPatient, setSelectedPatient] = useState('');
  const [viewReport, setViewReport] = useState(null);

  const getPatientLabReports = (patientId) => labReports?.filter(r => r.patientId === patientId) || [];
  const allReports = labReports || [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-900">🔬 Lab Reports</h2>
      
      <div className="card p-4">
        <label className="block text-sm font-medium mb-2">Filter by Patient</label>
        <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)} className="input-field max-w-md">
          <option value="">All Patients</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.name} ({p.mrNo})</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Patient</th><th>Test Name</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {(selectedPatient ? getPatientLabReports(selectedPatient) : allReports).map(report => {
              const patient = patients.find(p => p.id === report.patientId);
              return (
                <tr key={report.id}>
                  <td>{report.date}</td>
                  <td>{patient?.name || '-'}<br/><span className="text-xs text-gray-400">{patient?.mrNo}</span></td>
                  <td className="font-medium">{report.testName}</td>
                  <td><span className="px-2 py-1 rounded text-xs bg-green-100 text-green-700">Uploaded</span></td>
                  <td>
                    <button onClick={() => setViewReport(report)} className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200">View Report</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {allReports.length === 0 && <div className="text-center py-8 text-gray-500">No lab reports uploaded yet</div>}
      </div>

      {/* View Report Modal */}
      {viewReport && (
        <div className="modal-overlay" onClick={() => setViewReport(null)}>
          <div className="modal-content p-6 max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Lab Report: {viewReport.testName}</h3>
              <button onClick={() => setViewReport(null)} className="text-gray-500 text-xl">×</button>
            </div>
            <div className="bg-gray-50 p-4 rounded mb-4">
              <p><strong>Date:</strong> {viewReport.date}</p>
              <p><strong>Test:</strong> {viewReport.testName}</p>
              {viewReport.notes && <p><strong>Notes:</strong> {viewReport.notes}</p>}
            </div>
            {viewReport.reportData && (
              <div className="border rounded-lg overflow-hidden">
                <iframe src={viewReport.reportData} className="w-full h-96" title="Lab Report" />
              </div>
            )}
            <div className="mt-4 flex gap-2">
              {viewReport.reportData && (
                <a href={viewReport.reportData} download={`${viewReport.testName}-${viewReport.date}.pdf`} className="btn-primary text-sm">Download PDF</a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPanel;
