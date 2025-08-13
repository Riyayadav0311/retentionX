import './navbar.css';
import { useNavigate, useLocation } from 'react-router-dom';

export const Navbar = ({ playStatus }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const hideButton = location.pathname === '/register' || location.pathname === '/login';

  return (
    <div className='nav'>
      {!playStatus && (
        <>
          <div className='nav-logo'>Telecom Churn Prediction</div>
          {!hideButton && (
            <button className='nav-contact' onClick={() => navigate('/register')}>
              Sign Up
            </button>
          )}
        </>
      )}
    </div>
  );
};
