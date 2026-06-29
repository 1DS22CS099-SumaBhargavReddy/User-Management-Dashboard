import React, { useState, useEffect } from 'react';
import type { User } from '../types';

interface UserFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (user: Omit<User, 'id'> | User) => Promise<void>;
  userToEdit?: User | null;
  departments: string[];
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  department?: string;
}

export const UserForm: React.FC<UserFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  userToEdit,
  departments,
}) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userToEdit) {
      setFirstName(userToEdit.firstName);
      setLastName(userToEdit.lastName);
      setEmail(userToEdit.email);
      setDepartment(userToEdit.department);
    } else {
      setFirstName('');
      setLastName('');
      setEmail('');
      setDepartment('');
    }
    setErrors({});
  }, [userToEdit, isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    const nameRegex = /^[a-zA-Z\s\-'\u00C0-\u024F]+$/;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // First Name Validation
    if (!firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (firstName.trim().length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    } else if (!nameRegex.test(firstName)) {
      newErrors.firstName = 'First name can only contain letters, spaces, hyphens, and apostrophes';
    }

    // Last Name Validation
    if (!lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (lastName.trim().length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    } else if (!nameRegex.test(lastName)) {
      newErrors.lastName = 'Last name can only contain letters, spaces, hyphens, and apostrophes';
    }

    // Email Validation
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Department Validation
    if (!department.trim()) {
      newErrors.department = 'Department is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const userData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
      };

      if (userToEdit) {
        await onSubmit({ ...userData, id: userToEdit.id });
      } else {
        await onSubmit(userData);
      }
      onClose();
    } catch (error) {
      // Errors are handled by the parent component (App.tsx) which shows a Toast message
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{userToEdit ? 'Edit User Details' : 'Add New User'}</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {userToEdit && (
              <div className="form-group">
                <label>User ID</label>
                <input
                  type="text"
                  className="form-control"
                  value={userToEdit.id}
                  disabled
                  readOnly
                />
              </div>
            )}

            <div className="form-row">
              <div className={`form-group ${errors.firstName ? 'has-error' : ''}`}>
                <label htmlFor="user-firstName">First Name</label>
                <input
                  id="user-firstName"
                  type="text"
                  className="form-control"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Leanne"
                  aria-invalid={!!errors.firstName}
                  aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                />
                {errors.firstName && (
                  <span id="firstName-error" className="error-message">
                    {errors.firstName}
                  </span>
                )}
              </div>

              <div className={`form-group ${errors.lastName ? 'has-error' : ''}`}>
                <label htmlFor="user-lastName">Last Name</label>
                <input
                  id="user-lastName"
                  type="text"
                  className="form-control"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Graham"
                  aria-invalid={!!errors.lastName}
                  aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                />
                {errors.lastName && (
                  <span id="lastName-error" className="error-message">
                    {errors.lastName}
                  </span>
                )}
              </div>
            </div>

            <div className={`form-group ${errors.email ? 'has-error' : ''}`}>
              <label htmlFor="user-email">Email Address</label>
              <input
                id="user-email"
                type="text"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. leanne.graham@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && (
                <span id="email-error" className="error-message">
                  {errors.email}
                </span>
              )}
            </div>

            <div className={`form-group ${errors.department ? 'has-error' : ''}`}>
              <label htmlFor="user-department">Department</label>
              <input
                id="user-department"
                type="text"
                className="form-control"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Engineering"
                list="departments-list"
                aria-invalid={!!errors.department}
                aria-describedby={errors.department ? 'department-error' : undefined}
              />
              <datalist id="departments-list">
                {departments.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
              {errors.department && (
                <span id="department-error" className="error-message">
                  {errors.department}
                </span>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : userToEdit ? 'Save Changes' : 'Add User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
