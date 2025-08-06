# React JSON Viewer

A modern React application for viewing and interacting with JSON data, built with Vite and React 19.

## Features

- Modern React 19 with hooks and StrictMode
- Fast development with Vite and Hot Module Replacement (HMR)
- Code quality enforcement with ESLint
- Production-ready build system
- JSON visualization and exploration tools
- File upload support for JSON files
- Search functionality within JSON data
- Export capabilities
- Virtualized rendering for large JSON files

## Getting Started

### Prerequisites

- Node.js (latest stable version recommended)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server with hot reload:

```bash
npm run dev
```

### Building

Build the application for production:

```bash
npm run build
```

### Preview

Preview the production build locally:

```bash
npm run preview
```

### Code Quality

Run ESLint to check code quality:

```bash
npm run lint
```

## Project Structure

- **Entry point**: `src/main.jsx` - renders the App component with StrictMode
- **Main component**: `src/App.jsx` - main application component
- **Components**: `src/components/` - reusable React components
  - `JSONViewer.jsx` - Core JSON display component
  - `VirtualizedJSONViewer.jsx` - Performance-optimized viewer for large files
  - `FileUpload.jsx` - File upload interface
  - `SearchBar.jsx` - Search functionality
  - `ExportPanel.jsx` - Export options
  - `PathNavigator.jsx` - JSON path navigation
- **Build configuration**: `vite.config.js` - Vite configuration with React plugin
- **Linting**: `eslint.config.js` - ESLint configuration with React-specific rules

## Technologies Used

- **React 19** - Modern React with hooks and concurrent features
- **Vite** - Fast build tool with HMR support
- **ESLint** - Code linting with React-specific rules
- Modern ES modules and JSX

## License

This project is licensed under the GNU General Public License v3.0 (GPL-3.0) - see the [LICENSE](LICENSE) file for details.

The GPL-3.0 is a free, copyleft license that guarantees your freedom to share and change all versions of the program. This ensures it remains free software for all users.
