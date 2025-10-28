import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './MerittoLogin.css';
import { Link } from 'react-router-dom';
import chatbot from "./side-img-1.gif";
import axios from 'axios';
import logo from "./college-logo-2.png";
import { RiGraduationCapLine, RiBookOpenLine, RiMapPinLine, RiMoneyDollarCircleLine, RiBankCardLine, RiFileListLine } from "react-icons/ri";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";

// Login Popup Component
const LoginPopup = ({ isOpen, onClose, onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Simple validation
      if (!email || !password) {
        setError("Please fill in all fields");
        setLoading(false);
        return;
      }

      // Login API call
      const response = await axios.post('https://collegeform.onrender.com/api/auth/login', {
        email,
        password
      });

      if (response.data.token) {
        localStorage.setItem('userToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLogin(response.data.token);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="login-popup-overlay">
      <div className="login-popup">
        <button className="popup-close-btn" onClick={onClose}>×</button>
        
        <div className="popup-header">
          <img src={logo} width="120px" alt="College Logo" />
          <h3>Login to Continue</h3>
          <p>Please login to search colleges</p>
        </div>

        {error && <div className="popup-error">{error}</div>}

        <form onSubmit={handleSubmit} className="popup-form">
          <div className="form-group">
            <div className="input-container">
              <EmailIcon className="input-icon" />
              <input 
                type="email" 
                placeholder="Enter your email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
                className="popup-input"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-container">
              <LockIcon className="input-icon" />
              <input 
                type="password" 
                placeholder="Enter your password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
                className="popup-input"
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="popup-login-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="popup-footer">
          <p>Don't have an account? <Link to="/user/signup" onClick={onClose}>Sign Up</Link></p>
          <p><Link to="/user/forgot-password" onClick={onClose}>Forgot Password?</Link></p>
        </div>
      </div>
    </div>
  );
};

const MerittoLogin = () => {
  const [authToken, setAuthToken] = useState(null);
  
  const [showWelcome, setShowWelcome] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const navigate = useNavigate();
  const API_URL = "https://collegeform.onrender.com" || "https://collegeform-production.up.railway.app" || "http://localhost:5000";

  // State for filters and dropdown options
  const [filters, setFilters] = useState({
    course: '',
    specialization: '',
    currentCity: '',
    preferredCity: '',
    examAccepted: '',
    educationLevel: '',
    educationMode: '',
  });

  const [dropdownOptions, setDropdownOptions] = useState({
    courses: [],
    allCourses: [],
    specializations: [], 
    allSpecializations: [],
    educationLevels: ['Under Graduation', 'Post Graduation', 'Certification / Diploma'],
    educationModes: [
      'On-Campus Education',
      'Online Education',
      'Overseas Education',
      'Vocational Education',
      'Government Colleges'
    ],
    exams: []
  });


   useEffect(() => {
    if (authToken) {
      setShowWelcome(true); // show message
      const timer = setTimeout(() => {
        setShowWelcome(false); // hide after 2 sec
      }, 2000);

      return () => clearTimeout(timer); // cleanup
    }
  }, [authToken]);
  const [loading, setLoading] = useState({
    courses: true,
    specializations: true,
    exams: true
  });

  useEffect(() => {
    const token = localStorage.getItem('userToken');
    setAuthToken(token);
    
    // Fetch all dropdown data
    fetchDropdownData();
  }, []);

  const fetchDropdownData = async () => {
    try {
      // Fetch courses
      const coursesRes = await axios.get(`${API_URL}/courses`);
      const allCourses = coursesRes.data;
      console.log("Courses API Response:", coursesRes.data);
      
      // Extract all specializations from courses
      const allSpecializations = [];
      const specializationMap = {};
      
      allCourses.forEach(course => {
        if (course.specializations && Array.isArray(course.specializations)) {
          course.specializations.forEach(spec => {
            if (spec.name && !allSpecializations.includes(spec.name)) {
              allSpecializations.push(spec.name);
            }
            
            // Build specialization to course mapping
            if (!specializationMap[spec.name]) {
              specializationMap[spec.name] = [];
            }
            if (!specializationMap[spec.name].includes(course.name)) {
              specializationMap[spec.name].push(course.name);
            }
          });
        }
      });
      
      // Fetch exams from the backend API
      const examsRes = await axios.get(`${API_URL}/api/exams`);
      const exams = examsRes.data.map(exam => exam.name || exam);
      
      // Set dropdown options
      setDropdownOptions(prev => ({
        ...prev,
        courses: [], // Initially empty until education level is selected
        allCourses,
        specializations: [], // Initially empty until course is selected
        allSpecializations,
        specializationMap,
        exams: exams.length > 0 ? exams : ['JEE Main/Advanced', 'NEET', 'CAT', 'Other']
      }));
      
      // Update loading states
      setLoading({
        courses: false,
        specializations: false,
        exams: false
      });
    } catch (error) {
      console.error("Error fetching dropdown data:", error);
      // Fallback to default options if API fails
      setDropdownOptions(prev => ({
        ...prev,
        courses: [],
        allCourses: [
          { name: 'BBA', type: 'UG', specializations: [{ name: 'Marketing' }, { name: 'Finance' }] },
          { name: 'MBA', type: 'PG', specializations: [{ name: 'Marketing' }, { name: 'Finance' }, { name: 'HR' }] },
          { name: 'B.Tech', type: 'UG', specializations: [{ name: 'Computer Science' }, { name: 'Mechanical' }] },
          { name: 'M.Tech', type: 'PG', specializations: [{ name: 'Computer Science' }, { name: 'Mechanical' }] }
        ],
        specializations: [],
        allSpecializations: ['Marketing', 'Finance', 'HR', 'Computer Science', 'Mechanical'],
        specializationMap: {
          'Marketing': ['BBA', 'MBA'],
          'Finance': ['BBA', 'MBA'],
          'HR': ['MBA'],
          'Computer Science': ['B.Tech', 'M.Tech'],
          'Mechanical': ['B.Tech', 'M.Tech']
        },
        exams: ['JEE Main/Advanced', 'NEET', 'CAT', 'Other']
      }));
      setLoading({
        courses: false,
        specializations: false,
        exams: false
      });
    }
  };

  // Function to map education level to course type
  const mapEducationLevelToCourseType = (educationLevel) => {
    switch(educationLevel) {
      case 'Under Graduation':
        return 'UG';
      case 'Post Graduation':
        return 'PG';
      case 'Certification / Diploma':
        return ['Diploma', 'Certificate'];
      default:
        return '';
    }
  };

  // Function to map education level to levelType
  const mapEducationLevelToLevelType = (educationLevel) => {
    switch(educationLevel) {
      case 'Under Graduation':
        return 'UG';
      case 'Post Graduation':
        return 'PG';
      case 'Certification / Diploma':
        return 'Diploma';
      default:
        return '';
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    
    // If education level is changing
    if (name === 'educationLevel') {
      let filteredCourses = [];
      
      if (value) {
        const courseType = mapEducationLevelToCourseType(value);
        
        if (Array.isArray(courseType)) {
          // For Certification/Diploma which can have multiple types
          filteredCourses = dropdownOptions.allCourses.filter(course => 
            courseType.includes(course.type)
          );
        } else {
          // For UG and PG
          filteredCourses = dropdownOptions.allCourses.filter(course => 
            course.type === courseType
          );
        }
      }
      
      console.log(`Filtered courses for ${value}:`, filteredCourses);
      
      setDropdownOptions(prev => ({
        ...prev,
        courses: filteredCourses
      }));
      
      // Reset dependent fields
      setFilters(prev => ({
        ...prev,
        course: '',
        specialization: '',
        [name]: value
      }));
      return;
    }
    
    // If course is changing
    if (name === 'course') {
      let filteredSpecializations = [];
      
      if (value) {
        const selectedCourse = dropdownOptions.allCourses.find(course => course.name === value);
        if (selectedCourse && selectedCourse.specializations) {
          filteredSpecializations = selectedCourse.specializations.map(spec => spec.name);
        }
      }
      
      setDropdownOptions(prev => ({
        ...prev,
        specializations: filteredSpecializations
      }));
      
      // Reset specialization if course changes
      setFilters(prev => ({
        ...prev,
        specialization: '',
        [name]: value
      }));
      return;
    }
    
    // For all other filter changes
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Function to save search history to backend
  const saveSearchHistory = async () => {
    try {
      const searchData = {
        course: filters.course,
        specialization: filters.specialization,
        currentCity: filters.currentCity,
        preferredCity: filters.preferredCity,
        examAccepted: filters.examAccepted,
        educationLevel: filters.educationLevel,
        educationMode: filters.educationMode,
      };

      console.log("Saving search history:", searchData);

      const response = await axios.post(`${API_URL}/api/search/save-filters`, {
        filters: searchData
      }, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log("Search history saved successfully:", response.data);
      return response.data;
    } catch (error) {
      console.error("Error saving search history:", error);
      throw error;
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Check if user is logged in
    if (!authToken) {
      setShowLoginPopup(true);
      return;
    }
    
    try {
      // Save search history before navigating
      await saveSearchHistory();
      
      // Get levelType from education level
      const levelType = mapEducationLevelToLevelType(filters.educationLevel);
      
      // Navigate to colleges page with filters as query parameters
      const queryParams = new URLSearchParams({
        course: filters.course,
        specialization: filters.specialization,
        preferredCity: filters.preferredCity,
        exam: filters.examAccepted,
        level: levelType,
        mode: filters.educationMode,
      }).toString();
      
      console.log("Navigating with query params:", queryParams);
      navigate(`/colleges/?${queryParams}`);
    } catch (error) {
      console.error("Error during search:", error);
      if (error.response?.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('userToken');
        localStorage.removeItem('user');
        setAuthToken(null);
        setShowLoginPopup(true);
      } else {
        alert('An error occurred while processing your search. Please try again.');
      }
    }
  };

  // Function to handle scroll down by 500px
  const handleScrollDown = () => {
    window.scrollBy({
      top: 500,
      left: 0,
      behavior: 'smooth'
    });
  };

  // Handle login success
  const handleLoginSuccess = (token) => {
    setAuthToken(token);
    setShowLoginPopup(false);
  };

  // Close login popup
  const closeLoginPopup = () => {
    setShowLoginPopup(false);
  };

  return (
    <div className="meritto-container">
      {/* Login Popup */}
      <LoginPopup 
        isOpen={showLoginPopup}
        onClose={closeLoginPopup}
        onLogin={handleLoginSuccess}
      />

      {/* Left Section */}
      <div className="meritto-left">
        <img src={chatbot} alt="College Finder AI" className="mio-image" />
        <h2 className='fw-bolder'>College Applications Simplified with our UFO <br /> (Universal Form) </h2>
        <p>
          Fill out One Universal Application Form and let our AI handle the rest. Instantly get matched with
          the colleges that fit your profile and preferences. <br />
          Apply directly through us to unlock exclusive discounts and offers on every application.
        </p>
        <div className="container justify-content-center text-center d-flex">
          <div className="field">
            <div 
              className="scroll" 
              onClick={handleScrollDown}
              style={{ cursor: 'pointer' }}
            ></div>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="meritto-right">
        <div className="search-box">
          <img src={logo} className="w-50 d-block m-auto mb-4" alt="" />

          {authToken ? (
          showWelcome && (

             <div className="welcome-message">
            <p className="text-success text-center">
              Welcome! You are logged in.
            </p>
        </div>

          )
          ) : (
            <>
              <div className="row">
                <Link to={'/user/signup'} className="sign-in-btn w-100 col-md-12 text-center">Create your account</Link>
                <small className="text-muted top-hh" style={{fontSize:"12px"}}>Create Or Login Your Account First</small>
              </div>
            </>
          )}
          
          <form onSubmit={handleSearch}>
            <div className="form-row">
              <div className="form-group with-icon">
                <RiGraduationCapLine className="input-icon" />
                <select 
                  name="educationLevel" 
                  value={filters.educationLevel}
                  onChange={handleFilterChange}
                  className="filter-input"
                  required
                >
                  <option value="">Level of Education *</option>
                  {dropdownOptions.educationLevels && dropdownOptions.educationLevels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group with-icon">
                <RiBookOpenLine className="input-icon" />
                <select 
                  name="educationMode" 
                  value={filters.educationMode}
                  onChange={handleFilterChange}
                  className="filter-input"
                >
                  <option value="">Mode of Education</option>
                  {dropdownOptions.educationModes && dropdownOptions.educationModes.map(mode => (
                    <option key={mode} value={mode}>{mode}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{flexDirection:"row"}} className="form-row gap-2 gap-md-3">
              <div className="form-group with-icon">
                <select 
                  name="course" 
                  value={filters.course}
                  onChange={handleFilterChange}
                  className="filter-input"
                  disabled={!filters.educationLevel || loading.courses || dropdownOptions.courses.length === 0}
                  required
                >
                  <option value="">Select Course *</option>
                  {dropdownOptions.courses && dropdownOptions.courses.map(course => (
                    <option key={course.name} value={course.name}>{course.name}</option>
                  ))}
                </select>
                {!filters.educationLevel && (
                  <small className="text-muted" style={{fontSize:"12px"}}>Select education level first</small>
                )}
                {filters.educationLevel && loading.courses && (
                  <small className="text-muted" style={{fontSize:"12px"}}>Loading courses...</small>
                )}
                {filters.educationLevel && dropdownOptions.courses.length === 0 && !loading.courses && (
                  <small className="text-muted" style={{fontSize:"12px"}}>No courses available for selected level</small>
                )}
              </div>

              <div className="form-group with-icon">
                <select 
                  name="specialization" 
                  value={filters.specialization}
                  onChange={handleFilterChange}
                  className="filter-input"
                  disabled={!filters.course || loading.specializations || dropdownOptions.specializations.length === 0}
                >
                  <option value="">Specialization</option>
                  {dropdownOptions.specializations && dropdownOptions.specializations.map(spec => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
                {!filters.course && (
                  <small className="text-muted" style={{fontSize:"12px"}}>Select course first</small>
                )}
                {filters.course && loading.specializations && (
                  <small className="text-muted" style={{fontSize:"12px"}}>Loading specializations...</small>
                )}
                {filters.course && dropdownOptions.specializations.length === 0 && !loading.specializations && (
                  <small className="text-muted" style={{fontSize:"12px"}}>No specializations available</small>
                )}
              </div>
            </div>

            <div style={{flexDirection:"row"}} className="form-row gap-2 gap-md-3">
              <div className="form-group with-icon">
                <RiMapPinLine className="input-icon" />
                <input
                  style={{color:"black", padding:"10px"}}
                  type="text"
                  name="preferredCity"
                  value={filters.preferredCity}
                  onChange={handleFilterChange}
                  className="filter-input"
                  placeholder="Preferred City"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group with-icon">
                <RiFileListLine className="input-icon" />
                <select 
                  name="examAccepted" 
                  value={filters.examAccepted}
                  onChange={handleFilterChange}
                  className="filter-input"
                  disabled={loading.exams}
                >
                  <option value="">Exam Accepted</option>
                  {dropdownOptions.exams && dropdownOptions.exams.map(exam => (
                    <option key={exam} value={exam}>{exam}</option>
                  ))}
                </select>
                {loading.exams && <small className="text-muted" style={{fontSize:"12px"}}>Loading exams...</small>}
              </div>
            </div>

            <button 
              type="submit" 
              className="search-btn"
              disabled={!filters.educationLevel || !filters.course}
            >
              {authToken ? 'Search Colleges' : 'Login to Search Colleges'}
            </button>
          </form>
        </div>

        <p className="footer-text text-light">
          New to College forms? <Link to="/user/signup">Signup</Link>
        </p>
      </div>
    </div>
  );
};

export default MerittoLogin;