import { useState, useEffect, useMemo } from 'react';
import type { User, SortConfig, SortField, FilterConfig, ToastMessage, NotificationType } from './types';
import { api } from './services/api';
import { UserTable } from './components/UserTable';
import { UserForm } from './components/UserForm';
import { FilterPopup } from './components/FilterPopup';
import { Pagination } from './components/Pagination';
import { ToastContainer } from './components/Toast';

export default function App() {
  // Global User State & Loading
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterConfig>({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Sorting State
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'id',
    direction: 'asc',
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals & Action States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Toast Notification State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Theme Toggle State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // ----------------------------------------------------
  // THEME MANAGEMENT
  // ----------------------------------------------------
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // ----------------------------------------------------
  // INITIAL DATA FETCH & LOCALSTORAGE RESTORATION
  // ----------------------------------------------------
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        const storedUsers = localStorage.getItem('users');
        if (storedUsers) {
          setUsers(JSON.parse(storedUsers));
        } else {
          const apiUsers = await api.getUsers();
          setUsers(apiUsers);
          localStorage.setItem('users', JSON.stringify(apiUsers));
          showToast('success', 'Loaded initial mock user database.');
        }
      } catch (err: any) {
        showToast('error', err.message || 'Failed to fetch initial user details from API.');
      } finally {
        setIsLoading(false);
      }
    };
    loadInitialData();
  }, []);

  // ----------------------------------------------------
  // TOAST NOTIFICATIONS MANAGER
  // ----------------------------------------------------
  const showToast = (type: NotificationType, message: string) => {
    const newToast: ToastMessage = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      message,
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const handleCloseToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // ----------------------------------------------------
  // DYNAMIC FILTER UTILS
  // ----------------------------------------------------
  // Compute unique departments based on entire user set
  const uniqueDepartments = useMemo(() => {
    const depts = users.map((u) => u.department).filter(Boolean);
    return Array.from(new Set(depts)).sort();
  }, [users]);

  // Compute number of currently active advanced filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.firstName) count++;
    if (filters.lastName) count++;
    if (filters.email) count++;
    if (filters.department) count++;
    return count;
  }, [filters]);

  // ----------------------------------------------------
  // SEARCH, FILTER, AND SORT LOGIC
  // ----------------------------------------------------
  const processedUsers = useMemo(() => {
    // 1. Apply Search and Filters
    let result = users.filter((user) => {
      // Global Search Match
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        user.firstName.toLowerCase().includes(q) ||
        user.lastName.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.department.toLowerCase().includes(q) ||
        user.id.toString().includes(q);

      // Advanced Filters Match
      const matchesFirstName =
        !filters.firstName ||
        user.firstName.toLowerCase().includes(filters.firstName.toLowerCase().trim());
      
      const matchesLastName =
        !filters.lastName ||
        user.lastName.toLowerCase().includes(filters.lastName.toLowerCase().trim());
      
      const matchesEmail =
        !filters.email ||
        user.email.toLowerCase().includes(filters.email.toLowerCase().trim());
      
      const matchesDept =
        !filters.department ||
        user.department === filters.department;

      return matchesSearch && matchesFirstName && matchesLastName && matchesEmail && matchesDept;
    });

    // 2. Apply Column Sorting
    const { field, direction } = sortConfig;
    result.sort((a, b) => {
      let comparison = 0;

      if (field === 'id') {
        comparison = a.id - b.id;
      } else {
        const valA = (a[field] || '').toLowerCase();
        const valB = (b[field] || '').toLowerCase();
        comparison = valA.localeCompare(valB);
      }

      return direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [users, searchQuery, filters, sortConfig]);

  // Handle current page overflow if search results shrink
  const totalPages = Math.ceil(processedUsers.length / pageSize);
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [processedUsers.length, pageSize, currentPage, totalPages]);

  // Paginated subset of users
  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return processedUsers.slice(startIndex, startIndex + pageSize);
  }, [processedUsers, currentPage, pageSize]);

  // ----------------------------------------------------
  // EVENT HANDLERS (CRUD & API BINDINGS)
  // ----------------------------------------------------
  const handleSort = (field: SortField) => {
    setSortConfig((prev) => {
      if (prev.field === field) {
        return {
          field,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return {
        field,
        direction: 'asc',
      };
    });
  };

  const handleOpenAddForm = () => {
    setUserToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (user: User) => {
    setUserToEdit(user);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (formData: Omit<User, 'id'> | User) => {
    if ('id' in formData) {
      // EDIT OPERATION
      try {
        const updatedUser = await api.updateUser(formData.id, formData);
        
        const updatedList = users.map((u) => (u.id === formData.id ? updatedUser : u));
        setUsers(updatedList);
        localStorage.setItem('users', JSON.stringify(updatedList));
        showToast('success', `User #${formData.id} ("${formData.firstName} ${formData.lastName}") updated successfully.`);
      } catch (err: any) {
        showToast('error', err.message || `Failed to update user #${formData.id}.`);
        throw err;
      }
    } else {
      // ADD OPERATION
      try {
        const createdUser = await api.createUser(formData);
        
        // Ensure client-side unique ID since mock API returns ID 11 for all new elements
        const currentHighestId = users.reduce((max, u) => (u.id > max ? u.id : max), 0);
        createdUser.id = currentHighestId >= 11 ? currentHighestId + 1 : 11;

        const updatedList = [...users, createdUser];
        setUsers(updatedList);
        localStorage.setItem('users', JSON.stringify(updatedList));
        showToast('success', `User "${formData.firstName} ${formData.lastName}" added successfully (Assigned ID #${createdUser.id}).`);
      } catch (err: any) {
        showToast('error', err.message || 'Failed to add new user.');
        throw err;
      }
    }
  };

  const handleOpenDeleteConfirm = (user: User) => {
    setUserToDelete(user);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    
    setIsLoading(true);
    setIsDeleteConfirmOpen(false);
    try {
      await api.deleteUser(userToDelete.id);
      
      const updatedList = users.filter((u) => u.id !== userToDelete.id);
      setUsers(updatedList);
      localStorage.setItem('users', JSON.stringify(updatedList));
      showToast('success', `User #${userToDelete.id} ("${userToDelete.firstName} ${userToDelete.lastName}") deleted successfully.`);
    } catch (err: any) {
      showToast('error', err.message || `Failed to delete user #${userToDelete.id}.`);
    } finally {
      setUserToDelete(null);
      setIsLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onClose={handleCloseToast} />

      {/* Header section */}
      <header>
        <div className="brand">
          <h1>Dashboard</h1>
          <p>User Management System</p>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-secondary btn-icon-only"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle light dark theme"
          >
            {theme === 'light' ? (
              // Moon icon
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
              </svg>
            ) : (
              // Sun icon
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m0 13.5V21M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM1.5 12h2.25m16.5 0h2.25m-19.07 4.93l1.41-1.41m11.32-11.32l1.41-1.41" />
              </svg>
            )}
          </button>
          <button
            className="btn btn-primary"
            onClick={handleOpenAddForm}
            aria-label="Add new user"
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add User
          </button>
        </div>
      </header>

      {/* Controls Bar: Search & Advanced Filter Toggle */}
      <section className="controls-bar">
        <div className="search-wrapper">
          <svg
            className="search-icon"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search users by name, email, department..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Search users"
          />
        </div>

        <div className="filter-actions">
          <div className="filter-popup-container">
            <button
              className={`btn ${activeFiltersCount > 0 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              aria-expanded={isFilterOpen}
              aria-label="Toggle advanced filters"
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
              </svg>
              Filters
              {activeFiltersCount > 0 && (
                <span className="badge-active-filters">{activeFiltersCount}</span>
              )}
            </button>
            <FilterPopup
              isOpen={isFilterOpen}
              onClose={() => setIsFilterOpen(false)}
              filters={filters}
              onFilterChange={(newFilters) => {
                setFilters(newFilters);
                setCurrentPage(1);
              }}
              departments={uniqueDepartments}
            />
          </div>

          {(searchQuery || activeFiltersCount > 0) && (
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSearchQuery('');
                setFilters({ firstName: '', lastName: '', email: '', department: '' });
                setCurrentPage(1);
              }}
              aria-label="Reset all search and filters"
            >
              Reset
            </button>
          )}
        </div>
      </section>

      {/* Main user data list table / card layout */}
      <main style={{ flexGrow: 1 }}>
        <UserTable
          users={paginatedUsers}
          onEdit={handleOpenEditForm}
          onDelete={handleOpenDeleteConfirm}
          sortConfig={sortConfig}
          onSort={handleSort}
          isLoading={isLoading}
        />
        {!isLoading && (
          <Pagination
            currentPage={currentPage}
            totalItems={processedUsers.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        )}
      </main>

      {/* Add / Edit Form Modal */}
      <UserForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setUserToEdit(null);
        }}
        onSubmit={handleFormSubmit}
        userToEdit={userToEdit}
        departments={uniqueDepartments}
      />

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && userToDelete && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="modal-content">
            <div className="modal-header">
              <h2 id="delete-modal-title" style={{ color: 'var(--danger)' }}>Confirm Delete</h2>
              <button
                className="modal-close-btn"
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setUserToDelete(null);
                }}
                aria-label="Cancel delete"
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p className="delete-confirm-text">
                Are you sure you want to delete the following user? This action cannot be undone.
              </p>
              <div className="delete-user-details">
                <p><strong>ID:</strong> #{userToDelete.id}</p>
                <p><strong>Name:</strong> {userToDelete.firstName} {userToDelete.lastName}</p>
                <p><strong>Email:</strong> {userToDelete.email}</p>
                <p><strong>Department:</strong> {userToDelete.department}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setUserToDelete(null);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDeleteConfirm}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
