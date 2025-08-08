import './navbar.css';
import { useNavigate, useLocation } from 'react-router-dom';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Hide button if already on register or login page
  const hideButton = location.pathname === '/register' || location.pathname === '/login';

  return (
    <div className='nav'>
      <div className='nav-logo'>Telecom Churn Prediction</div>
      {!hideButton && (
        <button className='nav-contact' onClick={() => navigate('/register')}>
          Sign Up
        </button>
      )}
    </div>
  );
};
