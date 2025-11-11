import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';

/**
 * Instructor Dashboard Component
 * Displays all courses managed by the instructor
 */
export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses/all');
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Instructor Dashboard
          </h1>
          <p className="text-gray-600">Manage your courses and content</p>
        </div>
        <Link to="/instructor/courses/new" className="btn btn-accent">
          + Create New Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg mb-4">You haven't created any courses yet.</p>
          <Link to="/instructor/courses/new" className="btn">
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <div key={course._id} className="card hover:shadow-lg transition-shadow duration-200">
              <div className="card-body">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{course.title}</h3>
                    <div className="flex items-center gap-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          course.isPublished
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                      {course.description && (
                        <span className="text-gray-500 line-clamp-1">
                          {course.description}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      className="btn-secondary text-sm"
                      to={`/instructor/courses/${course._id}/edit`}
                    >
                      Edit
                    </Link>
                    <Link
                      className="btn-secondary text-sm"
                      to={`/instructor/courses/${course._id}/lectures`}
                    >
                      Lectures
                    </Link>
                    <Link
                      className="btn-secondary text-sm"
                      to={`/instructor/courses/${course._id}/assignments`}
                    >
                      Assignments
                    </Link>
                    <Link
                      className="btn-secondary text-sm"
                      to={`/instructor/courses/${course._id}/live`}
                    >
                      Live Sessions
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


