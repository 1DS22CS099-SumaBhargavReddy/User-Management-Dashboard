import React, { useRef, useEffect } from 'react';
import type { FilterConfig } from '../types';

interface FilterPopupProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterConfig;
  onFilterChange: (filters: FilterConfig) => void;
  departments: string[];
}

export const FilterPopup: React.FC<FilterPopupProps> = ({
  isOpen,
  onClose,
  filters,
  onFilterChange,
  departments,
}) => {
  const popupRef = useRef<HTMLDivElement>(null);

  // Close popup if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onFilterChange({
      ...filters,
      [name]: value,
    });
  };

  const handleClear = () => {
    onFilterChange({
      firstName: '',
      lastName: '',
      email: '',
      department: '',
    });
  };

  return (
    <div className="filter-popup" ref={popupRef}>
      <div className="filter-popup-header">
        <h3>Filter Users</h3>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close filters">
          &times;
        </button>
      </div>

      <div className="filter-form-group">
        <label htmlFor="filter-firstName">First Name</label>
        <input
          id="filter-firstName"
          type="text"
          name="firstName"
          value={filters.firstName}
          onChange={handleInputChange}
          placeholder="Filter by first name..."
        />
      </div>

      <div className="filter-form-group">
        <label htmlFor="filter-lastName">Last Name</label>
        <input
          id="filter-lastName"
          type="text"
          name="lastName"
          value={filters.lastName}
          onChange={handleInputChange}
          placeholder="Filter by last name..."
        />
      </div>

      <div className="filter-form-group">
        <label htmlFor="filter-email">Email</label>
        <input
          id="filter-email"
          type="text"
          name="email"
          value={filters.email}
          onChange={handleInputChange}
          placeholder="Filter by email..."
        />
      </div>

      <div className="filter-form-group">
        <label htmlFor="filter-department">Department</label>
        <select
          id="filter-department"
          name="department"
          value={filters.department}
          onChange={handleInputChange}
        >
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-popup-footer">
        <button className="btn btn-secondary" onClick={handleClear}>
          Clear Filters
        </button>
        <button className="btn btn-primary" onClick={onClose}>
          Apply
        </button>
      </div>
    </div>
  );
};
