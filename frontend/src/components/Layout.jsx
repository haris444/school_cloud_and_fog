import Navbar from './Navbar.jsx';
import { colors } from '../config/colors.js';

const Layout = ({ children }) => {
  const containerStyle = {
    minHeight: '100vh',
    backgroundColor: colors.background
  };

  const mainStyle = {
    padding: '24px'
  };

  return (
    <div style={containerStyle}>
      <Navbar />
      <main style={mainStyle}>
        {children}
      </main>
    </div>
  );
};

export default Layout;
