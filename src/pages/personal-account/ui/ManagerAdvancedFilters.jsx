import { useAuth } from '../../../shared/context/AuthContext';

export default function ManagerAdvancedFilters({ children, count = 0 }) {
  const { user } = useAuth();
  if (user?.role !== 'MANAGER') return <div className="contents">{children}</div>;
  return (
    <details className="manager-advanced-filters">
      <summary>Ещё фильтры {count > 0 && <span className="manager-count">{count}</span>}</summary>
      <div className="manager-advanced-grid">{children}</div>
    </details>
  );
}
