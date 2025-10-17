import React, { Fragment, useState, useEffect } from 'react';
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import { NavLink, useNavigate } from "react-router-dom";
import ListIcon from '@mui/icons-material/List';
import HomeIcon from '@mui/icons-material/Home';
import InfoIcon from '@mui/icons-material/Info';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import ArticleIcon from '@mui/icons-material/Article';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import LockIcon from '@mui/icons-material/Lock';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import './style.css';

const menus = [
    { id: 1, title: 'Home', link: '/home', icon: <HomeIcon /> },
    { id: 2, title: 'Colleges', link: '/colleges', icon: <InfoIcon /> },
    { id: 3, title: 'Quiz', link: '/students/tests', icon: <ArticleIcon /> },

    { id: 6, title: 'Study Abroad', link: '/studyabroad', icon: <ContactMailIcon /> },
    { id: 5, title: 'Events', link: '/events', icon: <ArticleIcon /> },
    { id: 8, title: 'Course  Counseling', link: 'https://thecounselingcafe.in/', icon: <ArticleIcon /> },

];

const MobileMenu = () => {
    const [menuActive, setMenuState] = useState(false);
    const [authToken, setAuthToken] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('userToken');
        setAuthToken(token);
    }, []);

    const ClickHandler = () => {
        window.scrollTo(10, 0);
    };

    const handleLogout = () => {
        localStorage.removeItem('userToken');
        setAuthToken(null);
        navigate('/');
    };

    return (
        <div>
            {/* Mobile Menu */}
            <div className={`mobileMenu ${menuActive ? "show" : ""}`}>
                <div className="menu-close">
                    <div className="clox" onClick={() => setMenuState(!menuActive)}>
                        <i className="ti-close"></i>
                    </div>
                </div>

                <ul className="responsivemenu">
                    {menus.map((item, mn) => (
                        <ListItem key={mn}>
                            <NavLink onClick={ClickHandler} to={item.link}>
                                {item.icon} <span style={{ marginLeft: 8 }}>{item.title}</span>
                            </NavLink>
                        </ListItem>
                    ))}

                    {/* Authenticated User Menu */}
                    {authToken ? (
                        <Fragment>
                            <ListItem>
                                <NavLink onClick={ClickHandler} to="/myaccount">
                                    <AccountCircleIcon style={{ marginRight: 8 }} />
                                    My Account
                                </NavLink>
                            </ListItem>
                          
                            <ListItem onClick={handleLogout} style={{ cursor: "pointer" }}>
                            <NavLink onClick={ClickHandler} to="/change-password">
                                
                                <ExitToAppIcon style={{ marginRight: 8 }} />
                                Logout

                                </NavLink>

                            </ListItem>
                        </Fragment>
                    ) : (
                        <ListItem>
                            <NavLink onClick={ClickHandler} to="/user/signup">
                            
                                <PersonAddIcon style={{ marginRight: 8 }} />
                                Sign Up
                            </NavLink>
                        </ListItem>
                    )}
                </ul>
            </div>

            {/* Mobile Menu Button */}
            <div className="showmenu" onClick={() => setMenuState(!menuActive)}>
                <button type="button" className="navbar-toggler open-btn">
                    <ListIcon />
                </button>
            </div>
        </div>
    );
};

export default MobileMenu;
