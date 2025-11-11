import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';

/**
 * Admin Dashboard Component
 * Displays system statistics and admin actions
 */
export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Failed to load dashboard data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600">System overview and management</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Users" value={stats.users} icon="👥" />
        <StatCard label="Total Courses" value={stats.courses} icon="📚" />
        <StatCard label="Assignments" value={stats.assignments} icon="📝" />
        <StatCard label="Submissions" value={stats.submissions} icon="📤" />
      </div>

      {/* Admin Actions */}
      <div className="card bg-primary-light border-primary">
        <div className="card-body">
          <h2 className="text-xl font-bold mb-4 text-gray-900">Quick Actions</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/admin/users" className="btn">
              Manage Users
            </Link>
            <Link to="/admin/courses" className="btn-secondary">
              Manage Courses
            </Link>
            <Link to="/admin/content" className="btn-secondary">
              View Content
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Stat Card Component
 * Displays a single statistic with icon
 */
function StatCard({ label, value, icon }) {
  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="card-body">
        <div className="flex items-center justify-between mb-2">
          <span className="text-3xl">{icon}</span>
        </div>
        <div className="text-sm font-medium text-gray-600 mb-1">{label}</div>
        <div className="text-3xl font-bold text-primary">{value || 0}</div>
      </div>
    </div>
  );
}


