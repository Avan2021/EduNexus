import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

/**
 * Courses Page Component
 * Displays all available courses in a grid layout
 */
export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses');
        setCourses(res.data.courses || []);
      } catch (err) {
        console.error('Failed to fetch courses:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading courses...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            All Courses
          </h1>
          <p className="text-gray-600">
            Browse and explore our collection of published courses
          </p>
        </div>
        {user && (
          <div className="text-sm text-gray-600 bg-white rounded-lg px-4 py-2 border border-gray-200">
            Welcome, <span className="font-semibold text-primary">{user.name}</span>
          </div>
        )}
      </div>

      {/* Courses Grid */}
      {courses.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">No courses available at the moment.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course._id} className="card group hover:shadow-xl transition-all duration-300">
              <div className="card-body flex flex-col h-full">
                <div className="flex-1">
                  <h3 className="font-bold text-xl mb-2 text-gray-900 group-hover:text-primary transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                    {course.description || 'No description available.'}
                  </p>
                  
                  {course.instructor && (
                    <p className="text-xs text-gray-500 mb-4">
                      Instructor: <span className="font-medium">{course.instructor.name}</span>
                    </p>
                  )}
                </div>

                <div className="mt-auto pt-4">
                  <Link 
                    to={`/courses/${course._id}`} 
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


