import { MotionConfig } from 'framer-motion';
import { ToastProvider } from './context/ToastContext';
import { DemoOrgProvider } from './context/DemoOrgContext';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <DemoOrgProvider>
          <AppRoutes />
        </DemoOrgProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
