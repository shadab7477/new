import React, { Fragment, useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar/Navbar';
import PageTitle from '../../components/pagetitle/PageTitle';
import Scrollbar from '../../components/scrollbar/scrollbar';
import { useParams } from 'react-router-dom';
import Footer from '../../components/footer/Footer';
import Team from '../../api/team';
import { useNavigate } from "react-router-dom";
import { 
  FiCheckCircle, 
  FiAward, 
  FiBook, 
  FiMapPin, 
  FiPhone, 
  FiMail, 
  FiGlobe, 
  FiUsers,
  FiFileText,
  FiDollarSign,
  FiBarChart2,
  FiCalendar,
  FiClock
} from 'react-icons/fi';
import "./collegeSingle.css";

const TeamSinglePage = (props) => {
    const { id } = useParams();
    const [college, setCollege] = useState(null);
    const [allCourses, setAllCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const navigate = useNavigate();
  const API_URL = "https://collegeform.onrender.com" || "https://collegeform-production.up.railway.app" || "http://localhost:5000";


    const authToken = localStorage.getItem('userToken');

    useEffect(() => {
        const fetchCollege = async () => {
            try {
                const response = await axios.get(`${API_URL}/api/colleges/${id}`);
                const coursesResponse = await axios.get(`${API_URL}/courses`);
                
                setCollege(response.data);
                console.log(response.data);
                
                setAllCourses(coursesResponse.data);
                console.log("College data:", response.data);
                console.log("Courses data:", coursesResponse.data);

                // Track college view and save to history using existing search history
                await trackCollegeView();
                await saveCollegeHistory();

            } catch (error) {
                console.error("Error fetching college:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCollege();
    }, [id]);

    // Function to track college view (existing functionality)
    const trackCollegeView = async () => {
        try {
            if (authToken && id) {
                await axios.post(`${API_URL}/api/search/track-view`, 
                    { collegeId: college._id },
                    {
                        headers: {
                            Authorization: `Bearer ${authToken}`
                        }
                    }
                );
                console.log("College view tracked successfully");
            }
        } catch (error) {
            console.error("Error tracking college view:", error);
        }
    };
console.log(college);

    // NEW FUNCTION: Save college to user's history using existing search history
    const saveCollegeHistory = async () => {
        try {
            if (authToken && id && college) {
                await axios.post(`${API_URL}/api/search/save-college-history`, 
                    { 
                        collegeId: college._id,
                        collegeName: college.name,
                        collegeImage: college.image,
                        location: college.location,
                        courses: college.courses,
                        minFees: college.minFees,
                        maxFees: college.maxFees,
                        avgPackage: college.avgPackage
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${authToken}`
                        }
                    }
                );
                console.log("College saved to history successfully");
            }
        } catch (error) {
            console.error("Error saving college to history:", error);
        }
    };

    // ... rest of your existing functions (getCourseDetails, getCourseDuration, etc.)
    // Function to get course details from allCourses
    const getCourseDetails = (courseName) => {
        if (!allCourses || !courseName) return null;
        
        const course = allCourses.find(c => 
            c.name.toLowerCase() === courseName.toLowerCase()
        );
        
        return course || null;
    };

    // Function to get course duration based on type
    const getCourseDuration = (courseType) => {
        switch(courseType) {
            case 'UG':
                return '3-4 Years';
            case 'PG':
                return '2 Years';
            case 'Certification/Diploma':
                return '6 months - 2 Years';
            default:
                return '2-4 Years';
        }
    };

    // Function to get eligibility criteria based on course type
    const getCourseEligibility = (courseType, courseName = '') => {
        switch(courseType) {
            case 'UG':
                if (courseName.toLowerCase().includes('b.tech') || 
                    courseName.toLowerCase().includes('b.e') ||
                    courseName.toLowerCase().includes('engineering')) {
                    return '10+2 with Physics, Chemistry, Mathematics and minimum 50% marks';
                } else if (courseName.toLowerCase().includes('b.com') || 
                          courseName.toLowerCase().includes('bba') ||
                          courseName.toLowerCase().includes('business')) {
                    return '10+2 in any stream with minimum 50% marks';
                } else if (courseName.toLowerCase().includes('b.sc')) {
                    return '10+2 with minimum 50% marks';
                } else if (courseName.toLowerCase().includes('b.a')) {
                    return '10+2 in any stream with minimum 45% marks';
                } else if (courseName.toLowerCase().includes('mbbs') || 
                          courseName.toLowerCase().includes('bds') ||
                          courseName.toLowerCase().includes('medical')) {
                    return '10+2 with Physics, Chemistry, Biology and minimum 50% marks + NEET qualification';
                }
                return '10+2 with minimum 50% marks';
            
            case 'PG':
                if (courseName.toLowerCase().includes('m.tech') || 
                    courseName.toLowerCase().includes('m.e') ||
                    courseName.toLowerCase().includes('engineering')) {
                    return 'Bachelor\'s degree in Engineering/Technology with minimum 55% marks';
                } else if (courseName.toLowerCase().includes('mba') || 
                          courseName.toLowerCase().includes('pgdm') ||
                          courseName.toLowerCase().includes('management')) {
                    return 'Bachelor\'s degree in any discipline with minimum 50% marks ';
                } else if (courseName.toLowerCase().includes('m.sc')) {
                    return 'Bachelor\'s degree in relevant Science stream with minimum 50% marks';
                } else if (courseName.toLowerCase().includes('m.a')) {
                    return 'Bachelor\'s degree in relevant Arts stream with minimum 45% marks';
                } else if (courseName.toLowerCase().includes('m.com')) {
                    return 'B.Com or equivalent with minimum 50% marks';
                } else if (courseName.toLowerCase().includes('md') || 
                          courseName.toLowerCase().includes('ms') ||
                          courseName.toLowerCase().includes('medical pg')) {
                    return 'MBBS degree with minimum 55% marks + NEET-PG qualification';
                }
                return 'Bachelor\'s degree in relevant field with minimum 50% marks';
            
            case 'Certification/Diploma':
                return '10+2 in any stream or equivalent';
            
            default:
                return '10+2 with minimum 50% marks';
        }
    };

    // Function to get filtered specializations for a specific course
    const getFilteredSpecializations = (courseName) => {
        if (!allCourses || !courseName || !college?.specializations) return [];
        
        const course = getCourseDetails(courseName);
        
        if (!course || !course.specializations) return [];
        
        const filteredSpecializations = course.specializations.filter(spec => 
            college.specializations.some(collegeSpec => 
                collegeSpec.toLowerCase().includes(spec.name.toLowerCase()) ||
                spec.name.toLowerCase().includes(collegeSpec.toLowerCase())
            )
        );
        
        return filteredSpecializations;
    };

    if (loading) {
        return (
            <div className="loading-screen">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="loading-spinner"
                ></motion.div>
            </div>
        );
    }

    if (!college) {
        return (
            <div className="not-found-screen">
                <h2 className="not-found-text">College not found</h2>
            </div>
        );
    }

    const onsendClick = () => {
        if (authToken) {
            navigate("/step", { state: { college } });
        } else {
            navigate("/user/signup");
        }
    };

    // Animation variants
    const fadeIn = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
    };

    const staggerContainer = {
        visible: {
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    return (
        <Fragment>
            <Navbar hclass={'wpo-header-style-4'} />
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="college-single-page"
            >
                {/* College Hero Section */}
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="college-hero"
                >
                    <div className="hero-overlay"></div>
                    <motion.img 
                        src={college.image} 
                        alt={college.name}
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 1 }}
                        className="hero-image"
                    />
                    <div className="hero-content">
                        <motion.div 
                            variants={fadeIn}
                            initial="hidden"
                            animate="visible"
                            className="hero-text"
                        >
                            <h1 className="college-name">{college.name}</h1>
                            <div className="college-meta">
                                <div className="meta-item">
                                    <FiMapPin className="meta-icon" />
                                    <span>{college.location}</span>
                                </div>
                                <div className="meta-item">
                                    <FiAward className="meta-icon" />
                                    <span>{college.ranking ? `Ranked #${college.ranking}` : 'Top Ranked'}</span>
                                </div>
                            </div>
                            <p className="college-tagline">{college.tagline || 'Premier educational institution with excellence in academics and research'}</p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={onsendClick}
                                className="apply-button-2"
                            >
                                Apply Now
                            </motion.button>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Main Content */}
                <div className="college-container mt-5">
                    {/* Quick Facts */}
                    <motion.div 
                        variants={staggerContainer}
                        initial="hidden"
                        animate="visible"
                        className="quick-facts"
                    >
                        <motion.div variants={fadeIn} className="fact-card">
                            <div className="fact-icon">
                                <FiDollarSign />
                            </div>
                            <div className="fact-content">
                                <h3>Fees Range</h3>
                                <p>₹{college.minFees} - ₹{college.maxFees} Lakhs</p>
                            </div>
                        </motion.div>

                        <motion.div variants={fadeIn} className="fact-card">
                            <div className="fact-icon">
                                <FiBarChart2 />
                            </div>
                            <div className="fact-content">
                                <h3>Avg Package</h3>
                                <p>₹{college.avgPackage} LPA</p>
                            </div>
                        </motion.div>

                        <motion.div variants={fadeIn} className="fact-card">
                            <div className="fact-icon">
                                <FiBook />
                            </div>
                            <div className="fact-content">
                                <h3>Courses</h3>
                                <div className="fact-tags">
                                    {college.courses.map((course, i) => (
                                        <span key={i}>{course}</span>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Tabs Navigation */}
                    <div className="tabs-navigation">
                        <button 
                            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                            onClick={() => setActiveTab('overview')}
                        >
                            Overview
                        </button>
                        <button 
                            className={`tab-button ${activeTab === 'courses' ? 'active' : ''}`}
                            onClick={() => setActiveTab('courses')}
                        >
                            Courses
                        </button>
                        <button 
                            className={`tab-button ${activeTab === 'admission' ? 'active' : ''}`}
                            onClick={() => setActiveTab('admission')}
                        >
                            Admission
                        </button>
                        <button 
                            className={`tab-button ${activeTab === 'placement' ? 'active' : ''}`}
                            onClick={() => setActiveTab('placement')}
                        >
                            Placement
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="tab-content">
                        <AnimatePresence mode="wait">
                            {activeTab === 'overview' && (
                                <motion.div
                                    key="overview"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="overview-tab"
                                >
                                    <h2>About {college.name}</h2>
                                    <p>{college.description}</p>
                                    
                                    <div className="highlight-box">
                                        <h3>Key Highlights</h3>
                                        <ul>
                                            <li><FiCheckCircle /> {college.collegeType} College</li>
                                            <li><FiCheckCircle /> NAAC Accredited</li>
                                            <li><FiCheckCircle /> State-of-the-art Infrastructure</li>
                                            <li><FiCheckCircle /> Industry Collaborations</li>
                                        </ul>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'courses' && (
                                <motion.div
                                    key="courses"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="courses-tab"
                                >
                                    <h2>Courses Offered</h2>
                                    
                                    <div className="course-cards">
                                        {college.courses.map((course, i) => {
                                            const courseDetails = getCourseDetails(course);
                                            const courseType = courseDetails?.type || 'UG';
                                            const duration = getCourseDuration(courseType);
                                            const eligibility = getCourseEligibility(courseType, course);
                                            const filteredSpecializations = getFilteredSpecializations(course);
                                            
                                            return (
                                                <motion.div 
                                                    whileHover={{ y: -5 }}
                                                    key={i} 
                                                    className="course-card"
                                                >
                                                    <div className="course-header">
                                                        <div>
                                                            <span className="course-type-badge">{courseType}</span>

                                                            <h3 className='text-light'>
                                                        <FiBook className="course-icon" />
                                                                   {course}</h3>
                                                        </div>
                                                    </div>
                                                    <div className="course-details">
                                                        <p><strong>Duration:</strong> {duration}</p>
                                                        <p><strong>Eligibility:</strong> {eligibility}</p>
                                                        
                                                        {filteredSpecializations.length > 0 ? (
                                                            <>
                                                                <p><strong>Available Specializations:</strong></p>
                                                                <div className="specialization-tags">
                                                                    {filteredSpecializations.map((spec, j) => (
                                                                        <span key={j} className="spec-tag">
                                                                            {spec.name}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <p><strong>Specializations:</strong> General Program</p>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'admission' && (
                                <motion.div
                                    key="admission"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="admission-tab"
                                >
                                    <div className="important-dates">
                                        <h3>Important Dates</h3>
                                        <div className="dates-grid">
                                            <div className="date-item">
                                                <FiCalendar className="date-icon" />
                                                <div>
                                                    <h4>Application Start</h4>
                                                    <p>January 15, 2024</p>
                                                </div>
                                            </div>
                                            <div className="date-item">
                                                <FiCalendar className="date-icon" />
                                                <div>
                                                    <h4>Last Date to Apply</h4>
                                                    <p>March 31, 2024</p>
                                                </div>
                                            </div>
                                            <div className="date-item">
                                                <FiCalendar className="date-icon" />
                                                <div>
                                                    <h4>Entrance Exam</h4>
                                                    <p>April 15, 2024</p>
                                                </div>
                                            </div>
                                            <div className="date-item">
                                                <FiCalendar className="date-icon" />
                                                <div>
                                                    <h4>Result Declaration</h4>
                                                    <p>May 10, 2024</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="required-documents">
                                        <h3>Required Documents</h3>
                                        <div className="documents-list">
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>10th and 12th Mark Sheets</span>
                                            </div>
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>Graduation Mark Sheets (for PG courses)</span>
                                            </div>
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>Transfer Certificate</span>
                                            </div>
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>Migration Certificate</span>
                                            </div>
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>Character Certificate</span>
                                            </div>
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>Category Certificate (if applicable)</span>
                                            </div>
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>Passport Size Photographs</span>
                                            </div>
                                            <div className="document-item">
                                                <FiFileText className="doc-icon" />
                                                <span>Identity Proof (Aadhar Card/Passport)</span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'placement' && (
                                <motion.div
                                    key="placement"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="placement-tab"
                                >
                                    <h2>Placement Statistics</h2>
                                    
                                    <div className="placement-stats">
                                        <div className="stat-card">
                                            <h3>Average Package</h3>
                                            <p>₹{college.avgPackage} LPA</p>
                                        </div>
                                        <div className="stat-card">
                                            <h3>Highest Package</h3>
                                            <p>₹{college.avgPackage + 4} LPA</p>
                                        </div>
                                        <div className="stat-card">
                                            <h3>Placement Rate</h3>
                                            <p>92%</p>
                                        </div>
                                    </div>

                                    <div className="recruiters">
                                        <h3>Top Recruiters</h3>
                                        <div className="recruiter-logos">
                                            <div className="logo-item">TCS</div>
                                            <div className="logo-item">Infosys</div>
                                            <div className="logo-item">Wipro</div>
                                            <div className="logo-item">Accenture</div>
                                            <div className="logo-item">Amazon</div>
                                            <div className="logo-item">Microsoft</div>
                                        </div>
                                    </div>

                                    <div className="placement-highlights">
                                        <h3>Placement Highlights</h3>
                                        <ul>
                                            <li><FiCheckCircle /> 100+ companies visited campus last year</li>
                                            <li><FiCheckCircle /> 50% students received multiple offers</li>
                                            <li><FiCheckCircle /> Dedicated placement cell for training</li>
                                            <li><FiCheckCircle /> Summer internship opportunities</li>
                                            <li><FiCheckCircle /> International placement opportunities</li>
                                        </ul>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
            <Footer />
            <Scrollbar />
        </Fragment>
    )
};

export default TeamSinglePage;