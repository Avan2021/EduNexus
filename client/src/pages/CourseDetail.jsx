import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

/**
 * Course Detail Page Component
 * Displays course information, lectures, live sessions, and enrollment options
 */
export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [liveSessions, setLiveSessions] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        setLoading(true);
        const [courseRes, lecturesRes, liveRes] = await Promise.all([
          api.get(`/courses/${id}`),
          api.get(`/lectures/${id}`),
          api.get(`/live/${id}`),
        ]);

        setCourse(courseRes.data.course);
        setLectures(lecturesRes.data.lectures || []);
        setLiveSessions(liveRes.data.sessions || []);

        // Check enrollment status for students
        if (user?.role === 'student') {
          try {
            const enrollmentRes = await api.get('/enrollments/me');
            const enrollments = enrollmentRes.data.enrollments || [];
            const enrolled = enrollments.some(
              (e) => e.course?._id === id || e.course === id
            );
            setIsEnrolled(enrolled);
          } catch {
            setIsEnrolled(false);
          }
        } else {
          // Instructors and admins can always view
          setIsEnrolled(true);
        }
      } catch (err) {
        console.error('Failed to fetch course data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCourseData();
    }
  }, [id, user]);

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      await api.post(`/enrollments/${id}`);
      setIsEnrolled(true);
      // Show success message instead of alert
    } catch (err) {
      console.error('Enrollment failed:', err);
      alert('Failed to enroll. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading course...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">Course not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            {course.title}
          </h1>
          <p className="text-gray-600">
            Instructor: <span className="font-semibold text-primary">{course.instructor?.name || 'N/A'}</span>
          </p>
        </div>
        {user?.role === 'student' && !isEnrolled && (
          <button 
            className="btn btn-accent" 
            onClick={handleEnroll}
            disabled={enrolling}
          >
            {enrolling ? 'Enrolling...' : 'Enroll Now'}
          </button>
        )}
        {isEnrolled && user?.role === 'student' && (
          <div className="alert-success">
            ✓ You are enrolled in this course
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Course Description */}
          <div className="card">
            <div className="card-body">
              <h2 className="text-xl font-bold mb-4 text-gray-900">About This Course</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {course.description || 'No description available.'}
              </p>
            </div>
          </div>

          {/* Live Sessions */}
          <div className="card">
            <div className="card-body">
              <h3 className="text-lg font-bold mb-4 text-gray-900">Upcoming Live Sessions</h3>
              {liveSessions.length === 0 ? (
                <p className="text-sm text-gray-500">No upcoming live sessions scheduled.</p>
              ) : (
                <ul className="space-y-3">
                  {liveSessions.map((session) => (
                    <li key={session._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{session.title}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(session.startAt).toLocaleString()}
                        </div>
                      </div>
                      {(isEnrolled || user?.role !== 'student') ? (
                        <a 
                          className="btn btn-accent text-sm" 
                          href={session.meetUrl} 
                          target="_blank" 
                          rel="noreferrer"
                        >
                          Join Meeting
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400 px-3">Enroll to join</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Lectures */}
          <div className="card">
            <div className="card-body">
              <h3 className="text-lg font-bold mb-4 text-gray-900">Course Lectures</h3>
              {lectures.length === 0 ? (
                <p className="text-sm text-gray-500">No lectures available yet.</p>
              ) : (
                <ul className="space-y-3">
                  {lectures.map((lecture) => (
                    <li key={lecture._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="font-medium text-gray-900">{lecture.title}</span>
                      {lecture.videoUrl && (
                        (isEnrolled || user?.role !== 'student') ? (
                          <a 
                            className="btn-secondary text-sm" 
                            href={lecture.videoUrl} 
                            target="_blank" 
                            rel="noreferrer"
                          >
                            Watch Video
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">Enroll to watch</span>
                        )
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-4">
          <div className="card bg-primary-light border-primary">
            <div className="card-body space-y-3">
              {user?.role === 'student' ? (
                <>
                  {isEnrolled ? (
                    <Link className="btn w-full" to={`/assignments/${id}`}>
                      View Assignments
                    </Link>
                  ) : (
                    <button 
                      className="btn w-full" 
                      onClick={handleEnroll}
                      disabled={enrolling}
                    >
                      {enrolling ? 'Enrolling...' : 'Enroll to View Assignments'}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <Link className="btn w-full" to={`/instructor/courses/${id}/assignments`}>
                    Manage Assignments
                  </Link>
                  <Link 
                    className="btn-secondary w-full inline-flex justify-center" 
                    to={`/instructor/courses/${id}/submissions`}
                  >
                    View Submissions
                  </Link>
                </>
              )}
              <Link 
                className="btn-secondary w-full inline-flex justify-center" 
                to={`/chat/${id}`}
              >
                Open Course Chat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


