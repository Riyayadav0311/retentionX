import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  User,
  Users,
  Phone,
  Wifi,
  CreditCard,
  CheckCircle,
  AlertCircle,
  XCircle,
} from 'lucide-react';

const CustomerForm = ({
  isEdit = false,
  formData,
  setFormData,
  handleSubmit,
  loading,
  onClose,
  resetForm,
  formRef,
  contactError,
  setContactError,
  nextCustomerId,
}) => {
 const handleInputChangeLocal = (e) => {
  const { name, value, type, checked } = e.target;
  // Allow only integers for numeric fields but allow empty string
  if ((name === 'monthlyCharges' || name === 'totalCharges' || name === 'tenure') && value !== '') {
    if (!/^\d*$/.test(value)) return; // ignore non-digit input
  }

  // Contact validation (10 digits only) - UPDATED: Allow any input, but show error if invalid
  if (name === 'contact') {
    // Optional: Still restrict to digits only if you want (remove the next 2 lines to allow letters/symbols)
    if (!/^\d*$/.test(value)) return;  // Ignore non-digits (keeps it digit-only, but allows partial input)
    
    const isValid = /^\d{10}$/.test(value);  // Check if exactly 10 digits
    setContactError(!isValid && value !== '');  // Show error if not empty and invalid
    // REMOVED: if (!isValid && value !== '') return;  // Now allows partial/invalid input
  }

  // Auto-set monthlyCharges based on internetService (plan)
  if (name === 'internetService') {
    const planCharges = {
      'No': 0,
      'DSL': 50,
      'Fiber optic': 70,
    };
    const predefinedCharge = planCharges[value] || 0;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: value,
      monthlyCharges: predefinedCharge.toString(),
    }));
    // Recalculate totalCharges after setting monthly
    const tenureNum = parseInt(formData.tenure) || 0;
    const monthlyNum = predefinedCharge;
    setFormData((prev) => ({ 
      ...prev, 
      totalCharges: (monthlyNum * tenureNum).toString() 
    }));
    return;
  }

  // Auto-calculate totalCharges when monthlyCharges or tenure changes
  if (name === 'monthlyCharges' || name === 'tenure') {
    const monthlyNum = name === 'monthlyCharges' ? (parseFloat(value) || 0) : (parseFloat(formData.monthlyCharges) || 0);
    const tenureNum = name === 'tenure' ? (parseInt(value) || 0) : (parseInt(formData.tenure) || 0);
    const total = (monthlyNum * tenureNum).toString();
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value,
      totalCharges: total 
    }));
    return;
  }

  setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
};

  // Prevent form submit if contact invalid
  const handleFormSubmit = (e) => {
    if (contactError) {
      e.preventDefault();
      return;
    }
    handleSubmit(e);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
      <div
        ref={formRef}
        className="bg-gradient-to-br from-indigo-300 to-indigo-500 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto border border-indigo-300 text-indigo-900 px-8 py-6"
      >
        <div className="sticky top-0 bg-gradient-to-r from-indigo-400 to-indigo-600 rounded-t-2xl p-6 z-50 flex justify-between items-center border-b border-indigo-300 ">
          <div>
            <h3 className="text-3xl font-bold flex items-center gap-3 ">
              <div className="p-2 bg-indigo-200 rounded-lg">
                <User className="w-7 h-7 text-indigo-700" />
              </div>
              {isEdit ? 'Edit Customer' : 'Add New Customer'}
            </h3>
            <p className="text-indigo-700 mt-1 ">{isEdit ? 'Update customer information' : 'Enter customer details for churn analysis '}</p>
          </div>
          <button
            onClick={() => {
              onClose();
              resetForm();
            }}
            aria-label="Close form"
            className="p-2 hover:bg-indigo-200 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-8 mt-6 text-indigo-900 ">

          {/* Personal Information */}
          <section className="bg-indigo-100 rounded-xl p-6 shadow-sm border border-indigo-200 ">
            <div className="flex items-center gap-3 mb-6 ">
              <div className="p-3 bg-indigo-200 rounded-xl ">
                <User className="w-6 h-6 text-indigo-700 " />
              </div>
              <div>
                <h4 className="text-2xl font-semibold text-indigo-800">Personal Information</h4>
                <p className="text-indigo-600 text-sm">Basic customer details</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-indigo-900 ">
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="customerId">
                  Customer ID *
                </label>
                <input
                  id="customerId"
                  type="text"
                  name="customerId"
                  value={isEdit ? formData.customerId : nextCustomerId || formData.customerId}
                  disabled={true}
                  required
                  className="w-full px-4 py-3 border border-indigo-300 rounded-xl bg-indigo-50 cursor-not-allowed opacity-75 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-200 transition-all"
                  placeholder="Auto-generated"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="customerName">
                  Customer Name *
                </label>
                <input
                  id="customerName"
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChangeLocal}
                  required
                  className="w-full px-4 py-3 border border-indigo-300 rounded-xl bg-indigo-50  focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-200 transition-all"
                  placeholder="Enter Customer Name"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="contact">
                  Contact *
                </label>
                <input
                  id="contact"
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleInputChangeLocal}
                  required
                  className={`w-full px-4 py-3 border rounded-xl bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-200 transition-all ${contactError ? 'border-red-300 bg-red-50' : 'border-indigo-300'}`}
                  placeholder="Enter 10-digit Contact Number"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={10}
                />
                {contactError && <p className="text-red-600 text-xs mt-1">Contact must be exactly 10 digits.</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="gender">
                  Gender*
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  required={true}
                  onChange={handleInputChangeLocal}
                  className="w-full px-4 py-3 border border-indigo-300 rounded-xl bg-indigo-50  focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-200 transition-all"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="tenure">
                  Tenure (months)*
                </label>
                <input
                  id="tenure"
                  type="number"
                  name="tenure"
                  value={formData.tenure}
                  onChange={handleInputChangeLocal}
                  min="0"
                  className="w-full px-4 py-3 border border-indigo-300 rounded-xl bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-200 transition-all"
                  placeholder="Enter Tenure"
                  autoComplete="off"
                  required={true}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="date">
                  Date
                </label>
                <input
                  id="date"
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChangeLocal}
                  className="w-full px-4 py-3 border border-indigo-300 rounded-xl bg-indigo-50  focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-200 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 text-indigo-900 ">
              <label className="flex items-center p-4 bg-indigo-50 rounded-xl border-2 border-transparent  hover:border-indigo-300 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  name="seniorCitizen"
                  checked={formData.seniorCitizen}
                  onChange={handleInputChangeLocal}
                  className="w-5 h-5 text-indigo-600 bg-indigo-50 border-indigo-300 rounded focus:ring-indigo-300 "
                />
                <span className="ml-3 text-sm font-medium ">Senior Citizen</span>
              </label>
              <label className="flex items-center p-4 bg-indigo-50 rounded-xl border-2 border-transparent  hover:border-indigo-300 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  name="partner"
                  checked={formData.partner}
                  onChange={handleInputChangeLocal}
                  className="w-5 h-5 text-indigo-600 bg-indigo-50 border-indigo-300 rounded focus:ring-indigo-300"
                />
                <span className="ml-3 text-sm font-medium">Has Partner</span>
              </label>
              <label className="flex items-center p-4 bg-indigo-50 rounded-xl border-2 border-transparent hover:border-indigo-300 cursor-pointer transition-all">
                <input
                  type="checkbox"
                  name="dependents"
                  checked={formData.dependents}
                  onChange={handleInputChangeLocal}
                  className="w-5 h-5 text-indigo-600 bg-indigo-50 border-indigo-300 rounded focus:ring-indigo-300"
                />
                <span className="ml-3 text-sm font-medium ">Has Dependents</span>
              </label>
            </div>
          </section>

          {/* Phone Services */}
          <section className="bg-green-200 rounded-xl p-6 shadow-sm border border-green-200 text-green-800 ">
            <div className="flex items-center gap-3 mb-6 ">
              <div className="p-3 bg-green-100 rounded-xl ">
                <Phone className="w-6 h-6 text-green-800 " />
              </div>
              <div>
                <h4 className="text-2xl font-semibold">Phone Services</h4>
                <p className="text-green-700 text-sm">Phone and communication services</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
              <label className="flex items-center p-4 bg-green-100 rounded-xl border-2 border-transparent hover:border-green-400 cursor-pointer transition-all ">
                <input
                  type="checkbox"
                  name="phoneService"
                  checked={formData.phoneService}
                  onChange={handleInputChangeLocal}
                  className="w-5 h-5 text-green-700 bg-green-100 border-green-200 rounded focus:ring-green-400 "
                />
                <span className="ml-3 text-sm font-medium text-green-800 ">Phone Service</span>
              </label>
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="multipleLines">
                  Multiple Lines
                </label>
                <select
                  id="multipleLines"
                  name="multipleLines"
                  value={formData.multipleLines}
                  required={true}
                  onChange={handleInputChangeLocal}
                  className="w-full px-4 py-3 border border-green-200 rounded-xl bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-300 transition-all text-green-800"
                >
                  <option value="Select" disabled>
                    Select
                  </option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                  <option value="No phone service">No phone service</option>
                </select>
              </div>
            </div>
          </section>

          {/* Internet Services */}
          <section className="bg-purple-200 rounded-xl p-6 shadow-sm border border-purple-200 text-purple-800 ">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-purple-100 rounded-xl">
                <Wifi className="w-6 h-6 text-purple-800 " />
              </div>
              <div>
                <h4 className="text-2xl font-semibold ">Internet Services</h4>
                <p className="text-purple-700 text-sm ">Internet and digital services</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-purple-800">
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="internetService">
                  Internet Service*
                </label>
                <select
                  id="internetService"
                  name="internetService"
                  value={formData.internetService}
                  onChange={handleInputChangeLocal}
                  required={true}
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-200 transition-all "
                >
                  <option value="Select" disabled>
                    Select
                  </option>
                  <option value="Fiber optic">Fiber optic</option>
                  <option value="DSL">DSL</option>
                  <option value="No">No</option>
                </select>
              </div>
              {[
                { name: 'onlineSecurity', label: 'Online Security' },
                { name: 'onlineBackup', label: 'Online Backup' },
                { name: 'deviceProtection', label: 'Device Protection' },
                { name: 'techSupport', label: 'Tech Support' },
                { name: 'streamingTV', label: 'Streaming TV' },
                { name: 'streamingMovies', label: 'Streaming Movies' },
              ].map(({ name, label }) => (
                <div key={name}>
                  <label className="block text-sm font-semibold mb-2 " htmlFor={name}>
                    {label}
                  </label>
                  <select
                    id={name}
                    name={name}
                    value={formData[name]}
                    onChange={handleInputChangeLocal}
                    className="w-full px-4 py-3 border border-purple-200 rounded-xl bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-200 transition-all"
                  >
                    <option value="Select" disabled>
                      Select
                    </option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
              ))}
            </div>
          </section>

          {/* Contract & Billing */}
          <section className="bg-orange-200 rounded-xl p-6 shadow-sm border border-orange-200 text-orange-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-orange-100 rounded-xl">
                <CreditCard className="w-6 h-6 text-orange-800 " />
              </div>
              <div>
                <h4 className="text-2xl font-semibold">Contract & Billing</h4>
                <p className="text-orange-700 text-sm ">Payment and contract details</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-orange-800">
              <div>
                <label className="block text-sm font-semibold mb-2" htmlFor="contract">
                  Contract Type *
                </label>
                <select
                  id="contract"
                  name="contract"
                  value={formData.contract}
                  required={true}
                  onChange={handleInputChangeLocal}
                  className="w-full px-4 py-3 border border-orange-200 rounded-xl bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-200 transition-all"
                  
                >
                  <option value="Select" disabled>
                    Select
                  </option>
                  <option value="One year">One year</option>
                  <option value="Month-to-month">Month-to-month</option>
                                    <option value="Two year">Two year</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" htmlFor="paymentMethod">
                  Payment Method *
                </label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChangeLocal}
                  className="w-full px-4 py-3 border border-orange-200 rounded-xl bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-200 transition-all "
                  required={true}
                >
                  <option value="Select" disabled>
                    Select
                  </option>
                  <option value="Mailed check">Mailed check</option>
                  <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                  <option value="Electronic check">Electronic check</option>
                  <option value="Credit card (automatic)">Credit card (automatic)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 " htmlFor="monthlyCharges">
                  Monthly Charges ($) *
                </label>
                <input
                  id="monthlyCharges"
                  type="text"
                  readOnly={true}
                  name="monthlyCharges"
                  value={formData.monthlyCharges}
                  onChange={handleInputChangeLocal} // Still allows manual override if needed, but auto-sets primarily
                  className="w-full px-4 py-3 border border-orange-200 rounded-xl bg-orange-100 cursor-not-allowed opacity-75 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-200 transition-all "
                  placeholder="Auto-calculated based on plan"
                  autoComplete="off"
                  required={true}
                />
                <p className="text-orange-600 text-xs mt-1">Auto-set based on Internet Service plan.</p>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2" htmlFor="totalCharges">
                  Total Charges ($) *
                </label>
                <input
                  id="totalCharges"
                  type="text"
                  readOnly={true}
                  name="totalCharges"
                  value={formData.totalCharges}
                  className="w-full px-4 py-3 border border-orange-200 rounded-xl bg-orange-100 cursor-not-allowed opacity-75 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-200 transition-all"
                  placeholder="Auto-calculated"
                  autoComplete="off"
                  required={true}
                />
                <p className="text-orange-600 text-xs mt-1">Calculated as Monthly Charges × Tenure (months).</p>
              </div>
              <div className="flex items-center ">
                <label className="flex items-center p-4 bg-orange-100 rounded-xl border-2 border-transparent hover:border-orange-300 cursor-pointer transition-all ">
                  <input
                    type="checkbox"
                    name="paperlessBilling"
                    checked={formData.paperlessBilling}
                    onChange={handleInputChangeLocal}
                    className="w-5 h-5 text-orange-700 bg-orange-100 border-orange-200 rounded focus:ring-orange-300 "
                  />
                  <span className="ml-3 text-sm font-medium text-orange-800 ">Paperless Billing</span>
                </label>
              </div>
            </div>
          </section>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-indigo-200">
            <button
              type="button"
              onClick={() => {
                onClose();
                resetForm();
              }}
              className="px-8 py-3 border border-indigo-600 text-indigo-800 rounded-xl hover:bg-indigo-100 transition-colors font-medium "
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || contactError}
              className={`px-8 py-3 bg-gradient-to-r from-indigo-500 to-indigo-700 text-white rounded-xl hover:from-indigo-600 hover:to-indigo-800 transition-all disabled:opacity-50 font-medium flex items-center gap-2 ${
                loading ? 'cursor-wait' : ''
              } ${contactError ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin "></div>
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  {isEdit ? 'Update Customer' : 'Add Customer'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ----------------------
// Main component (CustomerManagement) 
// ----------------------

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchId, setSearchId] = useState('');
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success');
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteCustomerId, setDeleteCustomerId] = useState(null);
  const [searchClicked, setSearchClicked] = useState(false);
  const [highlightedCustomerId, setHighlightedCustomerId] = useState(null);
  const [nextCustomerId, setNextCustomerId] = useState(''); // New: For auto-generated ID
  const [contactError, setContactError] = useState(false); // New: For contact validation

  const searchBtnRef = useRef(null);
  const formRef = useRef(null);

  const [formData, setFormData] = useState({
    customerId: '',
    customerName: '',
    contact: '',
    gender: '',
    seniorCitizen: false,
    partner: false,
    dependents: false,
    tenure: '',
    phoneService: false,
    multipleLines: 'Select',
    internetService: 'Select',
    onlineSecurity: 'Select',
    onlineBackup: 'Select',
    deviceProtection: 'Select',
    techSupport: 'Select',
    streamingTV: 'Select',
    streamingMovies: 'Select',
    contract: 'Select',
    paperlessBilling: false,
    paymentMethod: 'Select',
    monthlyCharges: '',
    totalCharges: '',
    date: new Date().toISOString().split('T')[0],
  });

  const API_BASE_URL = 'http://localhost:5000/api';

  // Lock page scroll while modal open to prevent background jumps
  useEffect(() => {
    if (showAddForm || showEditForm) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showAddForm, showEditForm]);

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Keep a stable filtered list and do minimal work on typing
  useEffect(() => {
    if (searchId.trim()) {
      const matchedSet = new Set();
      const matched = customers.filter((c) => {
        const idStr = (c.customerId || '').toString();
        const match = idStr.toLowerCase().includes(searchId.toLowerCase());
        if (match) matchedSet.add(c.id);
        return match;
      });
      const others = customers.filter((c) => !matchedSet.has(c.id));
      setFilteredCustomers([...matched, ...others]);
    } else {
      setFilteredCustomers(customers);
      setHighlightedCustomerId(null);
    }
  }, [searchId, customers]);

  // Automatically remove highlight after 3 seconds
  useEffect(() => {
    if (highlightedCustomerId !== null) {
      const timer = setTimeout(() => {
        setHighlightedCustomerId(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [highlightedCustomerId]);

  // New: Fetch next auto-incremented Customer ID
  const fetchNextCustomerId = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/customers/next-id`);
      if (response.ok) {
        const data = await response.json();
        setNextCustomerId(data.nextId);
        // Temporarily set in formData for display (will be overridden in form if needed)
        setFormData((prev) => ({ ...prev, customerId: data.nextId }));
      } else {
        console.error('Error fetching next ID');
        showNotificationMessage('Error generating Customer ID', 'error');
        setNextCustomerId('C001'); // Fallback
        setFormData((prev) => ({ ...prev, customerId: 'C001' }));
      }
    } catch (error) {
      console.error('Error fetching next ID:', error);
      showNotificationMessage('Error generating Customer ID', 'error');
      setNextCustomerId('C001'); // Fallback
      setFormData((prev) => ({ ...prev, customerId: 'C001' }));
    }
  };

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/customers`);
      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
        setFilteredCustomers(data);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      showNotificationMessage('Error fetching customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotificationMessage = (message, type = 'success') => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 4000);
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      customerName: '',
      contact: '',
      gender: '',
      seniorCitizen: false,
      partner: false,
      dependents: false,
      tenure: '',
      phoneService: false,
      multipleLines: 'Select',
      internetService: 'Select',
      onlineSecurity: 'Select',
      onlineBackup: 'Select',
      deviceProtection: 'Select',
      techSupport: 'Select',
      streamingTV: 'Select',
      streamingMovies: 'Select',
      contract: 'Select',
      paperlessBilling: false,
      paymentMethod: 'Select',
      monthlyCharges: '',
      totalCharges: '',
      date: new Date().toISOString().split('T')[0],
    });
    setContactError(false); // New: Reset contact error
    setNextCustomerId(''); // New: Reset next ID
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (contactError) {
      showNotificationMessage('Please fix the contact number before submitting.', 'error');
      return;
    }
    try {
      setLoading(true);

      const url = editingCustomer ? `${API_BASE_URL}/customers/${editingCustomer.id}` : `${API_BASE_URL}/customers`;

      const method = editingCustomer ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchCustomers();
        setShowAddForm(false);
        setShowEditForm(false);
        setEditingCustomer(null);
        resetForm();
        showNotificationMessage(editingCustomer ? 'Customer updated successfully!' : 'Customer added successfully!', 'success');
      } else {
        const error = await response.json();
        showNotificationMessage(`Error: ${error.message}`, 'error');
      }
    } catch (error) {
      console.error('Error saving customer:', error);
      showNotificationMessage('Error saving customer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (customerId) => {
    setDeleteCustomerId(customerId);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/customers/${deleteCustomerId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchCustomers();
        showNotificationMessage('Customer deleted successfully!', 'success');
      } else {
        showNotificationMessage('Error deleting customer', 'error');
      }
    } catch (error) {
      console.error('Error deleting customer:', error);
      showNotificationMessage('Error deleting customer', 'error');
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
      setDeleteCustomerId(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeleteCustomerId(null);
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      customerId: customer.customerId,
      customerName: customer.customerName,
      contact: customer.contact,
      gender: customer.gender,
      seniorCitizen: customer.seniorCitizen,
      partner: customer.partner,
      dependents: customer.dependents,
      tenure: customer.tenure ? customer.tenure.toString() : '',
      phoneService: customer.phoneService,
      multipleLines: customer.multipleLines === '' ? 'Select' : customer.multipleLines,
      internetService: customer.internetService === '' ? 'Select' : customer.internetService,
      onlineSecurity: customer.onlineSecurity === '' ? 'Select' : customer.onlineSecurity,
      onlineBackup: customer.onlineBackup === '' ? 'Select' : customer.onlineBackup,
      deviceProtection: customer.deviceProtection === '' ? 'Select' : customer.deviceProtection,
      techSupport: customer.techSupport === '' ? 'Select' : customer.techSupport,
      streamingTV: customer.streamingTV === '' ? 'Select' : customer.streamingTV,
      streamingMovies: customer.streamingMovies === '' ? 'Select' : customer.streamingMovies,
      contract: customer.contract === '' ? 'Select' : customer.contract,
      paperlessBilling: customer.paperlessBilling,
      paymentMethod: customer.paymentMethod === '' ? 'Select' : customer.paymentMethod,
      monthlyCharges: customer.monthlyCharges !== undefined ? customer.monthlyCharges.toString() : '',
      totalCharges: customer.totalCharges !== undefined ? customer.totalCharges.toString() : '',
      date: customer.date,
    });
    setContactError(false); // New: Reset error on edit
    setNextCustomerId(''); // New: No next ID needed for edit
    setShowEditForm(true);
  };

  // Updated: Handle Add form open - fetch next ID
  const handleAddCustomer = async () => {
    resetForm();
    await fetchNextCustomerId(); // New: Fetch auto-ID before opening form
    setShowAddForm(true);
  };

  const handleSearch = () => {
    if (searchBtnRef.current) {
      setSearchClicked(true);
      setTimeout(() => setSearchClicked(false), 1500);
    }

    if (searchId.trim()) {
      const foundCustomer = customers.find((c) => (c.customerId || '').toLowerCase() === searchId.toLowerCase());
      if (foundCustomer) {
        showNotificationMessage(`Customer "${foundCustomer.customerId}" found!`, 'success');
        setHighlightedCustomerId(foundCustomer.id);
      } else {
        showNotificationMessage(`Customer "${searchId}" not found.`, 'error');
        setHighlightedCustomerId(null);
      }
    } else {
      showNotificationMessage('Showing all customers', 'info');
      setHighlightedCustomerId(null);
    }
  };

  // Helper to format date as DD-MM-YYYY
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    if (isNaN(d)) return dateString;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-200 via-indigo-150 to-indigo-50 text-indigo-900 selection:bg-indigo-400 selection:text-white dark:bg-gray-900 dark:text-white">
      {/* Header */}
      <header className="bg-indigo-300 p-6 shadow-sm border-b border-indigo-300 dark:bg-gray-900 dark:text-white">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
          <Users className="w-12 h-12 text-indigo-700  dark:text-white" />
          <h1 className="text-4xl font-extrabold tracking-wide">Customer Management</h1>
        </div>
        <p className="text-indigo-900 max-w-2xl mx-auto mt-2 text-center text-base dark:text-white">
          Manage customer data for churn prediction analysis. Add, edit, delete, and search customer records.
        </p>
      </header>

      <main className="max-w-7xl mx-auto p-6 flex flex-col gap-8 dark:bg-gray-900 dark:text-white">

        {/* Action Area - Updated: Use handleAddCustomer instead of direct setShowAddForm */}
        <section className="flex flex-col md:flex-row justify-between items-center gap-6 bg-indigo-100 rounded-2xl shadow-sm p-4 border border-indigo-200 dark:bg-gray-900 dark:text-white">
          <button
            onClick={handleAddCustomer} // Updated: Calls handleAddCustomer to fetch ID
            className="bg-gradient-to-r from-indigo-500 to-indigo-700 text-white px-6 py-2 rounded-xl hover:from-indigo-600 hover:to-indigo-800 transition-all flex items-center gap-2 font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:bg-gray-900 dark:text-white"
          >
            <Plus className="w-5 h-5 "  />
            Add Customer
          </button>

          <div className="flex items-center gap-4 w-full max-w-md dark:bg-gray-900 dark:text-white">
            <div className="relative flex-grow dark:bg-gray-900 dark:text-white ">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-700 dark:text-white" />
              <input
                type="text"
                placeholder="Search by Customer ID..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10 pr-4 py-2 w-full rounded-xl border border-indigo-200 bg-indigo-50 placeholder-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-300 transition-all text-indigo-800 dark:bg-gray-900 dark:text-white"
                aria-label="Search Customer ID"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <button
              ref={searchBtnRef}
              onClick={handleSearch}
              className={`px-4 py-2 rounded-xl text-white bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800 transition-all font-semibold focus:outline-none focus:ring-2 focus:ring-purple-300 ${
                searchClicked ? 'ring-4 ring-purple-300 ring-opacity-60 ' : ''
              }`}
              aria-label="Execute Search"
            >
              Search
            </button>
          </div>
        </section>

        {/* Customer List Header and Total Customers */}
        <section className="bg-indigo-100 rounded-2xl shadow-sm border border-indigo-200 dark:bg-gray-900 dark:text-white max-h-[60vh] overflow-y-auto  ">
          <header className="bg-gradient-to-r from-indigo-300 to-indigo-300 p-4 border-b border-indigo-200 flex flex-col md:flex-row md:items-center md:justify-between gap-2 dark:bg-gray-900 dark:text-white">
            <h2 className="text-2xl font-bold text-indigo-800 flex items-center gap-2 ">
              <Users className="w-6 h-6 text-indigo-700  dark:text-white" />
              <p className=' dark:text-white'>Customer List</p>
            </h2>
          </header>
          <div className="p-4 border-b border-indigo-200 dark:bg-gray-900 dark:text-white">
            <div className="bg-indigo-50 text-indigo-800 px-4 py-2 rounded-lg shadow-sm inline-block font-semibold dark:bg-gray-900 dark:text-white">
              Total Customers: {customers.length}
            </div>
          </div>

          {/* Customer Table or Loading / No Data */}
          {loading ? (
            <div className="p-8 text-center text-indigo-700 dark:bg-gray-900 dark:text-white">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-700 border-t-transparent mx-auto mb-4 dark:bg-gray-900 dark:text-white"></div>
              <p className="text-xl font-semibold dark:bg-gray-900 dark:text-white">Loading customers...</p>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-8 text-center text-indigo-700 dark:bg-gray-900 dark:text-white">
              <Users className="w-16 h-16 mx-auto mb-4 dark:bg-gray-900 dark:text-white" />
              <h3 className="text-xl font-semibold mb-2 dark:bg-gray-900 dark:text-white">No customers found</h3>
              <p className="text-indigo-600 text-sm dark:bg-gray-900 dark:text-white">{searchId ? `No customers match "${searchId}"` : 'Add your first customer to get started'}</p>
              {searchId && (
                <button
                                    onClick={() => {
                  setSearchId('');
                  setFilteredCustomers(customers);
                }}
                className="mt-4 px-4 py-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors dark:bg-gray-900 dark:text-white"
              >
                Clear Search
              </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-hidden dark:bg-gray-900 dark:text-white">
              <table className="w-full table-fixed border-collapse dark:bg-gray-900 dark:text-white">
                <thead className="bg-indigo-300 border-b border-indigo-200 sticky top-0 z-10 dark:bg-gray-900 dark:text-white">
                  <tr>
                    <th className="p-3 text-left text-sm font-semibold text-indigo-800 uppercase tracking-wide w-32 dark:bg-gray-900 dark:text-white">Customer ID</th>
                    <th className="p-3 text-left text-sm font-semibold text-indigo-800 uppercase tracking-wide max-w-[180px] truncate dark:bg-gray-900 dark:text-white">Customer Name</th>
                    <th className="p-3 text-left text-sm font-semibold text-indigo-800 uppercase tracking-wide w-44 dark:bg-gray-900 dark:text-white">Contact</th>
                    <th className="p-3 text-left text-sm font-semibold text-indigo-800 uppercase tracking-wide w-44 dark:bg-gray-900 dark:text-white">Services</th>
                    <th className="p-3 text-left text-sm font-semibold text-indigo-800 uppercase tracking-wide w-36 dark:bg-gray-900 dark:text-white">Date</th>
                    <th className="p-3 text-left text-sm font-semibold text-indigo-800 uppercase tracking-wide w-32 dark:bg-gray-900 dark:text-white">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-indigo-100 max-w-full dark:bg-gray-900 dark:text-white">
                  {filteredCustomers.map((customer, index) => {
                    const isHighlighted = customer.id === highlightedCustomerId;
                    // Normalize service flags: some APIs send 0/1, '0'/'1', true/false
                    const hasPhone = customer.phoneService === true || customer.phoneService === 1 || customer.phoneService === '1' || customer.phoneService === 'Yes' || customer.phoneService === 'true';
                    const hasInternet = customer.internetService && customer.internetService !== 'No' && customer.internetService !== '0' && customer.internetService !== 0 && customer.internetService !== '';

                    return (
                      <tr
                        key={customer.id || index}
                        className={`cursor-default select-text transition-colors ${isHighlighted ? 'bg-yellow-200' : 'hover:bg-indigo-50'}`}
                      >
                        <td className="p-3 whitespace-nowrap max-w-[150px] ">
                          <div className="flex items-center dark:bg-gray-900 dark:text-white">
                            <div className="p-2 bg-indigo-50 rounded-lg mr-3 dark:bg-gray-900 dark:text-white">
                              <User className="w-5 h-5 text-indigo-700 dark:bg-gray-900 dark:text-white" />
                            </div>
                            <span className="text-sm font-bold text-indigo-800 truncate dark:bg-gray-900 dark:text-white">{customer.customerId}</span>
                          </div>
                        </td>
                        <td className="p-3 truncate max-w-[180px] whitespace-nowrap dark:bg-gray-900 dark:text-white">
                          <span className="text-sm font-medium text-indigo-800 dark:bg-gray-900 dark:text-white">{customer.customerName}</span>
                        </td>
                        <td className="p-3 whitespace-nowrap text-sm text-indigo-800 dark:bg-gray-900 dark:text-white">{customer.contact}</td>
                        <td className="p-3 whitespace-nowrap dark:bg-gray-900 dark:text-white">
                          <div className="flex flex-wrap gap-2 dark:bg-gray-900 dark:text-white">
                            {hasPhone && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-200 text-green-800 dark:bg-gray-900 dark:text-white">
                                <Phone className="w-3 h-3 mr-1 dark:bg-gray-900 dark:text-white" />
                                Phone
                              </span>
                            )}
                            {hasInternet && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-200 text-purple-800 dark:bg-gray-900 dark:text-white">
                                <Wifi className="w-3 h-3 mr-1 dark:bg-gray-900 dark:text-white" />
                                Internet
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 whitespace-nowrap text-sm text-indigo-800 dark:bg-gray-900 dark:text-white">{formatDate(customer.date)}</td>
                        <td className="p-3 whitespace-nowrap text-sm font-medium flex space-x-3 dark:bg-gray-900 dark:text-white">
                          <button
                            onClick={() => {
                              handleEdit(customer);
                            }}
                            className="text-indigo-700 hover:text-indigo-900 transition-colors p-2 hover:bg-indigo-100 rounded-lg dark:bg-gray-900 dark:text-white"
                            title="Edit Customer"
                            aria-label={`Edit customer ${customer.customerId}`}
                          >
                            <Edit className="w-5 h-5 dark:bg-gray-900 dark:text-white" />
                          </button>
                          <button
                            onClick={() => handleDelete(customer.id)}
                            className="text-red-600 hover:text-red-800 transition-colors p-2 hover:bg-red-100 rounded-lg"
                            title="Delete Customer"
                            aria-label={`Delete customer ${customer.customerId}`}
                          >
                            <Trash2 className="w-5 h-5" />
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

        {/* Add / Edit Customer Form (modal) - Updated: Pass new props */}
        {showAddForm && (
          <CustomerForm
            formRef={formRef}
            isEdit={false}
            formData={formData}
            setFormData={setFormData}
            handleSubmit={handleSubmit}
            loading={loading}
            onClose={() => setShowAddForm(false)}
            resetForm={resetForm}
            contactError={contactError}
            setContactError={setContactError}
            nextCustomerId={nextCustomerId}
          />
        )}

        {showEditForm && (
          <CustomerForm
            formRef={formRef}
            isEdit={true}
            formData={formData}
            setFormData={setFormData}
            handleSubmit={handleSubmit}
            loading={loading}
            onClose={() => {
              setShowEditForm(false);
              setEditingCustomer(null);
            }}
            resetForm={resetForm}
            contactError={contactError}
            setContactError={setContactError}
            nextCustomerId={nextCustomerId} // Ignored in edit mode
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4 dark:bg-gray-900 dark:text-white">
            <div className="bg-indigo-100 rounded-2xl p-6 max-w-sm w-full shadow-sm border border-indigo-200 text-indigo-900 dark:bg-gray-900 dark:text-white">
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2 dark:bg-gray-900 dark:text-white">
                <AlertCircle className="w-5 h-5 text-yellow-700 dark:bg-gray-900 dark:text-white" />
                Confirm Delete
              </h3>
              <p className="mb-4 dark:bg-gray-900 dark:text-white">Are you sure you want to delete this customer?</p>
              <div className="flex justify-end gap-3 dark:bg-gray-900 dark:text-white">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 border border-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors font-medium dark:bg-gray-900 dark:text-white"
                >
                  Cancel
                </button>
                <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 rounded-xl hover:bg-red-700 transition-colors font-medium text-white ">
                  OK
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notifications */}
        {showNotification && (
          <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 max-w-xl w-full dark:bg-gray-900 dark:text-white">
            <div
              className={`flex items-center gap-3 px-6 py-3 rounded-xl shadow-md border-l-4 ${
                notificationType === 'success'
                  ? 'bg-green-200 border-green-400 text-green-800 dark:bg-gray-900 dark:text-white'
                  : notificationType === 'error'
                  ? 'bg-red-200 border-red-400 text-red-800 dark:bg-gray-900 dark:text-white'
                  : 'bg-indigo-200 border-indigo-400 text-indigo-800 dark:bg-gray-900 dark:text-white'
              } dark:bg-gray-900 dark:text-white`}
            >
              {notificationType === 'success' && <CheckCircle className="w-5 h-5 text-green-700 dark:bg-gray-900 dark:text-white" />}
              {notificationType === 'error' && <XCircle className="w-5 h-5 text-red-700 dark:bg-gray-900 dark:text-white" />}
              {notificationType === 'info' && <AlertCircle className="w-5 h-5 text-indigo-700 dark:bg-gray-900 dark:text-white" />}
              <span className="font-medium text-sm break-words dark:bg-gray-900 dark:text-white">{notificationMessage}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CustomerManagement;