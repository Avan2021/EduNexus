import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../lib/upload';

/**
 * Assignments Page Component
 * Allows students to view and submit assignments
 */

// Helper function to check if assignment is past due
const isPastDue = (dueAt) => {
  if (!dueAt) return false;
  return new Date() > new Date(dueAt);
};

export default function Assignments() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [submissionInputs, setSubmissionInputs] = useState({});
  const [uploading, setUploading] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Fetch assignments
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await api.get(`/assignments/${courseId}`);
        setAssignments(res.data.assignments || []);
      } catch (err) {
        console.error('Failed to fetch assignments:', err);
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchAssignments();
    }
  }, [courseId]);

  // Fetch user submissions for all assignments
  useEffect(() => {
    if (user?.role !== 'student' || assignments.length === 0) return;

    const fetchSubmissions = async () => {
      setLoadingSubmissions(true);
      try {
        const submissionMap = {};
        await Promise.all(
          assignments.map(async (assignment) => {
            try {
              const res = await api.get(`/assignments/submit/${assignment._id}`);
              submissionMap[assignment._id] = res.data.submission;
            } catch {
              submissionMap[assignment._id] = null;
            }
          })
        );
        setSubmissions(submissionMap);
      } catch (err) {
        console.error('Failed to fetch submissions:', err);
      } finally {
        setLoadingSubmissions(false);
      }
    };

    fetchSubmissions();
  }, [assignments, user]);

  const handleFileUpload = async (assignmentId, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading((prev) => ({ ...prev, [assignmentId]: true }));
    try {
      const url = await uploadToCloudinary(file, {
        folder: 'edunexus/submissions',
        resourceType: 'auto',
      });
      setSubmissionInputs((prev) => ({ ...prev, [assignmentId]: url }));
    } catch (err) {
      console.error('Upload failed:', err);
      alert('File upload failed. Please try again.');
    } finally {
      setUploading((prev) => ({ ...prev, [assignmentId]: false }));
    }
  };

  const handleSubmit = async (assignmentId) => {
    const fileUrl = submissionInputs[assignmentId];
    if (!fileUrl?.trim()) {
      alert('Please provide a file URL or upload a file before submitting.');
      return;
    }

    try {
      await api.post(`/assignments/submit/${assignmentId}`, { fileUrl });
      
      // Refresh submission for this assignment
      const res = await api.get(`/assignments/submit/${assignmentId}`);
      setSubmissions((prev) => ({ ...prev, [assignmentId]: res.data.submission }));
      
      // Clear input
      setSubmissionInputs((prev) => ({ ...prev, [assignmentId]: '' }));
      alert('Assignment submitted successfully!');
    } catch (err) {
      console.error('Submission failed:', err);
      alert('Failed to submit assignment. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">Loading assignments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          Assignments
        </h1>
        <p className="text-gray-600">View and submit your assignments for this course</p>
      </div>

      {loadingSubmissions && (
        <div className="text-sm text-gray-500">Loading your submissions...</div>
      )}

      {assignments.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">No assignments available for this course.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {assignments.map((assignment) => {
            const dueDate = assignment.dueAt ? new Date(assignment.dueAt) : null;
            const isOverdue = isPastDue(assignment.dueAt);
            const submission = submissions[assignment._id];
            const isSubmitted = !!submission;
            const isGraded = submission?.grade !== undefined;
            const hasFeedback = !!submission?.feedback;

            return (
              <div key={assignment._id} className="card">
                <div className="card-body space-y-4">
                  {/* Assignment Header */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {assignment.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                      {dueDate ? (
                        <>
                          <span>Due: {dueDate.toLocaleString()}</span>
                          {isOverdue && !isSubmitted && (
                            <span className="text-red-600 font-semibold">(Overdue)</span>
                          )}
                        </>
                      ) : (
                        <span>No due date</span>
                      )}
                    </div>
                    {assignment.attachmentUrl && (
                      <div className="mt-2">
                        <a
                          href={assignment.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-primary hover:text-primary-dark font-medium"
                        >
                          📎 View Assignment File
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Student Submission Section */}
                  {user?.role === 'student' && (
                    <div className="space-y-3 pt-4 border-t border-gray-200">
                      {isSubmitted && (
                        <div className="alert-success">
                          ✓ Submitted: 
                          <a
                            href={submission.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 underline font-medium"
                          >
                            View Submission
                          </a>
                          {isGraded && (
                            <span className="ml-3">| Grade: <strong>{submission.grade}</strong></span>
                          )}
                          {hasFeedback && (
                            <span className="ml-3">| Feedback: {submission.feedback}</span>
                          )}
                        </div>
                      )}

                      {isOverdue && !isSubmitted && (
                        <div className="alert-error">
                          This assignment is past due. Submissions are now closed.
                        </div>
                      )}

                      {(!isOverdue || (isSubmitted && !isGraded)) && (
                        <div className="space-y-3">
                          <div>
                            <label className="label">Submission URL or Upload File</label>
                            <input
                              className="input"
                              value={submissionInputs[assignment._id] || ''}
                              onChange={(e) =>
                                setSubmissionInputs((prev) => ({
                                  ...prev,
                                  [assignment._id]: e.target.value,
                                }))
                              }
                              placeholder="Paste a public URL or upload a file below"
                              disabled={isOverdue || uploading[assignment._id]}
                            />
                          </div>
                          <div>
                            <input
                              type="file"
                              onChange={(e) => handleFileUpload(assignment._id, e)}
                              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-light file:text-primary hover:file:bg-primary hover:file:text-white"
                              disabled={isOverdue || uploading[assignment._id]}
                            />
                            {uploading[assignment._id] && (
                              <p className="text-xs text-gray-500 mt-1">Uploading...</p>
                            )}
                          </div>
                          {submissionInputs[assignment._id] && (
                            <div>
                              <a
                                href={submissionInputs[assignment._id]}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm text-primary hover:text-primary-dark"
                              >
                                Preview: {submissionInputs[assignment._id]}
                              </a>
                            </div>
                          )}
                          <button
                            className="btn"
                            onClick={() => handleSubmit(assignment._id)}
                            disabled={!submissionInputs[assignment._id] || isOverdue || uploading[assignment._id]}
                          >
                            {isSubmitted ? 'Update Submission' : 'Submit Assignment'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
