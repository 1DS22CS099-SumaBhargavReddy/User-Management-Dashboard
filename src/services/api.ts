import type { User } from '../types';

const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

/**
 * Splits a full name into first and last name.
 * e.g., "Leanne Graham" -> { firstName: "Leanne", lastName: "Graham" }
 * e.g., "Mrs. Dennis Schulist" -> { firstName: "Dennis", lastName: "Schulist" }
 */
export function parseFullName(fullName: string): { firstName: string; lastName: string } {
  const cleanName = fullName.trim();
  const parts = cleanName.split(/\s+/);

  // If there are titles like "Mr.", "Mrs.", "Dr.", etc., we skip them to get the actual first name
  const titles = ['mr.', 'mrs.', 'ms.', 'dr.', 'prof.'];
  let startIndex = 0;
  if (parts.length > 1 && titles.includes(parts[0].toLowerCase())) {
    startIndex = 1;
  }

  const firstName = parts[startIndex] || 'Unknown';
  const lastName = parts.slice(startIndex + 1).join(' ') || 'User';

  return { firstName, lastName };
}

/**
 * Maps the API user structure to our clean User interface.
 */
function adaptApiUser(apiUser: any): User {
  const { firstName, lastName } = parseFullName(apiUser.name || '');
  return {
    id: apiUser.id,
    firstName,
    lastName,
    email: apiUser.email || '',
    department: apiUser.company?.name || 'Engineering', // company.name acts as department
  };
}

export const api = {
  /**
   * Fetches all users from the backend mock API.
   */
  async getUsers(): Promise<User[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      if (!response.ok) {
        throw new Error(`Failed to fetch users (status: ${response.status})`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid API response format: expected an array');
      }
      return data.map(adaptApiUser);
    } catch (error) {
      console.error('API Error in getUsers:', error);
      throw error;
    }
  },

  /**
   * Simulates adding a user by sending a POST request.
   */
  async createUser(user: Omit<User, 'id'>): Promise<User> {
    try {
      // Map back to JSONPlaceholder format
      const payload = {
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        company: {
          name: user.department,
        },
      };

      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Failed to add user (status: ${response.status})`);
      }

      const data = await response.json();
      
      // JSONPlaceholder always returns id: 11 for new users.
      // We will handle assigning a unique ID on the client side,
      // but we return the adapted result with a placeholder ID here.
      return {
        id: data.id || Date.now(), // Fallback to unique id if 11 is returned
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        department: user.department,
      };
    } catch (error) {
      console.error('API Error in createUser:', error);
      throw error;
    }
  },

  /**
   * Simulates editing an existing user by sending a PUT request.
   */
  async updateUser(id: number, user: User): Promise<User> {
    try {
      const payload = {
        id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        company: {
          name: user.department,
        },
      };

      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (id > 10) {
          console.warn(`Mock PUT request to /users/${id} failed as expected for a client-side created user. Simulating success.`);
          return user;
        }
        throw new Error(`Failed to update user (status: ${response.status})`);
      }

      // JSONPlaceholder returns the updated fields
      await response.json();
      return user;
    } catch (error) {
      console.error(`API Error in updateUser (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Simulates deleting a user by sending a DELETE request.
   */
  async deleteUser(id: number): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        if (id > 10) {
          console.warn(`Mock DELETE request to /users/${id} failed as expected for a client-side created user. Simulating success.`);
          return true;
        }
        throw new Error(`Failed to delete user (status: ${response.status})`);
      }

      return true;
    } catch (error) {
      console.error(`API Error in deleteUser (ID: ${id}):`, error);
      throw error;
    }
  },
};
