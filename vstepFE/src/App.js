// App.js
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/commons/Navbar";
import Footer from "./components/Layouts/Footer";
import RouterComponent from "./routers/index.js";
import FloatingVocabularyButton from "./components/Vocabulary/FloatingVocabularyButton";
import "../src/assets/styles/App.css";
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <div className="content">
            <RouterComponent />
          </div>
          <Footer />
          <FloatingVocabularyButton />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
