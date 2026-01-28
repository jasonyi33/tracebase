import { useNavigate, useSearchParams } from 'react-router-dom';
import PolicyForm from '../components/policies/PolicyForm';

const PolicyCreate: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get regulation type from URL parameter (passed from wizard)
  const regulationParam = searchParams.get('regulation');
  const regulationType = (regulationParam && ['GDPR', 'CCPA', 'LGPD', 'PIPEDA'].includes(regulationParam))
    ? regulationParam as 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA'
    : 'GDPR'; // Default to GDPR if not specified or invalid

  const handleComplete = (_policyId: string) => {
    // Navigate to policies list on successful creation
    navigate('/dashboard/policies');
  };

  const handleCancel = () => {
    // Navigate back to policies list
    navigate('/dashboard/policies');
  };

  return (
    <PolicyForm
      regulationType={regulationType}
      onComplete={handleComplete}
      onCancel={handleCancel}
    />
  );
};

export default PolicyCreate;
