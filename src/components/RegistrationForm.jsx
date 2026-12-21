import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveRegistration } from '../services/storage';

function RegistrationForm({ event }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    studentName: '',
    email: '',
    rollNumber: '',
    department: '',
    yearOfStudy: '1st Year',
  });

  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formData.studentName.trim()) nextErrors.studentName = 'Student name is required.';
    if (!formData.email.trim()) nextErrors.email = 'Student email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!formData.rollNumber.trim()) nextErrors.rollNumber = 'Roll number is required.';
    if (!formData.department.trim()) nextErrors.department = 'Department is required.';

    setErrors(nextErrors);
    setStatusMessage('');
    if (Object.keys(nextErrors).length > 0) return;

    const result = saveRegistration({
      eventId: event.id,
      studentName: formData.studentName.trim(),
      email: formData.email.trim(),
      rollNumber: formData.rollNumber.trim(),
      department: formData.department.trim(),
      yearOfStudy: formData.yearOfStudy,
    });

    if (!result.success) {
      setStatusMessage(result.message);
      return;
    }
    navigate('/my-registrations');
  };

  return (
    <form className="basic-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="studentName">Student Name</label>
        <input
          id="studentName"
          type="text"
          name="studentName"
          value={formData.studentName}
          onChange={handleChange}
          placeholder="Enter full name"
        />
        {errors.studentName && <span className="field-error">{errors.studentName}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="email">Student Email</label>
        <input
          id="email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="student@college.edu"
        />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="rollNumber">Roll Number</label>
        <input
          id="rollNumber"
          type="text"
          name="rollNumber"
          value={formData.rollNumber}
          onChange={handleChange}
          placeholder="e.g., CS2024001"
        />
        {errors.rollNumber && <span className="field-error">{errors.rollNumber}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="department">Department</label>
        <input
          id="department"
          type="text"
          name="department"
          value={formData.department}
          onChange={handleChange}
          placeholder="e.g., Computer Science"
        />
        {errors.department && <span className="field-error">{errors.department}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="yearOfStudy">Year of Study</label>
        <select
          id="yearOfStudy"
          name="yearOfStudy"
          value={formData.yearOfStudy}
          onChange={handleChange}
        >
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
        </select>
      </div>

      <button type="submit" className="btn-primary">
        Submit Registration
      </button>

      {statusMessage && <p className="error-notice" role="alert">{statusMessage}</p>}
    </form>
  );
}

export default RegistrationForm;
