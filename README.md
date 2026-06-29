# User Management Dashboard

A responsive and visually stunning Single Page Application (SPA) built using **React 19, TypeScript, and Vite** that implements a complete User Management Dashboard. It integrates with the **JSONPlaceholder REST API** to perform CRUD operations, complete with client-side validations, global searching, column sorting, pagination, and advanced multi-field filtering.

---

## 🚀 Features

- **Full CRUD Simulation**:
  - **View**: Loads user details from JSONPlaceholder `/users` endpoint.
  - **Add**: Creates new users using a validated form. Submits a `POST` request to simulate creation.
  - **Edit**: Pre-fills the modal form with existing data, performs a `PUT` request to JSONPlaceholder, and persists updates.
  - **Delete**: Prompts the user with a confirmation modal before triggering a `DELETE` request.
- **Client-Side Persistence**: Saves states in `localStorage` to ensure modifications (additions, edits, deletions) persist across page reloads despite the mock backend being stateless.
- **Premium Aesthetics**: Features a modern glassmorphic theme with a manual Light/Dark toggle that matches the user's system preferences by default.
- **Responsive Layout**: Adapts from a tabular structure on desktop viewports to user details cards on mobile viewports.
- **Advanced Controls**:
  - Global Search (matching names, email, ID, and department).
  - Multi-field Filters (First Name, Last Name, Email, and Department).
  - Dynamic dropdown for Department filter based on the active dataset.
  - Column-based Sorting (asc/desc with indicators).
  - Configurable Pagination limits (10, 25, 50, 100).
- **Strict Form Validation**: Displays real-time validation feedback under form fields (e.g. valid email syntax, name length/character constraints, required inputs).
- **Toast Notifications**: Gives animated floating alert updates for all successful actions or API failures.

---

## 🛠️ Tech Stack & Architecture

- **Build Tool**: [Vite](https://vite.dev/)
- **Frontend Core**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling**: Vanilla CSS (using CSS Custom Properties for unified design system tokens, flexbox/grid for layouts, and glassmorphic UI variables)
- **HTTP client**: Native `fetch` with modular adapter mappings
- **Linter**: Oxlint

---

## 📥 Setup & Run Instructions

### Prerequisites
Ensure you have **Node.js** (v18+ recommended) and **npm** installed.

### 1. Clone the repository & Navigate
```bash
git clone <repository-url>
cd "Tacnique Assignment"
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start development server
```bash
npm run dev
```
Open the local URL displayed in the terminal (usually `http://localhost:5173`) to view the dashboard.

### 4. Build for production
To compile the TypeScript code and generate static files in the `dist` directory:
```bash
npm run build
```

---

## 🧠 Assumptions Made

1. **Department Representation**: JSONPlaceholder doesn't have a `department` attribute. However, it contains a nested `company.name` attribute (e.g., "Romaguera-Crona"). We map this company name directly to the `department` field on the frontend.
2. **First/Last Name Separation**: JSONPlaceholder provides a single `name` string (e.g., "Leanne Graham"). We split this string at the first white space, skipping prefix titles (like *Mr.*, *Mrs.*, *Dr.*, *Prof.*) to get the first name and last name.
3. **Stateless Backend Mocking**: JSONPlaceholder does not persist updates. If we `POST`, `PUT`, or `DELETE`, the API returns a status `200` or `201` but the resource remains unchanged on their servers. To present a functional app where user edits, additions, and deletions are visible, we fetch the 10 base users on mount, map them, and store them in `localStorage`. Subsequent mutations make the actual API calls (to check server status) and update the local state.
4. **ID Assignment**: JSONPlaceholder returns a hardcoded ID `11` for all newly created users. We calculate the maximum existing ID on the client side and increment it by 1 for any additions to maintain unique React keys and list integrity.

---

## ⚠️ Challenges Faced

1. **Strict TypeScript & VerbatimModuleSyntax**:
   The default Vite project configuration uses a strict tsconfig rule `verbatimModuleSyntax: true`. This throws compilation errors if types (like interface structures) are imported standardly rather than explicitly using `import type`. We solved this by refactoring imports across the application.
2. **Stateless API Synchronization**:
   Since JSONPlaceholder doesn't store mutations, loading the page would discard any added or updated users. Storing the state in `localStorage` successfully resolved this, but required a careful syncing strategy so that local modifications are combined with the API simulation requests.
3. **Responsive Table Constraints**:
   Standard HTML data tables do not wrap or overflow nicely on mobile viewports. Making the table horizontal-scrollable is a common fallback, but it degrades user experience. We resolved this by creating a CSS media query that hides the tabular layout on mobile screens (<768px) and displays cards layout that fits details nicely.

---

## 📈 Future Improvements

Given more time, the following improvements would be made:
1. **Mock Service Worker (MSW) or Node Mock Backend**:
   Rather than relying on JSONPlaceholder and client-side `localStorage` overrides, implementing a localized Mock Service Worker or a simple Express backend would provide a realistic REST layer that persists updates.
2. **Unit & Integration Testing**:
   Adding testing libraries like Vitest and React Testing Library to test component rendering, filter/sort helper algorithms, and validation utilities.
3. **Infinite Scroll Option**:
   The application currently uses numerical pagination. Providing a toggle to switch to infinite scrolling (using `IntersectionObserver` or a library like React Virtual) would improve the mobile user experience.
4. **Transition Animations**:
   Use React Transition Group or Framer Motion to animate list transitions when elements are added or deleted, providing a smoother fluid feel.
