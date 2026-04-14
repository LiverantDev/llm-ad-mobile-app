import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import { ChatProvider } from './context/ChatContext';
import { ThemeProvider } from './context/ThemeContext';
import { IframeAdProvider } from './context/IframeAdContext';
import ChatPage from './pages/ChatPage';

function App() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <ThemeProvider>
      <IframeAdProvider>
        <MotionConfig reducedMotion={shouldReduceMotion ? 'always' : 'never'}>
          <Router>
            <ChatProvider>
              <Routes>
                <Route path="/" element={<ChatPage />} />
              </Routes>
            </ChatProvider>
          </Router>
        </MotionConfig>
      </IframeAdProvider>
    </ThemeProvider>
  );
}

export default App;
