import { RotateCcw, WifiOff } from 'lucide-react';
import Button from './Button.jsx';
import EmptyState from './EmptyState.jsx';

export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="card">
      <EmptyState
        icon={WifiOff}
        title="Something went wrong"
        message={message}
        action={
          <Button icon={RotateCcw} onClick={onRetry}>
            Try again
          </Button>
        }
      />
    </div>
  );
}
