import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePolicies } from '../hooks/usePolicies';
import Button from '../components/common/Button';
import { ConsentPurpose, DataType, RetentionPeriod } from '../types';

const PolicyCreate: React.FC = () => {
  const navigate = useNavigate();
  const { createPolicy } = usePolicies();
  
  const [form, setForm] = useState({
    name: '',
    description: '',
    available_purposes: [] as string[],
    available_data_types: [] as string[],
    retention_periods: [] as string[],
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const purposeOptions = Object.values(ConsentPurpose);
  const dataTypeOptions = Object.values(DataType);
  const retentionOptions = Object.values(RetentionPeriod);
  
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!form.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!form.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (form.available_purposes.length === 0) {
      newErrors.available_purposes = 'At least one purpose must be selected';
    }
    
    if (form.available_data_types.length === 0) {
      newErrors.available_data_types = 'At least one data type must be selected';
    }
    
    if (form.retention_periods.length === 0) {
      newErrors.retention_periods = 'At least one retention period must be selected';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await createPolicy.mutateAsync({
        name: form.name,
        description: form.description,
        available_purposes: form.available_purposes as any[], // Type casting to satisfy TypeScript
        available_data_types: form.available_data_types as any[],
        retention_periods: form.retention_periods as any[],
        is_active: true,
      });
      
      navigate('/dashboard/policies');
    } catch (error) {
      console.error('Error creating policy:', error);
      setErrors({ submit: 'Failed to create policy. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleCheckboxChange = (field: keyof typeof form, value: string) => {
    setForm(prev => {
      const currentValues = prev[field] as string[];
      if (currentValues.includes(value)) {
        return {
          ...prev,
          [field]: currentValues.filter(item => item !== value),
        };
      } else {
        return {
          ...prev,
          [field]: [...currentValues, value],
        };
      }
    });
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };
  
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Create New Policy</h1>
        <Button variant="outline" onClick={() => navigate('/dashboard/policies')}>
          Cancel
        </Button>
      </div>
      
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
        {errors.submit && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md">
            {errors.submit}
          </div>
        )}
        
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Policy Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            className={`w-full p-2 border rounded-md ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="e.g. Training Data Collection Policy"
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>
        
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            className={`w-full p-2 border rounded-md ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Describe the purpose of this policy and how the data will be used..."
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Available Purposes
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {purposeOptions.map(purpose => (
              <div key={purpose} className="flex items-center">
                <input
                  type="checkbox"
                  id={`purpose-${purpose}`}
                  checked={form.available_purposes.includes(purpose)}
                  onChange={() => handleCheckboxChange('available_purposes', purpose)}
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
                <label htmlFor={`purpose-${purpose}`} className="ml-2 text-sm text-gray-700">
                  {purpose.replace('_', ' ')}
                </label>
              </div>
            ))}
          </div>
          {errors.available_purposes && (
            <p className="mt-1 text-sm text-red-600">{errors.available_purposes}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Available Data Types
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dataTypeOptions.map(dataType => (
              <div key={dataType} className="flex items-center">
                <input
                  type="checkbox"
                  id={`dataType-${dataType}`}
                  checked={form.available_data_types.includes(dataType)}
                  onChange={() => handleCheckboxChange('available_data_types', dataType)}
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
                <label htmlFor={`dataType-${dataType}`} className="ml-2 text-sm text-gray-700">
                  {dataType.replace('_', ' ')}
                </label>
              </div>
            ))}
          </div>
          {errors.available_data_types && (
            <p className="mt-1 text-sm text-red-600">{errors.available_data_types}</p>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Retention Periods
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {retentionOptions.map(period => (
              <div key={period} className="flex items-center">
                <input
                  type="checkbox"
                  id={`retention-${period}`}
                  checked={form.retention_periods.includes(period)}
                  onChange={() => handleCheckboxChange('retention_periods', period)}
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
                <label htmlFor={`retention-${period}`} className="ml-2 text-sm text-gray-700">
                  {period.replace('_', ' ')}
                </label>
              </div>
            ))}
          </div>
          {errors.retention_periods && (
            <p className="mt-1 text-sm text-red-600">{errors.retention_periods}</p>
          )}
        </div>
        
        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            type="button" 
            variant="secondary"
            onClick={() => navigate('/dashboard/policies')}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            isLoading={isSubmitting}
            disabled={isSubmitting}
          >
            Create Policy
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PolicyCreate;