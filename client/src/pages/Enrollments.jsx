import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

/**
 * Enrollments Page Component
 * Displays all courses the user is enrolled in
 */
export default function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const res = await api.get('/enrollments/me');
        const allEnrollments = res.data.enrollments || [];
        // Filter out enrollments without course data
        setEnrollments(allEnrollments.filter((e) => e.course));
      } catch (err) {
        console.error('Failed to fetch enrollments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollments();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading enrollments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          My Enrollments
        </h1>
        <p className="text-gray-600">
          Courses you are currently enrolled in
        </p>
      </div>

      {enrollments.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg mb-4">You haven't enrolled in any courses yet.</p>
          <Link to="/" className="btn btn-accent">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((enrollment) => (
            <div key={enrollment._id} className="card group hover:shadow-xl transition-all duration-300">
              <div className="card-body flex flex-col h-full">
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-2 text-gray-900 group-hover:text-primary transition-colors">
                    {enrollment.course?.title || 'Untitled Course'}
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Enrolled on {new Date(enrollment.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="mt-auto pt-4">
                  <Link 
                    to={`/courses/${enrollment.course?._id || enrollment.course}`} 
                    className="btn w-full text-center"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


