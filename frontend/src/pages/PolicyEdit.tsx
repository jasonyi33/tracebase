import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePolicies } from '../hooks/usePolicies';
import Button from '../components/common/Button';

const PolicyEdit: React.FC = () => {
  const { policyId } = useParams<{ policyId: string }>();
  const navigate = useNavigate();
  const { getPolicy, updatePolicy } = usePolicies();
  const { data: policy, isLoading, error } = getPolicy(policyId || '');
  
  const { mutate: mutateUpdate, isPending: isUpdating } = updatePolicy;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    available_purposes: [] as string[],
    available_data_types: [] as string[],
    retention_periods: [] as string[],
    is_active: true,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Populate form with policy data when available
  useEffect(() => {
    if (policy) {
      setFormData({
        name: policy.name,
        description: policy.description,
        available_purposes: policy.available_purposes,
        available_data_types: policy.available_data_types,
        retention_periods: policy.retention_periods,
        is_active: policy.is_active,
      });
    }
  }, [policy]);

  // Purpose options for checkboxes
  const purposeOptions = [
    { value: 'ml_training', label: 'Machine Learning Training' },
    { value: 'analytics', label: 'Analytics' },
    { value: 'product_improvement', label: 'Product Improvement' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'research', label: 'Research' },
  ];

  // Data type options for checkboxes
  const dataTypeOptions = [
    { value: 'chat_messages', label: 'Chat Messages' },
    { value: 'user_profile', label: 'User Profile' },
    { value: 'behavioral_data', label: 'Behavioral Data' },
    { value: 'usage_statistics', label: 'Usage Statistics' },
    { value: 'generated_content', label: 'Generated Content' },
  ];

  // Retention period options for multi-select
  const retentionOptions = [
    { value: '30_days', label: '30 Days' },
    { value: '90_days', label: '90 Days' },
    { value: '1_year', label: '1 Year' },
    { value: '2_years', label: '2 Years' },
    { value: '5_years', label: '5 Years' },
  ];

  // Handle form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error message when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle checkbox changes for purposes and data types
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const { value, checked } = e.target;
    setFormData(prev => {
      const currentValues = prev[field as keyof typeof prev] as string[];
      
      if (checked) {
        return { ...prev, [field]: [...currentValues, value] };
      } else {
        return { ...prev, [field]: currentValues.filter(v => v !== value) };
      }
    });
    
    // Clear error message when user makes a selection
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle retention period checkbox changes
  const handleRetentionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setFormData(prev => {
      if (checked) {
        return { ...prev, retention_periods: [...prev.retention_periods, value] };
      } else {
        return { ...prev, retention_periods: prev.retention_periods.filter(v => v !== value) };
      }
    });
    
    // Clear error message when user makes a selection
    if (formErrors.retention_periods) {
      setFormErrors(prev => ({ ...prev, retention_periods: '' }));
    }
  };

  // Handle active status toggle
  const handleActiveToggle = () => {
    setFormData(prev => ({ ...prev, is_active: !prev.is_active }));
  };

  // Validate form before submission
  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Policy name is required';
    }
    
    if (!formData.description.trim()) {
      errors.description = 'Policy description is required';
    }
    
    if (formData.available_purposes.length === 0) {
      errors.available_purposes = 'At least one purpose must be selected';
    }
    
    if (formData.available_data_types.length === 0) {
      errors.available_data_types = 'At least one data type must be selected';
    }
    
    if (formData.retention_periods.length === 0) {
      errors.retention_periods = 'At least one retention period must be selected';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (!policyId) {
      return;
    }
    
    mutateUpdate({
      policyId,
      data: {
        ...formData as any,
        // Increment version number by 0.1
        version: policy ? (parseFloat(policy.version) + 0.1).toString() : '1.0'
      }
    }, {
      onSuccess: () => {
        navigate('/dashboard/policies');
      }
    });
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-full">Loading policy...</div>;
  }

  if (error || !policy) {
    return (
      <div className="p-6">
        <div className="text-red-500 mb-4">Error loading policy: {error?.toString() || 'Policy not found'}</div>
        <Button onClick={() => navigate('/dashboard/policies')}>Back to Policies</Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Edit Policy</h1>
        <Button variant="secondary" onClick={() => navigate('/dashboard/policies')}>Cancel</Button>
      </div>
      
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Version info */}
          <div>
            <p className="text-gray-500 text-sm">Current Version: v{policy.version}</p>
            <p className="text-gray-500 text-sm">New Version: v{(parseFloat(policy.version) + 0.1).toFixed(1)}</p>
          </div>
          
          {/* Name field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Policy Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full p-2 border rounded-md ${formErrors.name ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="e.g., Data Collection Policy"
            />
            {formErrors.name && <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>}
          </div>
          
          {/* Description field */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Policy Description <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              id="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              className={`w-full p-2 border rounded-md ${formErrors.description ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="Describe the purpose of this policy and how data will be used..."
            />
            {formErrors.description && <p className="text-red-500 text-sm mt-1">{formErrors.description}</p>}
          </div>
          
          {/* Purposes checkboxes */}
          <div>
            <fieldset>
              <legend className="block text-sm font-medium text-gray-700 mb-1">
                Purposes <span className="text-red-500">*</span>
              </legend>
              <p className="text-sm text-gray-500 mb-2">Select purposes for which data can be collected</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {purposeOptions.map(purpose => (
                  <div key={purpose.value} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`purpose-${purpose.value}`}
                      name="purpose"
                      value={purpose.value}
                      checked={formData.available_purposes.includes(purpose.value)}
                      onChange={(e) => handleCheckboxChange(e, 'available_purposes')}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`purpose-${purpose.value}`} className="ml-2 text-sm text-gray-700">
                      {purpose.label}
                    </label>
                  </div>
                ))}
              </div>
              {formErrors.available_purposes && <p className="text-red-500 text-sm mt-1">{formErrors.available_purposes}</p>}
            </fieldset>
          </div>
          
          {/* Data Types checkboxes */}
          <div>
            <fieldset>
              <legend className="block text-sm font-medium text-gray-700 mb-1">
                Data Types <span className="text-red-500">*</span>
              </legend>
              <p className="text-sm text-gray-500 mb-2">Select types of data that can be collected</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {dataTypeOptions.map(dataType => (
                  <div key={dataType.value} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`dataType-${dataType.value}`}
                      name="dataType"
                      value={dataType.value}
                      checked={formData.available_data_types.includes(dataType.value)}
                      onChange={(e) => handleCheckboxChange(e, 'available_data_types')}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`dataType-${dataType.value}`} className="ml-2 text-sm text-gray-700">
                      {dataType.label}
                    </label>
                  </div>
                ))}
              </div>
              {formErrors.available_data_types && <p className="text-red-500 text-sm mt-1">{formErrors.available_data_types}</p>}
            </fieldset>
          </div>
          
          {/* Retention Periods */}
          <div>
            <fieldset>
              <legend className="block text-sm font-medium text-gray-700 mb-1">
                Retention Periods <span className="text-red-500">*</span>
              </legend>
              <p className="text-sm text-gray-500 mb-2">Select allowed retention periods</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {retentionOptions.map(option => (
                  <div key={option.value} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`retention-${option.value}`}
                      name="retention"
                      value={option.value}
                      checked={formData.retention_periods.includes(option.value)}
                      onChange={handleRetentionChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`retention-${option.value}`} className="ml-2 text-sm text-gray-700">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
              {formErrors.retention_periods && <p className="text-red-500 text-sm mt-1">{formErrors.retention_periods}</p>}
            </fieldset>
          </div>
          
          {/* Active status toggle */}
          <div>
            <div className="flex items-center">
              <button
                type="button"
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${formData.is_active ? 'bg-blue-600' : 'bg-gray-200'}`}
                onClick={handleActiveToggle}
              >
                <span className="sr-only">Toggle active status</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${formData.is_active ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
              <span className="ml-3 text-sm font-medium text-gray-700">
                {formData.is_active ? 'Active' : 'Inactive'} Policy
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {formData.is_active 
                ? 'This policy will be available for consent collection' 
                : 'This policy will not be available for consent collection'}
            </p>
          </div>
          
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button 
              variant="secondary" 
              type="button" 
              onClick={() => navigate('/dashboard/policies')}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              disabled={isUpdating}
            >
              {isUpdating ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PolicyEdit;