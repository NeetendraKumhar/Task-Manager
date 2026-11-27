import { SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import buttonStyles from '../components/ui/buttonStyles.js';
import EmptyState from '../components/ui/EmptyState.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="card">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        message="The page you are looking for does not exist."
        action={
          <Link to="/dashboard" className={buttonStyles()}>
            Go to dashboard
          </Link>
        }
      />
    </div>
  );
}
