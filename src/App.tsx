import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { Toaster } from 'sonner';

function App() {
  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      <RouterProvider router={router} />
      <Toaster position="top-right" theme="dark" richColors />
    </div>
  )
}

export default App
