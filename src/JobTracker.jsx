import React, { useState, useMemo, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Edit2,
  Trash2,
  X,
  Briefcase,
  Calendar,
  MapPin,
  DollarSign,
  ExternalLink,
  Menu,
} from "lucide-react";

const LOCAL_STORAGE_KEY = "job_apps_v1";

const JobTracker = () => {
  const [jobs, setJobs] = useState(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to parse jobs from localStorage", e);
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [showMobileStats, setShowMobileStats] = useState(false);

  // persist jobs whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(jobs));
    } catch (e) {
      console.error("Failed to save jobs to localStorage", e);
    }
  }, [jobs]);

  const statuses = [
    "Applied",
    "Phone Screen",
    "Interview",
    "1st Round Cleared",
    "2nd Round Cleared",
    "Offer",
    "Rejected",
    "Archived",
  ];

  const statusColors = {
    Applied: "bg-blue-500",
    "Phone Screen": "bg-yellow-500",
    Interview: "bg-purple-500",
    "1st Round Cleared": "bg-indigo-500",
    "2nd Round Cleared": "bg-cyan-500",
    Offer: "bg-green-500",
    Rejected: "bg-red-500",
    Archived: "bg-gray-500",
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === "all" || job.status === statusFilter;
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        searchTerm === "" ||
        (job.company && job.company.toLowerCase().includes(searchLower)) ||
        (job.position && job.position.toLowerCase().includes(searchLower)) ||
        (job.notes && job.notes.toLowerCase().includes(searchLower)) ||
        (job.skillsRequired && job.skillsRequired.toLowerCase().includes(searchLower)) ||
        (job.location && job.location.toLowerCase().includes(searchLower)) ||
        (job.portal && job.portal.toLowerCase().includes(searchLower));

      return matchesStatus && matchesSearch;
    });
  }, [jobs, statusFilter, searchTerm]);

  const analytics = useMemo(() => {
    const counts = statuses.reduce((acc, status) => {
      acc[status] = jobs.filter((job) => job.status === status).length;
      return acc;
    }, {});

    return {
      total: jobs.length,
      ...counts,
    };
  }, [jobs]);

  const addJob = (jobData) => {
    const newJob = {
      id: Date.now().toString(),
      ...jobData,
    };
    setJobs((prev) => [newJob, ...prev]);
  };

  const updateJob = (id, updates) => {
    setJobs((prev) =>
      prev.map((job) => (job.id === id ? { ...job, ...updates } : job))
    );
  };

  const deleteJob = (id) => {
    if (window.confirm("Are you sure you want to delete this application?")) {
      setJobs((prev) => prev.filter((job) => job.id !== id));
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(jobs, null, 2);
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    const exportFileDefaultName = `job-applications-${new Date().toISOString().split("T")[0]}.json`;
    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedJobs = JSON.parse(e.target.result);
          if (Array.isArray(importedJobs)) {
            // basic validation: ensure each item has an id; if not, add one
            const normalized = importedJobs.map((j) => ({
              id: j.id || Date.now().toString() + Math.random().toString(36).slice(2, 9),
              ...j,
            }));
            setJobs(normalized);
            alert("Data imported successfully!");
          } else {
            alert("Imported JSON must be an array of job objects.");
          }
        } catch (error) {
          alert("Error importing file. Please ensure it's a valid JSON file.");
        }
      };
      reader.readAsText(file);
      // reset the input so same file can be picked again if needed
      event.target.value = null;
    }
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col overflow-hidden">
      {/* Mobile Header */}
      <div className="bg-white/90 backdrop-blur-lg border-b border-gray-200 shadow-sm flex-shrink-0">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Applications</h2>
                <p className="text-xs text-gray-500">{analytics.total} applications</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMobileStats(!showMobileStats)}
                className="sm:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Job</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Stats Dropdown */}
        {showMobileStats && (
          <div className="sm:hidden border-t border-gray-200 p-4 bg-white">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-3">
                <div className="text-2xl font-bold text-blue-900">{analytics.total}</div>
                <div className="text-xs text-blue-700 font-medium">Total</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-3">
                <div className="text-2xl font-bold text-green-900">{analytics.Offer || 0}</div>
                <div className="text-xs text-green-700 font-medium">Offers</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-3">
                <div className="text-2xl font-bold text-purple-900">{analytics.Interview || 0}</div>
                <div className="text-xs text-purple-700 font-medium">Interviews</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-3">
                <div className="text-2xl font-bold text-yellow-900">{analytics["Phone Screen"] || 0}</div>
                <div className="text-xs text-yellow-700 font-medium">Screens</div>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="file"
                accept=".json"
                onChange={importData}
                className="hidden"
                id="import-file-mobile"
              />
              <label
                htmlFor="import-file-mobile"
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700"
              >
                <Upload className="w-4 h-4" />
                Import
              </label>
              <button
                onClick={exportData}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Stats Bar */}
      <div className="hidden sm:block bg-white/70 backdrop-blur border-b border-gray-200 flex-shrink-0">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{analytics.total}</div>
                <div className="text-xs text-gray-500 font-medium">Total</div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{analytics.Offer || 0}</div>
                <div className="text-xs text-gray-500 font-medium">Offers</div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{analytics.Interview || 0}</div>
                <div className="text-xs text-gray-500 font-medium">Interviews</div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{analytics["Phone Screen"] || 0}</div>
                <div className="text-xs text-gray-500 font-medium">Phone Screens</div>
              </div>
              <div className="w-px h-10 bg-gray-300"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{analytics.Applied || 0}</div>
                <div className="text-xs text-gray-500 font-medium">Applied</div>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="file"
                accept=".json"
                onChange={importData}
                className="hidden"
                id="import-file"
              />
              <label
                htmlFor="import-file"
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl cursor-pointer text-sm font-medium text-blue-600"
              >
                <Upload className="w-4 h-4" />
                Import
              </label>
              <button
                onClick={exportData}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex-shrink-0 px-4 py-3 bg-white/50">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black"
            />
          </div>
          <div className="relative sm:w-48">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-black focus:ring-2 focus:ring-blue-500 appearance-none text-sm"
            >
              <option value="all">All Status</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {filteredJobs.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-sm mx-auto px-4">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="w-8 h-8 text-gray-400" />
              </div>
              <div className="text-lg font-semibold text-gray-900 mb-2">
                {jobs.length === 0 ? "No applications yet" : "No matches found"}
              </div>
              <div className="text-sm text-gray-500 mb-4">
                {jobs.length === 0
                  ? "Start tracking your job applications"
                  : "Try adjusting your search or filters"}
              </div>
              {jobs.length === 0 && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  Add Your First Job
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onEdit={setEditingJob}
                onDelete={deleteJob}
                onStatusChange={(status) => updateJob(job.id, { status })}
                statusColors={statusColors}
                statuses={statuses}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {(showAddModal || editingJob) && (
        <JobModal
          job={editingJob}
          onClose={() => {
            setShowAddModal(false);
            setEditingJob(null);
          }}
          onSave={(jobData) => {
            if (editingJob) {
              // preserve the id when updating
              updateJob(editingJob.id, jobData);
            } else {
              addJob(jobData);
            }
            setShowAddModal(false);
            setEditingJob(null);
          }}
        />
      )}
    </div>
  );
};

const JobCard = ({ job, onEdit, onDelete, onStatusChange, statusColors, statuses }) => {
  const [showCustomStatus, setShowCustomStatus] = useState(false);
  const [customStatus, setCustomStatus] = useState("");

  const handleStatusChange = (status) => {
    if (status === "custom") {
      setShowCustomStatus(true);
    } else {
      onStatusChange(status);
      setShowCustomStatus(false);
    }
  };

  const handleCustomStatusSubmit = () => {
    if (customStatus.trim()) {
      onStatusChange(customStatus.trim());
      setCustomStatus("");
      setShowCustomStatus(false);
    }
  };

  const getStatusColor = (status) => {
    return statusColors[status] || "bg-orange-500";
  };

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-gray-900 mb-1 truncate">
              {job.position}
            </h3>
            <p className="text-sm font-semibold text-gray-600 mb-1 truncate">{job.company}</p>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>{job.dateApplied}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 ml-2">
            <button
              onClick={() => onEdit(job)}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(job.id)}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mb-3">
          {showCustomStatus ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customStatus}
                onChange={(e) => setCustomStatus(e.target.value)}
                placeholder="Custom status"
                className="flex-1 px-2.5 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                autoFocus
                onKeyPress={(e) => e.key === "Enter" && handleCustomStatusSubmit()}
              />
              <button
                onClick={handleCustomStatusSubmit}
                className="px-2.5 py-1.5 bg-green-600 text-white text-sm rounded-lg"
              >
                ✓
              </button>
              <button
                onClick={() => {
                  setShowCustomStatus(false);
                  setCustomStatus("");
                }}
                className="px-2.5 py-1.5 bg-gray-600 text-white text-sm rounded-lg"
              >
                ✕
              </button>
            </div>
          ) : (
            <select
              value={job.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={`w-full px-3 py-1.5 rounded-lg text-xs font-semibold text-white border-0 ${getStatusColor(
                job.status
              )}`}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
              <option value="custom">+ Custom Status</option>
            </select>
          )}
        </div>

        <div className="space-y-2">
          {job.location && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <span className="truncate">{job.location}</span>
              {job.workType && (
                <span className="ml-auto px-2 py-0.5 bg-gray-100 rounded text-xs font-medium whitespace-nowrap">
                  {job.workType}
                </span>
              )}
            </div>
          )}

          {job.pay && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <DollarSign className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <span className="truncate">{job.pay}</span>
            </div>
          )}

          {job.portal && (
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <ExternalLink className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <span className="truncate">{job.portal}</span>
            </div>
          )}
        </div>

        {job.skillsRequired && (
          <div className="mt-3">
            <div className="flex flex-wrap gap-1.5">
              {job.skillsRequired.split(",").slice(0, 4).map((skill, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-full"
                >
                  {skill.trim()}
                </span>
              ))}
              {job.skillsRequired.split(",").length > 4 && (
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                  +{job.skillsRequired.split(",").length - 4}
                </span>
              )}
            </div>
          </div>
        )}

        {job.notes && (
          <div className="mt-3 p-2.5 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs text-gray-700 line-clamp-2">{job.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

const JobModal = ({ job, onClose, onSave }) => {
  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState({
    company: job?.company || "",
    position: job?.position || "",
    dateApplied: job?.dateApplied || today,
    status: job?.status || "Applied",
    skillsRequired: job?.skillsRequired || "",
    location: job?.location || "",
    workType: job?.workType || "",
    jobType: job?.jobType || "",
    internshipType: job?.internshipType || "",
    pay: job?.pay || "",
    portal: job?.portal || "",
    notes: job?.notes || "",
  });

  // If job prop changes (opening modal for editing a different job), update form
  useEffect(() => {
    setFormData({
      company: job?.company || "",
      position: job?.position || "",
      dateApplied: job?.dateApplied || today,
      status: job?.status || "Applied",
      skillsRequired: job?.skillsRequired || "",
      location: job?.location || "",
      workType: job?.workType || "",
      jobType: job?.jobType || "",
      internshipType: job?.internshipType || "",
      pay: job?.pay || "",
      portal: job?.portal || "",
      notes: job?.notes || "",
    });
  }, [job, today]);

  const handleSubmit = () => {
    if (formData.company.trim() && formData.position.trim()) {
      onSave(formData);
    } else {
      alert("Company and Position are required.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-xl font-bold text-gray-900">
            {job ? "Edit Application" : "Add New Application"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData((prev) => ({ ...prev, company: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
                placeholder="e.g., Google"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Position *
              </label>
              <input
                type="text"
                required
                value={formData.position}
                onChange={(e) => setFormData((prev) => ({ ...prev, position: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
                placeholder="e.g., Software Engineer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Application Date *
              </label>
              <input
                type="date"
                value={formData.dateApplied}
                onChange={(e) => setFormData((prev) => ({ ...prev, dateApplied: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
              >
                <option value="Applied">Applied</option>
                <option value="Phone Screen">Phone Screen</option>
                <option value="Interview">Interview</option>
                <option value="1st Round Cleared">1st Round Cleared</option>
                <option value="2nd Round Cleared">2nd Round Cleared</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Skills Required
            </label>
            <input
              type="text"
              value={formData.skillsRequired}
              onChange={(e) => setFormData((prev) => ({ ...prev, skillsRequired: e.target.value }))}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
              placeholder="React, Node.js, Python (comma separated)"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
                placeholder="New York, NY"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Work Type</label>
              <select
                value={formData.workType}
                onChange={(e) => setFormData((prev) => ({ ...prev, workType: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
              >
                <option value="">Select work type</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="In-Office">In-Office</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Job Type</label>
              <select
                value={formData.jobType}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    jobType: e.target.value,
                    internshipType: e.target.value !== "Internship" ? "" : prev.internshipType,
                  }))
                }
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
              >
                <option value="">Select job type</option>
                <option value="Permanent">Permanent</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            {formData.jobType === "Internship" && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Internship Type
                </label>
                <select
                  value={formData.internshipType}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, internshipType: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
                >
                  <option value="">Select type</option>
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Salary/Pay</label>
              <input
                type="text"
                value={formData.pay}
                onChange={(e) => setFormData((prev) => ({ ...prev, pay: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
                placeholder="$80,000/year"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Portal</label>
              <input
                type="text"
                value={formData.portal}
                onChange={(e) => setFormData((prev) => ({ ...prev, portal: e.target.value }))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm text-black font-mono"
                placeholder="LinkedIn, Indeed, etc."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 resize-none text-sm text-black font-mono"
              placeholder="Add any additional notes or details..."
            />
          </div>
        </div>

        <div className="flex gap-3 p-4 sm:p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border-2 border-gray-300  font-semibold rounded-xl hover:bg-white text-sm text-red-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg text-sm"
          >
            {job ? "Update" : "Add Application"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobTracker;
