import React from 'react';
import type { User, SortConfig, SortField } from '../types';

interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  sortConfig: SortConfig;
  onSort: (field: SortField) => void;
  isLoading: boolean;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  onEdit,
  onDelete,
  sortConfig,
  onSort,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="table-container">
        <div className="state-container">
          <div className="spinner" aria-label="Loading users"></div>
          <p>Fetching user details...</p>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="table-container">
        <div className="state-container">
          <svg
            width="64"
            height="64"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
            ></path>
          </svg>
          <h2>No Users Found</h2>
          <p>Try adjusting your search terms or filters to find what you are looking for.</p>
        </div>
      </div>
    );
  }

  const renderSortIndicator = (field: SortField) => {
    if (sortConfig.field !== field) {
      return <span className="sort-icon">&#8597;</span>; // Up-down arrow
    }
    return sortConfig.direction === 'asc' ? (
      <span className="sort-icon">&#9650;</span> // Up arrow
    ) : (
      <span className="sort-icon">&#9660;</span> // Down arrow
    );
  };

  return (
    <div className="table-container">
      {/* Desktop Table View */}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th className="sortable" onClick={() => onSort('id')} scope="col">
                <div className="th-content">
                  ID {renderSortIndicator('id')}
                </div>
              </th>
              <th className="sortable" onClick={() => onSort('firstName')} scope="col">
                <div className="th-content">
                  First Name {renderSortIndicator('firstName')}
                </div>
              </th>
              <th className="sortable" onClick={() => onSort('lastName')} scope="col">
                <div className="th-content">
                  Last Name {renderSortIndicator('lastName')}
                </div>
              </th>
              <th className="sortable" onClick={() => onSort('email')} scope="col">
                <div className="th-content">
                  Email Address {renderSortIndicator('email')}
                </div>
              </th>
              <th className="sortable" onClick={() => onSort('department')} scope="col">
                <div className="th-content">
                  Department {renderSortIndicator('department')}
                </div>
              </th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <span className="id-badge">{user.id}</span>
                </td>
                <td className="user-name-cell">{user.firstName}</td>
                <td className="user-name-cell">{user.lastName}</td>
                <td>{user.email}</td>
                <td>
                  <span className="dept-tag">{user.department}</span>
                </td>
                <td>
                  <div className="actions-cell">
                    <button
                      className="btn btn-secondary"
                      onClick={() => onEdit(user)}
                      aria-label={`Edit user ${user.firstName} ${user.lastName}`}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '8px 12px' }}
                      onClick={() => onDelete(user)}
                      aria-label={`Delete user ${user.firstName} ${user.lastName}`}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Grid View */}
      <div className="mobile-cards-view">
        {users.map((user) => (
          <div className="mobile-card" key={user.id}>
            <div className="mobile-card-header">
              <span className="mobile-card-name">
                {user.firstName} {user.lastName}
              </span>
              <span className="id-badge">#{user.id}</span>
            </div>
            <div className="mobile-card-details">
              <div className="mobile-card-row">
                <span className="mobile-card-label">Email:</span>
                <span>{user.email}</span>
              </div>
              <div className="mobile-card-row">
                <span className="mobile-card-label">Department:</span>
                <span className="dept-tag">{user.department}</span>
              </div>
            </div>
            <div className="mobile-card-actions">
              <button
                className="btn btn-secondary"
                onClick={() => onEdit(user)}
                aria-label={`Edit user ${user.firstName} ${user.lastName}`}
              >
                Edit
              </button>
              <button
                className="btn btn-danger"
                onClick={() => onDelete(user)}
                aria-label={`Delete user ${user.firstName} ${user.lastName}`}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
