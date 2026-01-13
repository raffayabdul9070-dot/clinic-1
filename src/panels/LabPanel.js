import React, { useState } from 'react';
import { useData, DOCTOR_INFO } from '../context/DataContext';

const LabPanel = ({ user, onLogout }) => {
  const { patients, labReports, addLabReport, deleteLabReport } = useData();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientId: '', testName: '', notes: '', reportData: '' });
  const [search, setSearch] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (event) => {
        setForm({ ...form, reportData: event.target.result });
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload a PDF file only');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.patientId) {
      alert('Please select a patient');
      return;
    }
    if (!form.testName) {
      alert('Please enter test name');
      return;
    }
    if (!form.reportData) {
      alert('Please upload a PDF report');
      return;
    }

    const patient = patients.find(p => p.id === form.patientId);
    addLabReport({
      ...form,
      patientName: patient?.name || '',
      mrNo: patient?.mrNo || '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(),
      uploadedBy: user.name
    });

    setForm({ patientId: '', testName: '', notes: '', reportData: '' });
    setShowForm(false);
    alert('Lab report uploaded successfully!');
  };

  const getPatientLabReports = (patientId) => labReports?.filter(r => r.patientId === patientId) || [];

  const filteredReports = labReports?.filter(r => {
    const patient = patients.find(p => p.id === r.patientId);
    return !search || 
      patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
      patient?.mrNo?.toLowerCase().includes(search.toLowerCase()) ||
      r.testName?.toLowerCase().includes(search.toLowerCase());
  }) || [];

  const testTypes = [
    'Complete Blood Count (CBC)',
    'Blood Sugar (Fasting)',
    'Blood Sugar (Random)',
    'HbA1c',
    'Liver Function Test (LFT)',
    'Renal Function Test (RFT)',
    'Lipid Profile',
    'Thyroid Profile',
    'Urine Complete',
    'Urine Culture',
    'Hepatitis B (HBsAg)',
    'Hepatitis C (Anti-HCV)',
    'HIV Screening',
    'Blood Group & Rh',
    'Coagulation Profile',
    'Electrolytes',
    'Ultrasound Report',
    'X-Ray Report',
    'ECG Report',
    'Other'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Logo" className="w-10 h-10" />
            <div>
              <h1 className="font-bold text-gray-900">Lab Panel</h1>
              <p className="text-xs text-gray-500">Upload & Manage Lab Reports</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">🔬 {user.name}</span>
            <button onClick={onLogout} className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg">Logout</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="stat-card bg-purple-50 border border-purple-200">
            <p className="text-purple-600 text-xs font-medium">Total Reports</p>
            <p className="text-2xl font-bold text-purple-700">{labReports?.length || 0}</p>
          </div>
          <div className="stat-card bg-blue-50 border border-blue-200">
            <p className="text-blue-600 text-xs font-medium">Today's Uploads</p>
            <p className="text-2xl font-bold text-blue-700">
              {labReports?.filter(r => r.date === new Date().toISOString().split('T')[0]).length || 0}
            </p>
          </div>
          <div className="stat-card bg-green-50 border border-green-200">
            <p className="text-green-600 text-xs font-medium">Admitted Patients</p>
            <p className="text-2xl font-bold text-green-700">{patients.filter(p => p.status === 'admitted').length}</p>
          </div>
          <div className="stat-card">
            <p className="text-gray-500 text-sm">Today</p>
            <p className="text-lg font-bold text-gray-600">{new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <h2 className="text-xl font-bold text-gray-900">🔬 Lab Reports Management</h2>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Search by patient or test..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="input-field max-w-xs" 
            />
            <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ Upload Report</button>
          </div>
        </div>

        {/* Upload Form */}
        {showForm && (
          <div className="card p-6 mb-6">
            <h3 className="font-bold text-gray-900 mb-4">Upload Lab Report</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Select Patient *</label>
                  <select 
                    value={form.patientId} 
                    onChange={(e) => setForm({...form, patientId: e.target.value})} 
                    className="input-field" 
                    required
                  >
                    <option value="">-- Select Patient --</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.mrNo}) {p.status === 'admitted' ? '🏥' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Test Name *</label>
                  <select 
                    value={form.testName} 
                    onChange={(e) => setForm({...form, testName: e.target.value})} 
                    className="input-field"
                    required
                  >
                    <option value="">-- Select Test --</option>
                    {testTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Upload Report (PDF Only) *</label>
                <input 
                  type="file" 
                  accept="application/pdf" 
                  onChange={handleFileChange}
                  className="input-field"
                  required
                />
                {form.reportData && (
                  <p className="text-xs text-green-600 mt-1">✅ PDF loaded successfully</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes (Optional)</label>
                <textarea 
                  value={form.notes} 
                  onChange={(e) => setForm({...form, notes: e.target.value})} 
                  className="input-field" 
                  rows="2"
                  placeholder="Any additional notes about the test..."
                />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary text-sm">Upload Report</button>
                <button type="button" onClick={() => { setShowForm(false); setForm({ patientId: '', testName: '', notes: '', reportData: '' }); }} className="btn-secondary text-sm">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Reports Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Date</th>
                  <th>Patient</th>
                  <th>MR No</th>
                  <th>Test Name</th>
                  <th>Uploaded By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map(report => {
                  const patient = patients.find(p => p.id === report.patientId);
                  return (
                    <tr key={report.id}>
                      <td className="font-mono text-sm">{report.id}</td>
                      <td>
                        {report.date}
                        <br/>
                        <span className="text-xs text-gray-400">{report.time}</span>
                      </td>
                      <td className="font-medium">{patient?.name || report.patientName}</td>
                      <td className="font-mono text-sm">{patient?.mrNo || report.mrNo}</td>
                      <td>{report.testName}</td>
                      <td className="text-sm text-gray-600">{report.uploadedBy}</td>
                      <td>
                        <div className="flex gap-1">
                          <a 
                            href={report.reportData} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs px-2 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                          >
                            View
                          </a>
                          <a 
                            href={report.reportData} 
                            download={`${report.testName}-${report.mrNo}-${report.date}.pdf`}
                            className="text-xs px-2 py-1 bg-green-100 text-green-600 rounded hover:bg-green-200"
                          >
                            Download
                          </a>
                          <button 
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this report?')) {
                                deleteLabReport(report.id);
                              }
                            }}
                            className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredReports.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No lab reports found. Click "Upload Report" to add one.
            </div>
          )}
        </div>

        {/* Quick Patient Lookup */}
        <div className="mt-6 card p-4">
          <h3 className="font-bold text-gray-900 mb-4">📋 Quick Patient Lab History</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {patients.filter(p => p.status === 'admitted').slice(0, 6).map(patient => {
              const patientReports = getPatientLabReports(patient.id);
              return (
                <div key={patient.id} className="bg-gray-50 rounded-lg p-3">
                  <p className="font-medium text-gray-900">{patient.name}</p>
                  <p className="text-xs text-blue-600">{patient.mrNo}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Lab Reports: <span className="font-bold">{patientReports.length}</span>
                  </p>
                  {patientReports.length > 0 && (
                    <div className="mt-2 text-xs text-gray-500">
                      Latest: {patientReports[patientReports.length - 1]?.testName}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabPanel;
