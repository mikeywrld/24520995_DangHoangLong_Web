import { MediaUpload } from './components/MediaUpload';

export default function App() {
  return (
    <div className="app-shell">
      <header className="top-bar">
        <span className="badge">LAB 6 • EXERCISE 1.1</span>
        <h1>Replacing Legacy GridFS with Presigned Direct Storage</h1>
      </header>
      <main>
        <MediaUpload />
      </main>
    </div>
  );
}
